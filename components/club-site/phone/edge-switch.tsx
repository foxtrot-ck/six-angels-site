'use client';
// The top edge of the Sheet on the women's phone pages (sheet-shell.tsx), six shapes to choose from in the menu's
// settings (angels/site-menu.tsx) while the club decides. Kept on this device only, as the look and the layout are. The
// shapes themselves are in phone.module.css under [data-edge].
import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

export const EDGES = ['round', 'arch', 'tab', 'curtain', 'square', 'morph'] as const;
export type Edge = (typeof EDGES)[number];

const KEY = 'sheet-edge';
/** what was tapped since this page was loaded; storage may be refused */
let picked: Edge | null = null;
const listeners = new Set<() => void>();
const subscribe = (change: () => void) => {
  listeners.add(change);
  return () => void listeners.delete(change);
};
function current(): Edge {
  if (picked) return picked;
  try {
    const kept = window.localStorage.getItem(KEY);
    return EDGES.find(e => e === kept) ?? 'round';
  } catch {
    return 'round';
  }
}
function pick(edge: Edge) {
  picked = edge;
  try {
    window.localStorage.setItem(KEY, edge);
  } catch {}
  listeners.forEach(l => l());
}

/** the shape on show: the kept one while the menu offers the choice, else round, so nobody is left with one they can't change */
export const useSheetEdge = (switchable: boolean) => useSyncExternalStore<Edge>(subscribe, () => (switchable ? current() : 'round'), () => 'round');

export interface EdgeLabels {
  label: string;
  names: Record<Edge, string>;
}

export function EdgeSwitch({ labels, className, activeClass }: { labels: EdgeLabels; className?: string; activeClass?: string }) {
  // null until the page is hydrated, as the other switches
  const now = useSyncExternalStore<Edge | null>(subscribe, current, () => null);
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {EDGES.map(e => (
        <button key={e} type="button" role="radio" aria-checked={e === now} className={cn(e === now && activeClass)} onClick={() => pick(e)}>
          {labels.names[e]}
        </button>
      ))}
    </div>
  );
}
