'use client';
// The home's stage (angels-landing.tsx): what its layers need from a script. CSS does the moving (landing.module.css) and
// opens the curtain without this too. Here: where the pointer is, a wait for pictures that are still loading, and the
// curtain opening once per page load, not again on the way back from another page.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** the curtain waits this long for the pictures, then opens anyway */
const WAIT_MS = 3000;

let seen = false;

/** `lastClassName`: the piece whose entrance ends the opening */
export function Stage({ children, className, openClassName, lastClassName }: { children: ReactNode; className?: string; openClassName?: string; lastClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // kept for as long as this page is shown: a change midway would cut the opening short
  const [opened] = useState(() => seen);

  useEffect(() => {
    const el = ref.current;
    if (!el || opened) return;
    el.style.setProperty('--stage-play', 'paused');
    const go = () => el.style.removeProperty('--stage-play');
    const timer = setTimeout(go, WAIT_MS);
    // decoded, not only loaded: a loaded one can still appear a moment after the others. One that fails must not keep it closed
    void Promise.allSettled([...el.querySelectorAll('img')].map(img => img.decode())).then(go);
    return () => {
      clearTimeout(timer);
      go();
    };
  }, [opened]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty('--py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(className, opened && openClassName)}
      data-dark=""
      onAnimationEnd={e => {
        if (lastClassName && e.target instanceof Element && e.target.classList.contains(lastClassName)) seen = true;
      }}
    >
      {children}
    </div>
  );
}
