'use client';
// For the pitch: the site in its grey studio or in the warm look, at one tap in the menu (lib/club-site/skin.ts). The
// choice sits on <html data-skin>, which the server sets from the cookie, so a page is never drawn in the other look first.
import { useSyncExternalStore } from 'react';
import { DEFAULT_SKIN, isSkin, SKIN_COOKIE, SKIN_MAX_AGE, SKIN_PARAM, SKINS, type Skin } from '@/lib/club-site/skin';
import { cn } from '@/lib/utils';

const listeners = new Set<() => void>();
const subscribe = (change: () => void) => {
  listeners.add(change);
  return () => void listeners.delete(change);
};
const current = (): Skin => {
  const on = document.documentElement.dataset.skin;
  return isSkin(on) ? on : DEFAULT_SKIN;
};

function pick(skin: Skin) {
  document.documentElement.dataset.skin = skin;
  document.cookie = `${SKIN_COOKIE}=${skin}; path=/; max-age=${SKIN_MAX_AGE}; samesite=lax`;
  // an address that names a skin would win over the cookie at the next reload
  const url = new URL(window.location.href);
  if (url.searchParams.has(SKIN_PARAM)) {
    url.searchParams.delete(SKIN_PARAM);
    window.history.replaceState(window.history.state, '', url);
  }
  listeners.forEach(l => l());
}

/** the skin on show; null until the page is hydrated */
export const useSkin = () => useSyncExternalStore<Skin | null>(subscribe, current, () => null);

export interface SkinLabels {
  label: string;
  studio: string;
  warm: string;
}

export function SkinSwitch({ labels, className, activeClass }: { labels: SkinLabels; className?: string; activeClass?: string }) {
  const skin = useSkin();
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {SKINS.map(v => (
        <button key={v} type="button" role="radio" aria-checked={v === skin} className={cn(v === skin && activeClass)} onClick={() => pick(v)}>
          {labels[v]}
        </button>
      ))}
    </div>
  );
}
