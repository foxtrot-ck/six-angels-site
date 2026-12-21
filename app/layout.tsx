import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import Script from 'next/script';
import { ClubChrome } from '@/components/club-site/club-chrome';
import { ClubEntry, ClubEntryBoot } from '@/components/club-site/intro/club-entry';
import { ThemeProvider } from '@/components/theme-provider';
import { themeFonts } from '@directory/theme-fonts';
import { APP_HEADER } from '@/lib/club-site/admin/flag';
import { appLocale } from '@/lib/club-site/admin/app-locale';
import { clubLocale } from '@/lib/club-site/locale';
import { getClubSite } from '@/lib/club-site/content';
import { requireClubConfig } from '@/lib/club-site/mode';
import { pitchPrices } from '@/lib/club-site/pitch-prices';
import { effectiveConfig } from '@/lib/club-site/settings';
import { isSandbox } from '@/lib/realm';
import { activeTheme } from '@/themes';
import { BARE_HEADER } from '@/lib/club-site/gate';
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
  // the bare gate (/login pre-auth; proxy.ts sets BARE_HEADER): the club's name and the password field only —
  // no nav, footer, language or theme controls, no contact details, no entry screen, no analytics (ship-tonight
  // fix pack: the gate leaked the operator's phone and company address). Redirects, `next` and noindex are the
  // proxy's and stay as they are.
  if ((await headers()).get(BARE_HEADER) === '1') {
    return (
      <html lang={await clubLocale()} data-theme={theme.name} data-club-site={club.id} className={themeFonts.variables} suppressHydrationWarning>
        <body className="flex min-h-dvh flex-col font-sans text-body">
          <ThemeProvider defaultTheme={club.defaultScheme}>
            <div className="page-width flex flex-1 flex-col">
              <p className="pt-10 font-display text-[1.375rem] leading-none font-semibold tracking-heading" aria-hidden>
                {club.name}
              </p>
              <div className="flex flex-1 flex-col justify-center">{children}</div>
            </div>
          </ThemeProvider>
        </body>
      </html>
    );
  }
  // the pitch settings (lib/club-site/settings.ts) can switch the chrome and lock the scheme to light
  const applied = await effectiveConfig();
  const lockLight = applied.pitch.scheme === 'light';
  const locale = await clubLocale();
  // 6 Angels' Prices nav item exists only when there are prices to show: the club record's table, or the shown
  // profiles' own rates as pitch examples (lib/club-site/pitch-prices.ts) — never a link to an empty page
  let pricesLink = true;
  if (applied.chrome === 'angels') {
    const site = await getClubSite().catch(() => null);
    if (site) {
      const p = site.view.prices;
      pricesLink = Boolean((p?.rateCard?.settings ?? []).some(s => s.rows.length) || p?.guestFees?.length || p?.setByEachWorker || pitchPrices(site.profiles, locale).rows.length);
    }
  }
  return (
    <html lang={locale} data-theme={theme.name} data-club-site={club.id} data-scroll-behavior="smooth" className={themeFonts.variables} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans text-body">
        <ClubEntryBoot config={applied} />
        <ThemeProvider defaultTheme={applied.defaultScheme} forcedTheme={lockLight ? 'light' : undefined}>
          <ClubChrome config={applied} schemeLocked={lockLight} disguise={applied.pitch.disguise} locale={locale} pricesLink={pricesLink} pitchSandbox={isSandbox()} entry={<ClubEntry config={applied} locale={locale} />}>
            {children}
          </ClubChrome>
        </ThemeProvider>
        {/* Vercel Web Analytics while the pitch links go out (visits, countries, referrers; no cookies): CLUB_ANALYTICS=on */}
        {process.env.CLUB_ANALYTICS === 'on' && <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
