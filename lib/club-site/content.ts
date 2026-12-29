// Reads the active club's content (README "Club sites"; formats in lib/club-site/content-schema.ts) from one of three
// sources (contentSource()):
//
//   folder     CLUB_CONTENT_DIR, else clubs/<CLUB_SITE>/content: club.json, roster.json, profiles/<id>/profile.json.
//              The default outside production; real club content is gitignored, so a Git deploy never has it.
//   database   the club_content table (lib/club-site/db.ts), filled by scripts/club-upload.mjs from that same folder:
//
//                CREATE TABLE IF NOT EXISTS club_content (club_id text NOT NULL, kind text NOT NULL, key text NOT NULL,
//                  data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (club_id, kind, key))
//
//              kind 'club' and 'roster' (key ''), 'profile' (key = profile_id). The default in production.
//
//   gateway    club.json and the club's pictures from this site's private files at the sandbox (gateway-content.ts), over
//              the built-in folder, which holds neutral placeholders only (no real club content is in git).
//
// The reader selects the three kinds it shows, so the apps' own rows (the copies kept for Undo) never load on a public
// request; and it applies what the apps decided (lib/club-site/admin/visibility.ts) before parsing a profile.
// CLUB_CONTENT_SOURCE=folder|database|gateway overrides the default. Read per request (small; a re-upload before a meeting
// shows at once). An entry that does not parse is left out with a warning naming it, never its content. Server-only.
import 'server-only';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { toClubView, type ClubProjection, type ClubView } from '@/lib/directory/club-view';
import { asWritten } from '@/lib/club-site/as-written';
import { CLUB_LABELS_IT } from './club-labels-it';
import { ClubFile, ProfileFile, RosterFile } from './content-schema';
import type { ClubSiteConfig } from './config';
import { clubDatabaseUrl, clubPool, isMissingTable } from './db';
import { requireClubConfig } from './mode';
import { getSettings } from './settings';
import { applySettings, type AppliedConfig } from './settings-schema';
import { contentDir, contentSource } from './source';
import { clubLocale } from './locale';
import { assignClubSlugs, figureOf, galleryOf, profileMediaName, refusal, toClubProfile, turntableOf, venueMediaName, type ClubProfile } from './profile-adapter';
import { clampShiftsToOpeningHours, rosterShifts, rosterWindow, type ClubShift, type RosterWindow } from './roster';
import { consentVersionFor } from './admin/consent-text';
import { publicRaw, visibilityPolicy, type VisibilityPolicy } from './admin/visibility';
import { BORROWED_PICTURES } from '../../clubs/six-angels/looks';
import { EXAMPLE_PHOTO, exampleFor, exampleShifts, exampleNamed, examplePhoto, withExample, type ExampleProfile } from '../../clubs/six-angels/examples';
import { gatewayHouseRosters, grantedProfiles } from './gateway';
import { keptClub } from './gateway-content';
import { houseShifts, matchHouses } from './gateway-houses';
import { HOUSES } from '@/clubs/six-angels/houses';
import { isSandbox } from '@/lib/realm';
import { clubProfileSource, clubProfilesFromGateway } from './gateway-profiles';

const PITCH_TIMEZONE = 'Europe/Zurich';

export interface VenuePhotoView { url: string; width: number; height: number; alt: string; aiLabel?: string }

export interface ClubSite {
  config: ClubSiteConfig;
  locale: string;
  club: ClubFile;
  view: ClubView;
  name: string;
  timezone: string;
  profiles: ClubProfile[];
  shifts: ClubShift[];
  /** the women are the gateway's: only its rosters say where one is, and without them nobody is given a house */
  placedByRosters?: boolean;
  /** the site's houses whose roster could not be read: who is there is not known, which is not "nobody" */
  unreadHouses?: string[];
  /** the roster window derived from the clamped shifts (lib/club-site/roster.ts rosterWindow): its label always matches the days shown */
  roster: (RosterWindow & { asOf?: string }) | null;
  venuePhotos: VenuePhotoView[];
  /** every media name a page may show: the media route serves nothing else */
  mediaNames: Set<string>;
  /** media name → the file inside the content folder (the local folder store) */
  mediaFiles: Map<string, { file: string; sha256: string }>;
  /** the pitch settings that are not config (lib/club-site/settings.ts); set by getClubSite */
  pitch?: AppliedConfig['pitch'];
}

