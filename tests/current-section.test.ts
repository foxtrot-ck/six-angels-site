// Which section name is underlined while her page scrolls on a phone (components/club-site/phone/section-scroll.tsx).
import { describe, expect, it } from 'vitest';
import { currentSection } from '../lib/club-site/current-section';

const tops = [0, 400, 900, 1300];

describe('current section', () => {
  it('is the first at the start', () => {
    expect(currentSection(tops, 0, 1000, 72)).toBe(0);
  });

  it('changes once a section comes within the line', () => {
    expect(currentSection(tops, 327, 1000, 72)).toBe(0);
    expect(currentSection(tops, 328, 1000, 72)).toBe(1);
    expect(currentSection(tops, 900, 1000, 72)).toBe(2);
  });

  it('is the last at the very end, even when it never reaches the top', () => {
    expect(currentSection(tops, 999.5, 1000, 72)).toBe(3);
  });

  it('stays on the first when everything fits without scrolling, or there is nothing', () => {
    expect(currentSection(tops, 0, 0, 72)).toBe(0);
    expect(currentSection([], 0, 0, 72)).toBe(0);
  });
});
