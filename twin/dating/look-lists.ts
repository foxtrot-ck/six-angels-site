// The dating flavour's lists (twin/README.md), in place of clubs/six-angels/look-lists.ts: Meret in a jumper and in a ski
// jacket, and one full turn in each. No moving pictures and no framed clips: the real site has none this mild.
import type { LookName, Zoom } from '@/clubs/six-angels/looks';

export const EXAMPLE_LOOKS: Record<string, LookName[]> = { meret: ['everyday', 'ski'] };
export const EXAMPLE_CLIPS: Record<string, string[]> = {};
export const MOVING_LOOKS: readonly string[] = [];
export const ZOOMS: Readonly<Record<string, Readonly<Record<number, Zoom>>>> = {};
export const SPINS: readonly string[] = ['meret'];
export const BORROWED_PICTURES: Readonly<Record<string, string>> = {};
export const STAND_IN = 'meret';