export { contentDir } from './source';

const warn = (what: string, e: unknown) => console.warn(`[club-site] ${what}: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}`);

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8')) as unknown;
}

/** inside `root`, or null (no `..`, no absolute path) */
export function inside(root: string, rel: string): string | null {
  const r = path.resolve(root);
  const f = path.resolve(r, rel);
  return f.startsWith(r + path.sep) ? f : null;
}

export { contentSource, type ContentSource } from './source';

/** the club's content before parsing: what the folder or the table holds */
export interface RawContent {
  club: unknown;
  roster: unknown | null;
  /** `where` names the entry in warnings; `folder` is the export folder relative to the content folder (folder source) */
  profiles: { where: string; json: unknown; folder: string | null }[];
}

function readFolder(dir: string): RawContent {
  const root = path.join(dir, 'profiles');
  const profiles: RawContent['profiles'] = [];
  if (existsSync(root)) {
    for (const name of readdirSync(root).sort()) {
      const folder = path.join(root, name);
      const json = path.join(folder, 'profile.json');
      if (!statSync(folder).isDirectory() || !existsSync(json)) continue;
      try {
        profiles.push({ where: `profiles/${name}/profile.json`, json: readJson(json), folder: path.relative(dir, folder) });
      } catch (e) {
        warn(`profiles/${name}/profile.json is not JSON`, e);
      }
    }
  }
  const rosterPath = path.join(dir, 'roster.json');
  return { club: readJson(path.join(dir, 'club.json')), roster: existsSync(rosterPath) ? readJson(rosterPath) : null, profiles };
}

async function readDatabase(clubId: string): Promise<RawContent> {
  const url = clubDatabaseUrl();
  if (!url) throw new Error('club content: no database configured (CLUB_DATABASE_URL)');
  let rows: { kind: string; key: string; data: unknown }[];
  try {
    rows = (await (await clubPool(url)).query<{ kind: string; key: string; data: unknown }>("SELECT kind, key, data FROM club_content WHERE club_id = $1 AND kind IN ('club', 'roster', 'profile') ORDER BY kind, key", [clubId])).rows;
  } catch (e) {
    if (isMissingTable(e)) throw new Error('club content: not uploaded yet (run scripts/club-upload.mjs)');
    throw new Error(`club content: read failed: ${(e as Error)?.message?.split('\n')[0]}`);
  }
  const club = rows.find(r => r.kind === 'club');
  if (!club) throw new Error(`club content: nothing uploaded for "${clubId}" (run scripts/club-upload.mjs)`);
  return {
    club: club.data,
    roster: rows.find(r => r.kind === 'roster')?.data ?? null,
    profiles: rows.filter(r => r.kind === 'profile').map(r => ({ where: `profile ${r.key}`, json: r.data, folder: null })),
  };
}

const profileId = (raw: unknown) => String((raw as { profile_id?: unknown } | null)?.profile_id ?? '');
const isExampleId = (raw: unknown) => /-example-\d+$/.test(profileId(raw));

/**
 * An invented example profile of a pitch (config `exampleProfiles`): its id ends in "-example-N". It needs no consent, so
 * the id alone is not enough: 6 Angels' must be a number this code has an invented woman for (she takes the record's
 * place), and another club's example, shown as the record says, counts in the sandbox realm only.
 */
