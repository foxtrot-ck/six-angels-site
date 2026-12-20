// 6 Angels' footer on a phone (below 768px): at the end of every scroll, clear of the floating tab bar (the shell's
// bottom padding), and at the end of the sheet on her page and a house. Small and quiet, a few items per row: the pages
// (Häuser, So läuft's, Frauen, f-ck.co's guide, Impressum & Datenschutz); the language and light or dark; the club's
// number and the adults-only line; the operator and, beside it, the platform ("Powered by f-ck.co"). The same footer
// runs wide from 768px (app.module.css); the language, the scheme and the legal page are also in the top bar's "more"
// corner (app-shell.tsx).
import Link from 'next/link';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubSiteConfig } from '@/lib/club-site/config';
import { phoneText, telHref } from '@/lib/club-site/contact';
import { PLATFORM_NAME, PLATFORM_URL, platformWords } from '@/lib/club-site/platform';
import { cn } from '@/lib/utils';
import { FooterLanguage } from '../footer-language';
import { SchemeSwitch } from './scheme-switch';
import a from './app.module.css';

export function schemeLabels(locale: string) {
  const f = angelsWords(locale).footer;
  return { label: f.scheme, dark: f.dark, light: f.light, system: f.system };
}

/** the shell's copy (`shell`) hides itself on a page that draws the footer in its own sheet ([data-own-foot]).
 *  `pitchSandbox`: the pitch deployment — the pitch disclosure (footer.sandbox) renders even though the pitch
 *  roster turned exampleProfiles off (lib/club-site/content.ts pitchDisclosureOn) */
export function PhoneFooter({ config, locale, shell, inSheet, pitchSandbox }: { config: ClubSiteConfig; locale: string; shell?: boolean; inSheet?: boolean; pitchSandbox?: boolean }) {
  const w = angelsWords(locale);
  const p = platformWords(locale);
  const contact = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact : null;
  return (
    <footer className={cn(a.app, a.foot, shell && cn(a.phone, a.shellFoot))} style={inSheet ? { marginTop: 8, padding: '24px 0 8px', ['--edge' as string]: '0px' } : undefined}>
      <nav className={a.footRow} aria-label={w.footer.pages}>
        <Link href="/houses">{w.nav.houses}</Link>
        <Link href="/how-it-works">{w.nav.how}</Link>
        <Link href="/girls">{w.nav.women}</Link>
        <Link href="/guide">{p.guide}</Link>
        <Link href="/legal">{w.footer.legal}</Link>
      </nav>
      <div className={a.footRow}>
        {config.languages.length > 1 && <FooterLanguage languages={[...config.languages]} current={locale} label={w.footer.language} className={a.footToggle} activeClass={a.footOn} />}
        <SchemeSwitch labels={schemeLabels(locale)} className={a.footToggle} activeClass={a.footOn} />
      </div>
      <div className={cn(a.footRow, a.footFine)}>
        {contact && <a href={telHref(contact.phone)}>{phoneText(contact.phone)}</a>}
        <span>{w.footer.adults}</span>
      </div>
      {(pitchSandbox || (config.exampleProfiles && config.exampleNoticeOnce)) && <p className={a.footFine}>{w.footer.sandbox}</p>}
      <div className={cn(a.footFine, a.footEnd)}>
        <p>
          © {config.name} · {w.footer.imprint}
        </p>
        {/* the platform the site runs on: every club site says so (lib/club-site/platform.ts) */}
        <p>
          {p.poweredBy}{' '}
          <a href={PLATFORM_URL} rel="noopener" className={a.footPlatform}>
            {PLATFORM_NAME}
          </a>
        </p>
      </div>
    </footer>
  );
}
