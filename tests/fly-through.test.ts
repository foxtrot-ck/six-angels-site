// The try-out flight through the women page (components/club-site/angels/fly-through-data.ts): who stands where.
import { describe, expect, it } from 'vitest';
import { flyPlaces, GAP, NEW_DAY } from '@/components/club-site/angels/fly-through-data';

describe('the flight', () => {
  it('hangs one word before each day and leaves room for it', () => {
    const { women, words } = flyPlaces(['Today', 'Today', 'Tomorrow', 'Coming up']);
    expect(women).toEqual([0, GAP, 2 * GAP + NEW_DAY, 3 * GAP + 2 * NEW_DAY]);
    expect(words.map(w => [w.text, w.before])).toEqual([['Today', 0], ['Tomorrow', 2], ['Coming up', 3]]);
    for (const w of words) expect(w.z).toBe(women[w.before]! + 2);
  });

  it('is empty without women', () => {
    expect(flyPlaces([])).toEqual({ women: [], words: [] });
  });
});
