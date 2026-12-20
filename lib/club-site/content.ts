// Reads the active club's content (README "Club sites"; formats in lib/club-site/content-schema.ts) from one of two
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
// The reader selects the three kinds it shows, so the apps' own rows (the copies kept for Undo) never load on a public
// request; and it applies what the apps decided (lib/club-site/admin/visibility.ts) before parsing a profile.
// CLUB_CONTENT_SOURCE=folder|database overrides the default. Read per request (small; a re-upload before a meeting
// shows at once). An entry that does not parse is left out with a warning naming it, never its content. Server-only.
import 'server-only';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { toClubView, type ClubProjection, type ClubView } from '@/lib/directory/club-view';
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
import { EXAMPLE_PHOTO, exampleFor, examplePhoto, withExample } from '../../clubs/six-angels/examples';
import { PITCH_PROFILES } from '../../clubs/six-angels/pitch-roster';
import { grantedProfiles } from './gateway';
import { isSandbox } from '@/lib/realm';
import { aroundTheClock, clubProfileSource, clubProfilesFromGateway } from './gateway-profiles';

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
  /** the roster window derived from the clamped shifts (lib/club-site/roster.ts rosterWindow): its label always matches the days shown */
  roster: (RosterWindow & { asOf?: string }) | null;
  venuePhotos: VenuePhotoView[];
  /** every media name a page may show: the media route serves nothing else */
  mediaNames: Set<string>;
  /** media name → the file inside the content folder (the local folder store) */
  mediaFiles: Map<string, { file: string; sha256: string }>;
  /** the pitch settings that are not config (lib/club-site/settings.ts); set by getClubSite */
  pitch?: AppliedConfig['pitch'];
  /** this render is the pitch sandbox deployment (pitchSandboxOn): the pitch roster is shown, example profiles and
   *  their photos are skipped, house assignments are never guessed, and the pitch disclosure renders in the footer */
  pitchSandbox?: boolean;
}

/** the pitch sandbox switch, per deployment, default off: the Six Angels pitch roster (clubs/six-angels/
 *  pitch-roster.ts) is shown only when CLUB_PITCH_SANDBOX is explicitly "on" — a build without it can never show
 *  pitch profiles as operational club content (the adapter's refusal() enforces the same line per profile) */
export const pitchSandboxOn = (config: ClubSiteConfig, env: Record<string, string | undefined> = process.env): boolean =>
  config.id === 'six-angels' && env.CLUB_PITCH_SANDBOX === 'on';

/** the footer pitch/example disclosure renders: in the pitch sandbox always (the pitch disclosure), else the
 *  example-profiles notice-once rule. siteFrom turns exampleProfiles off once real women show, which would hide
 *  the disclosure exactly when the pitch roster replaces the examples — hence the pitchSandbox arm. */
export const pitchDisclosureOn = (site: ClubSite): boolean =>
  Boolean(site.pitchSandbox) || Boolean(site.config.exampleProfiles && site.config.exampleNoticeOnce);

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

/** an invented example profile of a pitch (config `exampleProfiles`): its id ends in "-example-N" */
export const isExampleProfile = (config: ClubSiteConfig, raw: unknown) =>
  Boolean(config.exampleProfiles) && /-example-\d+$/.test(String((raw as { profile_id?: unknown } | null)?.profile_id ?? ''));

