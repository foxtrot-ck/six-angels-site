'use client';
// 6 Angels on a phone (below 768px; app.module.css hides all of it from 768px up): the floating glass tab bar with
// the club's four sections (Home, Women, Venues, Prices) and a round key beside it for the primary contact (a
// call to the club's central number), the menu button at the top right (site-menu.tsx: all that a footer would hold),
// and, on the pages that have no phone layout of their own (legal, manifesto …), a slim bar with a way back: clear
// over the studio ground at the top of the page, glass once the page scrolls under it. Her page and a message thread hide the tabs, as an app's pushed screen does.
//
// The chosen tab's lozenge slides with a spring (the front edge leaves first, the back follows and lands with a little
// overshoot: Construct Design's glass tabs), its icon fills. The tab answers the tap at once; the address follows.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { BackIcon, HomeIcon, PhoneIcon, PricesIcon, VenuesIcon, WomenIcon } from './app-icons';
import { LogoName } from './club-logo';
import { SiteMenu, type SiteMenuProps } from './site-menu';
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
const NO_TABS = /^\/(?:(?:girls|women|fly-through)\/[^/]+|venues\/[^/]+|messages\/[^/]+|login|settings)\/?$/;
/** the screens drawn for the phone: they bring their own large title */
const OWN_HEADER = /^\/(?:|(?:girls|women)(?:\/[^/]+)?|venues(?:\/[^/]+)?|how-it-works|prices|glow|fly-through(?:\/[^/]+)?|club|messages(?:\/[^/]+)?|login|settings)\/?$/;

const TABS = [
  { href: '/', key: 'home', Icon: HomeIcon },
  { href: '/women', key: 'girls', Icon: WomenIcon },
  { href: '/venues', key: 'houses', Icon: VenuesIcon },
  { href: '/prices', key: 'prices', Icon: PricesIcon },
] as const;

export interface AppTabsProps {
  labels: { home: string; girls: string; houses: string; prices: string; sections: string; call: string; back: string };
  /** tel: of the club's central number; without it, no round key */
  call: string | null;
  name: string;
  /** the menu at the top right */
  menu: SiteMenuProps;
  languages: string[];
  /** the flower shop's name, where the disguise is on */
  flowers?: string;
}

export function AppTabs({ labels, call, name, menu, languages, flowers }: AppTabsProps) {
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

  // the home page is one photo as tall as the screen, and runs behind the bar (angels-landing.tsx)
  const overPhoto = fromPath === 0;

  return (
    <>
      {!hidden && <SiteMenu {...menu} className={cn(a.moreKey, a.glass)} settings={{ languages, flowers }} />}
      {plain && (
        <div className={a.top} data-plain="" data-scrolled={scrolled || undefined}>
          <Link href={backTo} className={cn(a.topBack, a.press)} aria-label={labels.back}>
            <BackIcon size={26} />
          </Link>
          <Link href="/" className={a.topMark} aria-label={name}>
            <LogoName />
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
