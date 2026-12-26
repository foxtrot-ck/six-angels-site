// The try-out flight through the women page (components/club-site/angels/fly-through-data.ts): who stands where.
import { describe, expect, it } from 'vitest';
import { flyPlaces, GAP, NEW_DAY } from '@/components/club-site/angels/fly-through-data';
import { deal, flyPictures, flyScenes, flyTexts } from '@/components/club-site/angels/fly-profile-data';
import type { EveningProfile } from '@/components/club-site/evening/evening-page';
import { eveningWords } from '@/components/club-site/evening/words';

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

describe('her page as a flight', () => {
  const w = eveningWords('en');
  const p = { intro: ['One. Two!'], lead: 'Hello', quote: 'Said', facts: [{ k: 'Age', v: '30' }], offers: { picked: [], all: [{ label: 'A' }, { label: 'B', note: '+ 50' }] }, limits: { condom: true, not: ['x'] }, week: ['Monday'], house: { town: 'Town', href: '/venues/town' } } as unknown as EveningProfile;

  it('says everything she filled in, and nothing she did not', () => {
    const texts = flyTexts(p, w, 'At a glance');
    expect(texts.map(t => t.kind)).toEqual(['words', 'facts', 'list', 'quote', 'list', 'visit']);
    expect(texts[0]).toEqual({ kind: 'words', title: 'Hello', text: 'One. Two!' });
    expect(texts[2]).toMatchObject({ items: ['A', 'B (+ 50)'] });
    expect(texts[4]).toMatchObject({ items: [w.limits.condom, w.limits.not('x')] });
    expect(flyTexts({ ...p, intro: [], lead: undefined, quote: undefined, facts: [], offers: { picked: [], all: [] }, limits: { condom: false, not: [] }, week: [], house: undefined }, w, '')).toEqual([]);
  });

  it('deals a long text out over scenes and loses none of it', () => {
    const parts = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} of a long text.`);
    const long = flyTexts({ ...p, intro: [parts.join(' ')] }, w, '').filter(t => t.kind === 'words');
    expect(long.length).toBeGreaterThan(3);
    expect(long.map(t => t.text).join(' ')).toBe(parts.join(' '));
    expect(deal(['a'.repeat(900), 'b'])).toEqual([['a'.repeat(900)], ['b']]);
  });

  it('puts her other looks between her photos, and never a placeholder', () => {
    const pictures = flyPictures([{ src: '1', alt: '' }, { src: '2', alt: '' }], [{ id: 'a', name: 'A', src: 'a' }, { id: 'b', name: 'B', silhouette: 'coat' }]);
    expect(pictures.map(x => (x.kind === 'photo' ? x.photo.src : x.src))).toEqual(['1', 'a', '2']);
    expect(flyScenes([], pictures)).toHaveLength(3);
  });
});