function validProfiles(raw: RawContent, policy: VisibilityPolicy, config: ClubSiteConfig, pitchSandbox = false): { file: ProfileFile; folder: string | null; example: boolean }[] {
  const out: { file: ProfileFile; folder: string | null; example: boolean }[] = [];
  for (const { where, json: stored, folder } of raw.profiles) {
    // what the console and her app decided (hidden, consent, each AI picture's review): lib/club-site/admin/visibility.ts.
    // An example profile has no woman to sign: it stays shown without a consent until a real woman is shown.
    const example = isExampleProfile(config, stored);
    // the pitch sandbox shows the pitch roster only: invented example profiles (and their bundled photos) are skipped
    if (pitchSandbox && example) continue;
    // a pitch sandbox profile is shown under the venue's pitch permission in a private preview, never under a
    // worker consent record: like an example it needs no signed consent to be visible here (and only here —
    // refusal() below refuses it outside the sandbox)
    const pitch = pitchSandbox && (stored as { consent?: { sandbox_only?: unknown } } | null)?.consent?.sandbox_only === true;
    const json = publicRaw(stored, example || pitch ? { ...policy, unsignedVisible: true } : policy);
    if (json === null) continue;
    const parsed = ProfileFile.safeParse(json);
    if (!parsed.success) {
      warn(`${where} left out`, parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).slice(0, 3).join('; '));
      continue;
    }
    const why = refusal(parsed.data, { pitchSandbox });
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

/** the parsed site from raw content (exported for tests). `opts.pitchSandbox`: render the pitch sandbox
 *  deployment (pitchSandboxOn) — pitch roster admitted, examples skipped, pitch disclosure on. Default off. */
export function siteFrom(config: ClubSiteConfig, raw: RawContent, locale: string, now: Date, policy: VisibilityPolicy = visibilityPolicy(consentVersionFor(config.id)), opts?: { pitchSandbox?: boolean }): ClubSite {
  const pitchSandbox = Boolean(opts?.pitchSandbox);
  let files = validProfiles(raw, policy, config, pitchSandbox);
  // the "Example profile" labels go with the examples
  if (config.exampleProfiles && files.some(f => !f.example)) config = { ...config, exampleProfiles: false };
  const club = ClubFile.parse(raw.club);
  const record = club.record as ClubProjection;
  // Italian is not built into the record's vocabulary (en / de / fr): its labels come from lib/club-site/club-labels-it.ts
  const view = toClubView(record, { locale, now, ...(locale.slice(0, 2) === 'it' ? { labels: CLUB_LABELS_IT } : {}) });
  const timezone = view.hours?.timezone ?? 'Europe/Zurich';

  // 6 Angels' example profiles: the invented women of clubs/six-angels/examples.ts in place of the database's filler and
  // placeholder plates (that club only, examples only; a real profile is never touched). Never in the pitch sandbox:
  // pitch profiles keep their typographic monogram, no example photo is ever substituted for a pitch profile.
  const invented = (f: { file: ProfileFile; example: boolean }) => (!pitchSandbox && config.id === 'six-angels' && config.exampleProfiles && f.example ? exampleFor(f.file.profile_id) : undefined);
  files = files.map(f => {
    const ex = invented(f);
    return ex ? { ...f, file: withExample(f.file, ex) } : f;
  });
  const slugs = assignClubSlugs(files.map(f => f.file.person.stage_name));
  const mediaFiles = new Map<string, { file: string; sha256: string }>();
  const profiles = files.flatMap((f, i) => {
    const { file, folder } = f;
    const profile = toClubProfile(file, slugs[i]!, locale, config.gallery, { pitchSandbox });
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
    ...(pitchSandbox ? { pitchSandbox: true } : {}),
  };
}

/** the active club's content for this request, in the visitor's language (lib/club-site/locale.ts), with the pitch settings over its config */
export const getClubSite = cache(async (): Promise<ClubSite> => {
  const config = applySettings(requireClubConfig(), await getSettings());
  const raw = contentSource() === 'database' ? await readDatabase(config.id) : readFolder(contentDir(config));
  const now = new Date();
  const locale = await clubLocale();
  const fromGateway = clubProfileSource() === 'gateway';
  // PITCH SANDBOX (2026-12-11): the Six Angels pitch deployment shows the current-roster pitch profiles
  // (clubs/six-angels/pitch-roster.ts, isolated pitch store, typographic monograms, no likeness images) instead
  // of the invented examples. Pitch content never enters operational records; remove this block and that file to
  // end the pitch. Two locks, both required: the sandbox realm (lib/realm.ts — a live deployment never reads it)
  // and the per-deployment switch (pitchSandboxOn: CLUB_PITCH_SANDBOX=on, default off). refusal() refuses
  // sandbox_only profiles outside the pitch sandbox regardless, so pitch profiles can never render as operational
  // club content. A pitch that reads its profiles from the sandbox gateway (below) does not read the roster file.
  const pitchSandbox = pitchSandboxOn(config) && isSandbox();
  if (pitchSandbox && !fromGateway) {
    raw.profiles = PITCH_PROFILES.map(json => ({ where: `pitch ${json.profile_id}`, json, folder: null }));
    // The houses receive around the clock (owner, 2026-12-11): every pitch profile is in, every day of this week.
    raw.roster = aroundTheClock(PITCH_PROFILES.map(p => p.profile_id), now, PITCH_TIMEZONE);
  }
  const site = siteFrom(config, raw, locale, now, visibilityPolicy(consentVersionFor(config.id)), { pitchSandbox });
  // CLUB_PROFILE_SOURCE=gateway (lib/club-site/gateway-profiles.ts): the profiles are the ones granted to this club's
  // site on the gateway, in place of the content's own. Their photos are the gateway's; the club's own pictures (the
  // venue) stay the content's.
  if (fromGateway) {
    site.profiles = clubProfilesFromGateway(await grantedProfiles(), locale);
    if (pitchSandbox) {
      const roster = aroundTheClock(site.profiles.map(p => p.profileId), now, PITCH_TIMEZONE);
      site.shifts = rosterShifts(roster, PITCH_TIMEZONE, ref => ref);
      site.roster = rosterWindow(site.shifts, now, PITCH_TIMEZONE);
    }
  }
  return { ...site, pitch: config.pitch };
});
