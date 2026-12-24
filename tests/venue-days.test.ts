// The venues page (components/club-site/angels/app-houses.tsx): who stands at which venue, and who comes next to an
// empty one. Invented data only.
import { describe, expect, it } from 'vitest';
import { studioDays } from '@/components/club-site/angels/app-houses';
import type { ClubPageData } from '@/lib/club-site/page-data';

const now = new Date('2026-12-24T12:00:00Z');
const shift = (profileId: string, day: number, houseId: string) => ({ profileId, houseId, start: new Date(`2026-12-${day}T10:00:00Z`), end: new Date(`2026-12-${day}T20:00:00Z`) });
const girl = (profileId: string, name: string) => ({ profile: { profileId, name } });
const data = (shifts: ReturnType<typeof shift>[]) =>
  ({ locale: 'en', now, girls: [girl('a', 'Ada'), girl('b', 'Bea')], site: { shifts, timezone: 'Europe/Zurich', config: {} } }) as unknown as ClubPageData;

describe('the venues page’s days', () => {
  it('names every woman of the next day at a venue with nobody in, and nobody at one with women in', () => {
    const [today, friday] = studioDays(data([shift('a', 25, 'schlieren'), shift('b', 25, 'schlieren'), shift('a', 24, 'zug')]));
    expect(today!.at).toEqual({ a: 'zug' });
    expect(today!.nextHere.schlieren).toEqual({ a: 'Ada is here on Friday.', b: 'Bea is here on Friday.' });
    expect(today!.nextHere.zug).toBeUndefined();
    expect(friday!.nextHere.schlieren).toBeUndefined();
  });

  it('leaves a venue nobody comes to this week empty', () => {
    expect(studioDays(data([shift('a', 24, 'zug')]))[0]!.nextHere.staefa).toBeUndefined();
  });
});
