// The twin's lists (twin/README.md), in place of clubs/six-angels/look-lists.ts: which drawn figure has which looks and
// clips. Every kind the site knows is here once: layers (kite), whole outfits that turn (cone), numbered looks with clips
// (cube), a single look (drum), and two figures without any, who borrow the stand-in's. A new kind there needs one here.
import type { LookName, Zoom } from '@/clubs/six-angels/looks';

export const EXAMPLE_LOOKS: Record<string, LookName[]> = {
  kite: ['coat', 'dress', 'robe'],
  drum: ['coat'],
  cone: ['dress', 'ski', 'everyday'],
  cube: ['look-1', 'look-2', 'look-3', 'look-4', 'look-5'],
};

export const EXAMPLE_CLIPS: Record<string, string[]> = {
  cube: ['/club-art/six-angels/cube/clip-1.mp4', '/club-art/six-angels/cube/clip-2.mp4'],
};

export const MOVING_LOOKS: readonly string[] = ['cube'];

export const ZOOMS: Readonly<Record<string, Readonly<Record<number, Zoom>>>> = {
  cube: { 3: 'in', 5: 'out' },
};

export const SPINS: readonly string[] = ['cone'];

export const BORROWED_PICTURES: Readonly<Record<string, string>> = {};

export const STAND_IN = 'kite';