export function isExampleProfile(config: ClubSiteConfig, raw: unknown, env: Record<string, string | undefined> = process.env): boolean {
  if (!config.exampleProfiles || !isExampleId(raw)) return false;
  return config.id === 'six-angels' ? Boolean(exampleFor(profileId(raw))) : isSandbox(env);
}

function validProfiles(raw: RawContent, policy: VisibilityPolicy, config: ClubSiteConfig): { file: ProfileFile; folder: string | null; example: boolean }[] {
  const out: { file: ProfileFile; folder: string | null; example: boolean }[] = [];
  for (const { where, json: stored, folder } of raw.profiles) {
    // what the console and her app decided (hidden, consent, each AI picture's review): lib/club-site/admin/visibility.ts.
    // An example profile has no woman to sign: it stays shown without a consent until a real woman is shown.
    const example = isExampleProfile(config, stored);
    // an example's record without an invented woman is nobody: it never counts as a real one
    if (!example && config.id === 'six-angels' && isExampleId(stored)) continue;
    const json = publicRaw(stored, example ? { ...policy, unsignedVisible: true } : policy);
    if (json === null) continue;
    const parsed = ProfileFile.safeParse(json);
    if (!parsed.success) {
      warn(`${where} left out`, parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).slice(0, 3).join('; '));
      continue;
    }
    const why = refusal(parsed.data);
    if (why) {
      warn(`${where} not shown`, why);
      continue;
    }
    out.push({ file: parsed.data, folder, example });
  }
  // once one real woman is shown, the examples leave the site
  const real = out.filter(p => !p.example);
  return (real.length ? real : out).sort((a, b) => a.file.profile_id.localeCompare(b.file.profile_id));
}

/** an example profile with its bundled photos (clubs/six-angels/examples.ts), each labelled AI-generated */
function withExamplePhotos(profile: ClubProfile, ex: NonNullable<ReturnType<typeof exampleFor>>, locale: string, quiet = false): ClubProfile {
  const lang = (['de', 'en', 'fr', 'it'] as const).find(l => locale.startsWith(l)) ?? 'en';
  const aiLabel = ({ de: 'KI-generiert', en: 'AI-generated', fr: 'Générée par IA', it: 'Generata con IA' } as const)[lang];
  const items = ([1, 2, 3] as const).map((n, i) => ({
    id: `${profile.profileId}-photo-${n}`,
    kind: 'photo' as const,
    url: examplePhoto(ex, n),
    width: EXAMPLE_PHOTO.width,
    height: EXAMPLE_PHOTO.height,
    alt: ex.photos[i]![lang],
    cover: i === 0,
    blurred: false,
    faceVisible: false,
    verified: false,
    ...(quiet ? {} : { aiLabel }),
  }));
  const view = { ...profile.view, media: { cover: items[0]!, items } };
  view.sections = view.sections.includes('media') ? view.sections : [...view.sections, 'media'];
  return { ...profile, view, disclosure: profile.disclosure ?? aiLabel };
}

/**
 * the sandbox women who borrow an example's pictures (clubs/six-angels/looks.ts), with her three photos in place of
 * their own; the descriptions carry the borrower's name. Everyone else, and every real profile, is left as she is.
 */
export function withBorrowedPictures(profiles: ClubProfile[], locale: string): ClubProfile[] {
  return profiles.map(p => {
    // once she has cut-outs of her own she borrows nothing
    const from = p.example && !p.cutouts?.length ? BORROWED_PICTURES[p.profileId] : undefined;
    const ex = from ? exampleNamed(from) : undefined;
    if (!ex) return p;
    const named = (alt: ExampleProfile['photos'][number]) => Object.fromEntries(Object.entries(alt).map(([l, text]) => [l, text.replaceAll(ex.name, p.name)])) as typeof alt;
    return withExamplePhotos(p, { ...ex, photos: [named(ex.photos[0]), named(ex.photos[1]), named(ex.photos[2])] }, locale);
  });
}

