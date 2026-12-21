// A club site that shows a gateway's profiles (lib/club-site/gateway-profiles.ts): which source a deployment reads,
// a granted profile as the club's pages want it, and the around-the-clock roster of a house that never closes.
import { describe, expect, it } from 'vitest';
import { RosterFile } from '@/lib/club-site/content-schema';
import { announceableProfileIds, aroundTheClock, clubProfileFromGateway, clubProfileSource, clubProfilesFromGateway } from '@/lib/club-site/gateway-profiles';
import { isFullDayShift, isInToday, rosterLine, rosterLineText, rosterShifts, rosterWindow } from '@/lib/club-site/roster';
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

  it('neutralises a gateway address that names another city, keeping it as the redirect source', () => {
    const list = clubProfilesFromGateway([granted('a', 'Amara', 'amara-geneve'), granted('b', 'Mia', 'mia-bern'), granted('c', 'Mia', 'mia-zurich')], 'en');
    const byId = new Map(list.map(p => [p.profileId, p]));
    expect(byId.get('a')).toMatchObject({ slug: 'amara', legacySlug: 'amara-geneve' });
    // two Mias: the first by profile id keeps the plain address, the second is numbered — in every language
    expect(byId.get('b')).toMatchObject({ slug: 'mia', legacySlug: 'mia-bern' });
    expect(byId.get('c')).toMatchObject({ slug: 'mia-2', legacySlug: 'mia-zurich' });
    const de = clubProfilesFromGateway([granted('c', 'Mia', 'mia-zurich'), granted('b', 'Mia', 'mia-bern'), granted('a', 'Amara', 'amara-geneve')], 'de');
    expect(new Map(de.map(p => [p.profileId, p.slug]))).toEqual(new Map(list.map(p => [p.profileId, p.slug])));
  });

  it('derives her facts from one source: age and height read the same in every language', () => {
    const base = granted('a', 'Amara', 'amara-geneve');
    const projection = {
      ...(base.public as object),
      identity: { public: { working_name: 'Amara', slug: 'amara-geneve', public_age: { mode: 'range', displayed_value: '30-35' }, attributes: { height_cm: 179 } } },
    };
    const profile = { ...base, directory: projection, public: projection } as DirectoryProfile;
    for (const locale of ['en', 'de', 'fr', 'it']) {
      const view = clubProfileFromGateway(profile, locale)!.view;
      expect(view.identity.age).toBe('30–35');
      expect(view.attributes?.find(a => a.key === 'height')?.value).toBe(179);
    }
  });
});

describe('a worker who hid her shifts (show_shifts_publicly off)', () => {
  const scheduled = (id: string, name: string, shiftsPublic: boolean): DirectoryProfile => {
    const base = granted(id, name);
    const projection = {
      ...(base.public as object),
      availability: {
        timezone: 'Europe/Zurich',
        schedule: [{ days: ['wed', 'thu', 'sat'], from: '16:00', to: '24:00' }],
        notice_required: '3h',
        shifts_public: shiftsPublic,
      },
    };
    return { ...base, directory: projection, public: projection } as DirectoryProfile;
  };

  it('carries the switch in the view and withholds her schedule, in every language', () => {
    for (const locale of ['en', 'de', 'fr', 'it']) {
      const hidden = clubProfileFromGateway(scheduled('h', 'Daria', false), locale)!;
      expect(hidden.shiftsPublic).toBe(false);
      expect(hidden.view.availability?.shiftsPublic).toBe(false);
      expect(hidden.view.availability?.schedule).toBeUndefined();
      const shown = clubProfileFromGateway(scheduled('s', 'Vera', true), locale)!;
      expect(shown.shiftsPublic).toBe(true);
      expect(shown.view.availability?.schedule).toHaveLength(1);
    }
  });

  it('derives no shifts for her: not in today, no line, no bookable times', () => {
    const now = new Date('2026-12-21T12:00:00Z'); // a Monday
    const profiles = clubProfilesFromGateway([scheduled('h', 'Daria', false), scheduled('s', 'Vera', true)], 'en');
    const shifts = rosterShifts(aroundTheClock(announceableProfileIds(profiles), now, 'Europe/Zurich'), 'Europe/Zurich', ref => ref);
    expect(shifts.some(s => s.profileId === 'h')).toBe(false);
    expect(rosterLine(shifts, 'h', now, 'Europe/Zurich')).toBeNull();
    expect(isInToday(rosterLine(shifts, 'h', now, 'Europe/Zurich'))).toBe(false);
    // the worker who left the switch on is unaffected
    expect(isInToday(rosterLine(shifts, 's', now, 'Europe/Zurich'))).toBe(true);
  });

  it('defaults to announceable when the gateway served no preference', () => {
    const p = clubProfileFromGateway(granted('a', 'Amara'), 'en')!;
    expect(p.shiftsPublic).toBe(true);
    expect(announceableProfileIds([p])).toEqual(['a']);
  });
});

describe('a house that receives around the clock', () => {
  it('has everyone in, at any hour of the week, as a roster the pages can read', () => {
    const ids = ['a', 'b', 'c'];
    for (const iso of ['2026-12-11T14:40:00Z', '2026-12-13T22:59:59Z', '2026-12-13T23:00:00Z', '2026-12-14T03:00:00Z']) {
      const now = new Date(iso);
      const roster = aroundTheClock(ids, now, 'Europe/Zurich');
      expect(RosterFile.safeParse(roster).success).toBe(true);
      expect(roster.shifts).toHaveLength(ids.length * 21);
      const shifts = rosterShifts(roster, 'Europe/Zurich', ref => ref);
      for (const id of ids) expect(isInToday(rosterLine(shifts, id, now, 'Europe/Zurich'))).toBe(true);
    }
    expect(aroundTheClock([], new Date(), 'Europe/Zurich').shifts).toEqual([]);
  });

  it('reads as "in today · hours to be confirmed", never "until 00:00", in every language', () => {
    const now = new Date('2026-12-21T00:11:00Z'); // Monday 01:11 in Zurich, just after the week rolled over
    const shifts = rosterShifts(aroundTheClock(['a'], now, 'Europe/Zurich'), 'Europe/Zurich', ref => ref);
    expect(shifts.every(s => isFullDayShift(s, 'Europe/Zurich'))).toBe(true);
    const line = rosterLine(shifts, 'a', now, 'Europe/Zurich');
    expect(line).toEqual({ kind: 'today' });
    expect(rosterLineText(line, 'en')).toBe('In today · hours to be confirmed');
    expect(rosterLineText(line, 'de')).toBe('Heute da · Zeiten folgen');
    expect(rosterLineText(line, 'fr')).toBe('Là aujourd’hui · horaires à confirmer');
    expect(rosterLineText(line, 'it')).toBe('Oggi qui · orari da confermare');
  });

  it('keeps the coming weekend inside the roster window (26/27 Dec from Mon 21 Dec)', () => {
    const now = new Date('2026-12-21T00:11:00Z');
    const shifts = rosterShifts(aroundTheClock(['a'], now, 'Europe/Zurich'), 'Europe/Zurich', ref => ref);
    const window = rosterWindow(shifts, now, 'Europe/Zurich');
    expect(window.from <= '2026-12-21').toBe(true);
    expect(window.to >= '2026-12-27').toBe(true);
    // and she is still in on those days, not only in the window's label
    for (const iso of ['2026-12-26T12:00:00Z', '2026-12-27T12:00:00Z']) {
      expect(isInToday(rosterLine(shifts, 'a', new Date(iso), 'Europe/Zurich'))).toBe(true);
    }
  });
});
