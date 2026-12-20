// The page language and the age gate of a club deployment, per request: the visitor's choices from the entry screen
// (components/club-site/intro), kept in two cookies (lib/club-site/i18n.ts). Every club page, the chrome and the
// content (lib/club-site/content.ts) ask here; nothing else decides the language.
import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import type { ClubLanguage } from './config';
import { CLUB_AGE_COOKIE, CLUB_LANG_COOKIE, pickClubLocale } from './i18n';
import { requireClubConfig } from './mode';

const read = cache(async (): Promise<{ lang?: string; age?: string }> => {
  try {
    const jar = await cookies();
    return { lang: jar.get(CLUB_LANG_COOKIE)?.value, age: jar.get(CLUB_AGE_COOKIE)?.value };
  } catch {
    // outside a request (a script, a test): the club's first language, nobody asked yet
    return {};
  }
});

/** the language of this request's pages */
export const clubLocale = async (): Promise<ClubLanguage> => pickClubLocale((await read()).lang, requireClubConfig().languages);

/** whether this visitor has chosen a language themselves (else the entry screen may guess from the browser) */
export const clubLocaleChosen = async (): Promise<boolean> => Boolean((await read()).lang);

/** whether this visitor has passed the age gate */
export const clubAgePassed = async (): Promise<boolean> => (await read()).age === '1';
