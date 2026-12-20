// What every language of the company site shares and does not translate: the URLs of its pages, the directory's and
// the docs' addresses, and the worker app's screenshots. A language file passes in its own words.
import type { Screen } from '@/content/company';
import { companyHref, type CompanyLocale } from './locales';

// on f-ck.co itself (NEXT_PUBLIC_COMPANY_SITE=on, proxy.ts) the directory lives on its own host
export const DIRECTORY_HREF = process.env.NEXT_PUBLIC_COMPANY_SITE === 'on' ? 'https://directory.f-ck.co' : '/';
/** the docs are English only, in every language (app/company/docs; /docs on f-ck.co) */
export const DOCS_HREF = '/company/docs';

/** one language's page URLs */
export function pageLinks(locale: CompanyLocale) {
  return {
    home: companyHref(locale),
    why: companyHref(locale, 'why'),
    how: companyHref(locale, 'how'),
    build: companyHref(locale, 'build'),
    status: companyHref(locale, 'status'),
    open: companyHref(locale, 'open'),
    straightTalk: companyHref(locale, 'straight-talk'),
    app: companyHref(locale, 'app'),
    docs: DOCS_HREF,
    guide: companyHref(locale, 'guide'),
    directory: DIRECTORY_HREF,
  };
}

export type ScreenKey = 'today' | 'profile' | 'whereShown' | 'messages' | 'chat' | 'schedule';

const SCREEN_FILES: Record<ScreenKey, string> = {
  today: 'home',
  profile: 'profile',
  whereShown: 'where-shown',
  messages: 'inbox',
  chat: 'chat',
  schedule: 'schedule',
};

/** the worker app mock's screens (dark and light pictures) with one language's alt texts. The pictures show the
 *  English mock, so the alt texts describe them in the page's language. */
export function appScreens(alts: Record<ScreenKey, string>): Record<ScreenKey, Screen> {
  return Object.fromEntries(
    (Object.keys(SCREEN_FILES) as ScreenKey[]).map(key => [
      key,
      { src: `/company/app/${SCREEN_FILES[key]}.webp`, srcLight: `/company/app/light/${SCREEN_FILES[key]}.webp`, alt: alts[key] },
    ]),
  ) as Record<ScreenKey, Screen>;
}
