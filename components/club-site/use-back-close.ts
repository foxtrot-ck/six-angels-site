'use client';

// Back closes what is open (QA 2026-12-02, P2-5): an overlay (the menu, her Details, a pop-up, the enlarge) puts one
// entry of its own on the history while it is open, on the same URL, so that the browser's Back, and on an iPhone the
// swipe from the left edge, closes it instead of leaving the page. Closing it any other way (Close, the veil, Escape)
// takes that entry off again, and a link of this site followed while one is open first takes the overlays' entries
// off and then goes, so the history never holds more than the pages themselves.
//
// The entry keeps the app router's own state (history.state is spread into it), so the router restores the same page
// when it is popped. Overlays stack: Back closes the top one only.
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

const KEY = '__clubOverlay';

interface Entry {
  token: string;
  close: () => void;
  /** its history entry is there (it may wait for a Back of ours to arrive first) */
  pushed: boolean;
  /** closed by Back: its entry is gone already */
  popped: boolean;
  alive: boolean;
}

const stack: Entry[] = [];
/** entries of overlays that closed under another one: they could not be taken off then, so Back steps over them */
const left = new Set<string>();
/** a Back of ours that has not arrived yet: an overlay opening meanwhile waits for it, or it would pop the new entry */
let settling: Promise<void> | null = null;
/** a link followed while an overlay was open: where to go once the overlays' entries are off */
let pendingNav: string | null = null;
let navigate: ((href: string) => void) | null = null;
let installed = false;

const tokenNow = () => (history.state as Record<string, unknown> | null)?.[KEY];

function onPop() {
  const now = tokenNow() as string | undefined;
  // close every open overlay above the one whose entry we are now on (all of them, on a plain page entry)
  for (let i = stack.length - 1; i >= 0; i--) {
    const e = stack[i]!;
    if (!e.pushed) continue;
    if (e.token === now) break;
    stack.splice(i, 1);
    e.popped = true;
    e.close();
  }
  if (now && left.delete(now)) {
    goBack();
    return;
  }
  if (pendingNav && !stack.some(e => e.pushed)) {
    const href = pendingNav;
    pendingNav = null;
    setTimeout(() => navigate?.(href), 0);
  }
}

function onClick(e: MouseEvent) {
  const open = stack.filter(x => x.pushed).length;
  if (!open || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  // before the router's own handler (it listens on the document): take the overlays' entries off, then go
  e.preventDefault();
  e.stopImmediatePropagation();
  pendingNav = url.pathname + url.search + url.hash;
  history.go(-(open + left.size));
  left.clear();
}

function install() {
  if (installed) return;
  installed = true;
  window.addEventListener('popstate', onPop);
  window.addEventListener('click', onClick, true);
}

function goBack() {
  const mine = new Promise<void>(resolve => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener('popstate', finish);
      if (settling === mine) settling = null;
      resolve();
    };
    window.addEventListener('popstate', finish);
    // should the popstate never come, do not hold the next overlay for ever
    setTimeout(finish, 600);
  });
  settling = mine;
  history.back();
}

/** while `active`, Back calls `onBack` (which should close the overlay) instead of leaving the page */
export function useBackClose(active: boolean, onBack: () => void) {
  const router = useRouter();
  const cb = useRef(onBack);
  useEffect(() => {
    cb.current = onBack;
    navigate = href => router.push(href);
  }, [onBack, router]);

  useEffect(() => {
    if (!active) return;
    install();
    const entry: Entry = { token: Math.random().toString(36).slice(2), close: () => cb.current(), pushed: false, popped: false, alive: true };
    stack.push(entry);
    const push = () => {
      if (!entry.alive) return;
      history.pushState({ ...((history.state as object | null) ?? {}), [KEY]: entry.token }, '');
      entry.pushed = true;
    };
    // a Back can be followed by another (an entry left under it)
    const whenStill = (): void => void (settling ? settling.then(whenStill) : push());
    whenStill();
    return () => {
      entry.alive = false;
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      // closed by Close, the veil or Escape: take its entry off again
      if (!entry.pushed || entry.popped) return;
      if (tokenNow() === entry.token) goBack();
      else if (stack.some(e => e.pushed)) left.add(entry.token);
    };
  }, [active]);
}
