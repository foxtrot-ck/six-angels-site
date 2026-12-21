// Who is at which house, from the gateway (docs/HOUSES.md in the gateway repository): this site's houses are the venues
// its directory may roster at (GET /api/v1/directory/houses), and each house's roster says who is there on a day.
// Where she is is her day's shift, never her profile. The site keeps its own picture of each house (its town, map
// point, photos, words, `clubs/<id>/houses.ts`); a gateway house is matched to it by town.
//
// Pure: content.ts reads the gateway and hands the answers in; the tests feed them directly.
import type { DirectoryHouse, ClubRoster } from '@f-ck/sitekit';
import { addDays, localDayRange, wallClock } from '@/lib/directory/roster-view';
import type { ClubShift } from './roster';

/** a town as compared: lower case, no accents, no canton suffix ("Wohlen AG" → "wohlen"), "Zürich-Seebach" kept whole */
export const townKey = (town: string) =>
  town.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+(ag|zh|be|lu|sg|sz|zg|bs|bl|ge|vd|ti)$/, '').trim();

/**
 * The site's own house for each gateway house (by its venue's club_id): the same town, or the same district (a town
 * like "Zürich-Seebach" written as city "Zürich", district "Seebach"). A gateway house that matches none is left out:
 * the site does not show a house it has no picture of.
 */
export function matchHouses<H extends { id: string; town: string }>(gateway: readonly DirectoryHouse[], own: readonly H[]): Map<string, H> {
  const byTown = new Map(own.map(h => [townKey(h.town), h]));
  const out = new Map<string, H>();
  for (const g of gateway) {
    const candidates = [g.city && g.district ? `${g.city}-${g.district}` : null, g.city, g.district].filter((x): x is string => !!x);
    const hit = candidates.map(c => byTown.get(townKey(c))).find(Boolean);
    if (hit && ![...out.values()].includes(hit)) out.set(g.club_id, hit);
  }
  return out;
}

/** every house's shifts as the site's shifts, each with the site's own house id (unknown houses dropped) */
export function houseShifts(rosters: readonly Pick<ClubRoster, 'club_id' | 'shifts'>[], houses: ReadonlyMap<string, { id: string }>): ClubShift[] {
  const out: ClubShift[] = [];
  for (const r of rosters) {
    for (const s of r.shifts) {
      // the house is the venue whose roster this is (each shift also names it)
      const house = houses.get(s.club_id ?? r.club_id);
      if (house) out.push({ profileId: s.profile_id, start: new Date(s.starts_at), end: new Date(s.ends_at), houseId: house.id });
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** where each woman is today: the house of her shift that is on now, else her next one today (the site's day, `today`) */
export function housesToday(shifts: readonly ClubShift[], now: Date, endOfDay: Date): Map<string, string> {
  const out = new Map<string, string>();
  const today = shifts.filter(s => s.houseId && s.end > now && s.start < endOfDay);
  for (const s of today.filter(s => s.start <= now)) out.set(s.profileId, s.houseId!);
  for (const s of today) if (!out.has(s.profileId)) out.set(s.profileId, s.houseId!);
  return out;
}

export interface HouseDay {
  /** YYYY-MM-DD, the site's day */
  date: string;
  /** where each woman is that day: profile id → the site's own house id */
  at: Map<string, string>;
}

/**
 * Where each woman is on each of the coming days, today first. Today as `housesToday`; a later day by the first shift
 * that starts on it, so a night that runs over midnight does not put her at yesterday's house. `houseOf` gives the
 * house of a shift that names none (the site's own content, where each woman has one house); without it such a shift
 * places nobody.
 */
export function houseDays(shifts: readonly ClubShift[], now: Date, timeZone: string, days: number, houseOf?: (profileId: string) => string | undefined): HouseDay[] {
  const placed = shifts
    .flatMap(s => {
      const houseId = s.houseId ?? houseOf?.(s.profileId);
      return houseId ? [{ ...s, houseId }] : [];
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const today = wallClock(now, timeZone).date;
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i);
    const [start, end] = localDayRange(date, timeZone);
    if (i === 0) return { date, at: housesToday(placed, now, end) };
    const at = new Map<string, string>();
    for (const s of placed) if (s.start >= start && s.start < end && !at.has(s.profileId)) at.set(s.profileId, s.houseId);
    return { date, at };
  });
}
