'use client';
// 6 Angels on a phone (below 768px; app.module.css hides all of it from 768px up): one row at the top and no bar at the
// bottom (Matthew, 2026-12-27: the home page sends visitors straight to the women, and from there they go back). On the
// left the way back and the club's symbol, which goes home; on the right the menu with every page, the call and the
// settings (site-menu.tsx). Clear at the top of a page, glass once the page scrolls under it. Her page, a venue's page and a
// message thread are pushed screens with a way back of their own: there the row is not drawn;
// her page keeps the menu's button, at the right of its own top row (app.module.css .herMenu).
import { KEEPS } from '@/clubs/six-angels/names';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { BackIcon } from './app-icons';
import { LogoSymbol } from '@/components/club-site/angels/club-logo';
import { SiteMenu, type PhoneMenu, type SiteMenuProps } from './site-menu';
import a from './app.module.css';

/** localStorage: the messages preview has been opened */
export const MESSAGES_SEEN_KEY = KEEPS.seen;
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

/** pushed screens and the gates: no row at the top (a house has its sheet, as her page has) */
const NO_BAR = /^\/(?:(?:girls|women|fly-through)\/[^/]+|venues\/[^/]+|messages\/[^/]+|login|settings)\/?$/;
const HER_PAGE = /^\/(?:girls|women)\/[^/]+\/?$/;
/** the screens drawn for the phone: they leave the room for the row themselves */
const OWN_HEADER = /^\/(?:|(?:girls|women)(?:\/[^/]+)?|women-row|venues(?:\/[^/]+)?|how-it-works|prices|glow|fly-through(?:\/[^/]+)?|club|messages(?:\/[^/]+)?|login|settings)\/?$/;

/** the pages behind this one, this one last: what Back goes to. Empty after a reload or on arrival, then Back goes home */
const trail: { path: string; href: string }[] = [];
function visit(path: string) {
  if (trail.at(-1)?.path === path) return;
  if (trail.at(-2)?.path === path) trail.pop();
  else trail.push({ path, href: path + window.location.search });
}

export interface AppBarProps extends PhoneMenu {
  name: string;
  /** the words of the way back */
  back: string;
  /** the menu at the top right */
  menu: SiteMenuProps;
}

export function AppBar({ name, back, menu, ...phoneMenu }: AppBarProps) {
  const path = usePathname() ?? '/';
  const router = useRouter();
  const home = path === '/';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    visit(path);
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [path]);
  if (HER_PAGE.test(path)) return <SiteMenu {...menu} className={cn(a.moreKey, a.glass, a.herMenu)} phoneMenu={phoneMenu} />;
  if (NO_BAR.test(path)) return null;

  const goBack = (e: MouseEvent) => {
    const before = trail.at(-2);
    if (!before || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.push(before.href);
  };
  // the home page is one photo as tall as the screen, dark in both schemes, and runs behind the row (angels-landing.tsx)
  const dark = home ? '' : undefined;
  return (
    <>
      <div className={a.barGlass} data-on={scrolled || undefined} aria-hidden />
      <div className={a.bar} data-dark={dark} data-plain={OWN_HEADER.test(path) ? undefined : ''}>
        {!home && (
          <Link href="/" className={cn(a.barBack, a.press)} aria-label={back} onClick={goBack}>
            <BackIcon size={26} />
          </Link>
        )}
        <Link href="/" className={cn(a.barMark, a.press)} aria-label={name} aria-current={home ? 'page' : undefined}>
          <LogoSymbol />
        </Link>
      </div>
      <SiteMenu {...menu} className={cn(a.moreKey, a.glass)} dark={home} phoneMenu={phoneMenu} />
    </>
  );
}
