'use client';
// 6 Angels on a phone (below 768px; app.module.css hides all of it from 768px up): the floating glass tab bar with
// the club's four sections (Today, Women, Houses, Prices) and a round key beside it for the primary contact (a
// call to the club's central number), a menu button at the top right (language, light or dark, the guide, the legal page),
// and, on the pages that have no phone layout of their own (legal, manifesto …), a slim bar with a way back: clear
// over the studio ground at the top of the page, glass once the page scrolls under it. Her page and a message thread hide the tabs, as an app's pushed screen does.
//
// The chosen tab's lozenge slides with a spring (the front edge leaves first, the back follows and lands with a little
// overshoot: Construct Design's glass tabs), its icon fills. The tab answers the tap at once; the address follows.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { FooterLanguage } from '../footer-language';
import { PinRow } from '../lock/pin-row';
import { useBackClose } from '../use-back-close';
import { BackIcon, ChevronIcon, ClubIcon, MenuIcon, PhoneIcon, PricesIcon, TonightIcon, WomenIcon } from './app-icons';
import { SchemeSwitch, type SchemeLabels } from './scheme-switch';
import { disguiseOn } from '../disguise/disguise';
import a from './app.module.css';

/** localStorage: the messages preview has been opened */
export const MESSAGES_SEEN_KEY = 'angels-messages-seen';
const SEEN_EVENT = 'angels-messages-seen';

/** the inbox calls this once it is on screen */
export function markMessagesSeen() {
  try {
    window.localStorage.setItem(MESSAGES_SEEN_KEY, '1');
  } catch {
    /* private mode: the dot simply stays */
  }
  window.dispatchEvent(new Event(SEEN_EVENT));
}

/** which tab an address belongs to (-1: none) */
export function tabOf(path: string): number {
  if (path === '/' || path === '') return 0;
  if (/^\/(?:girls|women)(?:\/|$)/.test(path)) return 1;
  if (path === '/venues' || path.startsWith('/venues/')) return 2;
  if (path === '/prices') return 3;
  return -1;
}

/** pushed screens and the gates: no tab bar (a house has its sheet, as her page has) */
const NO_TABS = /^\/(?:(?:girls|women)\/[^/]+|venues\/[^/]+|messages\/[^/]+|login|settings)\/?$/;
/** the screens drawn for the phone: they bring their own large title */
const OWN_HEADER = /^\/(?:|(?:girls|women)(?:\/[^/]+)?|venues(?:\/[^/]+)?|how-it-works|prices|club|messages(?:\/[^/]+)?|login|settings)\/?$/;

const TABS = [
  { href: '/', key: 'today', Icon: TonightIcon },
  { href: '/women', key: 'girls', Icon: WomenIcon },
  { href: '/venues', key: 'houses', Icon: ClubIcon },
  { href: '/prices', key: 'prices', Icon: PricesIcon },
] as const;

export interface AppTabsProps {
  labels: { today: string; girls: string; houses: string; prices: string; sections: string; call: string; back: string };
  /** tel: of the club's central number; without it, no round key */
  call: string | null;
  name: string;
  /** the menu at the top right: the language, light or dark, the guide, the legal page */
  more: { languages: string[]; locale: string; labels: MoreLabels; /** the flower shop's name, where the disguise is on */ flowers?: string };
}

export interface MoreLabels {
  more: string;
  settings: string;
  language: string;
  guide: string;
  legal: string;
  close: string;
  scheme: SchemeLabels;
}

/** the menu on a phone (three lines, top right): the footer's controls (language, light or dark, the guide, the legal
 *  page) in a small glass panel. Escape, a tap outside, Back or a link closes it. */
