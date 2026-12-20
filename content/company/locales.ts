// The company site's languages and its URLs. Pure functions, no copy: used by the pages, the client chrome (language
// switcher, first-visit hint) and proxy.ts (company mode), so a page and its URL are defined in one place.
//
//   English (the source)   /company, /company/why, … /company/app      f-ck.co: /, /why, … /app
//   the others             /company/de, /company/de/why, …            f-ck.co: /de, /de/why, …
//
// English-only pages (the docs, the guide) have no language prefix; the other languages link them with "(English)"
// after their name.

export const COMPANY_LOCALES = ['en', 'de', 'fr', 'it', 'ro', 'es'] as const;
export type CompanyLocale = (typeof COMPANY_LOCALES)[number];
export const DEFAULT_LOCALE: CompanyLocale = 'en';

/** each language in itself, for the switcher */
export const LOCALE_NAMES: Record<CompanyLocale, string> = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  it: 'Italiano',
  ro: 'Română',
  es: 'Español',
};

/** the pages every language has, by their slug under /company ('' is the front page) */
export const LOCALISED_PAGES = ['', 'why', 'how', 'build', 'status', 'open', 'straight-talk', 'app', 'guide'] as const;
export type CompanyPage = (typeof LOCALISED_PAGES)[number];

/** single pages that exist in English only (none today; the docs have their own routing in proxy.ts: /docs/**).
 *  companyRoute serves one in company mode at /<page>, and the other languages link it as "… (English)". */
export const ENGLISH_ONLY_PAGES: readonly string[] = [];

export function isCompanyLocale(value: string | null | undefined): value is CompanyLocale {
  return !!value && (COMPANY_LOCALES as readonly string[]).includes(value);
}

/** on f-ck.co itself (NEXT_PUBLIC_COMPANY_SITE=on) the pages sit at the root; elsewhere under /company */
const companySite = () => process.env.NEXT_PUBLIC_COMPANY_SITE === 'on';

/** the public URL of a page in a language: `companyHref('de', 'app')` = /company/de/app (or /de/app on f-ck.co) */
export function companyHref(locale: CompanyLocale, page: string = '', hash = ''): string {
  const lang = locale === DEFAULT_LOCALE || ENGLISH_ONLY_PAGES.includes(page) ? '' : `/${locale}`;
  const path = `${companySite() ? '' : '/company'}${lang}${page ? `/${page}` : ''}` || '/';
  return hash ? `${path}#${hash}` : path;
}

/** where a pathname is in the company site, in either form (/company/de/app or /de/app): its language and page.
 *  Unknown paths come back as English home, which is what the chrome should fall back to. */
export function parseCompanyPath(pathname: string | null | undefined): { locale: CompanyLocale; page: string } {
  const parts = (pathname ?? '/').split(/[?#]/)[0]!.split('/').filter(Boolean);
  if (parts[0] === 'company') parts.shift();
  const locale = isCompanyLocale(parts[0]) && parts[0] !== DEFAULT_LOCALE ? (parts.shift() as CompanyLocale) : DEFAULT_LOCALE;
  return { locale, page: parts.join('/') };
}

/** company mode (proxy.ts): the app route behind a public path on f-ck.co, or null for anything that is not a page.
 *  Accepts the short form (/de/app) and the long one (/company/de/app); English has no prefix, /en is not a page. */
export function companyRoute(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'company') parts.shift();
  let lang = '';
  if (parts.length && isCompanyLocale(parts[0])) {
    if (parts[0] === DEFAULT_LOCALE) return null;
    lang = parts.shift()!;
  }
  if (parts.length > 1) return null;
  const page = parts[0] ?? '';
  const known = (LOCALISED_PAGES as readonly string[]).includes(page) || (!lang && ENGLISH_ONLY_PAGES.includes(page));
  if (!known) return null;
  return `/company${lang ? `/${lang}` : ''}${page ? `/${page}` : ''}`;
}

/** the hreflang alternates of a page, for its metadata */
export function companyAlternates(locale: CompanyLocale, page: CompanyPage) {
  const languages: Record<string, string> = Object.fromEntries(COMPANY_LOCALES.map(l => [l, companyHref(l, page)]));
  languages['x-default'] = companyHref(DEFAULT_LOCALE, page);
  return { canonical: companyHref(locale, page), languages };
}

/** the best supported language in a browser's list (navigator.languages, i.e. its Accept-Language), or null */
export function preferredLocale(languages: readonly string[]): CompanyLocale | null {
  for (const tag of languages) {
    const base = tag.toLowerCase().split('-')[0];
    if (isCompanyLocale(base)) return base;
  }
  return null;
}
