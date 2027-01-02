// Which view of the women page a visitor gets (lib/club-site/women-view.ts).
import { describe, expect, it } from 'vitest';
import sixAngels from '@/clubs/six-angels/config';
import { womenView } from '@/lib/club-site/women-view';

describe('the view of the women page', () => {
  it('is the club’s first until the visitor picks another', () => {
    expect(womenView(['flight', 'row'], undefined, undefined)).toBe('flight');
    expect(womenView(['row', 'flight'], undefined, undefined)).toBe('row');
    expect(womenView(['flight', 'row'], undefined, 'row')).toBe('row');
  });

  it('forgets a pick the club no longer offers, and anything it does not know', () => {
    expect(womenView(['flight', 'row'], undefined, 'grid')).toBe('flight');
    expect(womenView(['flight', 'row'], 'spiral', 'neon')).toBe('flight');
    expect(womenView(['flight', 'row'], ['row', 'grid'], undefined)).toBe('flight');
  });

  it('lets the address win, for a view that is not offered too', () => {
    expect(womenView(['flight', 'row'], 'flight', 'row')).toBe('flight');
    expect(womenView(['flight', 'row'], 'grid', 'row')).toBe('grid');
  });

  it('6 Angels: the flight first, then the row and the grid', () => {
    expect(sixAngels.womenViews).toEqual(['flight', 'row', 'grid']);
  });
});
