// A club site that shows profiles from a gateway (CLUB_PROFILE_SOURCE=gateway): the club's site is one of the gateway's
// directories (DIRECTORY_ID, DIRECTORY_TOKEN, GATEWAY_URL), and shows the profiles the workers have granted to it, as
// any directory does (lib/club-site/gateway.ts through @f-ck/lubekit: each one fetched, its signature checked, its grant confirmed). The
// same profile can then be on the directory and on the club's site at once, each in its own dress, and the worker
// withdraws it from either on her own.
//
// The realm goes with it (lib/realm.ts): a pitch site (sandbox) only takes a sandbox gateway's answers, a live club
// site only a live gateway's.
//
// Pure: a granted profile as the club's pages want it. What a visitor of a club site sees is the public audience of
// the projection: nobody is signed in there.
import type { DirectoryProfile } from '@/lib/directory/types';
import { type ProfileMedia, type ProfileView as DirectoryView, toProfileView } from '@/lib/directory/profile-view';
import { addDays, startOfWeek, wallClock } from '@/lib/directory/roster-view';
import type { RosterFile } from './content-schema';
import { aiLabelFor, type ClubProfile } from './profile-adapter';

export type ClubProfileSource = 'content' | 'gateway';

/** where this club deployment's profiles come from: its own content (the default) or a gateway */
export function clubProfileSource(env: Record<string, string | undefined> = process.env): ClubProfileSource {
  return env.CLUB_PROFILE_SOURCE?.trim() === 'gateway' ? 'gateway' : 'content';
}

/**
 * one granted profile for the club's pages, or null when it has no name to show. `example`: the profile is an
 * invented one (every profile of a sandbox gateway, docs/PITCH-PROFILES.md) and carries the "Example profile" label,
 * as a pitch's own examples do.
 */
export function clubProfileFromGateway(profile: DirectoryProfile, locale: string, opts: { example?: boolean } = {}): ClubProfile | null {
  const view = toProfileView(profile.public, { locale, clips: true });
  const identity = view.identity;
  if (!identity?.name?.trim()) return null;
  const { media, wide } = splitWide(view.media);
  const { photos, cutouts } = splitCutouts(media, profile.cutouts, opts.example ? aiLabelFor(locale) : undefined);
  return {
    profileId: profile.profileId, slug: profile.slug, name: identity.name.trim(), view: { ...view, identity, media: photos }, rates: [],
    ...(opts.example ? { example: true } : {}),
    ...(cutouts.length ? { cutouts, figure: cutouts[0] } : {}),
    ...(Object.keys(wide).length ? { wide } : {}),
  };
}

type Media = DirectoryView['media'];

/**
 * A photo can have a wide version for computers: the landscape picture right after an upright one, with the same
 * description and the same AI label (the directory's scripts/swap-photos.mjs saves them so). It is the same photo, so it is taken out of her
 * photos here and kept by the upright one's id; only her page asks for it (evening/from-club.ts).
 */
function splitWide(media: Media): { media: Media; wide: Record<string, string> } {
  const wide: Record<string, string> = {};
  const isPhoto = (m: ProfileMedia) => m.kind === 'photo' && !m.blurred && !!m.width && !!m.height;
  const items = media?.items.filter((m, i, all) => {
    const before = all[i - 1];
    if (!before || !isPhoto(m) || !isPhoto(before) || m.cover) return true;
    if (m.width! <= m.height! || before.width! >= before.height! || !m.alt || m.alt !== before.alt || m.aiLabel !== before.aiLabel) return true;
    wide[before.id] = m.url;
    return false;
  });
  return { media: media && items ? { ...media, items } : media, wide };
}

/**
 * Her pictures without a background (the gateway cuts them to her outline and names their ids) are the looks she stands
 * in, her cover first; the others are her photos. With nothing but cut-outs they are her photos too, so that no page is
 * left without a picture of her. `aiLabel`: an invented woman's are always labelled.
 */
function splitCutouts(media: Media, ids: readonly string[] | undefined, aiLabel: string | undefined): { photos: Media; cutouts: ProfileMedia[] } {
  const isCutout = (m: ProfileMedia) => !!ids?.includes(m.id) && m.kind === 'photo' && !m.blurred;
  const cutouts = (media?.items.filter(isCutout) ?? [])
    .sort((a, b) => Number(b.cover) - Number(a.cover))
    .map(m => (m.aiLabel || !aiLabel ? m : { ...m, aiLabel }));
  if (!media || !cutouts.length) return { photos: media, cutouts };
  const items = media.items.filter(m => !isCutout(m));
  if (!items.some(m => m.kind === 'photo')) return { photos: { ...media, items: [...cutouts, ...items], cover: cutouts[0] }, cutouts };
  return { photos: { ...media, items, cover: items.find(m => m.cover) ?? items.find(m => m.kind === 'photo') }, cutouts };
}

/** the granted profiles for the club's pages, by name */
export function clubProfilesFromGateway(profiles: DirectoryProfile[], locale: string, opts: { example?: boolean } = {}): ClubProfile[] {
  return profiles
    .flatMap(p => clubProfileFromGateway(p, locale, opts) ?? [])
    .sort((a, b) => a.name.localeCompare(b.name, locale) || a.profileId.localeCompare(b.profileId));
}

/**
 * A house that receives around the clock: everyone it shows is in, every day of the current week (6 Angels' pitch,
 * the owner, 2026-12-11). A roster file like the club's own, so the pages read it the same way.
 */
export function aroundTheClock(profileIds: string[], now: Date, timezone: string): RosterFile {
  const weekOf = startOfWeek(wallClock(now, timezone).date);
  return {
    timezone,
    weekOf,
    shifts: profileIds.flatMap(profile => Array.from({ length: 7 }, (_, d) => ({ profile, start: `${addDays(weekOf, d)}T00:00`, end: `${addDays(weekOf, d + 1)}T00:00` }))),
  };
}
