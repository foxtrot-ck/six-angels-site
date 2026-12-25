'use client';

// Keeps the installed app on the newest version of the site (why it needs help: lib/club-site/version.ts). It asks when
// the app comes back to the screen, and now and then as the visitor moves from page to page. With a newer version live
// it loads the page again, unless that would take away something open or typed: then it waits for the next page or the
// next time the app is opened. In a browser tab it does nothing: there is a reload button.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ASK_AGAIN_MS, LOADED_FOR_KEY, isOutdated } from '@/lib/club-site/version';
import { isInstalledApp, wouldLoseWork } from './page-free';

const GIVE_UP_MS = 8000;

async function liveVersion(): Promise<unknown> {
  try {
    const answer = await fetch('/api/version', { cache: 'no-store', signal: AbortSignal.timeout(GIVE_UP_MS) });
    return answer.ok ? ((await answer.json()) as { version?: unknown }).version : null;
  } catch {
    return null; // no network: the next time will do
  }
}

async function loadIfOutdated(mine: string) {
  const live = await liveVersion();
  try {
    if (!isOutdated(mine, live, sessionStorage.getItem(LOADED_FOR_KEY)) || document.visibilityState !== 'visible' || wouldLoseWork()) return;
    sessionStorage.setItem(LOADED_FOR_KEY, live);
  } catch {
    return; // no storage: nothing would stop it from loading again and again
  }
  location.reload();
}

export function FreshApp({ version }: { version: string | null }) {
  const path = usePathname();
  // the page itself has just come from the server
  const asked = useRef<number | null>(null);

  useEffect(() => {
    if (!version || !isInstalledApp()) return;
    const back = () => {
      if (document.visibilityState !== 'visible') return;
      asked.current = Date.now();
      void loadIfOutdated(version);
    };
    const shown = (e: PageTransitionEvent) => {
      if (e.persisted) back();
    };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('pageshow', shown);
    return () => {
      document.removeEventListener('visibilitychange', back);
      window.removeEventListener('pageshow', shown);
    };
  }, [version]);

  useEffect(() => {
    if (!version || !isInstalledApp()) return;
    const now = Date.now();
    asked.current ??= now;
    if (now - asked.current < ASK_AGAIN_MS) return;
    asked.current = now;
    void loadIfOutdated(version);
  }, [path, version]);

  return null;
}
