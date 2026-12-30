// Who is at which house (lib/club-site/gateway-houses.ts, docs/HOUSES.md in the gateway repository): the gateway's
// houses matched to the site's own by town, each house's roster turned into shifts at the site's house, where each
// woman is today.
import { describe, expect, it } from 'vitest';
import { houseDays, houseShifts, housesToday, matchHouses, townKey } from '@/lib/club-site/gateway-houses';

const OWN = [
  { id: 'zuerich', town: 'Zürich', at: [8.54, 47.37] },
  { id: 'basel', town: 'Basel', at: [7.59, 47.56] },
  { id: 'wohlen-ag', town: 'Wohlen AG', at: [8.28, 47.35] },
  { id: 'zuerich-seebach', town: 'Zürich-Seebach', at: [8.55, 47.42] },
];
const g = (club_id: string, city: string, district: string | null = null) => ({ club_id, name: null, city, district, region: null });

describe('the houses, from the gateway', () => {
  it('match the site\u2019s own houses by town, accents and canton suffix aside', () => {
    expect(townKey('Wohlen AG')).toBe('wohlen');
    expect(townKey('ZÜRICH')).toBe('zurich');
    const m = matchHouses([g('h1', 'Zurich'), g('h2', 'Basel'), g('h3', 'Wohlen'), g('h4', 'Zürich', 'Seebach'), g('h5', 'Bern')], OWN);
    expect([...m].map(([k, v]) => [k, v.id])).toEqual([['h1', 'zuerich'], ['h2', 'basel'], ['h3', 'wohlen-ag'], ['h4', 'zuerich-seebach']]);
  });

  it('turn each house\u2019s roster into shifts at the site\u2019s house, and say where each woman is today', () => {
    const houses = matchHouses([g('h1', 'Zürich'), g('h2', 'Basel')], OWN);
    const shifts = houseShifts([
      { club_id: 'h1', shifts: [{ id: 'a', profile_id: 'lena', club_id: 'h1', starts_at: '2026-12-21T10:00:00Z', ends_at: '2026-12-21T21:00:00Z' }] },
      { club_id: 'h2', shifts: [
        { id: 'b', profile_id: 'sofia', club_id: 'h2', starts_at: '2026-12-21T10:00:00Z', ends_at: '2026-12-21T21:00:00Z' },
        { id: 'c', profile_id: 'lena', club_id: 'h2', starts_at: '2026-12-22T10:00:00Z', ends_at: '2026-12-22T21:00:00Z' },
      ] },
      { club_id: 'unknown', shifts: [{ id: 'd', profile_id: 'x', starts_at: '2026-12-21T10:00:00Z', ends_at: '2026-12-21T21:00:00Z' }] },
    ], houses);
    expect(shifts.map(s => [s.profileId, s.houseId])).toEqual([['lena', 'zuerich'], ['sofia', 'basel'], ['lena', 'basel']]);
    const now = new Date('2026-12-21T12:00:00Z');
    const today = housesToday(shifts, now, new Date('2026-12-21T23:00:00Z'));
    expect(Object.fromEntries(today)).toEqual({ lena: 'zuerich', sofia: 'basel' });
    // tomorrow she is in Basel
    expect(housesToday(shifts, new Date('2026-12-22T12:00:00Z'), new Date('2026-12-22T23:00:00Z')).get('lena')).toBe('basel');
  });
});

describe('the coming days at the houses', () => {
  const zone = 'Europe/Zurich';
  const now = new Date('2026-12-21T12:00:00Z');
  const shift = (profileId: string, start: string, end: string, houseId?: string) => ({ profileId, start: new Date(start), end: new Date(end), ...(houseId ? { houseId } : {}) });
  const asObjects = (days: ReturnType<typeof houseDays>) => days.map(d => [d.date, Object.fromEntries(d.at)]);

  it('move her with her shifts, day by day', () => {
    const shifts = [
      shift('lena', '2026-12-20T23:00:00Z', '2026-12-21T23:00:00Z', 'zug'),
      shift('lena', '2026-12-21T23:00:00Z', '2026-12-22T23:00:00Z', 'staefa'),
    ];
    expect(asObjects(houseDays(shifts, now, zone, 3))).toEqual([['2026-12-21', { lena: 'zug' }], ['2026-12-22', { lena: 'staefa' }], ['2026-12-23', {}]]);
  });

  it('do not carry a night over midnight into the next day', () => {
    const shifts = [
      shift('sofia', '2026-12-21T17:00:00Z', '2026-12-22T01:00:00Z', 'zug'),
      shift('sofia', '2026-12-22T17:00:00Z', '2026-12-22T22:00:00Z', 'staefa'),
    ];
    expect(asObjects(houseDays(shifts, now, zone, 2))).toEqual([['2026-12-21', { sofia: 'zug' }], ['2026-12-22', { sofia: 'staefa' }]]);
  });

  it('place a shift that names no house only when her house is known', () => {
    const shifts = [shift('mia', '2026-12-21T10:00:00Z', '2026-12-21T20:00:00Z')];
    expect(houseDays(shifts, now, zone, 1)[0]!.at.size).toBe(0);
    expect(houseDays(shifts, now, zone, 1, () => 'schlieren')[0]!.at.get('mia')).toBe('schlieren');
  });
});

describe('6 Angels: where she is', () => {
  it('is the house of her shift on now, else her next; nothing is guessed when the rosters name houses', async () => {
    const { houseAssignment } = await import('@/clubs/six-angels/houses');
    const girl = (id: string) => ({ profile: { profileId: id, slug: id, name: id, view: { location: { city: 'Stäfa' } } } }) as never;
    const now = new Date('2026-12-21T12:00:00Z');
    const shifts = [
      { profileId: 'a', start: new Date('2026-12-21T00:00:00Z'), end: new Date('2026-12-22T00:00:00Z'), houseId: 'waedenswil' },
      { profileId: 'a', start: new Date('2026-12-22T00:00:00Z'), end: new Date('2026-12-23T00:00:00Z'), houseId: 'staefa' },
      { profileId: 'b', start: new Date('2026-12-23T00:00:00Z'), end: new Date('2026-12-24T00:00:00Z'), houseId: 'schlieren' },
    ];
    const m = houseAssignment([girl('a'), girl('b'), girl('c')], true, shifts, now);
    expect(m.get('a')?.id).toBe('waedenswil');
    expect(m.get('b')?.id).toBe('schlieren');
    // c lives in Stäfa but has no shift: not placed anywhere
    expect(m.has('c')).toBe(false);
    // without rosters naming houses, her city still decides (the site's own content)
    expect(houseAssignment([girl('c')], false).get('c')?.id).toBe('staefa');
  });
});
