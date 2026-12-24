// Where everything on the houses page stands (houses-studio.tsx), worked out from the size of the stage. Pure.
//
//   wide, all houses    the ground is the map: the towns fitted between the title and the days, the women at their towns
//   phone, all houses   one line per house, the women's heads on the lines at the right edge
//   one house           the women of that house side by side in the middle, on both

/** from this width the ground is a map; below it the houses are lines (houses-studio.module.css has the same number) */
export const WIDE = 900;

export interface Size {
  width: number;
  height: number;
  /** what the site's own bars take at the top and the bottom of the stage */
  top: number;
  bottom: number;
}
export interface Point { x: number; y: number }
/** a woman's feet, and how tall she stands; `head`: only her head shows, the rest of her is clipped away */
export interface Stand extends Point { h: number; head?: boolean }
export interface Ground extends Point { scale: number }

/** the row of days with the air around it */
export const DAYS = 88;
/** the phone's title above the lines, and the least height of a line */
const TITLE = 104;
export const LINE = 54;
/** a cut-out is about a third as wide as tall: how far apart two stand, as a part of their height */
const APART = 0.34;

export const isWide = (s: Size) => s.width >= WIDE;

/** the women's height on the map */
export const mapFigure = (s: Size) => Math.min(124, Math.max(84, s.height * 0.128));

/** the map's place: every town between the title and the days, the ground running off all four sides */
export function groundOf(s: Size, towns: readonly Point[]): Ground {
  const xs = towns.map(t => t.x), ys = towns.map(t => t.y);
  const left = Math.min(...xs), up = Math.min(...ys);
  const w = Math.max(...xs) - left || 1, h = Math.max(...ys) - up || 1;
  const first = s.top + mapFigure(s) + 16;
  // a small window: a little closer together, so the longest name east of the lake still fits
  const small = s.width < 1100;
  const scale = Math.min((s.height - first - DAYS - 50) / h, (s.width * (small ? 0.5 : 0.56)) / w);
  return { scale, x: s.width * 0.5 - w * scale * (small ? 0.5 : 0.47) - left * scale, y: first - up * scale };
}

export const onGround = (g: Ground, t: Point): Point => ({ x: g.x + t.x * g.scale, y: g.y + t.y * g.scale });

/** closer, with the open house's town under the women's feet */
export function groundAt(s: Size, g: Ground, town: Point): Ground {
  const scale = g.scale * 2.6;
  return { scale, x: s.width / 2 - town.x * scale, y: s.height - 150 - town.y * scale };
}

/** one phone line per house: its top and height */
export function lineOf(s: Size, i: number, n: number): { top: number; height: number } {
  const from = s.top + TITLE;
  // a few houses only: the lines stay together at the top, a head does not grow past 84px
  const height = Math.min(96, Math.max(LINE, (s.height - from - s.bottom - DAYS + 16) / n));
  return { top: from + i * height, height };
}

/** how far apart n women stand at a town: a full house closes up, so it does not reach the next town */
const townStep = (s: Size, n: number) => mapFigure(s) * Math.min(APART, 1.3 / n);
/** the j-th of n women at a town on the map */
export const standAtTown = (s: Size, at: Point, j: number, n: number): Stand => ({ x: at.x + (j - (n - 1) / 2) * townStep(s, n), y: at.y, h: mapFigure(s) });
/** half the width a town's women take, for its name beside them */
export const halfGroup = (s: Size, n: number) => (n ? ((n - 1) * townStep(s, n) + mapFigure(s) * APART) / 2 : 5);

/** how much of a full-length cut-out is her head, hair and neck, from the top of the picture down to where the shoulders
 *  begin (measured on the outline of the pictures in public/club-art/six-angels/looks); the clip in
 *  houses-studio.module.css has the same number */
export const HEAD = 0.187;
/** the head's width, as a part of her height */
const HEAD_WIDE = 0.19;

/** what the longest name beside a full house needs ("Wohlen AG" in its type) */
const NAME = 106;

/** her height on a phone line, so that her head alone fills the line; and how far apart the heads are: on a tall line
 *  (a day with few houses) the heads are larger, and close up before they reach the name */
function headsOnLine(s: Size, line: { height: number }, n: number, pad: number) {
  const h = (Math.min(84, line.height, s.width * 0.2) * 0.94) / HEAD;
  const room = s.width - 2 * pad - h * HEAD_WIDE - 6 - NAME;
  return { h, step: Math.min(h * HEAD_WIDE * 0.72, (s.width * 0.46) / Math.max(1, n), room / Math.max(1, n - 1)) };
}
/** the j-th of n women on a phone line: her head, cut off at the line, the last at the right edge */
export function standOnLine(s: Size, line: { top: number; height: number }, j: number, n: number, pad: number): Stand {
  const { h, step } = headsOnLine(s, line, n, pad);
  return { x: s.width - pad - (h * HEAD_WIDE) / 2 - (n - 1 - j) * step, y: line.top + line.height - 1 + h * (1 - HEAD), h, head: true };
}
/** the room left of n heads for the venue's name and the women's */
export function nameOnLine(s: Size, line: { height: number }, n: number, pad: number): number {
  if (!n) return s.width - 2 * pad;
  const { h, step } = headsOnLine(s, line, n, pad);
  return s.width - 2 * pad - h * HEAD_WIDE - (n - 1) * step - 6;
}

/** the j-th of n women in an open house */
export function standInHouse(s: Size, j: number, n: number): Stand {
  const wide = isWide(s);
  const y = wide ? s.height - 136 : s.height - s.bottom - DAYS - 210;
  const head = s.top + (wide ? 106 : 128);
  const h = Math.max(120, wide ? Math.min(s.height * 0.57, y - head) : Math.min(s.height * 0.42, y - head));
  const room = wide ? s.width * 0.48 : s.width - 90;
  const step = Math.min(h * 0.4, wide ? 230 : 130, room / Math.max(1, n));
  return { x: s.width / 2 + (j - (n - 1) / 2) * step, y, h };
}
