import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import Script from 'next/script';
import { ClubChrome } from '@/components/club-site/club-chrome';
import { GuestChat } from '@/components/club-site/guest-chat';
import { InstallBoot, InstallDrawer } from '@/components/club-site/install/install-drawer';
import { ClubEntry, ClubEntryBoot } from '@/components/club-site/intro/club-entry';
import { ThemeProvider } from '@/components/theme-provider';
import { themeFonts } from '@directory/theme-fonts';
import { APP_HEADER } from '@/lib/club-site/admin/flag';
import { appLocale } from '@/lib/club-site/admin/app-locale';
import { guestChat } from '@/lib/club-site/gateway';
import { clubLocale } from '@/lib/club-site/locale';
import { requireClubConfig } from '@/lib/club-site/mode';
import { effectiveConfig } from '@/lib/club-site/settings';
import { isSandbox } from '@/lib/realm';
import { activeTheme } from '@/themes';
import './globals.css';

// this deployment is one club's site (CLUB_SITE): its own chrome, never indexed
const club = requireClubConfig();

export const metadata: Metadata = {
  title: { default: club.name, template: `%s · ${club.name}` },
  robots: { index: false, follow: false, nocache: true },
  other: { rating: 'adult' },
  // the phone layout is an app shell: added to the home screen it runs full screen under a dark status bar
  appleWebApp: { capable: true, title: club.name, statusBarStyle: 'black-translucent' },
};

// the club's theme (themes/<name>): its tokens apply under <html data-theme>, its fonts through next/font classes
const theme = activeTheme();

// the browser's bars: the page's ground in each scheme; one light colour where the page is light only (pitch settings
// that lock the scheme to light, and the club's own apps)
export async function generateViewport(): Promise<Viewport> {
  const both: Viewport['themeColor'] = [
    { media: '(prefers-color-scheme: light)', color: theme.themeColor.light },
    { media: '(prefers-color-scheme: dark)', color: theme.themeColor.dark },
  ];
  const app = (await headers()).get(APP_HEADER);
  const light = app === 'console' || app === 'me' || (await effectiveConfig().catch(() => null))?.pitch.scheme === 'light';
  return light ? { viewportFit: 'cover', themeColor: theme.themeColor.light, colorScheme: 'light' } : { viewportFit: 'cover', themeColor: both };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // the club's own apps (/console, /me; lib/club-site/admin): their own shell, light only, no public chrome or entry
  const app = (await headers()).get(APP_HEADER);
  if (app === 'console' || app === 'me') {
    return (
      <html lang={await appLocale()} data-theme={theme.name} data-club-site={club.id} data-club-app={app} className={themeFonts.variables} suppressHydrationWarning>
        <body className="min-h-dvh font-sans text-body">
          <ThemeProvider defaultTheme="light" forcedTheme="light">
            {children}
          </ThemeProvider>
        </body>
      </html>
    );
  }
  // the pitch settings (lib/club-site/settings.ts) can switch the chrome and lock the scheme to light
  const applied = await effectiveConfig();
  const lockLight = applied.pitch.scheme === 'light';
  const locale = await clubLocale();
  return (
    <html lang={locale} data-theme={theme.name} data-club-site={club.id} data-scroll-behavior="smooth" className={themeFonts.variables} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans text-body">
        <ClubEntryBoot config={applied} />
        {applied.installPrompt && <InstallBoot />}
        <ThemeProvider defaultTheme={applied.defaultScheme} forcedTheme={lockLight ? 'light' : undefined}>
          <ClubChrome config={applied} schemeLocked={lockLight} disguise={applied.pitch.disguise} locale={locale} pitchSandbox={isSandbox()} entry={<ClubEntry config={applied} locale={locale} />}>
            {children}
          </ClubChrome>
        </ThemeProvider>
        {guestChat() && <GuestChat locale={locale} />}
        {applied.installPrompt && <InstallDrawer name={applied.name} icon={`/icons/app-club-${applied.id}-192.png`} locale={locale} />}
        {/* Vercel Web Analytics while the pitch links go out (visits, countries, referrers; no cookies): CLUB_ANALYTICS=on */}
        {process.env.CLUB_ANALYTICS === 'on' && <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
