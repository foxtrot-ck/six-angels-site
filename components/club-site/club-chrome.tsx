// The chrome of a club deployment (README "Club sites"): a slim header with the club's name and two links, the page,
// and an inverted footer with the name large, the links, the fine print and the scheme switch. Nothing points
// outside the club. With config `chrome: "panels"`, Becane's floating panels instead (panel-chrome.tsx); with
// `chrome: "angels"`, rekki.com's header and footer (angels/angels-chrome.tsx).
import Link from 'next/link';
import type { ReactNode } from 'react';
import { HeaderFrame } from '@/components/site/header-frame';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { isPitchSite, type ClubSiteConfig } from '@/lib/club-site/config';
import { clubStrings } from '@/lib/club-site/i18n';
import { DISGUISE_BOOT, DisguiseButton, DisguiseLayer } from './disguise/disguise';
import { AngelsChrome } from './angels/angels-chrome';
import { FckCredit } from './fck-credit';
import { guideHref } from '@/clubs/guides';
import { PitchFrame } from './pitch-frame';

function Wordmark({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <Link href="/" className={large ? 'rounded-sm font-display text-display text-balance' : 'shrink-0 truncate rounded-sm font-display text-[1.25rem] leading-none tracking-heading sm:text-[1.375rem]'}>
      {name}
      <span aria-hidden className={large ? undefined : 'text-accent'}>
        .
      </span>
    </Link>
  );
}

/** `schemeLocked`: light only (pitch setting), no scheme switch; `disguise`: the flower-shop button and its layer;
 *  `locale`: the visitor's language (lib/club-site/locale.ts); `entry`: the entry screen (intro lines, age gate) */
export function ClubChrome({ config, children, schemeLocked = false, disguise = false, locale = config.languages[0], entry, pitchSandbox }: { config: ClubSiteConfig; children: ReactNode; schemeLocked?: boolean; disguise?: boolean; locale?: string; entry?: ReactNode; pitchSandbox?: boolean }) {
  const t = clubStrings(locale);
  const flowers = disguise ? <DisguiseButton label={t.flowers} className="inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground" /> : null;
  const layer = disguise ? (
    <>
      {/* before the page is drawn: a tab that is on the flowers never shows the club, not even for a moment */}
      <script dangerouslySetInnerHTML={{ __html: DISGUISE_BOOT }} />
      <DisguiseLayer locale={locale} />
    </>
  ) : null;
  const links = [
    { href: '/women', label: t.navGirls },
    { href: '/club', label: t.navClub },
    ...(isPitchSite(config) ? [{ href: '/for-the-house', label: t.forTheHouse }] : []),
  ];
  const frame = isPitchSite(config) ? <PitchFrame club={config.name} locale={locale} /> : null;
  if (config.chrome === 'angels') {
    return (
      <AngelsChrome config={config} locale={locale} entry={entry} layer={layer} pitchSandbox={pitchSandbox} flowers={disguise ? t.flowers : undefined}>
        {children}
      </AngelsChrome>
    );
  }
  return (
    <>
      <a href="#main" className="sr-only rounded-full bg-primary px-5 py-3 text-ui font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:inline-flex focus:min-h-11 focus:items-center focus:px-5">
        {t.skip}
      </a>
      <HeaderFrame>
        <div className="page-width flex h-full items-center justify-between gap-4">
          <Wordmark name={config.name} />
          <nav aria-label={config.name} className="flex shrink-0 items-center gap-1">
            {links.map(link => (
              <Link key={link.href} href={link.href} className="inline-flex h-10 items-center rounded-pill px-3 text-ui font-medium transition-colors duration-1 hover:bg-muted sm:px-4">
                {link.label}
              </Link>
            ))}
            {flowers}
          </nav>
        </div>
      </HeaderFrame>
      <div id="main" className="flex-1 pt-(--header-height)">
        {frame}
        {children}
      </div>
      <footer className="mt-24 bg-surface-inverted pb-[env(safe-area-inset-bottom)] text-surface-inverted-foreground lg:mt-32">
        <div className="page-width pt-16 pb-28 lg:pt-24 lg:pb-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Wordmark name={config.name} large />
            </div>
            <nav aria-label={t.navLegal} className="lg:col-span-4">
              <ul className="space-y-3">
                {[...links, { href: '/legal', label: t.navLegal }].map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="rounded-sm text-body font-medium underline-offset-4 decoration-surface-inverted-foreground/40 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-16 flex flex-col gap-5 border-t border-surface-inverted-foreground/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-small text-surface-inverted-foreground/70">{t.adultsOnly}</p>
            <FckCredit href={guideHref(config.id)} className="text-small text-surface-inverted-foreground/70 underline-offset-4 hover:underline" />
            {!schemeLocked && (
              <div className="self-start sm:self-auto">
                <ThemeToggle inverted />
              </div>
            )}
          </div>
        </div>
      </footer>
      {entry}
      {layer}
    </>
  );
}
