'use client';
// 6 Angels' motion: the few client pieces (a spotlight that follows the pointer, number counters, the auto-advancing
// "how it works" block after rekki's tabbed feature block). Everything else moves by CSS. Each one stands still under
// prefers-reduced-motion and shows its final state without script.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import s from './angels.module.css';

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** a wrapper that hands the pointer's place to CSS (--mx, --my, in %) for a glow that follows it; fine pointers only */
export function Spotlight({ children, className, as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'header' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    };
    el.addEventListener('pointermove', move);
    return () => {
      el.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    // a hero: a dark island in both schemes (themes/angels/theme.css `[data-dark]`)
    <Tag ref={ref as never} className={className} data-dark="">
      {children}
    </Tag>
  );
}

/** "50 %", "7", "1" or an age: counts up from 0 once it scrolls into view; the markup always holds the final text */
export function Counter({ value, className }: { value: string; className?: string }) {
  const m = /^(\D*)(\d+)(.*)$/.exec(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !m || calm()) return;
    const target = Number(m[2]);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1400;
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - k, 4);
          setText(`${m[1]}${Math.round(target * eased)}${m[3]}`);
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        setText(`${m[1]}0${m[3]}`);
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- value is the only input
  }, [value]);
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{text}</span>
    </span>
  );
}

const STEP_MS = 6000;

/** rekki's tabbed feature block: the steps on the left, the active one opens and fills a bar; a big numeral on the right */
export function HowSteps({ steps, label }: { steps: { title: string; text: string }[]; label: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (calm()) return; // never seen, so it never advances on its own
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || paused || !seen) return;
    const id = window.setTimeout(() => setActive(a => (a + 1) % steps.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [active, auto, paused, seen, steps.length]);

  const pick = useCallback((i: number) => {
    setActive(i);
    setAuto(false);
  }, []);

  return (
    <div
      ref={rootRef}
      className={s.how}
      role="tablist"
      aria-label={label}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <ol className={s.howList}>
        {steps.map((st, i) => (
          <li key={st.title} className={cn(s.howItem, i === active && s.howOn)}>
            <button type="button" role="tab" aria-selected={i === active} aria-controls={`how-${i}`} id={`how-tab-${i}`} onClick={() => pick(i)} className={s.howBtn}>
              <span className={cn(s.monoSm, s.howNum)}>{String(i + 1).padStart(2, '0')}</span>
              <span className={s.howTitle}>{st.title}</span>
            </button>
            <div className={s.howBody} id={`how-${i}`} role="tabpanel" aria-labelledby={`how-tab-${i}`}>
              <p>{st.text}</p>
            </div>
            <span className={s.howBar} aria-hidden>
              <span
                key={`${active}-${auto}`}
                className={s.howFill}
                data-run={i === active && auto && seen ? '' : undefined}
                style={
                  i === active && auto && seen
                    ? ({ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? 'paused' : 'running' } as CSSProperties)
                    : i === active
                      ? ({ transform: 'scaleX(1)' } as CSSProperties)
                      : undefined
                }
              />
            </span>
          </li>
        ))}
      </ol>
      <div className={s.howStage} aria-hidden data-step={active}>
        <span className={s.howGlow} />
        {steps.map((st, i) => (
          <span key={st.title} className={cn(s.howBig, i === active && s.howBigOn)}>
            {String(i + 1).padStart(2, '0')}
          </span>
        ))}
        <span className={cn(s.monoSm, s.howCaption)}>{steps[active]?.title}</span>
      </div>
    </div>
  );
}
