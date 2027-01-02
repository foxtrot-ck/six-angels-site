'use client';
// 6 Angels' light / dark switch (the footer and the phone's "more" corner): Dark, Light, System. It uses the site's
// one scheme mechanism, next-themes (components/theme-provider.tsx: the choice is kept in localStorage under "theme"
// and set as a class on <html> before the page is drawn). Dark is the club's default (config defaultScheme); the
// device's own scheme is followed only once the visitor picks "System". The chosen option shows only after hydration.
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { DEFAULT_SKIN, SKIN_BARS } from '@/lib/club-site/skin';
import { cn } from '@/lib/utils';
import { useSkin } from './skin-switch';

const subscribe = () => () => {};
const SCHEMES = ['dark', 'light', 'system'] as const;

export interface SchemeLabels {
  label: string;
  dark: string;
  light: string;
  system: string;
}

export function SchemeSwitch({ labels, className, activeClass }: { labels: SchemeLabels; className?: string; activeClass?: string }) {
  const { theme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {SCHEMES.map(v => {
        const on = hydrated && theme === v;
        return (
          <button key={v} type="button" role="radio" aria-checked={on} className={cn(on && activeClass)} onClick={() => setTheme(v)}>
            {labels[v]}
          </button>
        );
      })}
    </div>
  );
}

/** the browser's bars follow the scheme the page is in (the layout's theme-color only knows the device's scheme) */
export function SchemeColor() {
  const { resolvedTheme } = useTheme();
  const skin = useSkin() ?? DEFAULT_SKIN;
  // the page changed: the next one may name its own ground, or none
  const path = usePathname();
  useEffect(() => {
    if (!resolvedTheme) return;
    // the top of the page's ground, so it runs up into the status bar. A page whose top is a picture on a phone names
    // its own ground ([data-phone-bars], the home): the bars are that
    // colour in both schemes, never the light ground over a dark picture. Not while something else covers the page (the
    // entry screen, the PIN, the disguise: the same list as in landing.module.css)
    const phone = window.matchMedia('(max-width: 767.98px)');
    const own = () => {
      if (!phone.matches || document.documentElement.matches('.club-intro-wait, .app-locked, .disguised') || document.querySelector('[data-club-intro]')) return undefined;
      return document.querySelector<HTMLElement>('[data-phone-bars]')?.dataset.phoneBars;
    };
    const colour = () => own() ?? SKIN_BARS[skin][resolvedTheme === 'light' ? 'light' : 'dark'];
    const paint = () => {
      const now = colour();
      for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) if (m.content !== now) m.content = now;
      document.documentElement.style.setProperty('--phone-bars', now); // the band at the page's top edge (globals.css)
    };
    paint();
    // the next page brings the layout's own colours again
    const watch = new MutationObserver(paint);
    watch.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content'] });
    // what covers the page comes and goes without a new page
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    watch.observe(document.body, { childList: true, subtree: true });
    phone.addEventListener('change', paint);
    return () => {
      watch.disconnect();
      phone.removeEventListener('change', paint);
    };
  }, [resolvedTheme, skin, path]);
  return null;
}
