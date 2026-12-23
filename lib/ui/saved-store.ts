'use client';

// Saved profiles: a set of slugs kept in this browser only (localStorage), shared by every heart on the page and
// across tabs. Nothing is sent anywhere. Reads and writes are guarded: storage can be missing or blocked.
import { useSyncExternalStore } from 'react';

const KEY = 'directory:saved';
const EMPTY: readonly string[] = [];
const listeners = new Set<() => void>();
let cache: readonly string[] | null = null;
/** storage refused the last write: what this page holds is all there is */
let held = false;

/** the saved slugs as this browser has them */
export function savedNow(): readonly string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    cache = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: readonly string[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    held = false;
  } catch {
    held = true;
    // storage blocked: the choice still holds for this page
  }
  for (const listener of listeners) listener();
}

/** what another tab saved counts too: storage is read again, unless it is blocked */
function forget() {
  if (!held) cache = null;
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
  const current = savedNow();
  write(current.includes(slug) ? current.filter(item => item !== slug) : [...current, slug]);
}

/** the saved slugs; empty on the server and in the first client render */
export function useSaved(): readonly string[] {
  return useSyncExternalStore(subscribeSaved, savedNow, () => EMPTY);
}
