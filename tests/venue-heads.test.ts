// The venues on a phone (components/club-site/angels/houses-layout.ts): one line each, the women's heads on it.
import { describe, expect, it } from 'vitest';
import { HEAD, lineOf, nameOnLine, standOnLine } from '@/components/club-site/angels/houses-layout';

const PAD = 20;
describe('the heads on a phone’s line', () => {
  for (const [width, height] of [[390, 844], [360, 640], [320, 568]] as const) {
    const size = { width, height, top: 0, bottom: 76 };
    // every venue on the page, and a day with only three of them, where the lines are taller
    it.each([[5, 8], [2, 3]])(`fill the line and leave room for the names at ${width}px (line %i of %i)`, (i, of) => {
      const line = lineOf(size, i, of);
      for (const n of [1, 2, 5]) {
        const all = Array.from({ length: n }, (_, j) => standOnLine(size, line, j, n, PAD));
        for (const w of all) {
          expect(w.head).toBe(true);
          // cut off at the line, and no higher than it
          expect(w.y - w.h * (1 - HEAD)).toBeCloseTo(line.top + line.height - 1);
          expect(w.h * HEAD).toBeGreaterThan(48);
          expect(w.h * HEAD).toBeLessThanOrEqual(line.height);
          expect(w.x).toBeLessThan(width - PAD);
        }
        expect(nameOnLine(size, line, n, PAD)).toBeGreaterThan(103); // "Wohlen AG" in its type
      }
    });
  }
});
