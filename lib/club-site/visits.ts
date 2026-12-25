// Counting visits to the club's site (Vercel Web Analytics): off unless CLUB_ANALYTICS=on. Only visits from the countries
// listed: Switzerland asks us to say it (privacyVisits, i18n.ts) and to take no for an answer; Germany and Austria wait for
// a lawyer. What is sent is decided in countedPage: never which woman, venue or chat. The apps (/console, /me) and the
// password page are not counted.
const COUNTRIES: readonly string[] = ['CH'];

export const clubVisitsOn = () => process.env.CLUB_ANALYTICS === 'on';

/** whether a request is a visit to count: Vercel writes the visitor's country into this header */
export const countsVisit = (headers: Headers) => clubVisitsOn() && COUNTRIES.includes(headers.get('x-vercel-ip-country') ?? '');

/** the pages counted under their own address */
const PAGES = new Set(['/', '/women', '/today', '/venues', '/club', '/how-it-works', '/prices', '/glow', '/messages', '/legal', '/manifesto', '/straight-talk', '/guide']);
/** the pages about one woman, venue or chat, and the one name they all share */
const ONE_OF: readonly [RegExp, string][] = [
  [/^\/women\/[^/]+$/, '/women/profile'],
  [/^\/venues\/[^/]+$/, '/venues/venue'],
  [/^\/messages\/[^/]+$/, '/messages/chat'],
];

/** the name a page is counted under, or null for not at all (a page that is not listed, too) */
export function countedPage(pathname: string): string | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (PAGES.has(clean)) return clean;
  return ONE_OF.find(([page]) => page.test(clean))?.[1] ?? null;
}
