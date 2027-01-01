// 6 Angels' chrome (config `chrome: "angels"`): one product on every screen size. On a phone (below 768px) the app
// shell (app-shell.tsx): a way back and the logo at the top left, the menu at the top right, each screen's own large title. From
// 768px up a slim top bar with the site's pages and f-ck.co's guide (desk-bar.tsx). There is no footer (Matthew, 2026-12-24: short
// pages): the legal page, the number and the fine print are in the menu on both (site-menu.tsx). The entry screen (age gate) comes from the shared chrome.
import type { ReactNode } from 'react';
import { clubWords, herPhoneWords } from '@/lib/club-site/wording';
import type { ClubSiteConfig } from '@/lib/club-site/config';
import { StudioRoom } from '@/components/club-site/studio-room';
import { callHref, contactWays, phoneText, writeHref } from '@/lib/club-site/contact';
import { glowLinks } from '@/lib/club-site/glow-link';
import { clubStrings } from '@/lib/club-site/i18n';
import { messageWords } from '@/lib/club-site/message-words';
import { phoneChoice, phoneLayout } from '@/lib/club-site/phone-layout';
import { PLATFORM_NAME, PLATFORM_URL, platformWords } from '@/lib/club-site/platform';
import { DeskBar } from './desk-bar';
import { AppBar } from './app-shell';
import { angels as s } from './kit';
import { SchemeColor } from './scheme-switch';
import type { SiteMenuProps } from './site-menu';
import app from './app.module.css';

export async function AngelsChrome({ config, locale, children, entry, layer, pitchSandbox, flowers }: { config: ClubSiteConfig; locale: string; children: ReactNode; entry?: ReactNode; layer?: ReactNode; pitchSandbox?: boolean; /** the way to the flower shop, where the disguise is on */ flowers?: string }) {
  const w = await clubWords(locale);
  const t = clubStrings(locale);
  const platform = platformWords(locale);
  const guide = platform.guideShort;
  const contact = contactWays(config.contact);
  const wa = contact && (contact.whatsapp || contact.phone === null) ? writeHref(contact) : null;
  const glow = glowLinks();
  const languages = [...config.languages];
  const phoneWords = await herPhoneWords(locale);
  const pages = [
    { href: '/women', label: w.app.tabs.girls },
    { href: '/venues', label: w.app.tabs.houses },
    ...glow,
    { href: '/how-it-works', label: w.nav.how },
    { href: '/prices', label: w.club.pricesTitle },
    ...(config.noGuide ? [] : [{ href: '/guide', label: guide }]),
  ];
  const legal = { href: '/legal', label: w.footer.legal };
  const menu: SiteMenuProps = {
    locale,
    labels: { menu: w.footer.more, language: w.footer.language, scheme: { label: w.footer.scheme, dark: w.footer.dark, light: w.footer.light, system: w.footer.system }, look: config.skinSwitch ? { label: w.footer.scheme, ...w.footer.look, dark: w.footer.dark } : undefined },
    links: [legal],
    phone: contact ? { href: callHref(contact), ...(contact.phone ? { text: phoneText(contact.phone) } : {}) } : null,
    // a demo has nobody to report to by mail; its legal page says so
    report: config.operator && config.contact.template !== 'demo' ? { email: config.operator.email, label: t.report } : undefined,
    // the pitch disclosure always shows on a sandbox-realm deployment (lib/realm.ts); it is on the legal page too
    notes: [w.footer.adults, ...(pitchSandbox || (config.exampleProfiles && config.exampleNoticeOnce) ? [w.footer.sandbox] : []), `© ${config.name} · ${w.footer.imprint}`],
    poweredBy: platform.poweredBy,
    platform: { name: PLATFORM_NAME, href: PLATFORM_URL },
  };
  return (
    <div className={s.page} style={{ paddingBottom: 0, minHeight: '100dvh' }}>
      <SchemeColor />
      <StudioRoom fixed />
      <a href="#main" className="sr-only rounded-full bg-primary px-5 py-3 text-ui font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70]">
        {t.skip}
      </a>
      <DeskBar
        name={config.name}
        locale={locale}
        languages={languages}
        links={pages}
        phone={contact?.phone ?? null}
        call={contact ? callHref(contact) : null}
        menu={menu}
        labels={{ sections: w.app.sections, language: w.footer.language, write: w.cta.label, call: w.app.call, dark: w.footer.dark, light: w.footer.light, scheme: w.footer.scheme }}
      />
      <div id="main" className={`${s.main} ${app.mainPad}`} style={{ width: '100%' }}>
        {children}
      </div>
      <AppBar
        name={config.name}
        back={w.app.back}
        menu={menu}
        // the same pages, in the same order, as the bar from 768px up
        pages={pages}
        write={wa ? { href: wa, label: messageWords(locale).club } : undefined}
        call={w.app.call}
        languages={languages}
        flowers={flowers}
        settings={w.footer.settings}
        // the pitch's switches for trying out designs, offered together
        zoom={config.phoneLayoutSwitch ? phoneWords.zoom : undefined}
        edge={config.phoneLayoutSwitch ? phoneWords.edge : undefined}
        layout={config.phoneLayoutSwitch ? { labels: phoneWords.layouts, start: phoneChoice(phoneLayout(config.phoneProfile)) } : undefined}
      />
      {entry}
      {layer}
    </div>
  );
}
