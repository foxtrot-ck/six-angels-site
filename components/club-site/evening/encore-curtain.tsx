'use client';
// The white curtain at the end of her page (evening-page.tsx, block 8). Scrolling down into the last section, one
// white curtain drops over the whole screen; behind it the page settles on the women before and after her (with the
// footer below), and the curtain parts again, quickly, on them. Time-based, about a second in all; once per pass
// (it re-arms when you scroll back up above the section). Reduced motion: no curtain, the section is simply there.
import { useEffect, useRef, useState } from 'react';
import s from './evening.module.css';

type Phase = 'idle' | 'down' | 'open';
const DOWN_MS = 380;
const OPEN_MS = 560;

export function EncoreCurtain({ target, top }: { target: string; top: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const armed = useRef(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.querySelector<HTMLElement>(`[data-${target}]`);
    if (!el) return;
    const timers: number[] = [];
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      // re-arm once the section is back below the fold
      if (r.top > window.innerHeight) armed.current = true;
      // it plays once the section is well up the screen, or at the very end of the page if it can't get that far
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (!armed.current || (r.top > window.innerHeight * 0.7 && !atEnd) || r.bottom < 0) return;
      armed.current = false;
      setPhase('down');
      timers.push(
        window.setTimeout(() => {
          // behind the curtain: settle on the section, the top bar's height above it
          const bar = parseFloat(getComputedStyle(el).getPropertyValue(top)) || 0;
          window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - bar, behavior: 'instant' });
          setPhase('open');
        }, DOWN_MS + 60),
        window.setTimeout(() => setPhase('idle'), DOWN_MS + 60 + OPEN_MS),
      );
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      timers.forEach(t => window.clearTimeout(t));
    };
  }, [target, top]);

  return (
    <div className={s.white} data-phase={phase} aria-hidden>
      <span data-half="left" />
      <span data-half="right" />
    </div>
  );
}
