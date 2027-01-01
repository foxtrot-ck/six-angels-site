// The venues page (components/club-site/angels/app-houses.tsx): who stands at which venue, and which venues are on the
// page on a day. Invented data only.
import { describe, expect, it } from 'vitest';
import { studioDays } from '@/components/club-site/angels/app-houses';
import type { ClubPageData } from '@/lib/club-site/page-data';

const now = new Date('2026-12-24T12:00:00Z');
const shift = (profileId: string, day: number, houseId: string) => ({ profileId, houseId, start: new Date(`2026-12-${day}T10:00:00Z`), end: new Date(`2026-12-${day}T20:00:00Z`) });
const girl = (profileId: string, name: string) => ({ profile: { profileId, name } });
const data = (shifts: ReturnType<typeof shift>[], unreadHouses?: string[]) =>
  ({ locale: 'en', now, girls: [girl('a', 'Ada'), girl('b', 'Bea')], site: { shifts, unreadHouses, placedByRosters: true, timezone: 'Europe/Zurich', config: {} } }) as unknown as ClubPageData;

describe('the venues on the page', () => {
  it('are those with someone in on that day, and one comes back on the day someone is', () => {
    const [today, friday, saturday] = studioDays(data([shift('a', 24, 'waedenswil'), shift('a', 25, 'schlieren'), shift('b', 25, 'schlieren')]));
    expect(today!.shown).toEqual(['waedenswil']);
    expect(today!.at).toEqual({ a: 'waedenswil' });
    expect(friday!.shown).toEqual(['schlieren']);
    expect(saturday!.shown).toEqual([]);
    expect(saturday!.sum).toBe('Nobody listed on Saturday');
  });

  it('keep one whose roster could not be read, which is not an empty one', () => {
    const [today] = studioDays(data([shift('a', 24, 'waedenswil')], ['staefa']));
    expect(today!.shown).toEqual(['staefa', 'waedenswil']);
    expect(today!.counts.staefa).toBeUndefined();
    // nothing read at all: never "nobody"
    expect(studioDays(data([], ['staefa']))[0]!.sum).toBe('Not known right now');
  });
});
