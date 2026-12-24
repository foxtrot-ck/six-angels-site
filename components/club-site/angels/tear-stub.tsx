'use client';
// The bonus ticket's stub (bonus-card.tsx): Construct Design's "Tear Stub", its physics, timing and sounds as on
// Le Privé's and Joy House's sites, its look 6 Angels' own (bonus-card.module.css). Drag the stub: it hinges from its
// bottom-left corner and the perforation ticks hole by hole; let go early and it swings back; past the line or flicked,
// it rips free and falls, the ticket recoils and takes a stamp, and `onConfirm` runs once. Keyboard: → or ↓ tears more,
// ← or ↑ mends, Enter or Space tears it off. When it can be torn and nobody touches it, it shows the tear by itself,
// silently, confirming nothing. `locked`: nothing to tear. Reduced motion: no self-play, the stub is simply removed.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { blip, tone } from './tear-sound';
import s from './bonus-card.module.css';

const PULL = 120; // px of drag that tears it fully
const HOLES = 9;
const RETURN_AFTER = 2700; // ms: a self-played tear's fresh stub slides back in
const IDLE = 1500; // ms before it plays by itself

type Mode = 'rest' | 'drag' | 'spring' | 'fly' | 'gone' | 'return';
interface Sim {
  t: number; tv: number; goal: number; k: number; c: number;
  x: number; y: number; r: number; o: number; vx: number; vy: number; vr: number;
  age: number; hole: number; quiet: boolean; mode: Mode; prev: number;
}
const fresh = (): Sim => ({ t: 0, tv: 0, goal: 0, k: 190, c: 11, x: 0, y: 0, r: 0, o: 1, vx: 0, vy: 0, vr: 0, age: 0, hole: 0, quiet: false, mode: 'rest', prev: 0 });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface TearStubProps {
  /** the ticket's face */
  children: ReactNode;
  /** the stub's mono number, and the small label above it */
  seat: string;
  seatLabel: string;
  /** the stamp the ticket takes once torn */
  stamp: string;
  /** the stub's name for a screen reader, and the status line before it is torn */
  tear: string;
  /** the status line once torn */
  done: string;
  /** the status line while locked */
  lockedText?: string;
  locked?: boolean;
  /** already torn (it renders torn, without the animation); false again starts a fresh stub */
  claimed?: boolean;
  onConfirm: () => void;
}

