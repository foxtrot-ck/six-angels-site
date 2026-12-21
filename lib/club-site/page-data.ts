// What every club page needs from the content: the club, each girl with her roster line, the address and the
// directions link. Server-only (reads the content through getClubSite).
import 'server-only';
import { getClubSite, type ClubSite } from './content';
import { directionsHref, isPlaceholderText } from './contact';
import type { ClubProfile } from './profile-adapter';
import { isInToday, rosterLine, type RosterLine } from './roster';

export interface ClubPageData {
  site: ClubSite;
  locale: string;
  now: Date;
  girls: { profile: ClubProfile; line: RosterLine | null }[];
  address?: string;
  directions: string | null;
}

export async function clubPageData(now = new Date()): Promise<ClubPageData> {
  const site = await getClubSite();
  // hidden shifts (shiftsPublic false) show no line at all: no derived shift reaches site.shifts for her, and
  // her "usually in" fallback is not offered either
  const girls = site.profiles.map(profile => ({ profile, line: rosterLine(site.shifts, profile.profileId, now, site.timezone, profile.shiftsPublic === false ? undefined : profile.usual) }));
  const loc = site.view.location;
  const rawAddress = loc?.lines.slice(0, 2).join(', ') || undefined;
  const address = rawAddress && !isPlaceholderText(rawAddress) ? rawAddress : undefined;
  return { site, locale: site.locale, now, girls, address, directions: directionsHref({ lat: loc?.geo?.lat, lon: loc?.geo?.lon, address }) };
}

/** who is in today, in order: in now first, then by start; the rest by their next shift, then by name */
export function orderGirls(girls: ClubPageData['girls']): { today: ClubPageData['girls']; rest: ClubPageData['girls'] } {
  const rank = (l: RosterLine | null) => (l?.kind === 'now' || l?.kind === 'today' ? 0 : l?.kind === 'later' ? 1 : l?.kind === 'next' ? 2 : 3);
  const key = (l: RosterLine | null) => (l?.kind === 'later' ? l.from : l?.kind === 'next' ? l.date : '');
  const sorted = [...girls].sort((a, b) => rank(a.line) - rank(b.line) || key(a.line).localeCompare(key(b.line)) || a.profile.name.localeCompare(b.profile.name));
  return { today: sorted.filter(g => isInToday(g.line)), rest: sorted.filter(g => !isInToday(g.line)) };
}
