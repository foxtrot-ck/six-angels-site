'use client';
// 6 Angels' light / dark switch (the footer and the phone's "more" corner): Dark, Light, System. It uses the site's
// one scheme mechanism, next-themes (components/theme-provider.tsx: the choice is kept in localStorage under "theme"
// and set as a class on <html> before the page is drawn). Dark is the club's default (config defaultScheme); the
// device's own scheme is followed only once the visitor picks "System". The chosen option shows only after hydration.
import { useTheme } from 'next-themes';
import { useEffect, useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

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
  useEffect(() => {
    if (!resolvedTheme) return;
    // the top edge of the studio sweep (themes/angels/theme.css --a-sweep-top), so the ground runs up into the status bar
    const colour = resolvedTheme === 'light' ? '#c9cbce' : '#0d0e0f';
    for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) m.content = colour;
  }, [resolvedTheme]);
  return null;
}
