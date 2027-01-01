// What every club site says about the platform it runs on: f-ck.co's name and address, the footer's "Powered by"
// line and the words around f-ck.co's guide (/guide). Pure: the footers, the guide page and the tests read it.
import { asWritten } from '@/lib/club-site/as-written';
import { COMPANY_LOCALES, type CompanyLocale } from '@/content/company/locales';

export const PLATFORM_NAME = asWritten('f-ck.co');
/** where the platform's site is reachable: f-ck.app while f-ck.co is switched off (Matthew, 2026-12-24) */
export const PLATFORM_URL = asWritten('https://f-ck.app');

type Lang = 'en' | 'de' | 'fr' | 'it';

interface PlatformWords {
  /** the footer line; the name itself is the link */
  poweredBy: string;
  /** the link to the guide in a footer or a menu */
  guide: string;
  /** the same link where there is one word of room: the top bar, the phone's "more" corner */
  guideShort: string;
  /** above the guide's opening: whose guide this is ("{club}" is the site's own name) */
  guideByline: string;
  /** the link in that line */
  guideSource: string;
}

const WORDS: Record<Lang, PlatformWords> = asWritten({
  en: { poweredBy: 'Powered by', guide: 'The f-ck.co guide', guideShort: 'Guide', guideByline: 'This is the f-ck.co guide to sex work, shown here by {club}.', guideSource: 'Read it on f-ck.co' },
  de: { poweredBy: 'Läuft mit', guide: 'Der f-ck.co-Guide', guideShort: 'Guide', guideByline: 'Das ist der f-ck.co-Guide zur Sexarbeit, hier gezeigt von {club}.', guideSource: 'Auf f-ck.co lesen' },
  fr: { poweredBy: 'Propulsé par', guide: 'Le guide f-ck.co', guideShort: 'Guide', guideByline: 'Ceci est le guide f-ck.co du travail du sexe, présenté ici par {club}.', guideSource: 'Le lire sur f-ck.co' },
  it: { poweredBy: 'Realizzato con', guide: 'La guida f-ck.co', guideShort: 'Guida', guideByline: 'Questa è la guida f-ck.co al lavoro sessuale, presentata qui da {club}.', guideSource: 'Leggila su f-ck.co' },
}, 'platform');

export function platformWords(locale: string): PlatformWords {
  return WORDS[locale.slice(0, 2).toLowerCase() as Lang] ?? WORDS.en;
}

/** the language of f-ck.co's own pages for a club page's language (English when f-ck.co has none) */
export function platformLocale(locale: string): CompanyLocale {
  const l = locale.slice(0, 2).toLowerCase();
  return (COMPANY_LOCALES as readonly string[]).includes(l) ? (l as CompanyLocale) : 'en';
}

/**
 * A link of f-ck.co's own pages as an address on its site: its pages live under /company in this codebase and at the
 * root there ("/company/de/why" → "https://f-ck.app/de/why"). Anything else is returned as it is.
 */
export function platformHref(href: string): string {
  if (href === '/company') return PLATFORM_URL;
  return href.startsWith('/company/') ? PLATFORM_URL + href.slice('/company'.length) : href;
}
