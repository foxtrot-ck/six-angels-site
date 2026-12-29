// A club site that shows a gateway's profiles (lib/club-site/gateway-profiles.ts): which source a deployment reads,
// a granted profile as the club's pages want it, and the around-the-clock roster of a house that never closes.
import { describe, expect, it } from 'vitest';
import { BORROWED_PICTURES, EXAMPLE_CLIPS, movingSrc } from '@/clubs/six-angels/looks';
import { clipsOf, deskLooks, looksOf } from '@/components/club-site/evening/from-club';
import type { ClubPageData } from '@/lib/club-site/page-data';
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

describe('pictures without a background, as the gateway names them', () => {
  const picture = (id: string, more: object = {}) => ({ id, kind: 'photo', url: `https://gw.test/${id}`, width: 300, height: 900, ...more });
  const withMedia = (id: string, name: string, media: object[], cutouts?: string[]) => {
    const p = granted(id, name);
    return { ...p, public: { ...p.public, media } as unknown as DirectoryProfile['public'], ...(cutouts ? { cutouts } : {}) };
  };
  const of = (p: DirectoryProfile, example = true) => withBorrowedPictures([clubProfileFromGateway(p, 'en', { example })!], 'en')[0]!;
  const media = [picture('one'), picture('photo'), picture('two', { is_cover: true })];

  it('are her looks, the cover first and labelled, and not her photos', () => {
    const p = of(withMedia('a', 'Raluca', media, ['one', 'two']));
    expect(p.cutouts!.map(m => m.id)).toEqual(['two', 'one']);
    expect(p.figure).toBe(p.cutouts![0]);
    expect(p.view.media!.items.map(m => m.id)).toEqual(['photo']);
    expect(p.view.media!.cover!.id).toBe('photo');
    // in place of the looks the site has for an invented woman of that name
    const looks = looksOf(p, eveningWords('en'), 'AI')!;
    expect(looks.map(l => [l.src, l.outfit, l.aiLabel])).toEqual([['https://gw.test/two', true, 'AI-generated'], ['https://gw.test/one', true, 'AI-generated']]);
    expect(deskLooks({ girls: [{ profile: p, line: null }], locale: 'en' } as unknown as ClubPageData, { profile: p, line: null }, eveningWords('en'))).toEqual(looks);
  });

  it('are a real woman’s looks too, without the label', () => {
    expect(looksOf(of(withMedia('a', 'Raluca', media, ['one']), false), eveningWords('en'), 'AI')!.map(l => l.aiLabel)).toEqual([undefined]);
  });

  it('stay her photos when she has no others, and end the borrowing', () => {
    const p = of(withMedia(Object.keys(BORROWED_PICTURES)[0]!, 'Marisol', [picture('one')], ['one']));
    expect(p.view.media!.items.map(m => m.url)).toEqual(['https://gw.test/one']);
  });

  it('stay her photos beside a clip, which is never her cover', () => {
    const clip = picture('clip', { kind: 'video' });
    const p = of(withMedia('a', 'Raluca', [clip, picture('one')], ['one']));
    expect(p.view.media!.items.map(m => [m.id, m.kind])).toEqual([['one', 'photo'], ['clip', 'video']]);
    expect(p.view.media!.cover!.id).toBe('one');
    expect(of(withMedia('a', 'Raluca', [clip, ...media], ['one', 'two'])).view.media!.cover!.id).toBe('photo');
  });

  it('make room for clips: her own in place of the example’s, and none for a real woman without', () => {
    const w = eveningWords('en');
    const clip = picture('clip', { kind: 'video' });
    const [name, examples] = Object.entries(EXAMPLE_CLIPS)[0] ?? ['nobody', []];
    expect(clipsOf(of(withMedia('a', name, [clip, ...media])), w).map(c => [c.src, c.video, !!c.aiLabel])).toEqual([['https://gw.test/clip', true, true]]);
    expect(clipsOf(of(withMedia('a', name, media)), w).map(c => c.src)).toEqual(examples);
    expect(clipsOf(of(withMedia('a', name, media), false), w)).toEqual([]);
  });

  it('are photos like any other while the gateway names none, or when they are blurred', () => {
    expect(of(withMedia('a', 'Amara', media)).figure).toBeUndefined();
    expect(of(withMedia('a', 'Amara', [picture('one', { blurred: true })], ['one'])).cutouts).toBeUndefined();
  });
});

describe('a moving picture of an invented woman', () => {
  const data = (p: NonNullable<ReturnType<typeof clubProfileFromGateway>>) => ({ girls: [{ profile: p, line: null }], locale: 'en' }) as unknown as ClubPageData;

  it('comes first on her page, also when she has no other looks, and never on a real woman’s', () => {
    const film = movingSrc('Océane')!;
    const invented = clubProfileFromGateway(granted('a', 'Océane'), 'en', { example: true })!;
    expect(deskLooks(data(invented), { profile: invented, line: null }, eveningWords('en'))!.map(l => l.moving)).toEqual([film.moving]);
    // the phone page takes hers from looksOf
    expect(looksOf(invented, eveningWords('en'), 'AI')!.map(l => l.moving)).toEqual([film.moving]);
    const real = clubProfileFromGateway(granted('a', 'Océane'), 'en')!;
    expect(deskLooks(data(real), { profile: real, line: null }, eveningWords('en'))?.some(l => l.moving) ?? false).toBe(false);
  });
});

describe('landscape versions of her photos', () => {
  const photo = (id: string, width: number, height: number, alt: string) => ({ id, kind: 'photo', url: `https://gw.test/${id}`, width, height, alt });
  const of = (media: object[]) => {
    const p = granted('a', 'Amara');
    return clubProfileFromGateway({ ...p, public: { ...p.public, media } as unknown as DirectoryProfile['public'] }, 'en')!;
  };

  it('belong to the upright photo right before them with the same description, and are not photos of their own', () => {
    const p = of([photo('one', 900, 1600, 'A'), photo('one-wide', 1600, 900, 'A'), photo('two', 900, 1600, 'B')]);
    expect(p.view.media!.items.map(m => m.id)).toEqual(['one', 'two']);
    expect(p.wide).toEqual({ one: 'https://gw.test/one-wide' });
  });

  it('are ordinary photos when the description differs or is missing, or nothing upright comes first', () => {
    for (const media of [[photo('one', 900, 1600, 'A'), photo('w', 1600, 900, 'B')], [photo('one', 900, 1600, ''), photo('w', 1600, 900, '')], [photo('w', 1600, 900, 'A'), photo('one', 900, 1600, 'A')]]) {
      const p = of(media);
      expect(p.view.media!.items).toHaveLength(2);
      expect(p.wide).toBeUndefined();
    }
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

  it('wears the example’s looks, after her own film if she has one', () => {
    const [amara, marisol] = list(true);
    expect(looksOf(marisol!, eveningWords('en'), 'AI')?.filter(l => !l.moving).map(l => l.src)).toEqual(['coat', 'dress', 'robe'].map(l => `/club-art/six-angels/looks/vera-${l}.webp`));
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
