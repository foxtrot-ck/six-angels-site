'use client';
// Her page opens from the roster as a circle growing out of the card that was tapped (after Kino in the Construct
// Design library): 600 ms, cubic-bezier(.3, 1, .45, 1); the way back shrinks the same circle onto the card. Built on
// the browser's view transitions (app/globals.css, "her page opens from the roster"): the roster stays underneath
// while her page grows over it. A browser without them, Still, or reduced motion: a plain page change.
//
//   <RosterOpen prefixes />   on a roster page: a tap on any link to a woman's page starts the circle from that card
//   <RosterBack />            on her page: the back control, which closes the circle onto where it opened
//   <Arrived />               on both: tells the running transition that the new page is in
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { PHONE_BREAKPOINT_PX } from '@/lib/club-site/phone-layout';

const ORIGIN_KEY = 'her-open-origin';
const REDUCE = '(prefers-reduced-motion: reduce)';
/** the new page has this long to arrive before the transition goes on without it */
const ARRIVE_MS = 2500;

let arrive: (() => void) | null = null;

/** the same page, whatever order its query is written in */
function sameAddress(a: string, b: string): boolean {
  const norm = (v: string) => {
    const u = new URL(v, window.location.origin);
    u.searchParams.sort();
    return u.pathname + u.search;
  };
  return norm(a) === norm(b);
}

function canAnimate(): boolean {
  if (typeof document.startViewTransition !== 'function') return false;
  if (window.innerWidth >= PHONE_BREAKPOINT_PX) return false;
  if (window.matchMedia(REDUCE).matches) return false;
  try {
    if (window.localStorage.getItem('evening-motion') === 'still') return false;
  } catch {}
  return true;
}

function run(kind: 'her-open' | 'her-close', x: number, y: number, navigate: () => void) {
  const root = document.documentElement;
  root.style.setProperty('--her-x', `${Math.round(x)}px`);
  root.style.setProperty('--her-y', `${Math.round(y)}px`);
  root.classList.add(kind);
  const t = document.startViewTransition(
    () =>
      new Promise<void>(resolve => {
        const timer = window.setTimeout(resolve, ARRIVE_MS);
        arrive = () => {
          window.clearTimeout(timer);
          arrive = null;
          resolve();
        };
        navigate();
      }),
  );
  t.finished.finally(() => root.classList.remove(kind)).catch(() => {});
}

export function Arrived() {
  const path = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    arrive?.();
  }, [path, search]);
  return null;
}

/** on a roster page: links whose path starts with one of `prefixes` open her page as a circle from the tapped card */
export function RosterOpen({ prefixes }: { prefixes: string[] }) {
  const router = useRouter();
  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target || a.origin !== window.location.origin) return;
      const to = a.pathname + a.search;
      if (!prefixes.some(pre => to.startsWith(pre)) || !canAnimate()) return;
      // from the card, not from the finger: the circle grows out of the card's upper third
      const card = (a.closest('[data-roster-card], li, article') ?? a).getBoundingClientRect();
      const x = card.left + card.width / 2;
      const y = card.top + card.height * 0.35;
      try {
        window.sessionStorage.setItem(ORIGIN_KEY, JSON.stringify({ x, y, from: window.location.pathname + window.location.search }));
      } catch {}
      // in the capture phase, before the link's own handler: this click is ours
      e.preventDefault();
      e.stopPropagation();
      run('her-open', x, y, () => router.push(to));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [prefixes, router]);
  return <Arrived />;
}

/** her page's way back: the circle closes onto the card it grew from */
export function RosterBack({ href, className, label, children }: { href: string; className?: string; label: string; children: ReactNode }) {
  const router = useRouter();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !canAnimate()) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    try {
      const o = JSON.parse(window.sessionStorage.getItem(ORIGIN_KEY) ?? 'null') as { x: number; y: number; from: string } | null;
      if (o && sameAddress(o.from, href)) ({ x, y } = o);
    } catch {}
    e.preventDefault();
    run('her-close', x, y, () => router.push(href));
  };
  return (
    <Link href={href} className={className} aria-label={label} onClick={onClick}>
      {children}
    </Link>
  );
}
