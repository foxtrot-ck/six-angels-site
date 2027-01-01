'use client';
// 6 Angels' top bar from 768px up, after the directory's: slim, the wordmark left (the way home), the site's pages in
// the middle (Frauen, Standorte, So läuft's, Preise, f-ck.co's guide), and on the right the language
// (a small menu, language-menu.tsx), light or dark (one icon: the sun in the dark, the moon in the light), the call,
// "Schreiben" and the menu (three lines, site-menu.tsx: the legal page and the fine print; the site has no footer).
// Clear over the page at the top, glass once the page scrolls under it. Below 768px the phone's own row (app-shell.tsx)
// takes its place.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { ContactLink } from '../contact-link';
import { MessageButton } from '../message-button';
import { LogoName } from '@/components/club-site/angels/club-logo';
import { LanguageMenu } from './language-menu';
import { SiteMenu, type SiteMenuProps } from './site-menu';
import d from './desk.module.css';

export interface DeskBarProps {
  name: string;
  locale: string;
  languages: string[];
  links: { href: string; label: string }[];
  /** the club's number; null beside a `call`: a demo */
  phone: string | null;
  call: string | null;
  menu: SiteMenuProps;
  labels: { sections: string; language: string; write: string; call: string; dark: string; light: string; scheme: string };
}

const subscribe = () => () => {};

const isOn = (href: string, path: string) => path === href || path.startsWith(`${href}/`);

export function DeskBar({ name, locale, languages, links, phone, call, menu, labels }: DeskBarProps) {
  const path = usePathname() ?? '/';
  // the home is one picture as large as the window, dark in both schemes, and runs behind the bar (angels-landing.tsx)
  const home = path === '/';
  const [scrolled, setScrolled] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const dark = !hydrated || resolvedTheme !== 'light';
  // the button names what a press gives: "Appearance: Light" while the page is dark
  const switchTo = `${labels.scheme}: ${dark ? labels.light : labels.dark}`;
  return (
    <header className={d.bar} data-dark={home ? '' : undefined} data-scrolled={scrolled || undefined}>
      <div className={d.barIn}>
        <Link href="/" className={d.mark} aria-label={name}>
          <LogoName />
        </Link>
        <nav className={d.links} aria-label={labels.sections}>
          {links.map(l => (
            <Link key={l.href} href={l.href} className={d.link} aria-current={isOn(l.href, path) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={d.tools}>
          {languages.length > 1 && <LanguageMenu languages={languages} current={locale} label={labels.language} />}
          <button type="button" className={d.scheme} aria-label={switchTo} title={switchTo} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {dark ? (
                <>
                  <circle cx="10" cy="10" r="3.4" />
                  <path d="M10 2.2v1.9M10 15.9v1.9M2.2 10h1.9M15.9 10h1.9M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3" />
                </>
              ) : (
                <path d="M16.6 11.9A7 7 0 0 1 8.1 3.4a7 7 0 1 0 8.5 8.5Z" />
              )}
            </svg>
          </button>
          {/* the club's own call and Write: her stage hides them, where every Write is to her (her-stage.module.css) */}
          <span className={d.contact} data-club-contact="">
            {call && (
              <ContactLink href={call} className={d.callLink}>
                {labels.call}
              </ContactLink>
            )}
            {call && (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={phone} demo={!phone} className={cn(d.write)}>
                {labels.write}
              </MessageButton>
            )}
          </span>
          <div className={d.menu}>
            <SiteMenu {...menu} desk className={cn(d.scheme)} />
          </div>
        </div>
      </div>
    </header>
  );
}
