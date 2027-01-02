'use client';
// For the pitch: the site in white, grey, dark or black, at one tap in the menu (lib/club-site/skin.ts). Light or dark is
// next-themes' (as in scheme-switch.tsx); which light one sits on <html data-skin>, which the server sets from the cookie,
// so a page is never drawn in the other look first.
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { DEFAULT_SKIN, isDarkLook, isSkin, LOOK_SKIN, lookOf, LOOKS, SKIN_COOKIE, SKIN_MAX_AGE, SKIN_PARAM, type Look, type Skin } from '@/lib/club-site/skin';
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

export type LookLabels = Record<Look, string> & { label: string };

export function LookSwitch({ labels, className, activeClass }: { labels: LookLabels; className?: string; activeClass?: string }) {
  const skin = useSkin();
  const { resolvedTheme, setTheme } = useTheme();
  const on = skin && resolvedTheme ? lookOf(skin, resolvedTheme === 'dark') : null;
  const choose = (look: Look) => {
    const own = LOOK_SKIN[look];
    if (own) pick(own);
    else if (skin === 'black') pick(DEFAULT_SKIN);
    setTheme(isDarkLook(look) ? 'dark' : 'light');
  };
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {LOOKS.map(v => (
        <button key={v} type="button" role="radio" aria-checked={v === on} className={cn(v === on && activeClass)} onClick={() => choose(v)}>
          {labels[v]}
        </button>
      ))}
    </div>
  );
}
