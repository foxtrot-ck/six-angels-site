'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** the fixed header: transparent at the top of the page, a surface with a hairline once the page scrolls */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-(--header-height) border-b transition-[background-color,border-color,box-shadow] duration-2 ease-out',
        scrolled ? 'border-rule bg-background/92 backdrop-blur-md' : 'border-transparent bg-background',
      )}
    >
      {children}
    </header>
  );
}
