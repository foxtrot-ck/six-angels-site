// Who may change the pitch settings (app/club-site/settings): whoever holds CLUB_SETTINGS_PASSWORD, through its own
// signed cookie (the site session's signing, keyed with the settings password instead, so the two never stand in
// for each other). Without CLUB_SETTINGS_PASSWORD: open outside production, closed in production.
import 'server-only';
import { cookies } from 'next/headers';
import { sessionKeys, verifySessionCookie, type SessionKeys } from './session';

export const SETTINGS_COOKIE = 'club_site_settings';

export function settingsKeys(env: Record<string, string | undefined> = process.env): SessionKeys {
  return { ...sessionKeys(env), club: `${sessionKeys(env).club}:settings`, password: env.CLUB_SETTINGS_PASSWORD || undefined };
}

export type SettingsAccess = 'open' | 'locked' | 'closed';

export async function settingsAccess(env: Record<string, string | undefined> = process.env): Promise<SettingsAccess> {
  const keys = settingsKeys(env);
  if (!keys.password) return env.NODE_ENV === 'production' ? 'closed' : 'open';
  if (env.NODE_ENV === 'production' && !keys.secret) return 'closed';
  return (await verifySessionCookie((await cookies()).get(SETTINGS_COOKIE)?.value, keys)) ? 'open' : 'locked';
}
