// The invented example women's looks for her pinned figure on the evening page (components/club-site/evening):
// full-length cut-outs, one pose and framing per woman, top look first. AI-generated (scripts/make-looks.mjs, LU Cloud,
// nano-banana-3-edit) from her example photos; every one fully dressed. A real woman's looks come from her own
// pictures, never from here.
import { ART_DIR } from '@/clubs/six-angels/names';
import { BORROWED_PICTURES, EXAMPLE_LOOKS, MOVING_LOOKS, SPINS, STAND_IN, ZOOMS } from '@/clubs/six-angels/look-lists';

export { BORROWED_PICTURES, EXAMPLE_CLIPS, EXAMPLE_LOOKS, STAND_IN } from '@/clubs/six-angels/look-lists';

export const LOOKS_DIR = `${ART_DIR}/looks`;

/** she shows at most this many looks on a phone, in her own order */
export const MAX_LOOKS = 6;

export type NumberedLook = `look-${1 | 2 | 3 | 4 | 5}`;
export type LookName = 'coat' | 'dress' | 'robe' | 'ski' | 'everyday' | NumberedLook;

/** a look that is a whole outfit of its own, not a layer under the one before it */
export const isOutfit = (look: LookName): look is NumberedLook => look.startsWith('look-');

/** the clip of her turning in this look, without its ending (.av1.mp4 and .mp4; components/club-site/evening/spin.tsx) */
export const spinSrc = (name: string, look: LookName) => (SPINS.includes(name.toLowerCase()) ? `${ART_DIR}/spins/${name.toLowerCase()}-${look}` : undefined);

/** a slow camera move on one of her looks: 'in' goes closer to her face, 'out' starts there and widens to all of her */
export type Zoom = 'in' | 'out';

/** her name as the lists and files here write it */
const plain = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * The slow zooms on a woman's phone page, by the look's place in the bars there, from 1. Every woman has them: in on her
 * second picture, out on her fourth, or on her last when she has fewer, so she ends standing whole. A moving picture has
 * its own movement and is passed over, unless it is all she has. `name` is an invented woman's: ZOOMS may say otherwise.
 */
export function zoomsOf(looks: readonly { src?: string; moving?: string }[], name?: string): Readonly<Record<number, Zoom>> {
  const own = name ? ZOOMS[plain(name)] : undefined;
  if (own) return own;
  const shown = looks.slice(0, MAX_LOOKS).flatMap((l, i) => (l.src ? [{ n: i + 1, moving: !!l.moving }] : []));
  const stills = shown.filter(l => !l.moving);
  const list = stills.length ? stills : shown;
  const out = list[Math.min(4, list.length) - 1];
  return { ...(list.length > 2 ? { [list[1]!.n]: 'in' as const } : {}), ...(out ? { [out.n]: 'out' as const } : {}) };
}

/** the moving pictures her page opens with (animated .webp), each with its first frame for a visitor who wants no motion */
export function movingSrcs(name: string): { moving: string; src: string }[] {
  const hers = plain(name);
  return MOVING_LOOKS.filter(file => file.replace(/-\d+$/, '') === hers).map(file => {
    const path = `${ART_DIR}/moving/${file}`;
    return { moving: `${path}.webp`, src: `${path}-still.webp` };
  });
}

export const lookSrc = (name: string, look: LookName) => `${LOOKS_DIR}/${name.toLowerCase()}-${look}.webp`;

/** the look in this picture and the ones worn under it, outermost first; empty: not one of the looks here */
export function looksFrom(src: string): { look: LookName; src: string }[] {
  for (const [name, looks] of Object.entries(EXAMPLE_LOOKS)) {
    const at = looks.findIndex(l => lookSrc(name, l) === src);
    if (at >= 0) return looks.slice(at).map(look => ({ look, src: lookSrc(name, look) }));
  }
  return [];
}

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
