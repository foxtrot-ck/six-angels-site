'use client';
// The slow zoom on the women's phone pages (slow-zoom.ts), on or off, in the menu's settings (angels/site-menu.tsx). On
// until it is switched off; kept on this device only, as the look and the layout are.
import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

const KEY = 'slow-zoom';
/** what was tapped since this page was loaded; storage may be refused */
let picked: boolean | null = null;
const listeners = new Set<() => void>();
const subscribe = (change: () => void) => {
  listeners.add(change);
  return () => void listeners.delete(change);
};
function current(): boolean {
  if (picked !== null) return picked;
  try {
    return window.localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}
function pick(on: boolean) {
  picked = on;
  try {
    window.localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
  listeners.forEach(l => l());
}

/** on, unless it was switched off while the menu offers the choice: nobody is left with one they can't change */
export const useZoomOn = (switchable: boolean) => useSyncExternalStore(subscribe, () => !switchable || current(), () => true);

export interface ZoomLabels {
  label: string;
  on: string;
  off: string;
}

export function ZoomSwitch({ labels, className, activeClass }: { labels: ZoomLabels; className?: string; activeClass?: string }) {
  // null until the page is hydrated, as the other switches
  const now = useSyncExternalStore<boolean | null>(subscribe, current, () => null);
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {[true, false].map(v => (
        <button key={String(v)} type="button" role="radio" aria-checked={v === now} className={cn(v === now && activeClass)} onClick={() => pick(v)}>
          {v ? labels.on : labels.off}
        </button>
      ))}
    </div>
  );
}
