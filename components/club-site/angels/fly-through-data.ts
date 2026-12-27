// What the fly-through (fly-through.tsx) shows: the women of the women page, in the same order, each with the day she is
// next in as the huge word one flies through ("Today", "Tomorrow", "Saturday", then "Coming up" for everyone whose
// roster names no day). Everything else about her is the row's own data (women-row-data.ts). Pure.
import type { AngelsWords } from '@/clubs/six-angels/words';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { appGirls } from './app-data';
import { rowWomen, type RowWoman } from './women-row-data';

export interface FlyWoman extends RowWoman {
  day: string;
}

/** @param flights her page is a flight too (fly-profile.tsx), so a woman opens that one */
export function flyWomen(data: ClubPageData, girls: ClubPageData['girls'], flights: boolean, words: Pick<AngelsWords, 'app' | 'stage'>): FlyWoman[] {
  const next = new Map(appGirls(data, girls).map(a => [a.id, a.next]));
  const weekday = new Intl.DateTimeFormat(data.locale, { weekday: 'long', timeZone: 'UTC' });
  return rowWomen(data, girls).map(w => {
    const shift = next.get(w.id);
    const day = w.today ? words.app.today : !shift ? words.stage.later : shift.inDays === 1 ? words.app.tomorrow : weekday.format(new Date(`${shift.date}T12:00:00Z`));
    return { ...w, ...(flights ? { href: w.href.replace(/^\/women\//, '/fly-through/') } : {}), day: day.charAt(0).toLocaleUpperCase(data.locale) + day.slice(1) };
  });
}

/** the distance between two women, and the extra before a new day; the camera looks along it */
export const GAP = 6;
export const NEW_DAY = 3;

/** how far along each woman stands, and where each day's word hangs: just behind its first woman */
export function flyPlaces(days: readonly string[]): { women: number[]; words: { text: string; z: number; before: number }[] } {
  const women: number[] = [];
  const words: { text: string; z: number; before: number }[] = [];
  let z = 0;
  days.forEach((text, i) => {
    const fresh = text !== days[i - 1];
    if (i) z += GAP + (fresh ? NEW_DAY : 0);
    if (fresh) words.push({ text, z: z + 2, before: i });
    women.push(z);
  });
  return { women, words };
}
