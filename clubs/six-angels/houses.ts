// 6 Angels' houses (docs/six-angels-houses-concept.md). The towns are the club's `locations` (clubs/six-angels/
// content/club.json); the page's facts per house (hours, transport, rooms) are not given yet, so the pages leave
// them out and never invent them. The address is never on the site (the concept's rule).
// TODO(owner): per house: hours, transport and parking, the door in words, rooms; Zug is not on 6angels.ch yet.
import type { ClubSite } from '@/lib/club-site/content';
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
  /** closed for a while: nowhere on the site until this is taken out again (words.ts names the towns in its texts too) */
  away?: true;
  /** where the town's dot sits on the houses map (components/club-site/angels/houses-studio.tsx: x 0–360, y 0–260).
   *  Approximate, the town's centre; never the flat itself. `label`: which side its name stands on; `raised`: higher
   *  beside the women, where a neighbour stands close below */
  map: { x: number; y: number; label: 'left' | 'right' | 'below'; raised?: true };
  /** the room photo: a PLACEHOLDER from Unsplash (public/club-art/six-angels/CREDITS.md), never the real flat.
   *  TODO(owner): real photo */
  photo: { name: string; placeholder: true };
  /** the house's own facts, per page language; each one left out is not on the page, never guessed.
   *  TODO(owner): hours, getting there, parking and the rooms, for every house */
  facts?: {
    /** this flat's hours ("Mo–So 10:00–24:00"); without them the club record's hours apply, else words.ts hoursFlats */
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

/** the same point in the units of the drawn ground (public/club-art/six-angels/houses-ground.svg, scripts/make-houses-ground.mjs) */
export function houseGround(house: Pick<House, 'map'>): { x: number; y: number } {
  const [lon, lat] = houseLonLat(house);
  return { x: (lon - 8.2) * Math.cos((47.28 * Math.PI) / 180) * 1000, y: (47.46 - lat) * 1000 };
}

/** the frame of the drawn map as [[west, south], [east, north]]: the real map opens on the same view */
export const HOUSES_BOUNDS: [[number, number], [number, number]] = [
  [MAP_FRAME.west, MAP_FRAME.south],
  [MAP_FRAME.east, MAP_FRAME.north],
];
/** the Girlshouse's own hours, as 6angels.ch gave them (read 2026-12-22) */
const GIRLSHOUSE_HOURS: HouseText = { de: 'Täglich von 11 bis ca. 01 Uhr', en: 'Daily from 11:00 to about 01:00', fr: 'Tous les jours de 11 h à 1 h environ', it: 'Ogni giorno dalle 11 all’1 circa' };
const ALL_HOUSES: House[] = [
  { id: 'staefa', town: 'Stäfa', map: { x: 247, y: 150, label: 'right', raised: true }, photo: ph('room-a') },
  { id: 'waedenswil', town: 'Wädenswil', map: { x: 212, y: 170, label: 'left' }, photo: ph('room-b') },
  { id: 'zug', town: 'Zug', toConfirm: true, away: true, map: { x: 146, y: 212, label: 'left' }, photo: ph('room-c') },
  { id: 'wilen', town: 'Wilen bei Wollerau', map: { x: 252, y: 190, label: 'right' }, photo: ph('room-d') },
  { id: 'schindellegi', town: 'Schindellegi', map: { x: 236, y: 212, label: 'below' }, photo: ph('room-e') },
  { id: 'wohlen-ag', town: 'Wohlen AG', girlshouse: true, map: { x: 40, y: 79, label: 'below' }, photo: ph('room-f'), facts: { hours: GIRLSHOUSE_HOURS } },
  { id: 'schlieren', town: 'Schlieren', map: { x: 114, y: 46, label: 'left', raised: true }, photo: ph('room-g') },
  { id: 'zuerich-seebach', town: 'Zürich-Seebach', map: { x: 159, y: 27, label: 'right' }, photo: ph('room-h') },
];
/** the houses the site shows. Zug is left out while it is on holiday (Matthew, 2026-12-30) */
export const HOUSES: House[] = ALL_HOUSES.filter(h => !h.away);

/** the room photo at a width (800 or 1600 px) */
export const housePhotoSrc = (h: House, w: 800 | 1600 = 1600) => `/club-art/six-angels/${h.photo.name}-${w}.webp`;
export const housePhotoSrcSet = (h: House) => `${housePhotoSrc(h, 800)} 800w, ${housePhotoSrc(h, 1600)} 1600w`;
/** the home page's picture, the women on the stage (from Matthew, 2026-12-30): wide, and a tall one for upright screens. It is
 *  cut into three layers that lie on each other exactly, from the back to the front, so the headline can stand between them
 *  (Matthew, 2027-01-02). Made from hero-stage-*.webp by scripts/stage-layers.py */
const heroLayer = (name: 'curtain' | 'floor' | 'women') => {
  const at = `/club-art/six-angels/hero-${name}`;
  return { src: `${at}-2576.webp`, srcSet: `${at}-1288.webp 1288w, ${at}-2576.webp 2576w`, tallSrcSet: `${at}-tall-720.webp 720w, ${at}-tall-1080.webp 1080w` };
};
export const HERO_LAYERS = { curtain: heroLayer('curtain'), floor: heroLayer('floor'), women: heroLayer('women') };

/** a house fact in the page language (German, then English, as written) */
export const houseText = (t: HouseText | undefined, locale: string) => (t ? (t[locale.slice(0, 2) as keyof HouseText] ?? t.de ?? t.en) : undefined);

export const houseById = (id: string) => HOUSES.find(h => h.id === id);

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** how a town is written without the rest of a house's name (the club has one house in the city of Zürich) */
const SHORT: Record<string, string> = { wilen: 'wilen', wohlen: 'wohlen-ag', zurich: 'zuerich-seebach', seebach: 'zuerich-seebach' };

/** the house in a town, by the town's whole name: Wil is not Wilen */
export function houseOfTown(city: string): House | undefined {
  const name = fold(city.trim());
  return HOUSES.find(h => fold(h.town) === name) ?? houseById(SHORT[name] ?? '');
}

/** where the women who are the club's own receive (their profile's `location.venues`, which the club adapter does not carry yet) */
const RECEIVES_AT: Record<string, string> = { mia: 'waedenswil', pamela: 'staefa', kassy: 'zug' };

/**
 * Which house each woman is at. From the gateway's rosters (`shifts` naming a house, docs/HOUSES.md in the gateway
 * repository): the house of her shift that is on now, else her next one; that is where she is, and nothing is guessed
 * for her. Only when no shift names a house (the site's own content) does the old way apply: her own city when it is
 * one of the houses, else (the invented examples) a fixed spread so every page can be tried.
 */
export function houseAssignment(girls: { profile: ClubProfile }[], example: boolean, shifts: readonly ClubShift[] = [], now = new Date()): Map<string, House> {
  const out = new Map<string, House>();
  const placed = shifts.filter(s => s.houseId && s.end > now).sort((a, b) => a.start.getTime() - b.start.getTime());
  if (placed.length) {
    for (const s of placed) {
      const house = houseById(s.houseId!);
      if (house && !out.has(s.profileId)) out.set(s.profileId, house);
    }
    return out;
  }
  let k = 0;
  const spread = [0, 1, 2, 3, 4, 6];
  for (const { profile } of girls) {
    // an invented example names her house (clubs/six-angels/examples.ts)
    const known = houseById((example ? exampleFor(profile.profileId)?.house : undefined) ?? RECEIVES_AT[profile.slug] ?? '');
    if (known) {
      out.set(profile.profileId, known);
      continue;
    }
    const own = houseOfTown(profile.view.location?.city ?? '');
    if (own) out.set(profile.profileId, own);
    else if (example) out.set(profile.profileId, HOUSES[spread[k++ % spread.length]!]!);
  }
  return out;
}

/** `houseAssignment` for a page. The gateway's women are only where its rosters put them: when those cannot be read,
 *  nobody is given a house, rather than a made-up one */
export function housesOfPage({ site, girls, now }: { site: Pick<ClubSite, 'config' | 'shifts' | 'placedByRosters'>; girls: { profile: ClubProfile }[]; now: Date }): Map<string, House> {
  if (site.placedByRosters && !site.shifts.some(s => s.houseId && s.end > now)) return new Map();
  return houseAssignment(girls, !!site.config.exampleProfiles, site.shifts, now);
}
