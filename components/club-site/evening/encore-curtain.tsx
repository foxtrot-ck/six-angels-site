'use client';
// The white curtain at the end of her page (evening-page.tsx, block 8). Scrolling down into the last section, one
// white curtain of wide soft pleats drops over the whole screen with the names of the women behind it in the middle;
// behind it the page settles on them (with the footer below). The names fade, a thin slit opens in the middle and
// the two halves draw apart, slow at first and last, while the page behind comes up out of a dim veil (after the
// loading curtain on the Glimpse portfolio Matthew sent). The cloth is Matthew's white curtain photo; it drops with a small
// decaying sway and its hem trails as it parts (after his curtain demo). About two seconds in all; once per pass (it re-arms when
// you scroll back up above the section). Reduced motion: no curtain, the section is simply there.
import { useEffect, useRef, useState } from 'react';
import s from './evening.module.css';

type Phase = 'idle' | 'down' | 'hold' | 'open';
const DOWN_MS = 560;
const HOLD_MS = 480;
const OPEN_MS = 1100;

export function EncoreCurtain({ target, top, mark }: { target: string; top: string; mark?: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const armed = useRef(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.querySelector<HTMLElement>(`[data-${target}]`);
    if (!el) return;
    const timers: number[] = [];
    const onScroll = () => {
      if (el.offsetParent === null) return; // hidden at this width (the scrubbed version shows its own curtain)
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
          setPhase('hold');
        }, DOWN_MS + 40),
        window.setTimeout(() => setPhase('open'), DOWN_MS + 40 + HOLD_MS),
        window.setTimeout(() => setPhase('idle'), DOWN_MS + 40 + HOLD_MS + OPEN_MS + 40),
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
      <i data-veil="" />
      <span data-half="left" />
      <span data-half="right" />
      {mark && <b>{mark}</b>}
    </div>
  );
}
