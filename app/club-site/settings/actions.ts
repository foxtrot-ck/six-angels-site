'use server';
// The pitch settings page's actions (README "Club sites"): unlock with CLUB_SETTINGS_PASSWORD (its own signed cookie,
// separate from the site password's), and save. Without CLUB_SETTINGS_PASSWORD the page is open outside production
// and closed in production. Wrong tries are limited like the site's sign-in.
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isClubMode } from '@/lib/club-site/mode';
import { PitchSettings, SETTING_CHOICES, saveSettings } from '@/lib/club-site/settings';
import { settingsAccess, settingsKeys, SETTINGS_COOKIE } from '@/lib/club-site/settings-access';
import { CLUB_SESSION_MAX_AGE, checkPassword, makeSessionCookie } from '@/lib/club-site/session';

export interface UnlockState { error: string | null }

const failures = new Map<string, number[]>();

export async function unlockSettings(_prev: UnlockState, form: FormData): Promise<UnlockState> {
  if (!isClubMode()) return { error: 'Not found.' };
  const keys = settingsKeys();
  if (!keys.password) return { error: 'No settings password is set (CLUB_SETTINGS_PASSWORD).' };
  const h = await headers();
  const who = (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'unknown').trim();
  const recent = (failures.get(who) ?? []).filter(at => at > Date.now() - 15 * 60_000);
  if (recent.length >= 10) return { error: 'Too many tries. Wait a few minutes.' };
  const password = form.get('password');
  if (typeof password !== 'string' || !(await checkPassword(password, keys))) {
    failures.set(who, [...recent, Date.now()]);
    return { error: 'Wrong password.' };
  }
  failures.delete(who);
  const value = await makeSessionCookie(keys);
  if (!value) return { error: 'Not set up.' };
  (await cookies()).set(SETTINGS_COOKIE, value, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: CLUB_SESSION_MAX_AGE });
  redirect('/settings');
}

export async function saveSettingsAction(form: FormData): Promise<void> {
  if (!isClubMode() || (await settingsAccess()) !== 'open') redirect('/settings');
  const pick = <K extends keyof typeof SETTING_CHOICES>(k: K) => {
    const v = form.get(k);
    return (SETTING_CHOICES[k] as readonly string[]).includes(String(v)) ? (v as (typeof SETTING_CHOICES)[K][number]) : undefined;
  };
  const on = (k: string) => form.get(k) === 'on';
  const settings = PitchSettings.parse({
    home: pick('home'),
    profilePage: pick('profilePage'),
    phoneProfile: pick('phoneProfile'),
    girlsList: pick('girlsList'),
    clubPage: pick('clubPage'),
    chrome: pick('chrome'),
    gallery: pick('gallery'),
    scheme: pick('scheme'),
    sections: { roster: on('roster'), prices: on('prices'), venuePhotos: on('venuePhotos'), services: on('services'), boundaries: on('boundaries') },
    disguise: on('disguise'),
    intro: on('intro'),
  });
  await saveSettings(settings);
  revalidatePath('/', 'layout');
  redirect('/settings?saved=1');
}
