'use client';

// Saved profiles: a set of slugs kept in this browser only (localStorage), shared by every heart on the page and
// across tabs. Nothing is sent anywhere. Reads and writes are guarded: storage can be missing or blocked.
import { useSyncExternalStore } from 'react';

const KEY = 'directory:saved';
const EMPTY: readonly string[] = [];
const listeners = new Set<() => void>();
let cache: readonly string[] | null = null;

function read(): readonly string[] {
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
  } catch {
    // storage blocked: the choice still holds for this page
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function toggleSaved(slug: string) {
  const current = read();
  write(current.includes(slug) ? current.filter(item => item !== slug) : [...current, slug]);
}

/** the saved slugs; empty on the server and in the first client render */
export function useSaved(): readonly string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
