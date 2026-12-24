'use client';
// 6 Angels' menu: the site has no footer, so what a footer holds is here, on every screen size. Behind the three lines
// at the top right: on a phone (app-shell.tsx) the language, light or dark, the PIN, the pages the tab bar leaves out and
// the flower shop; from 768px up (desk-bar.tsx), where the bar itself has the language and the scheme, the legal page
// alone. Under them on both: the club's number, the adults-only line, the pitch notice, the operator and the platform
// ("Powered by f-ck.co"). Escape, a tap outside, Back or a link closes it.
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { PLATFORM_NAME, PLATFORM_URL } from '@/lib/club-site/platform';
import { cn } from '@/lib/utils';
import { disguiseOn } from '../disguise/disguise';
import { FooterLanguage } from '../footer-language';
import { PinRow } from '../lock/pin-row';
import { useBackClose } from '../use-back-close';
import { ChevronIcon, MenuIcon } from './app-icons';
import { SchemeSwitch, type SchemeLabels } from './scheme-switch';
import { LookSwitch, type LookLabels } from './skin-switch';
import a from './app.module.css';

export interface SiteMenuProps {
  locale: string;
  labels: { menu: string; language: string; scheme: SchemeLabels; /** where the pitch offers its looks: one choice in place of light or dark */ look?: LookLabels };
  links: { href: string; label: string }[];
  /** the club's central number, where it has one */
  phone: { href: string; text: string } | null;
  /** the fine print: adults only, the pitch notice, the operator */
  notes: string[];
  poweredBy: string;
}

export function SiteMenu({ locale, labels, links, phone, notes, poweredBy, desk, className, settings }: SiteMenuProps & {
  /** in the top bar (from 768px up): the panel hangs from the button */
  desk?: boolean;
  /** the button's own look */
  className: string;
  /** the phone's settings: the language, light or dark, the PIN, the flower shop (its name, where the disguise is on) */
  settings?: { languages: string[]; flowers?: string };
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useBackClose(open, close);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => !panel.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <>
      <button ref={button} type="button" className={className} aria-label={labels.menu} aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
        <MenuIcon size={desk ? 20 : 24} on={open} />
      </button>
      <div ref={panel} id={id} className={a.morePanel} data-desk={desk || undefined} role="dialog" aria-label={labels.menu} hidden={!open}>
        {settings && (
          <>
            {settings.languages.length > 1 && (
              <>
                <p className={a.menuLabel}>{labels.language}</p>
                <FooterLanguage languages={settings.languages} current={locale} label={labels.language} className={a.seg} activeClass={a.segOn} />
              </>
            )}
          </>
        )}
        {labels.look ? (
          <>
            <p className={a.menuLabel}>{labels.look.label}</p>
            <LookSwitch labels={labels.look} className={a.seg} activeClass={a.segOn} />
          </>
        ) : (
          settings && (
            <>
              <p className={a.menuLabel}>{labels.scheme.label}</p>
              <SchemeSwitch labels={labels.scheme} className={a.seg} activeClass={a.segOn} />
            </>
          )
        )}
        {settings && <PinRow locale={locale} className={cn(a.moreLink, a.moreButton)} onOpen={close} />}
        {links.map(l => (
          <Link key={l.href} href={l.href} className={a.moreLink} onClick={close}>
            {l.label}
            <ChevronIcon size={16} />
          </Link>
        ))}
        {settings?.flowers && (
          <button
            type="button"
            className={cn(a.moreLink, a.moreButton)}
            onClick={() => {
              close();
              disguiseOn();
            }}
          >
            {settings.flowers}
            <ChevronIcon size={16} />
          </button>
        )}
        <div className={a.menuFine}>
          {/* the club's own number: her stage hides it, as it hides the bar's call (her-stage.module.css) */}
          {phone && (
            <a href={phone.href} className={a.menuNumber} data-club-contact="">
              {phone.text}
            </a>
          )}
          {notes.map(n => (
            <p key={n}>{n}</p>
          ))}
          {/* the platform the site runs on: every club site says so (lib/club-site/platform.ts) */}
          <p>
            {poweredBy}{' '}
            <a href={PLATFORM_URL} rel="noopener">
              {PLATFORM_NAME}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
