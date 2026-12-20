// The language of the console and her app for this request: the switch's cookie, else the browser's first
// language we have, else English. Server-only.
import 'server-only';
import { cookies, headers } from 'next/headers';
import { APP_LANG_COOKIE, isAppLanguage, type AppLanguage } from './strings';

export async function appLocale(): Promise<AppLanguage> {
  const chosen = (await cookies()).get(APP_LANG_COOKIE)?.value;
  if (isAppLanguage(chosen)) return chosen;
  const accept = (await headers()).get('accept-language') ?? '';
  for (const part of accept.split(',')) {
    const l = part.trim().slice(0, 2).toLowerCase();
    if (isAppLanguage(l)) return l;
  }
  return 'en';
}
