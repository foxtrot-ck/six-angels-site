// 6 Angels' eight houses (docs/six-angels-houses-concept.md). The towns are the club's `locations` (clubs/six-angels/
// content/club.json); the page's facts per house (hours, transport, rooms) are not given yet, so the pages show them
// as "coming soon" and never invent them. The address is never on the site (the concept's rule).
// TODO(owner): per house: hours, transport and parking, the door in words, rooms; Zug is not on 6angels.ch yet.
import type { ClubProfile } from '@/lib/club-site/profile-adapter';
import type { ClubShift } from '@/lib/club-site/roster';
import { exampleFor } from './examples';

export interface House {
  id: string;
  /** the display name, as in club.json */
  town: string;
  /** Wohlen AG, which 6angels.ch itself calls the Girlshouse */
  girlshouse?: boolean;
  /** not on 6angels.ch: the owner has still to confirm Zug */
  toConfirm?: boolean;
  /** where the town's dot sits on the houses map (components/club-site/angels/houses-map.tsx: x 0–360, y 0–260).
   *  Approximate, the town's centre; never the flat itself */
  map: { x: number; y: number; label: 'left' | 'right' | 'below' };
  /** the room photo: a PLACEHOLDER from Unsplash (public/club-art/six-angels/CREDITS.md), never the real flat.
   *  TODO(owner): real photo */
  photo: { name: string; placeholder: true };
  /** the house's own facts, per page language; each one left out shows as "coming soon", never guessed.
   *  TODO(owner): hours, getting there, parking and the rooms, for every house */
  facts?: {
    /** this flat's hours ("Mo–So 10:00–24:00"); without them the club record's hours apply, when it has any */
    hours?: HouseText;
    transit?: HouseText;
    parking?: HouseText;
    rooms?: HouseText;
  };
}

export type HouseText = Partial<Record<'de' | 'en' | 'fr' | 'it', string>>;

/** a placeholder room photo of public/club-art/six-angels (800 and 1600 px wide) */
const ph = (name: string) => ({ name, placeholder: true as const });

// the map: lon 8.20–8.98 → x 0–360, lat 47.46–47.10 → y 0–260 (the towns, not addresses)
const MAP_FRAME = { west: 8.2, east: 8.98, north: 47.46, south: 47.1, width: 360, height: 260 };

/** a house's town centre as [longitude, latitude]: its place on the drawn map, back on the globe (the same one source,
 *  so the drawn map and the real one can never disagree; never the flat itself) */
export function houseLonLat(house: Pick<House, 'map'>): [number, number] {
  const f = MAP_FRAME;
  return [f.west + (house.map.x / f.width) * (f.east - f.west), f.north - (house.map.y / f.height) * (f.north - f.south)];
}

/** the frame of the drawn map as [[west, south], [east, north]]: the real map opens on the same view */
export const HOUSES_BOUNDS: [[number, number], [number, number]] = [
  [MAP_FRAME.west, MAP_FRAME.south],
  [MAP_FRAME.east, MAP_FRAME.north],
];
export const HOUSES: House[] = [
  { id: 'staefa', town: 'Stäfa', map: { x: 247, y: 150, label: 'right' }, photo: ph('room-a') },
  { id: 'waedenswil', town: 'Wädenswil', map: { x: 212, y: 170, label: 'left' }, photo: ph('room-b') },
  { id: 'zug', town: 'Zug', toConfirm: true, map: { x: 146, y: 212, label: 'left' }, photo: ph('room-c') },
  { id: 'wilen', town: 'Wilen bei Wollerau', map: { x: 252, y: 190, label: 'right' }, photo: ph('room-d') },
  { id: 'schindellegi', town: 'Schindellegi', map: { x: 236, y: 212, label: 'below' }, photo: ph('room-e') },
  { id: 'wohlen-ag', town: 'Wohlen AG', girlshouse: true, map: { x: 40, y: 79, label: 'below' }, photo: ph('room-f') },
  { id: 'schlieren', town: 'Schlieren', map: { x: 114, y: 46, label: 'left' }, photo: ph('room-g') },
  { id: 'zuerich-seebach', town: 'Zürich-Seebach', map: { x: 159, y: 27, label: 'right' }, photo: ph('room-h') },
];

