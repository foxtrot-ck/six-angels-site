// What the entry screen keeps, the page language it picks, and the {slots} of a text. Apart from i18n.ts, so that a client
// component takes no dictionary with it. Pure.
import { KEEPS } from '@/clubs/six-angels/names';

/** the visitor's own choices, set on the entry screen (components/club-site/intro, lib/club-site/entry-actions.ts):
 *  the page language (one of the club's `languages`) and that they said they are an adult. Both last 30 days. */
export const CLUB_LANG_COOKIE = 'club-lang';
export const CLUB_AGE_COOKIE = KEEPS.entered;
/** its value: an adult, or an adult who has also ticked that the profiles are invented (a pitch) */
export const ageAnswer = (understoodInvented: boolean) => (understoodInvented ? '2' : '1');
export const CLUB_ENTRY_MAX_AGE = 30 * 24 * 60 * 60;

/** the page language: the visitor's choice when the club speaks it, else the club's first language */
export function pickClubLocale<L extends string>(chosen: string | undefined, languages: readonly [L, ...L[]]): L {
  const want = chosen?.slice(0, 2).toLowerCase();
  return languages.find(l => l === want) ?? languages[0];
}

export const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
