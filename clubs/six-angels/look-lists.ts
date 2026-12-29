// Which example woman has which pictures and clips: only the lists, split from looks.ts so that the harmless twin
// (twin/README.md) can put its own in their place.
import type { LookName, Zoom } from './looks';

/** her looks by her name (lowercase), top first */
export const EXAMPLE_LOOKS: Record<string, LookName[]> = {
  vera: ['coat', 'dress', 'robe'],
  // Zuzana, Wohlen (sandbox worker w27-zuzana): from an AI-generated picture Matthew supplied (2026-12-24)
  zuzana: ['coat'],
  // Tilda, coming soon (sandbox worker w30-tilda): an invented woman made at Modal (scripts/animate-looks, dana30).
  // Three outfits, not layers of one, and she turns once in each (SPINS)
  tilda: ['dress', 'ski', 'everyday'],
  // Raluca, coming soon (sandbox worker w31-raluca): her pictures are whatever lies in public/club-art/six-angels/raluca
  // (README there); scripts/prepare-looks.mjs makes the looks from them before each build. Placeholders until replaced
  raluca: ['look-1', 'look-2', 'look-3', 'look-4', 'look-5'],
};

/** her ordinary clips by her name (lowercase): they play in a frame among her photos (evening/photo-media.tsx) */
export const EXAMPLE_CLIPS: Record<string, string[]> = {
  raluca: ['/club-art/six-angels/raluca/clip-1.mp4', '/club-art/six-angels/raluca/clip-2.mp4'],
};

/** whose page opens with a moving picture of her, before her other looks (scripts/moving-look.mjs) */
export const MOVING_LOOKS: readonly string[] = ['oceane', 'marisol'];

/**
 * which of her looks the phone page zooms slowly on, by her name and the look's number as the bars there count (from 1);
 * one or two each. Switched with: node scripts/zoom-look.mjs <her name> <number> in|out|off
 */
export const ZOOMS: Readonly<Record<string, Readonly<Record<number, Zoom>>>> = {
  oceane: { 3: 'in', 5: 'out' },
};

/** whose looks come with a clip of one full turn, the same outfit all the way round (2.5 s, starts and ends on the look's picture) */
export const SPINS: readonly string[] = ['tilda'];

/**
 * Sandbox women who wear an example woman's pictures (her three photos and her looks) in place of their own: the
 * sandbox's profile id → the example's name. These ids are derived from the sandbox's worker keys, so no real profile
 * can have one. /prototype does not read this.
 */
export const BORROWED_PICTURES: Readonly<Record<string, string>> = {
  // Marisol, Wohlen (sandbox worker w29-marisol): had placeholder plates only (Matthew, 2026-12-24)
  '2d3c9e8f-e8b6-4f50-a8ea-bbc1fb5ba5eb': 'Vera',
};

/** whose cut-outs stand in for an invented woman who has none of her own yet */
export const STAND_IN = 'vera';
