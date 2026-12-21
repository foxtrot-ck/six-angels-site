'use client';
// 6 Angels' top bar from 768px up, after the directory's: slim, the wordmark left, the phone app's five tabs in the
// middle (the same words and order: Heute, Frauen, Häuser, So läuft's, Nachrichten), and on the right the language,
// light or dark, the call and "Schreiben". Clear over the page at the top, glass once the page scrolls under it. Below
// 768px the phone's tab bar (app-shell.tsx) takes its place.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { FooterLanguage } from '../footer-language';
import { MessageButton } from '../message-button';
import d from './desk.module.css';

export interface DeskBarProps {
  name: string;
  locale: string;
  languages: string[];
  links: { href: string; label: string }[];
  phone: string | null;
  whatsapp?: string | null;
  call: string | null;
  labels: { sections: string; language: string; write: string; call: string; dark: string; light: string; scheme: string };
}

const subscribe = () => () => {};

const isOn = (href: string, path: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

export function DeskBar({ name, locale, languages, links, phone, whatsapp, call, labels }: DeskBarProps) {
  const path = usePathname() ?? '/';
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
  return (
    <header className={d.bar} data-scrolled={scrolled || undefined}>
      <div className={d.barIn}>
        <Link href="/" className={d.mark} aria-label={name}>
          <span aria-hidden>6</span> Angels
        </Link>
        <nav className={d.links} aria-label={labels.sections}>
          {links.map(l => (
            <Link key={l.href} href={l.href} className={d.link} aria-current={isOn(l.href, path) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className={d.tools}>
          {languages.length > 1 && <FooterLanguage languages={languages} current={locale} label={labels.language} className={d.langs} activeClass={d.on} />}
          <button type="button" className={d.scheme} aria-label={labels.scheme} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? labels.light : labels.dark}
          </button>
          {call && (
            <a href={call} className={d.callLink}>
              {labels.call}
            </a>
          )}
          {phone && (
            // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
            <MessageButton locale={locale} to="club" phone={phone} whatsapp={whatsapp} className={cn(d.write)}>
              {labels.write}
            </MessageButton>
          )}
        </div>
      </div>
    </header>
  );
}
