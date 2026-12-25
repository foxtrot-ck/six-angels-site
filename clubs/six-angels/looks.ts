// The invented example women's looks for her pinned figure on the evening page (components/club-site/evening):
// full-length cut-outs, one pose and framing per woman, top look first. AI-generated (scripts/make-looks.mjs, LU Cloud,
// nano-banana-3-edit) from her example photos; every one fully dressed. A real woman's looks come from her own
// pictures, never from here.
export const LOOKS_DIR = '/club-art/six-angels/looks';

export type NumberedLook = `look-${1 | 2 | 3 | 4 | 5}`;
export type LookName = 'coat' | 'dress' | 'robe' | 'ski' | 'everyday' | NumberedLook;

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

/** a look that is a whole outfit of its own, not a layer under the one before it */
export const isOutfit = (look: LookName): look is NumberedLook => look.startsWith('look-');

/** whose looks come with a clip of one full turn, the same outfit all the way round (2.5 s, starts and ends on the look's picture) */
const SPINS: readonly string[] = ['tilda'];

/** the clip of her turning in this look, without its ending (.av1.mp4 and .mp4; components/club-site/evening/spin.tsx) */
export const spinSrc = (name: string, look: LookName) => (SPINS.includes(name.toLowerCase()) ? `/club-art/six-angels/spins/${name.toLowerCase()}-${look}` : undefined);

/**
 * Sandbox women who wear an example woman's pictures (her three photos and her looks) in place of their own: the
 * sandbox's profile id → the example's name. These ids are derived from the sandbox's worker keys, so no real profile
 * can have one. /prototype does not read this.
 */
export const BORROWED_PICTURES: Readonly<Record<string, string>> = {
  // Marisol, Wohlen (sandbox worker w29-marisol): had placeholder plates only (Matthew, 2026-12-24)
  '2d3c9e8f-e8b6-4f50-a8ea-bbc1fb5ba5eb': 'Vera',
};

export const lookSrc = (name: string, look: LookName) => `${LOOKS_DIR}/${name.toLowerCase()}-${look}.webp`;

/** the look in this picture and the ones worn under it, outermost first; empty: not one of the looks here */
export function looksFrom(src: string): { look: LookName; src: string }[] {
  for (const [name, looks] of Object.entries(EXAMPLE_LOOKS)) {
    const at = looks.findIndex(l => lookSrc(name, l) === src);
    if (at >= 0) return looks.slice(at).map(look => ({ look, src: lookSrc(name, look) }));
  }
  return [];
}

/** whose cut-outs stand in for an invented woman who has none of her own yet */
export const STAND_IN = 'vera';
/** the stand-in's looks, in the order they are handed out */
const STAND_INS: readonly string[] = EXAMPLE_LOOKS[STAND_IN]!.map(look => lookSrc(STAND_IN, look));

const AI_LABEL: Record<string, string> = { de: 'KI-generiert', en: 'AI-generated', fr: 'Générée par IA', it: 'Generata con IA' };

export interface WomanFigure {
  src: string;
  aiLabel?: string;
  /** somebody else's picture, standing in until she has her own */
  borrowed: boolean;
}

/**
 * The one full-length cut-out each woman stands in, the same on every page (the women row, the venues), by profile id:
 *  1. her own (her profile's media with the role "cutout");
 *  2. an invented woman's own look from EXAMPLE_LOOKS, by her name: the first one listed;
 *  3. the first look of the woman she borrows from (BORROWED_PICTURES), as her own page shows;
 *  4. an invented woman without any: the stand-in's looks in turn. The turn goes by profile id, so a filter, another day
 *     or another page changes nobody's picture. Pass every woman of the club, not a filtered list.
 * A real woman without a cut-out has no entry: she is never shown with somebody else's picture.
 *
 * To give an invented woman her own: put `<name>-<look>.webp` in public/club-art/six-angels/looks (810 × 2490,
 * transparent, her feet at the bottom edge) and add her name to EXAMPLE_LOOKS.
 */
export function womenFigures(women: readonly { profileId: string; name: string; example?: boolean; figure?: { url: string; aiLabel?: string } }[], locale: string): Map<string, WomanFigure> {
  const aiLabel = AI_LABEL[locale.slice(0, 2)] ?? AI_LABEL.en;
  const out = new Map<string, WomanFigure>();
  let turn = 0;
  for (const w of [...women].sort((a, b) => a.profileId.localeCompare(b.profileId))) {
    const own = EXAMPLE_LOOKS[w.name.toLowerCase()]?.[0];
    // the woman whose pictures she wears on her own page too
    const lender = BORROWED_PICTURES[w.profileId];
    const lent = lender && EXAMPLE_LOOKS[lender.toLowerCase()]?.[0];
    if (w.figure) out.set(w.profileId, { src: w.figure.url, aiLabel: w.figure.aiLabel, borrowed: false });
    else if (!w.example) continue;
    else if (own) out.set(w.profileId, { src: lookSrc(w.name, own), aiLabel, borrowed: false });
    else if (lent) out.set(w.profileId, { src: lookSrc(lender, lent), aiLabel, borrowed: true });
    else out.set(w.profileId, { src: STAND_INS[turn++ % STAND_INS.length]!, aiLabel, borrowed: true });
  }
  return out;
}