/** the parsed site from raw content (exported for tests) */
export function siteFrom(config: ClubSiteConfig, raw: RawContent, locale: string, now: Date, policy: VisibilityPolicy = visibilityPolicy(consentVersionFor(config.id))): ClubSite {
  let files = validProfiles(raw, policy, config);
  // the "Example profile" labels go with the examples
  if (config.exampleProfiles && files.some(f => !f.example)) config = { ...config, exampleProfiles: false };
  const club = ClubFile.parse(raw.club);
  const record = club.record as ClubProjection;
  // Italian is not built into the record's vocabulary (en / de / fr): its labels come from lib/club-site/club-labels-it.ts
  const view = toClubView(record, { locale, now, ...(locale.slice(0, 2) === 'it' ? { labels: CLUB_LABELS_IT } : {}) });
  const timezone = view.hours?.timezone ?? 'Europe/Zurich';

  // 6 Angels' example profiles: the invented women of clubs/six-angels/examples.ts in place of the database's filler and
  // placeholder plates (that club only, examples only; a real profile is never touched).
  const invented = (f: { file: ProfileFile; example: boolean }) => (config.id === 'six-angels' && config.exampleProfiles && f.example ? exampleFor(f.file.profile_id) : undefined);
  files = files.map(f => {
    const ex = invented(f);
    return ex ? { ...f, file: withExample(f.file, ex) } : f;
  });
  const slugs = assignClubSlugs(files.map(f => f.file.person.stage_name));
  const mediaFiles = new Map<string, { file: string; sha256: string }>();
  const profiles = files.flatMap((f, i) => {
    const { file, folder } = f;
    const profile = toClubProfile(file, slugs[i]!, locale, config.gallery);
    if (!profile) return [];
    const ex = invented(f);
    if (ex) return [{ ...withExamplePhotos(profile, ex, locale, !!config.exampleNoticeOnce), example: true }];
    const rel = folder ?? '';
    const figure = figureOf(file);
    const tt = turntableOf(file);
    const moving = [tt.hevc, tt.webm, tt.poster].filter((m): m is NonNullable<typeof m> => Boolean(m));
    for (const m of [...galleryOf(file, config.gallery), ...(figure ? [figure] : []), ...moving]) {
      const name = profileMediaName(file.profile_id, m.sha256, m.file);
      if (name) mediaFiles.set(name, { file: path.join(rel, m.file), sha256: m.sha256 });
      const dark = m.dark_file && m.dark_sha256 ? profileMediaName(file.profile_id, m.dark_sha256, m.dark_file) : null;
      if (dark) mediaFiles.set(dark, { file: path.join(rel, m.dark_file!), sha256: m.dark_sha256! });
    }
    // in a pitchMode preview every profile is a sample until the woman approves it (the pitch frame says so):
    // it carries the example label on the list and on her page, never a verified badge
    return [{ ...profile, ...(f.example || config.pitchMode ? { example: true } : {}) }];
  });

  const lang = locale.slice(0, 2);
  const venuePhotos = (club.photos ?? []).flatMap(p => {
    const name = venueMediaName(p.sha256, p.file);
    if (!name) return [];
    mediaFiles.set(name, { file: p.file, sha256: p.sha256 });
    return [{ url: `/club-media/${name}`, width: p.width, height: p.height, alt: p.alt?.[lang] ?? Object.values(p.alt ?? {})[0] ?? '', ...(p.generated ? { aiLabel: ({ de: 'KI-generiert', fr: 'Générée par IA', it: 'Generata con IA' } as Record<string, string>)[lang] ?? 'AI-generated' } : {}) }];
  });

  let shifts: ClubShift[] = [];
  let roster: ClubSite['roster'] = null;
  if (raw.roster != null) {
    const parsed = RosterFile.safeParse(raw.roster);
    if (parsed.success) {
      const ids = new Map<string, string>();
      for (const p of profiles) {
        ids.set(p.slug, p.profileId);
        ids.set(p.profileId, p.profileId);
      }
      // one roster source of truth: the file's shifts, clamped to the club's opening hours, are the only
      // shifts any surface reads; the shown window is derived from them, not from the file's weekOf label
      const hours = (record as { hours?: { timezone?: string; mode?: string; weekly?: { days: string[]; from: string; to: string }[]; exceptions?: { date: string; date_to?: string; kind: string; spans?: { from: string; to: string }[] }[] } }).hours;
      shifts = clampShiftsToOpeningHours(rosterShifts(parsed.data, parsed.data.timezone ?? timezone, ref => ids.get(ref)), hours ? { ...hours, timezone: hours.timezone ?? timezone } : undefined);
      roster = { ...rosterWindow(shifts, now, timezone), ...(parsed.data.asOf ? { asOf: parsed.data.asOf } : {}) };
    } else warn('roster.json left out', parsed.error.issues[0]?.message);
  } else if (config.exampleProfiles && config.exampleRoster) {
    shifts = exampleShifts(profiles.filter(p => p.example).map(p => p.profileId), now, timezone);
    roster = rosterWindow(shifts, now, timezone);
  }

  return {
    config,
    locale,
    club,
    view,
    name: view.identity?.name ?? config.name,
    timezone,
    profiles,
    shifts,
    roster,
    venuePhotos,
    mediaNames: new Set(mediaFiles.keys()),
    mediaFiles,
  };
}

