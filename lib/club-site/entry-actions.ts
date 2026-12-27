'use server';
// The entry screen's one action (components/club-site/intro): "Enter" says the visitor is an adult and sets the page
// language, both remembered for 30 days (lib/club-site/i18n.ts). Setting the cookies redraws the page in that language.
import { cookies } from 'next/headers';
import { ageAnswer, CLUB_AGE_COOKIE, CLUB_ENTRY_MAX_AGE, CLUB_LANG_COOKIE, pickClubLocale } from './i18n';
import { isClubMode, requireClubConfig } from './mode';

export async function enterClub(language: string, understoodInvented = false): Promise<void> {
  if (!isClubMode()) return;
  const jar = await cookies();
  const base = { path: '/', sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', maxAge: CLUB_ENTRY_MAX_AGE };
  jar.set(CLUB_AGE_COOKIE, ageAnswer(understoodInvented === true), base);
  jar.set(CLUB_LANG_COOKIE, pickClubLocale(language, requireClubConfig().languages), base);
}

/** the footer's language switch: the page language only (the age answer stays as it is) */
export async function setClubLanguage(language: string): Promise<void> {
  if (!isClubMode()) return;
  (await cookies()).set(CLUB_LANG_COOKIE, pickClubLocale(language, requireClubConfig().languages), { path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: CLUB_ENTRY_MAX_AGE });
}