/** the room photo at a width (800 or 1600 px) */
export const housePhotoSrc = (h: House, w: 800 | 1600 = 1600) => `/club-art/six-angels/${h.photo.name}-${w}.webp`;
export const housePhotoSrcSet = (h: House) => `${housePhotoSrc(h, 800)} 800w, ${housePhotoSrc(h, 1600)} 1600w`;
/** the landing's hero: a house's room photo (room-a, Stäfa's placeholder — CREDITS.md), not the old tropical
 *  stock shot. TODO(owner): real photo */
export const HERO_PHOTO = { src: '/club-art/six-angels/room-a-1600.webp', srcSet: '/club-art/six-angels/room-a-800.webp 800w, /club-art/six-angels/room-a-1600.webp 1600w', placeholder: true as const };

/** a house fact in the page language (German, then English, as written) */
export const houseText = (t: HouseText | undefined, locale: string) => (t ? (t[locale.slice(0, 2) as keyof HouseText] ?? t.de ?? t.en) : undefined);

export const houseById = (id: string) => HOUSES.find(h => h.id === id);

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** where the women who are the club's own receive, keyed by the first segment of her slug (the gateway's
 *  "mia-bern" is Mia): the club-confirmed assignments (Matthew, 2026-12-10). Kassy's house is Zug, which the
 *  owner has still to confirm — while Zug is `toConfirm` she stays unassigned like everyone unconfirmed. */
const RECEIVES_AT: Record<string, string> = { mia: 'waedenswil', pamela: 'staefa', kassy: 'zug' };

/** the houses that may receive anyone: a house still to confirm (Zug) gets no receivers, confirmed or spread */
export const OPEN_HOUSES: House[] = HOUSES.filter(h => !h.toConfirm);

const baseSlug = (slug: string) => slug.split('-')[0] ?? slug;

/** the club-confirmed house for a slug, or undefined while unconfirmed (or while her house is still to confirm) */
export function confirmedHouse(slug: string): House | undefined {
  const house = houseById(RECEIVES_AT[baseSlug(slug)] ?? '');
  return house && !house.toConfirm ? house : undefined;
}

/**
 * Which house each woman is at — one derivation for every surface and every language (ship-tonight fix pack:
 * assignments flipped with the page language and unopened Zug listed receivers). First the gateway's rosters
 * (`shifts` naming a house, docs/HOUSES.md in the gateway repository): the house of her shift that is on now,
 * else her next one; that is where she is, and nothing is guessed for her — a house still to confirm receives
 * nobody even there. Only when no shift names an open house (the site's own content) does the pitch way apply,
 * deterministically in profile-id order, never in a locale-sorted display order: the club-confirmed assignments
 * (confirmedHouse), an example's named house or a spread over the open houses so every page can be tried, and a
 * real profile whose own city is one of the open houses. Everyone else stays unassigned and the surfaces label
 * her so.
 */
export function houseAssignment(girls: { profile: ClubProfile }[], example: boolean, shifts: readonly ClubShift[] = [], now = new Date()): Map<string, House> {
  const out = new Map<string, House>();
  const placed = shifts.filter(s => { const h = s.houseId ? houseById(s.houseId) : undefined; return Boolean(h && !h.toConfirm) && s.end > now; }).sort((a, b) => a.start.getTime() - b.start.getTime() || a.profileId.localeCompare(b.profileId));
  if (placed.length) {
    for (const s of placed) {
      const house = houseById(s.houseId!);
      if (house && !out.has(s.profileId)) out.set(s.profileId, house);
    }
    return out;
  }
  let k = 0;
  const ordered = [...girls].sort((a, b) => a.profile.profileId.localeCompare(b.profile.profileId));
  for (const { profile } of ordered) {
    const named = example ? houseById(exampleFor(profile.profileId)?.house ?? '') : undefined;
    const known = (named && !named.toConfirm ? named : undefined) ?? confirmedHouse(profile.slug);
    if (known) {
      out.set(profile.profileId, known);
      continue;
    }
    if (example && exampleFor(profile.profileId)) {
      out.set(profile.profileId, OPEN_HOUSES[k++ % OPEN_HOUSES.length]!);
      continue;
    }
    const city = profile.view.location?.city ? fold(profile.view.location.city) : '';
    const own = city ? OPEN_HOUSES.find(h => fold(h.town).startsWith(city) || city.startsWith(fold(h.town).split(' ')[0] ?? '#')) : undefined;
    if (own) out.set(profile.profileId, own);
  }
  return out;
}
