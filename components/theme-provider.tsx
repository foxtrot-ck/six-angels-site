'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

/** `defaultTheme`: the scheme of a first visit (a club site's config may choose light or dark; default: the system's) */
/** `forcedTheme`: one scheme whatever the visitor chose (a club's pitch setting "light only") */
export function ThemeProvider({ children, defaultTheme = 'system', forcedTheme }: { children: ReactNode; defaultTheme?: 'light' | 'dark' | 'system'; forcedTheme?: 'light' | 'dark' }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme={defaultTheme} forcedTheme={forcedTheme} enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
