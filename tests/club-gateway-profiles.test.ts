// A club site that shows a gateway's profiles (lib/club-site/gateway-profiles.ts): which source a deployment reads,
// a granted profile as the club's pages want it, and the around-the-clock roster of a house that never closes.
import { describe, expect, it } from 'vitest';
import { BORROWED_PICTURES } from '@/clubs/six-angels/looks';
import { looksOf } from '@/components/club-site/evening/from-club';
import { eveningWords } from '@/components/club-site/evening/words';
import { withBorrowedPictures } from '@/lib/club-site/content';
import { RosterFile } from '@/lib/club-site/content-schema';
import { aroundTheClock, clubProfileFromGateway, clubProfileSource, clubProfilesFromGateway } from '@/lib/club-site/gateway-profiles';
import { isInToday, rosterLine, rosterShifts } from '@/lib/club-site/roster';
import type { DirectoryProfile } from '@/lib/directory/types';

const granted = (id: string, name: string | undefined, slug = name?.toLowerCase() ?? id): DirectoryProfile => {
  const projection = { profile_id: id, schema_version: '2.5', identity: { public: name === undefined ? {} : { working_name: name, slug } } };
  return { profileId: id, slug, directory: projection, public: projection, signedAt: '2026-12-01T10:00:00Z' };
};

describe('a club site’s profile source', () => {
  it('is its own content unless it says gateway', () => {
    expect(clubProfileSource({})).toBe('content');
    expect(clubProfileSource({ CLUB_PROFILE_SOURCE: 'content' })).toBe('content');
    expect(clubProfileSource({ CLUB_PROFILE_SOURCE: ' gateway ' })).toBe('gateway');
    expect(clubProfileSource({ CLUB_PROFILE_SOURCE: 'Gateway' })).toBe('content');
  });

  it('turns a granted profile into the club’s own shape, under the gateway’s id and address', () => {
    const p = clubProfileFromGateway(granted('11111111-1111-4111-8111-111111111111', 'Vera'), 'de');
    expect(p).toMatchObject({ profileId: '11111111-1111-4111-8111-111111111111', slug: 'vera', name: 'Vera', rates: [] });
    expect(p!.view.identity.name).toBe('Vera');
    expect(p!.view.locale).toBe('de');
  });

  it('labels a sandbox gateway’s (invented) women as examples, and nobody else', () => {
    const id = '33333333-3333-4333-8333-333333333333';
    expect(clubProfileFromGateway(granted(id, 'Vera'), 'en', { example: true })?.example).toBe(true);
    expect(clubProfileFromGateway(granted(id, 'Vera'), 'en')?.example).toBeUndefined();
    expect(clubProfilesFromGateway([granted(id, 'Vera')], 'en', { example: true }).map(p => p.example)).toEqual([true]);
  });

  it('leaves out a profile with no name, and lists the rest by name', () => {
    expect(clubProfileFromGateway(granted('22222222-2222-4222-8222-222222222222', undefined), 'en')).toBeNull();
    expect(clubProfileFromGateway(granted('22222222-2222-4222-8222-222222222222', '  '), 'en')).toBeNull();
    const list = clubProfilesFromGateway([granted('c', 'Zoé'), granted('b', undefined), granted('a', 'Amara')], 'en');
    expect(list.map(p => p.name)).toEqual(['Amara', 'Zoé']);
  });
});

describe('a sandbox woman with borrowed pictures', () => {
  const id = Object.keys(BORROWED_PICTURES)[0]!;
  const list = (example: boolean) => withBorrowedPictures(clubProfilesFromGateway([granted(id, 'Marisol'), granted('a', 'Amara')], 'en', { example }), 'en');

  it('shows the example’s three photos under her own name, labelled as generated, and leaves the others alone', () => {
    const [amara, marisol] = list(true);
    expect(marisol!.view.media!.items.map(m => m.url)).toEqual([1, 2, 3].map(n => `/club-art/six-angels/examples/vera-${n}.webp`));
    for (const m of marisol!.view.media!.items) {
      expect(m.alt).toContain('Marisol');
      expect(m.alt).not.toContain('Vera');
      expect(m.aiLabel).toBe('AI-generated');
    }
    expect(marisol!.name).toBe('Marisol');
    expect(amara!.view.media).toBeUndefined();
  });

  it('wears the example’s looks', () => {
    const [amara, marisol] = list(true);
    expect(looksOf(marisol!, eveningWords('en'), 'AI')?.map(l => l.src)).toEqual(['coat', 'dress', 'robe'].map(l => `/club-art/six-angels/looks/vera-${l}.webp`));
    expect(looksOf(amara!, eveningWords('en'), 'AI')).toBeNull();
  });

  it('never touches a profile that is not an example', () => {
    const marisol = list(false)[1]!;
    expect(marisol.view.media).toBeUndefined();
    expect(looksOf(marisol, eveningWords('en'), 'AI')).toBeNull();
  });
});

describe('a house that receives around the clock', () => {
  it('has everyone in, at any hour of the week, as a roster the pages can read', () => {
    const ids = ['a', 'b', 'c'];
    for (const iso of ['2026-12-11T14:40:00Z', '2026-12-13T22:59:59Z', '2026-12-13T23:00:00Z', '2026-12-14T03:00:00Z']) {
      const now = new Date(iso);
      const roster = aroundTheClock(ids, now, 'Europe/Zurich');
      expect(RosterFile.safeParse(roster).success).toBe(true);
      expect(roster.shifts).toHaveLength(ids.length * 7);
      const shifts = rosterShifts(roster, 'Europe/Zurich', ref => ref);
      for (const id of ids) expect(isInToday(rosterLine(shifts, id, now, 'Europe/Zurich'))).toBe(true);
    }
    expect(aroundTheClock([], new Date(), 'Europe/Zurich').shifts).toEqual([]);
  });
});
