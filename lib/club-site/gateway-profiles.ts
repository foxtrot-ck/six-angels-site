// A club site that shows profiles from a gateway (CLUB_PROFILE_SOURCE=gateway): the club's site is one of the gateway's
// directories (DIRECTORY_ID, DIRECTORY_TOKEN, GATEWAY_URL), and shows the profiles the workers have granted to it, as
// any directory does (lib/club-site/gateway.ts through @f-ck/sitekit: each one fetched, its signature checked, its grant confirmed). The
// same profile can then be on the directory and on the club's site at once, each in its own dress, and the worker
// withdraws it from either on her own.
//
// The realm goes with it (lib/realm.ts): a pitch site (sandbox) only takes a sandbox gateway's answers, a live club
// site only a live gateway's.
//
// Pure: a granted profile as the club's pages want it. What a visitor of a club site sees is the public audience of
// the projection: nobody is signed in there.
import type { DirectoryProfile } from '@/lib/directory/types';
import { toProfileView } from '@/lib/directory/profile-view';
import { addDays, startOfWeek, wallClock } from '@/lib/directory/roster-view';
import type { RosterFile } from './content-schema';
import { assignClubSlugs, type ClubProfile } from './profile-adapter';

export type ClubProfileSource = 'content' | 'gateway';

/** where this club deployment's profiles come from: its own content (the default) or a gateway */
export function clubProfileSource(env: Record<string, string | undefined> = process.env): ClubProfileSource {
  return env.CLUB_PROFILE_SOURCE?.trim() === 'gateway' ? 'gateway' : 'content';
}

/** one granted profile for the club's pages, or null when it has no name to show. `slug` is the club's own
 *  address for her (from her stage name, made unique by clubProfilesFromGateway); the gateway's address
 *  (amara-geneve, mia-bern — it names another city and contradicts the houses) is kept as legacySlug so the
 *  old address redirects instead of breaking. `example`: the profile is an invented one (every profile of a
 *  sandbox gateway, docs/PITCH-PROFILES.md) and carries the "Example profile" label, as a pitch's own examples do. */
export function clubProfileFromGateway(profile: DirectoryProfile, locale: string, slugOrOpts?: string | { example?: boolean }, opts: { example?: boolean } = {}): ClubProfile | null {
  const slug = typeof slugOrOpts === 'string' ? slugOrOpts : undefined;
  const example = (typeof slugOrOpts === 'object' ? slugOrOpts.example : undefined) ?? opts.example;
  const view = toProfileView(profile.public, { locale });
  const identity = view.identity;
  if (!identity?.name?.trim()) return null;
  const own = slug ?? profile.slug;
  const copyLocale = identity.copyLocale && identity.copyLocale.slice(0, 2).toLowerCase() !== locale.slice(0, 2).toLowerCase() ? identity.copyLocale : undefined;
  return {
    profileId: profile.profileId,
    slug: own,
    ...(own !== profile.slug ? { legacySlug: profile.slug } : {}),
    ...(copyLocale ? { copyLocale } : {}),
    name: identity.name.trim(),
    view: { ...view, identity },
    // her show_shifts_publicly switch, carried by the view (default true): false keeps her out of every
    // derived shift below, and the view already withholds her schedule, so no surface shows bookable times
    shiftsPublic: view.availability?.shiftsPublic ?? true,
    rates: [],
    ...(example ? { example: true } : {}),
  };
}

/** the granted profiles for the club's pages, by name. Slugs are assigned in profile-id order (never a
 *  locale-sorted order), so her address is the same in every language. */
export function clubProfilesFromGateway(profiles: DirectoryProfile[], locale: string, opts: { example?: boolean } = {}): ClubProfile[] {
  const named = profiles
    .map(p => ({ p, name: toProfileView(p.public, { locale }).identity?.name?.trim() }))
    .filter((x): x is { p: DirectoryProfile; name: string } => Boolean(x.name))
    .sort((a, b) => a.p.profileId.localeCompare(b.p.profileId));
  const slugs = assignClubSlugs(named.map(x => x.name));
  return named
    .flatMap((x, i) => clubProfileFromGateway(x.p, locale, slugs[i], opts) ?? [])
    .sort((a, b) => a.name.localeCompare(b.name, locale) || a.profileId.localeCompare(b.profileId));
}

/** the profiles whose shifts may be announced: everyone except a worker who hid hers (shiftsPublic false) */
export const announceableProfileIds = (profiles: ClubProfile[]): string[] =>
  profiles.filter(p => p.shiftsPublic !== false).map(p => p.profileId);

/**
 * A house that receives around the clock: everyone it shows is in, every day (6 Angels' pitch, the owner,
 * 2026-12-11). A roster file like the club's own, so the pages read it the same way. Each shift is a full-day
 * placeholder (00:00–00:00): the pages render it as "in today · hours to be confirmed", never as real hours
 * (lib/club-site/roster.ts isFullDayShift). The window runs from last Monday through the Sunday after next, so
 * the counts and the week roster stay stable across midnight and week edges and always include the coming
 * weekend (ship-tonight fix pack: "in today" flipped 6→0→6 and the roster skipped 26/27 Dec).
 */
export function aroundTheClock(profileIds: string[], now: Date, timezone: string): RosterFile {
  const weekOf = startOfWeek(wallClock(now, timezone).date);
  const from = addDays(weekOf, -7);
  return {
    timezone,
    weekOf,
    shifts: profileIds.flatMap(profile => Array.from({ length: 21 }, (_, d) => ({ profile, start: `${addDays(from, d)}T00:00`, end: `${addDays(from, d + 1)}T00:00` }))),
  };
}
