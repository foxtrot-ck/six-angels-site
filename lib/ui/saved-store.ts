'use client';

// Saved profiles: a set of slugs kept in this browser only (localStorage), shared by every heart on the page and
// across tabs. Nothing is sent anywhere. Reads and writes are guarded: storage can be missing or blocked.
import { useSyncExternalStore } from 'react';

const KEY = 'directory:saved';
const EMPTY: readonly string[] = [];
const listeners = new Set<() => void>();
let cache: readonly string[] | null = null;
/** the choices storage refused (saved or not, by slug): made again on whatever it holds, until a write works */
const unsaved = new Map<string, boolean>();

const choose = (list: readonly string[], slug: string, saved: boolean) => (saved ? [...list.filter(item => item !== slug), slug] : list.filter(item => item !== slug));

/** the saved slugs as this browser has them */
export function savedNow(): readonly string[] {
  if (cache) return cache;
  let stored: readonly string[] = [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    if (Array.isArray(parsed)) stored = parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    // storage blocked or garbled: only what this page has
  }
  cache = [...unsaved].reduce((list, [slug, saved]) => choose(list, slug, saved), stored);
  return cache;
}

function write(slug: string, saved: boolean) {
  cache = choose(savedNow(), slug, saved);
  unsaved.set(slug, saved);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
    unsaved.clear();
  } catch {
    // storage blocked: the choice still holds for this page
  }
  for (const listener of listeners) listener();
}

/** what another tab saved counts too: storage is read again */
function forget() {
  cache = null;
}

function onStorage(event: StorageEvent) {
  // a null key: the whole storage was cleared
  if (event.key !== KEY && event.key !== null) return;
  forget();
  for (const listener of listeners) listener();
}

export function subscribeSaved(listener: () => void) {
  if (!listeners.size) {
    // nobody was listening until now, so a change in another tab went unheard
    forget();
    window.addEventListener('storage', onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

export function toggleSaved(slug: string) {
  forget();
  write(slug, !savedNow().includes(slug));
}

/** the saved slugs; empty on the server and in the first client render */
export function useSaved(): readonly string[] {
  return useSyncExternalStore(subscribeSaved, savedNow, () => EMPTY);
}
