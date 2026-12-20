'use server';
// The club site's sign-in (README "Club sites"): one shared password, compared in constant time; at most 10 wrong
// tries per 15 minutes per address (in memory, per server instance); then the signed cookie and back to the page
// asked for (same-site paths only).
import { clubLocale } from '@/lib/club-site/locale';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { afterLogin } from '@/lib/club-site/gate';
import { clubStrings } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { CLUB_SESSION_COOKIE, CLUB_SESSION_MAX_AGE, checkPassword, makeSessionCookie, sessionKeys } from '@/lib/club-site/session';

export interface LoginState { error: string | null }

const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 10;
const failures = new Map<string, number[]>();

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!isClubMode()) return { error: 'Not found.' };
  const t = clubStrings(await clubLocale());
  const keys = sessionKeys();
  if (!keys.password || (process.env.NODE_ENV === 'production' && !keys.secret)) return { error: t.notConfigured };
  const h = await headers();
  const who = (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'unknown').trim();
  const recent = (failures.get(who) ?? []).filter(at => at > Date.now() - WINDOW_MS);
  if (recent.length >= MAX_FAILURES) return { error: t.tooMany };
  const password = form.get('password');
  if (typeof password !== 'string' || !(await checkPassword(password, keys))) {
    failures.set(who, [...recent, Date.now()]);
    return { error: t.wrongPassword };
  }
  failures.delete(who);
  const value = await makeSessionCookie(keys);
  if (!value) return { error: t.notConfigured };
  (await cookies()).set(CLUB_SESSION_COOKIE, value, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: CLUB_SESSION_MAX_AGE });
  redirect(afterLogin(form.get('next')));
}
