// 6 Angels' chrome (config `chrome: "angels"`): one product on every screen size. On a phone (below 768px) the app
// shell (app-shell.tsx): a floating tab bar with a round call key, a "more" corner, each screen's own large title. From
// 768px up a slim top bar with the site's pages and f-ck.co's guide (desk-bar.tsx). The small quiet footer (angels-footer.tsx) ends
// every scroll on both. The entry screen (age gate) comes from the shared chrome.
import type { ReactNode } from 'react';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubSiteConfig } from '@/lib/club-site/config';
import { StudioRoom } from '@/components/club-site/studio-room';
import { phoneText, telHref } from '@/lib/club-site/contact';
import { clubStrings } from '@/lib/club-site/i18n';
import { platformWords } from '@/lib/club-site/platform';
import { PhoneFooter, schemeLabels } from './angels-footer';
import { DeskBar } from './desk-bar';
import { AppTabs } from './app-shell';
import { angels as s } from './kit';
import { SchemeColor } from './scheme-switch';
import app from './app.module.css';

export function AngelsChrome({ config, locale, children, entry, layer, pitchSandbox, flowers }: { config: ClubSiteConfig; locale: string; children: ReactNode; entry?: ReactNode; layer?: ReactNode; pitchSandbox?: boolean; /** the way to the flower shop, where the disguise is on */ flowers?: string }) {
  const w = angelsWords(locale);
  const t = clubStrings(locale);
  const guide = platformWords(locale).guideShort;
  const contact = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact : null;
  const languages = [...config.languages];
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
          { href: '/', label: w.app.tabs.today },
          { href: '/women', label: w.app.tabs.girls },
          { href: '/venues', label: w.app.tabs.houses },
          { href: '/how-it-works', label: w.nav.how },
          { href: '/prices', label: w.club.pricesTitle },
          { href: '/guide', label: guide },
        ]}
        phone={contact?.phone ?? null}
        call={contact ? telHref(contact.phone) : null}
        labels={{ sections: w.app.sections, language: w.footer.language, write: w.cta.label, call: w.app.call, dark: w.footer.dark, light: w.footer.light, scheme: w.footer.scheme }}
      />
      <div id="main" className={`${s.main} ${app.mainPad}`} style={{ width: '100%' }}>
        {children}
        <PhoneFooter config={config} locale={locale} shell pitchSandbox={pitchSandbox} />
      </div>
      <AppTabs
        name={config.name}
        call={contact ? telHref(contact.phone) : null}
        labels={{ today: w.app.tabs.today, girls: w.app.tabs.girls, houses: w.app.tabs.houses, prices: w.club.pricesTitle, sections: w.app.sections, call: `${w.app.call} ${contact ? phoneText(contact.phone) : ''}`.trim(), back: w.app.back }}
        more={{
          languages,
          locale,
          flowers,
          labels: { more: w.footer.more, settings: w.footer.settings, language: w.footer.language, guide, legal: w.footer.legal, close: w.nav.close, scheme: schemeLabels(locale) },
        }}
      />
      {entry}
      {layer}
    </div>
  );
}
