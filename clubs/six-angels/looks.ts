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
