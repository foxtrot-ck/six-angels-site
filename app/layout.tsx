import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { ClubChrome } from '@/components/club-site/club-chrome';
import { Visits } from '@/components/club-site/visits';
import { GuestChat } from '@/components/club-site/guest-chat';
import { FreshApp } from '@/components/club-site/install/fresh-app';
import { AppLinks } from '@/components/club-site/install/app-links';
import { WholeScreen } from '@/components/club-site/install/whole-screen-app';
import { AppLock, AppLockBoot } from '@/components/club-site/lock/app-lock';
import { InstallBoot, InstallDrawer } from '@/components/club-site/install/install-drawer';
import { ClubEntry, ClubEntryBoot } from '@/components/club-site/intro/club-entry';
import { ThemeProvider } from '@/components/theme-provider';
import { themeFonts } from '@directory/theme-fonts';
import { APP_HEADER } from '@/lib/club-site/admin/flag';
import { appLocale } from '@/lib/club-site/admin/app-locale';
import { guestChat } from '@/lib/club-site/gateway';
import { clubLocale } from '@/lib/club-site/locale';
import { LOOK_HEADER, LOOK_PARAM, lookIcon, readLook } from '@/lib/club-site/looks';
import { LAUNCH_PICTURES } from '@/lib/club-site/launch';
import { requireClubConfig } from '@/lib/club-site/mode';
import { siteVersion } from '@/lib/club-site/version';
import { countsVisit } from '@/lib/club-site/visits';
import { CLUB_ICONS } from '@/lib/club-site/routes';
import { isSkin, SKIN_BARS, SKIN_HEADER, DEFAULT_SKIN, type Skin } from '@/lib/club-site/skin';
import { effectiveConfig } from '@/lib/club-site/settings';
import { isSandbox } from '@/lib/realm';
import { activeTheme } from '@/themes';
import './globals.css';

// this deployment is one club's site (CLUB_SITE): its own chrome, never indexed
const club = requireClubConfig();

/** the visitor's home-screen look, when they chose one (proxy.ts passes it on) */
const homeScreenLook = async () => (club.installPrompt ? readLook((await headers()).get(LOOK_HEADER)) : null);

/** the look of the site, where the club's pitch offers a choice (lib/club-site/skin.ts; proxy.ts passes the choice on) */
async function siteSkin(): Promise<Skin> {
  const skin = club.skinSwitch ? (await headers()).get(SKIN_HEADER) : null;
  return isSkin(skin) ? skin : DEFAULT_SKIN;
}

export async function generateMetadata(): Promise<Metadata> {
  const look = await homeScreenLook();
  const own = CLUB_ICONS.includes(club.id);
  return {
    // with a look, every page has the look's name, so the tab and the app switcher say nothing either
    title: look ? { default: look.name, template: look.name } : { default: club.name, template: `%s · ${club.name}` },
    robots: { index: false, follow: false, nocache: true },
    other: { rating: 'adult' },
    // the phone layout is an app shell: added to the home screen it runs full screen. No statusBarStyle on
    // purpose: with black-translucent iOS lays the page out short by the status bar's height (WebKit bug 313800: an empty
    // strip at the bottom) and blurs its top edge. An icon keeps what it was added with, so an older one has to be
    // deleted and added again. The name, icon and manifest are what the phone puts there (lib/club-site/looks.ts)
    appleWebApp: { capable: true, startupImage: LAUNCH_PICTURES, title: look?.name ?? club.name },
    manifest: look ? `/manifest.webmanifest?${LOOK_PARAM}=${look.token}` : '/manifest.webmanifest',
    icons: look
      ? { icon: { url: lookIcon(look.id, 192), type: 'image/png', sizes: '192x192' }, apple: { url: lookIcon(look.id, 180), sizes: '180x180' } }
      : { icon: own ? { url: `/icons/app-club-${club.id}-192.png`, type: 'image/png', sizes: '192x192' } : { url: '/icon.svg', type: 'image/svg+xml' }, apple: { url: own ? `/icons/app-club-${club.id}-180.png` : '/apple-icon.png', sizes: '180x180' } },
  };
}

// the club's theme (themes/<name>): its tokens apply under <html data-theme>, its fonts through next/font classes
const theme = activeTheme();

// the browser's bars: the page's ground in each scheme; one light colour where the page is light only (pitch settings
// that lock the scheme to light, and the club's own apps)
export async function generateViewport(): Promise<Viewport> {
  const skin = await siteSkin();
  const bars = skin === DEFAULT_SKIN ? theme.themeColor : SKIN_BARS[skin];
  const both: Viewport['themeColor'] = [
    { media: '(prefers-color-scheme: light)', color: bars.light },
    { media: '(prefers-color-scheme: dark)', color: bars.dark },
  ];
  const app = (await headers()).get(APP_HEADER);
  const light = app === 'console' || app === 'me' || (await effectiveConfig().catch(() => null))?.pitch.scheme === 'light';
  return light ? { viewportFit: 'cover', themeColor: app ? theme.themeColor.light : bars.light, colorScheme: 'light' } : { viewportFit: 'cover', themeColor: both };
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
  const look = await homeScreenLook();
  return (
    <html lang={locale} data-theme={theme.name} data-skin={await siteSkin()} data-club-site={club.id} data-scroll-behavior="smooth" className={themeFonts.variables} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans text-body">
        <ClubEntryBoot config={applied} />
        {applied.installPrompt && <AppLockBoot />}
        {applied.installPrompt && <InstallBoot />}
        <ThemeProvider defaultTheme={applied.defaultScheme} forcedTheme={lockLight ? 'light' : undefined}>
          <ClubChrome config={applied} schemeLocked={lockLight} disguise={applied.pitch.disguise} locale={locale} pitchSandbox={isSandbox()} entry={<ClubEntry config={applied} locale={locale} />}>
            {children}
          </ClubChrome>
        </ThemeProvider>
        {guestChat() && <GuestChat locale={locale} club={club.name} />}
        {applied.installPrompt && <InstallDrawer name={applied.name} icon={`/icons/app-club-${applied.id}-192.png`} locale={locale} look={look?.id ?? null} />}
        {applied.installPrompt && <AppLock icon={look ? lookIcon(look.id, 192) : `/icons/app-club-${applied.id}-192.png`} name={look?.name ?? applied.name} locale={locale} />}
        <FreshApp version={siteVersion()} />
        <WholeScreen />
        <AppLinks />
        {countsVisit(await headers()) && <Visits />}
      </body>
    </html>
  );
}