function AppMore({ languages, locale, labels, flowers }: AppTabsProps['more']) {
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
      <button ref={button} type="button" className={cn(a.moreKey, a.glass)} aria-label={labels.more} aria-expanded={open} aria-controls="app-more" onClick={() => setOpen(o => !o)}>
        <MenuIcon size={24} on={open} />
      </button>
      <div ref={panel} id="app-more" className={a.morePanel} data-open={open || undefined} role="dialog" aria-label={labels.settings} hidden={!open}>
        <p className={cn(a.mono, a.dim)}>{labels.language}</p>
        <FooterLanguage languages={languages} current={locale} label={labels.language} className={a.seg} activeClass={a.segOn} />
        <p className={cn(a.mono, a.dim)}>{labels.scheme.label}</p>
        <SchemeSwitch labels={labels.scheme} className={a.seg} activeClass={a.segOn} />
        <PinRow locale={locale} className={cn(a.moreLink, a.moreButton)} onOpen={close} />
        <Link href="/guide" className={a.moreLink} onClick={close}>
          {labels.guide}
          <ChevronIcon size={16} />
        </Link>
        <Link href="/legal" className={a.moreLink} onClick={close}>
          {labels.legal}
          <ChevronIcon size={16} />
        </Link>
        {flowers && (
          <button
            type="button"
            className={cn(a.moreLink, a.moreButton)}
            onClick={() => {
              close();
              disguiseOn();
            }}
          >
            {flowers}
            <ChevronIcon size={16} />
          </button>
        )}
      </div>
    </>
  );
}

export function AppTabs({ labels, call, name, more }: AppTabsProps) {
  const path = usePathname() ?? '/';
  const fromPath = tabOf(path);
  // the tapped tab moves at once; once the address has changed, the address decides again
  const [pending, setPending] = useState<{ from: string; to: number; dir: 1 | -1 } | null>(null);
  // forgotten then: coming Back to this page must not light the tab tapped before
  if (pending && pending.from !== path) setPending(null);
  const live = pending && pending.from === path ? pending : null;
  const active = live ? live.to : fromPath;
  const [lastDir, setLastDir] = useState<1 | -1>(1);
  const dir = live?.dir ?? lastDir;
  const hidden = NO_TABS.test(path);
  const plain = !OWN_HEADER.test(path);
  const backTo = '/';
  // the plain bar is clear over the studio at the top of a page, and turns to glass once the page scrolls under it
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!plain) return;
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [plain, path]);

  // the home page's photo fills the screen and runs behind the bar (angels-landing.tsx, `data-screen-photo`)
  const home = fromPath === 0;
  const [photo, setPhoto] = useState(true);
  useEffect(() => {
    if (!home) return;
    const el = document.querySelector('[data-screen-photo]');
    if (!el) return;
    // the strip of the screen the bar floats in
    const io = new IntersectionObserver(([e]) => setPhoto(!!e?.isIntersecting), { rootMargin: '-90% 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [home, path]);
  const overPhoto = home && photo;

  return (
    <>
      {!hidden && <AppMore {...more} />}
      {plain && (
        <div className={a.top} data-plain="" data-scrolled={scrolled || undefined}>
          <Link href={backTo} className={cn(a.topBack, a.press)} aria-label={labels.back}>
            <BackIcon size={26} />
          </Link>
          <Link href="/" className={a.topMark} aria-label={name}>
            <span aria-hidden>6</span>ANGELS
          </Link>
        </div>
      )}
      <nav className={a.tabs} aria-label={labels.sections} data-hidden={hidden || undefined} data-photo={overPhoto || undefined} data-dark={overPhoto ? '' : undefined}>
        <div className={cn(a.tabPill, a.glass)}>
          <span className={a.loz} data-dir={dir} data-off={active < 0 || undefined} style={{ ['--i' as string]: Math.max(0, active) }} aria-hidden />
          {TABS.map(({ href, key, Icon }, i) => {
            const on = i === active;
            return (
              <Link
                key={key}
                href={href}
                className={a.tab}
                aria-current={on ? 'page' : undefined}
                onClick={() => {
                  if (i === active) return;
                  const d = i > active ? 1 : -1;
                  setLastDir(d);
                  setPending({ from: path, to: i, dir: d });
                }}
              >
                <span className={a.tabIcon}>
                  <Icon on={on} />
                </span>
                <span className={a.tabLabel}>{labels[key]}</span>
              </Link>
            );
          })}
        </div>
        {call && (
          <a href={call} className={cn(a.key, a.glass)} aria-label={labels.call}>
            <PhoneIcon size={24} />
          </a>
        )}
      </nav>
    </>
  );
}
