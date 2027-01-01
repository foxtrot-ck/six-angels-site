'use client';
// A choice the pitch offers in the menu while the club is still deciding, kept in a cookie so that the server draws the
// next page in it too. The page and the menu read it from the same store, so a tap shows at once.
import { useSyncExternalStore } from 'react';

const MAX_AGE = 60 * 60 * 24 * 30;

export function keptChoice<T extends string>(cookie: string, isOne: (value: unknown) => value is T) {
  /** what was tapped since this page was loaded; it wins over what the server sent, which may come from the router's cache */
  let picked: T | null = null;
  const listeners = new Set<() => void>();
  const subscribe = (change: () => void) => {
    listeners.add(change);
    return () => void listeners.delete(change);
  };
  const kept = (): T | null => {
    const value = document.cookie.split('; ').find(c => c.startsWith(`${cookie}=`))?.split('=')[1];
    return isOne(value) ? value : null;
  };
  return {
    pick(choice: T) {
      picked = choice;
      document.cookie = `${cookie}=${choice}; path=/; max-age=${MAX_AGE}; samesite=lax`;
      listeners.forEach(l => l());
    },
    /** on the page itself, what is on show: the visitor's pick where the switch is on, else the one the server chose */
    useShown: (start: T, switchable: boolean): T => useSyncExternalStore(subscribe, () => (switchable && picked) || start, () => start),
    /** in the menu, on any page: what the page opens in; null until the page is hydrated */
    useKept: (start: T) => useSyncExternalStore<T | null>(subscribe, () => picked ?? kept() ?? start, () => null),
  };
}
