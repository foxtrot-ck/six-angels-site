'use client';

// A figure that counts up to its value the first time it scrolls into view. As rendered (and without script, or with
// reduced motion) it is simply the value.
import { useEffect, useRef, useState } from 'react';
import s from './guide.module.css';

/** `value`: digits count up and are grouped the way the language writes thousands; anything else stands as it is */
export function CountUp({ value, lang = 'en-GB' }: { value: string; lang?: string }) {
  const end = Number(value);
  const text = (n: number) => (Number.isFinite(end) ? n.toLocaleString(lang) : value);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !Number.isFinite(end) || end < 2 || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const io = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const ms = 900;
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / ms);
          setShown(Math.round(end * (1 - (1 - k) ** 3)));
          if (k < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end]);

  return (
    <span ref={ref}>
      <span aria-hidden>{text(shown ?? end)}</span>
      <span className={s.srOnly}>{text(end)}</span>
    </span>
  );
}
