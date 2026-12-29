import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MOVING_LOOKS, ZOOMS } from '@/clubs/six-angels/look-lists';
import { BORROWED_PICTURES, EXAMPLE_CLIPS, EXAMPLE_LOOKS, looksFrom, lookSrc, MAX_LOOKS, movingSrcs, spinSrc, womenFigures, zoomsOf } from '@/clubs/six-angels/looks';

const woman = (profileId: string, name: string, more: object = {}) => ({ profileId, name, example: true, ...more });
import { clubRoute } from '@/lib/club-site/routes';

describe('the cut-out each woman stands in', () => {
  const club = [woman('c', 'Lea'), woman('a', 'Mila'), woman('d', 'Noa'), woman('b', 'Ines')];

  it('gives the stand-in looks in turn, the same whatever order the list is in', () => {
    const one = womenFigures(club, 'en');
    const two = womenFigures([...club].reverse(), 'en');
    expect([...one.keys()].sort()).toEqual(['a', 'b', 'c', 'd']);
    for (const [id, f] of one) expect(two.get(id)).toEqual(f);
    expect(new Set(['a', 'b', 'c'].map(id => one.get(id)!.src)).size).toBe(3);
    expect(one.get('a')).toMatchObject({ borrowed: true, aiLabel: 'AI-generated' });
  });

  it('prefers her own cut-out, then her own look', () => {
    const f = womenFigures([woman('a', 'Mila', { figure: { url: '/club-media/mila.webp' } }), woman('b', 'Vera')], 'de');
    expect(f.get('a')).toEqual({ src: '/club-media/mila.webp', aiLabel: undefined, borrowed: false });
    expect(f.get('b')).toEqual({ src: lookSrc('Vera', 'coat'), aiLabel: 'KI-generiert', borrowed: false });
  });

  it('shows a woman who borrows pictures as her own page does', () => {
    const [id, lender] = Object.entries(BORROWED_PICTURES)[0]!;
    expect(womenFigures([...club, woman(id, 'Marisol')], 'en').get(id)).toMatchObject({ src: lookSrc(lender, EXAMPLE_LOOKS[lender.toLowerCase()]![0]!), borrowed: true });
  });

  it('never dresses a real woman in somebody else’s picture', () => {
    expect(womenFigures([woman('a', 'Vera', { example: false }), { profileId: 'b', name: 'Mila' }], 'en').size).toBe(0);
  });

  it('finds the looks worn under a picture, outermost first', () => {
    expect(looksFrom(lookSrc('Vera', 'dress')).map(l => l.look)).toEqual(['dress', 'robe']);
    expect(looksFrom('/club-media/mila.webp')).toEqual([]);
  });

  it('has both files of every look’s turn, and turns nobody without one', () => {
    for (const [name, looks] of Object.entries(EXAMPLE_LOOKS)) for (const l of looks) {
      const spin = spinSrc(name, l);
      if (spin) for (const end of ['av1.mp4', 'mp4']) expect(existsSync(`public${spin}.${end}`)).toBe(true);
    }
    expect(spinSrc('Tilda', 'dress')).toBe('/club-art/six-angels/spins/tilda-dress');
    expect(spinSrc('Vera', 'dress')).toBeUndefined();
  });

  it('has a moving picture and its first frame for everyone whose page opens with one, or with several', () => {
    expect(movingSrcs('Océane')).toEqual([{ moving: '/club-art/six-angels/moving/oceane.webp', src: '/club-art/six-angels/moving/oceane-still.webp' }]);
    expect(movingSrcs('Vera')).toEqual([]);
    expect(movingSrcs('Ornella').map(f => f.moving.split('/').pop())).toEqual(['ornella.webp', 'ornella-2.webp', 'ornella-3.webp']);
    const women = [...new Set(MOVING_LOOKS.map(f => f.replace(/-\d+$/, '')))];
    expect(women.flatMap(movingSrcs)).toHaveLength(MOVING_LOOKS.length);
    for (const film of women.flatMap(movingSrcs)) for (const src of Object.values(film)) {
      expect(existsSync(`public${src}`), src).toBe(true);
      expect(clubRoute(src), src).toEqual({ kind: 'pass' });
    }
  });

  it('zooms slowly on two looks of every woman, and lets her end standing whole', () => {
    const still = { src: 'a' };
    const film = { src: 'a', moving: 'b' };
    expect(zoomsOf(Array(6).fill(still))).toEqual({ 2: 'in', 4: 'out' });
    expect(zoomsOf([film, ...Array(10).fill(still)], 'Océane')).toEqual({ 3: 'in', 5: 'out' });
    expect(zoomsOf([still, still, still])).toEqual({ 2: 'in', 3: 'out' });
    expect(zoomsOf([still, still])).toEqual({ 2: 'out' });
    expect(zoomsOf([film, still])).toEqual({ 2: 'out' });
    expect(zoomsOf([film])).toEqual({ 1: 'out' });
    expect(zoomsOf([{}])).toEqual({});
    expect(zoomsOf([])).toEqual({});
  });

  it('has at most two looks to zoom on for a woman with her own choice, among those her phone page shows', () => {
    for (const [name, looks] of Object.entries(ZOOMS)) {
      expect(name).toMatch(/^[a-z]+$/);
      const numbers = Object.keys(looks).map(Number);
      expect(numbers.length, name).toBeLessThanOrEqual(2);
      for (const n of numbers) expect(n >= 1 && n <= MAX_LOOKS, `${name} ${n}`).toBe(true);
      expect(zoomsOf([{ src: 'a' }], name)).toEqual(looks);
    }
  });

  it('has a file for every ordinary clip, at an address the site serves', () => {
    for (const src of Object.values(EXAMPLE_CLIPS).flat()) {
      expect(existsSync(`public${src}`), src).toBe(true);
      expect(clubRoute(src), src).toEqual({ kind: 'pass' });
    }
  });

  it('has a file for every look, or the picture it is made from before a build (scripts/prepare-looks.mjs)', () => {
    for (const [name, looks] of Object.entries(EXAMPLE_LOOKS)) for (const l of looks) expect(existsSync(`public${lookSrc(name, l)}`) || existsSync(`public/club-art/six-angels/${name}/${l}.png`), `${name}-${l}`).toBe(true);
  });
});
