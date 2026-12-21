// The invented example women's looks for her pinned figure on the evening page (components/club-site/evening):
// full-length cut-outs, one pose and framing per woman, top look first. AI-generated (scripts/make-looks.mjs, LU Cloud,
// nano-banana-3-edit) from her example photos; every one fully dressed. A real woman's looks come from her own
// pictures, never from here.
export const LOOKS_DIR = '/club-art/six-angels/looks';

export type LookName = 'coat' | 'dress' | 'robe';

/** her looks by her name (lowercase), top first */
export const EXAMPLE_LOOKS: Record<string, LookName[]> = {
  vera: ['coat', 'dress', 'robe'],
};

export const lookSrc = (name: string, look: LookName) => `${LOOKS_DIR}/${name.toLowerCase()}-${look}.webp`;