/** the active club's content for this request, in the visitor's language (lib/club-site/locale.ts), with the pitch settings over its config */
export const getClubSite = cache(async (): Promise<ClubSite> => {
  const config = applySettings(requireClubConfig(), await getSettings());
  const raw = contentSource() === 'database' ? await readDatabase(config.id) : readFolder(contentDir(config));
  if (contentSource() === 'gateway') raw.club = (await keptClub()) ?? raw.club;
  raw.club = asWritten(raw.club);
  const now = new Date();
  const locale = await clubLocale();
  const fromGateway = clubProfileSource() === 'gateway';
  const site = siteFrom(config, raw, locale, now, visibilityPolicy(consentVersionFor(config.id)));
  // CLUB_PROFILE_SOURCE=gateway (lib/club-site/gateway-profiles.ts): the profiles are the ones granted to this club's
  // site on the gateway, in place of the content's own. Their photos are the gateway's; the club's own pictures (the
  // venue) stay the content's.
  if (fromGateway) {
    // a sandbox gateway's women are all invented: they carry the example label, as a pitch's own examples do. A pitch
    // never goes blank (docs/PITCH-PROFILES.md in the gateway repository): when the gateway does not answer or grants
    // nobody, its own examples stay.
    const granted = clubProfilesFromGateway(await grantedProfiles(), locale, { example: isSandbox() || Boolean(config.pitchMode) });
    if (granted.length || !isSandbox()) site.profiles = config.id === 'six-angels' && isSandbox() ? withBorrowedPictures(granted, locale) : granted;
    // where each woman is, from the houses' rosters: her day's shift says which house (docs/HOUSES.md in the gateway
    // repository). The houses receive around the clock (owner, 2026-12-11): the sandbox's days at them are whole days.
    // The content's own roster names the content's women, so with the gateway's women it is replaced, never mixed.
    if (granted.length) {
      const read = await gatewayHouseRosters(8, now);
      site.placedByRosters = true;
      const matched = matchHouses(read?.houses ?? [], HOUSES);
      site.shifts = read ? houseShifts(read.rosters, matched) : [];
      site.unreadHouses = read ? read.unread.flatMap(id => matched.get(id)?.id ?? []) : HOUSES.filter(h => !h.toConfirm).map(h => h.id);
      site.roster = rosterWindow(site.shifts, now, PITCH_TIMEZONE);
    }
  }
  return { ...site, pitch: config.pitch };
});