export function TearStub({ children, seat, seatLabel, stamp, tear, done, lockedText, locked = false, claimed = false, onConfirm }: TearStubProps) {
  const root = useRef<HTMLDivElement>(null);
  const sim = useRef<Sim>(fresh());
  const raf = useRef(0);
  const grab = useRef({ x: 0, y: 0, last: 0 });
  const back = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const confirm = useRef(onConfirm);
  const [torn, setTorn] = useState(claimed);
  const [via, setVia] = useState<'tear' | 'set'>('set');
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [prevClaimed, setPrevClaimed] = useState(claimed);
  if (claimed !== prevClaimed) {
    setPrevClaimed(claimed);
    setTorn(claimed);
    setVia('set');
  }

  useEffect(() => {
    confirm.current = onConfirm;
  }, [onConfirm]);

  /* ---------------------------------------------------------------- the simulation */
  const paint = () => {
    const el = root.current;
    if (!el) return;
    const S = sim.current;
    el.style.setProperty('--ts-t', S.t.toFixed(4));
    el.style.setProperty('--ts-x', `${S.x.toFixed(1)}px`);
    el.style.setProperty('--ts-y', `${S.y.toFixed(1)}px`);
    el.style.setProperty('--ts-r', `${S.r.toFixed(1)}deg`);
    el.style.setProperty('--ts-o', String(S.o));
  };

  const holes = () => {
    const S = sim.current;
    const h = Math.floor(clamp(S.t, 0, 1) * HOLES);
    if (h > S.hole && !S.quiet) blip({ f: 2300 + h * 90, d: 0.014, g: 0.028 });
    S.hole = h;
  };

  const step = (now: number) => {
    const S = sim.current;
    const dt = Math.min(0.032, Math.max(0, (now - S.prev) / 1000));
    S.prev = now;
    if (S.mode === 'spring') {
      S.tv += (-S.k * (S.t - S.goal) - S.c * S.tv) * dt;
      S.t += S.tv * dt;
      holes();
      if (S.goal >= 1 && S.t >= 1) rip();
      else if (Math.abs(S.tv) < 0.01 && Math.abs(S.t - S.goal) < 0.002) {
        S.t = S.goal;
        S.tv = 0;
        S.mode = 'rest';
      }
    } else if (S.mode === 'fly') {
      S.age += dt;
      S.vy += 1700 * dt;
      S.x += S.vx * dt;
      S.y += S.vy * dt;
      S.r += S.vr * dt;
      S.o = Math.max(0, 1 - Math.max(0, S.age - 0.22) / 0.3);
      if (S.age > 0.6) S.mode = 'gone';
    } else if (S.mode === 'return') {
      S.vx += (-240 * S.x - 19 * S.vx) * dt;
      S.x += S.vx * dt;
      S.o = Math.min(1, S.o + dt * 6);
      if (Math.abs(S.vx) < 3 && Math.abs(S.x) < 0.3) {
        S.x = 0;
        S.o = 1;
        S.mode = 'rest';
        setCycle(c => c + 1);
      }
    }
    paint();
    if (S.mode === 'spring' || S.mode === 'fly' || S.mode === 'return') raf.current = requestAnimationFrame(step);
  };

  const run = () => {
    cancelAnimationFrame(raf.current);
    sim.current.prev = performance.now();
    raf.current = requestAnimationFrame(step);
  };

  /** a self-played tear's fresh stub slides back in from the right */
  const slideBack = () => {
    clearTimeout(back.current);
    back.current = setTimeout(() => {
      const S = sim.current;
      Object.assign(S, { t: 0, tv: 0, goal: 0, hole: 0, y: 0, r: 0, x: 60, vx: 0, o: 0, quiet: false, mode: 'return' as Mode });
      run();
    }, RETURN_AFTER);
  };

  function rip() {
    const S = sim.current;
    const quiet = S.quiet;
    if (reducedMotion()) {
      Object.assign(S, { mode: 'gone' as Mode, t: 1, o: 0 });
      paint();
    } else {
      S.mode = 'fly';
      S.age = 0;
      S.t = 1;
      S.vx = 150 + Math.min(420, Math.max(0, S.tv) * 70);
      S.vy = -210;
      S.vr = 150 + Math.min(260, Math.max(0, S.tv) * 40);
    }
    if (quiet) {
      // nobody tore it: nothing is confirmed, and a fresh stub comes back
      slideBack();
      return;
    }
    blip({ f: 900, d: 0.06, g: 0.055 });
    blip({ f: 3200, d: 0.02, g: 0.04, at: 0.01 });
    tone({ f: 150, to: 95, d: 0.06, g: 0.05, at: 0.42 });
    setTorn(true);
    setVia('tear');
    setHeld(false);
    confirm.current();
  }

  const springTo = (goal: number, k: number, c: number) => {
    const S = sim.current;
    if (reducedMotion()) {
      cancelAnimationFrame(raf.current);
      if (goal >= 1) rip();
      else {
        Object.assign(S, { t: goal, tv: 0, goal, mode: 'rest' as Mode });
        holes();
        paint();
      }
      return;
    }
    S.goal = goal;
    S.k = k;
    S.c = c;
    S.mode = 'spring';
    run();
  };

  const busy = () => {
    const m = sim.current.mode;
    return m === 'fly' || m === 'gone' || m === 'return';
  };

  /* ---------------------------------------------------------------- torn from outside, or a fresh stub */
  useEffect(() => {
    const S = sim.current;
    if (torn && S.mode !== 'fly' && S.mode !== 'gone') {
      cancelAnimationFrame(raf.current);
      clearTimeout(back.current);
      Object.assign(S, fresh(), { t: 1, o: 0, mode: 'gone' as Mode });
    } else if (!torn && S.mode === 'gone' && !S.quiet) {
      Object.assign(S, fresh());
    }
    paint();
  }, [torn]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(back.current);
    },
    [],
  );

  /* ---------------------------------------------------------------- on screen */
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e && e.intersectionRatio >= 0.25), { threshold: [0, 0.25, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---------------------------------------------------------------- self-play */
  const running = seen && !hover && !focus && !locked && !torn;
  useEffect(() => {
    if (!running) return;
    const S = sim.current; // one object for the component's life
    let timer: ReturnType<typeof setTimeout>;
    const tryPlay = () => {
      if (reducedMotion()) return;
      if (S.mode !== 'rest') {
        timer = setTimeout(tryPlay, IDLE);
        return;
      }
      S.quiet = true;
      springTo(1.25, 9, 4.5);
    };
    timer = setTimeout(tryPlay, IDLE);
    return () => {
      clearTimeout(timer);
      if (S.mode === 'spring' && S.quiet && S.goal >= 1) {
        S.quiet = false;
        springTo(0, 190, 11);
      }
    };
    // springTo reads only refs; `cycle` restarts it after a fresh stub came back
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, cycle]);

  /* ---------------------------------------------------------------- the hand */
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || busy() || torn || locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf.current);
    const S = sim.current;
    S.mode = 'drag';
    S.quiet = false;
    S.tv = 0;
    grab.current = { x: e.clientX - S.t * PULL, y: e.clientY, last: e.timeStamp };
    setHeld(true);
    blip({ f: 2800, d: 0.014, g: 0.03 });
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const S = sim.current;
    if (S.mode !== 'drag') return;
    const g = grab.current;
    const raw = (e.clientX - g.x + Math.max(0, e.clientY - g.y) * 0.5) / PULL;
    const t = raw < 0 ? raw * 0.15 : raw;
    const dt = Math.max(1, e.timeStamp - g.last) / 1000;
    S.tv = S.tv * 0.6 + ((t - S.t) / dt) * 0.4;
    S.t = t;
    g.last = e.timeStamp;
    holes();
    if (t >= 1) {
      rip();
      run();
    } else paint();
  };

  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const S = sim.current;
    if (S.mode !== 'drag') return;
    setHeld(false);
    if (e.timeStamp - grab.current.last > 90) S.tv = 0;
    if (S.t > 0.55 || S.tv > 2.2) springTo(1.3, 320, 24);
    else springTo(0, 190, 11);
  };

  const onCancel = () => {
    if (sim.current.mode !== 'drag') return;
    setHeld(false);
    springTo(0, 190, 11);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (busy() || torn || locked) return;
    const S = sim.current;
    const base = S.mode === 'spring' ? S.goal : S.t;
    let goal: number;
    if (e.key === 'Enter' || e.key === ' ') goal = 1.3;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goal = base + 0.25 >= 0.99 ? 1.3 : base + 0.25;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goal = Math.max(0, Math.min(0.75, base) - 0.25);
    else return;
    e.preventDefault();
    S.quiet = false;
    springTo(goal, 260, goal >= 1 ? 24 : 22);
  };

  return (
    <div
      ref={root}
      className={s.ts}
      data-torn={torn ? '' : undefined}
      data-still={torn && via === 'set' ? '' : undefined}
      data-locked={locked ? '' : undefined}
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    >
      <div className={s['ts-ticket']}>
        <div className={s['ts-main-wrap']}>
          <div className={s['ts-main']}>
            {children}
            <span className={s['ts-stamp']} aria-hidden={!torn}>
              {stamp}
            </span>
          </div>
        </div>
        <div className={s['ts-stub-wrap']} data-stub>
          <button
            type="button"
            className={s['ts-stub']}
            data-held={held ? '' : undefined}
            disabled={torn || locked}
            aria-label={tear}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
            onLostPointerCapture={onCancel}
            onKeyDown={onKey}
          >
            <span className={s['ts-seat-label']}>{seatLabel}</span>
            <span className={s['ts-seat']}>{seat}</span>
            <span className={s['ts-bars']} aria-hidden />
          </button>
        </div>
      </div>
      <p className={s['ts-note']} role="status">
        <span data-shown={!torn ? '' : undefined} aria-hidden={torn}>{locked && lockedText ? lockedText : tear}</span>
        <span data-shown={torn ? '' : undefined} aria-hidden={!torn}>{done}</span>
      </p>
    </div>
  );
}
