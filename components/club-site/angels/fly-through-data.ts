// What the fly-through (fly-through.tsx) shows: the women who are in today, in the order of the women page (Matthew,
// 2026-12-27: "this screen will only show today profiles not future"). Everything about her is the row's own data
// (women-row-data.ts). Pure.
import type { ClubPageData } from '@/lib/club-site/page-data';
import { rowWomen, type RowWoman } from './women-row-data';

/** @param flights her page is a flight too (fly-profile.tsx), so a woman opens that one */
export function flyWomen(data: ClubPageData, today: ClubPageData['girls'], flights: boolean): RowWoman[] {
  return rowWomen(data, today).map(w => (flights ? { ...w, href: w.href.replace(/^\/women\//, '/fly-through/') } : w));
}

/** the distance between two women; the camera looks along it */
export const GAP = 6;

/** how far along each woman stands */
export const flyPlaces = (count: number): number[] => Array.from({ length: count }, (_, i) => i * GAP);
