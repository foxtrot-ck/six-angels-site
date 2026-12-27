// 6 Angels' chrome (config `chrome: "angels"`): one product on every screen size. On a phone (below 768px) the app
// shell (app-shell.tsx): a floating tab bar with a round call key, a "more" corner, each screen's own large title. From
// 768px up a slim top bar with the site's pages and f-ck.co's guide (desk-bar.tsx). There is no footer (Matthew, 2026-12-24: short
// pages): the legal page, the number and the fine print are in the menu on both (site-menu.tsx). The entry screen (age gate) comes from the shared chrome.
import type { ReactNode } from 'react';
import { clubWords } from '@/lib/club-site/wording';
import type { ClubSiteConfig } from '@/lib/club-site/config';
import { StudioRoom } from '@/components/club-site/studio-room';
import { phoneText, telHref } from '@/lib/club-site/contact';
import { glowLinks } from '@/lib/club-site/glow-link';
import { clubStrings } from '@/lib/club-site/i18n';
import { platformWords } from '@/lib/club-site/platform';
import { DeskBar } from './desk-bar';
import { AppTabs } from './app-shell';
import { angels as s } from './kit';
import { SchemeColor } from './scheme-switch';
import type { SiteMenuProps } from './site-menu';
import app from './app.module.css';

export async function AngelsChrome({ config, locale, children, entry, layer, pitchSandbox, flowers }: { config: ClubSiteConfig; locale: string; children: ReactNode; entry?: ReactNode; layer?: ReactNode; pitchSandbox?: boolean; /** the way to the flower shop, where the disguise is on */ flowers?: string }) {
  const w = await clubWords(locale);
  const t = clubStrings(locale);
  const platform = platformWords(locale);
  const guide = platform.guideShort;
  const contact = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact : null;
  const glow = glowLinks();
  const languages = [...config.languages];
  const legal = { href: '/legal', label: w.footer.legal };
  const menu: SiteMenuProps = {
    locale,
    labels: { menu: w.footer.more, language: w.footer.language, scheme: { label: w.footer.scheme, dark: w.footer.dark, light: w.footer.light, system: w.footer.system }, look: config.skinSwitch ? { label: w.footer.scheme, ...w.footer.look, dark: w.footer.dark } : undefined },
    links: [legal],
    phone: contact ? { href: telHref(contact.phone), text: phoneText(contact.phone) } : null,
    // the pitch disclosure always shows on a sandbox-realm deployment (lib/realm.ts); it is on the legal page too
    notes: [w.footer.adults, ...(pitchSandbox || (config.exampleProfiles && config.exampleNoticeOnce) ? [w.footer.sandbox] : []), `© ${config.name} · ${w.footer.imprint}`],
    poweredBy: platform.poweredBy,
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
        links={[
          { href: '/women', label: w.app.tabs.girls },
          { href: '/venues', label: w.app.tabs.houses },
          ...glow,
          { href: '/how-it-works', label: w.nav.how },
          { href: '/prices', label: w.club.pricesTitle },
          { href: '/guide', label: guide },
        ]}
        phone={contact?.phone ?? null}
        call={contact ? telHref(contact.phone) : null}
        menu={menu}
        labels={{ sections: w.app.sections, language: w.footer.language, write: w.cta.label, call: w.app.call, dark: w.footer.dark, light: w.footer.light, scheme: w.footer.scheme }}
      />
      <div id="main" className={`${s.main} ${app.mainPad}`} style={{ width: '100%' }}>
        {children}
      </div>
      <AppTabs
        name={config.name}
        call={contact ? telHref(contact.phone) : null}
        labels={{ home: w.app.tabs.home, girls: w.app.tabs.girls, houses: w.app.tabs.houses, prices: w.club.pricesTitle, sections: w.app.sections, call: `${w.app.call} ${contact ? phoneText(contact.phone) : ''}`.trim(), back: w.app.back }}
        // the tab bar has no room for these
        menu={{ ...menu, links: [...glow, { href: '/how-it-works', label: w.nav.how }, { href: '/guide', label: guide }, legal] }}
        languages={languages}
        flowers={flowers}
      />
      {entry}
      {layer}
    </div>
  );
}
