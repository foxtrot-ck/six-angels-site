'use client';
// 6 Angels' women as a flight (Matthew, 2026-12-26; a try-out, on the twin only): one screen, the women standing one behind the other in the
// depth of the studio, left and right in turn, between the days they are in as huge words. The wheel, a finger or the
// arrow keys fly forward and back; let go, and it settles on the next woman. Her cut-out is the link to her page.
//
// Nothing re-renders in flight: every frame writes transform and opacity to the standing elements. React only hears which
// woman is in front, for the line about her at the bottom. The links stay in the page in their order, so Tab and a
// screen reader go from woman to woman, and the camera follows the focus.
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flyPlaces, type FlyWoman } from './fly-through-data';
import app from './app.module.css';
import s from './fly-through.module.css';

/** the lens: smaller, and what passes at the edges rushes by faster */
const LENS = 7;
/** how far away somebody comes out of the distance */
const FAR = 26;
/** how quickly the camera follows the hand, per second */
const PULL = 6;
/** px of wheel and of finger for one step of depth */
const WHEEL_PX = 90;
const DRAG_PX = 55;
const LINE_PX = 34;
/** the wheel has come to rest after this long */
const REST_MS = 220;
/** how far to go before it settles on the next woman, not back on the last one */
const ENOUGH = 0.8;
/** px a finger may move and still be a tap */
const TAP_PX = 7;
const PLACE_KEY = 'fly-through-place';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const nearest = (stops: number[], z: number) => stops.reduce((best, at, i) => (Math.abs(at - z) < Math.abs(stops[best]! - z) ? i : best), 0);

export interface FlyThroughProps {
  title: string;
  women: FlyWoman[];
  /** "See her profile" */
  open: string;
  prev: string;
  next: string;
  nobody: string;
  /** "Example profile" */
  example?: string;
}

export function FlyThrough({ title, women, open, prev, next, nobody, example }: FlyThroughProps) {
  const [front, setFront] = useState(0);
  const area = useRef<HTMLElement>(null);
  const places = useMemo(() => flyPlaces(women.map(w => w.day)), [women]);
  const flight = useRef({ at: 0, to: 0, from: 0, raf: 0, last: 0, rest: 0 as ReturnType<typeof setTimeout> | 0, drag: null as { x: number; y: number; to: number; moved: boolean } | null, moved: false });

  const draw = useCallback(() => {
    const el = area.current;
    if (!el) return;
    const { at } = flight.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const phone = w < 768;
    for (const o of el.querySelectorAll<HTMLElement>('[data-z]')) {
      const z = Number(o.dataset.z) - at;
      const word = o.dataset.word !== undefined;
      const side = Number(o.dataset.side);
      if (z < -4.6 || z > FAR) {
        o.style.opacity = '0';
        o.style.pointerEvents = 'none';
        continue;
      }
      const scale = LENS / (LENS + z);
      const clear = Math.min(1, (FAR - z) / (FAR - 4)) * (word ? Math.min(1, Math.max(0, (z + 1.5) / 3)) : z < -0.4 ? Math.max(0, 1 + (z + 0.4) / 2.6) : 1);
      const x = word ? (phone ? 0 : -side * 0.16 * w) : side * 0.2 * w;
      const y = (word ? (phone ? -0.42 : -0.1) : phone ? 0.02 : 0) * h;
      o.style.opacity = clear.toFixed(3);
      o.style.pointerEvents = !word && clear > 0.35 ? 'auto' : 'none';
      o.style.transform = `translate(-50%, -50%) translate(${(x * scale).toFixed(1)}px, ${(y * scale).toFixed(1)}px) scale(${scale.toFixed(4)})`;
    }
    setFront(nearest(places.women, at));
  }, [places]);

  const fly = useCallback(
    (to: number, jump = false) => {
      const f = flight.current;
      const end = places.women.at(-1) ?? 0;
      f.to = Math.max(-1.2, Math.min(end + 1.2, to));
      if (jump || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        f.at = f.to;
        return draw();
      }
      if (f.raf) return;
      f.last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - f.last) / 1000);
        f.last = now;
        f.at += (f.to - f.at) * (1 - Math.exp(-dt * PULL));
        const there = Math.abs(f.to - f.at) < 0.002;
        if (there) f.at = f.to;
        draw();
        f.raf = there ? 0 : requestAnimationFrame(tick);
      };
      f.raf = requestAnimationFrame(tick);
    },
    [draw, places],
  );

  const goTo = useCallback(
    (i: number, jump = false) => {
      const f = flight.current;
      clearTimeout(f.rest);
      f.from = places.women[Math.max(0, Math.min(places.women.length - 1, i))] ?? 0;
      fly(f.from, jump);
    },
    [fly, places],
  );
  const step = (by: number) => goTo(nearest(places.women, flight.current.to) + by);

  /** let go: on to the next woman in the direction of travel */
  const settle = useCallback(() => {
    const { to, from } = flight.current;
    const stops = places.women;
    if (Math.abs(to - from) < ENOUGH) return goTo(nearest(stops, from));
    const ahead = to > from ? stops.findIndex(z => z > to - ENOUGH) : stops.findLastIndex(z => z < to + ENOUGH);
    goTo(ahead < 0 ? nearest(stops, to) : ahead);
  }, [goTo, places]);

  // the first picture, back from her page at the woman one had opened, and again when the screen changes size
  useBrowserLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    let start = 0;
    try {
      start = Math.max(0, women.findIndex(w => w.id === sessionStorage.getItem(PLACE_KEY)));
      sessionStorage.removeItem(PLACE_KEY);
    } catch {}
    goTo(start, true);
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    const f = flight.current;
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f.raf);
      clearTimeout(f.rest);
      f.raf = 0;
    };
  }, [draw, goTo, women]);

  // React listens to the wheel passively, and this one has to hold the page still
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const f = flight.current;
      const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      fly(f.to + (by * (e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? el.clientHeight : 1)) / WHEEL_PX);
      clearTimeout(f.rest);
      f.rest = setTimeout(settle, REST_MS);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [fly, settle]);

  const down = (e: PointerEvent) => {
    const f = flight.current;
    f.moved = false;
    if (e.button || !e.isPrimary) return;
    clearTimeout(f.rest);
    f.drag = { x: e.clientX, y: e.clientY, to: f.to, moved: false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const f = flight.current;
    if (!f.drag || !e.isPrimary) return;
    const dx = f.drag.x - e.clientX;
    const dy = f.drag.y - e.clientY;
    const by = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (!f.moved && Math.abs(by) > TAP_PX) {
      f.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (f.moved) fly(f.drag.to + by / DRAG_PX);
  };
  const up = () => {
    const f = flight.current;
    if (f.drag) settle();
    f.drag = null;
  };

  const keys = (e: KeyboardEvent) => {
    // Enter on a woman after a swipe is a real click
    flight.current.moved = false;
    const by = { ArrowUp: 1, ArrowRight: 1, PageDown: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!by || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    step(by);
  };

  const remember = (id: string) => {
    try {
      sessionStorage.setItem(PLACE_KEY, id);
    } catch {}
  };

  const her = women[front];
  const note = her && [her.example ? example : undefined, (her.figure ?? her.photo)?.aiLabel].filter(Boolean).join(' · ');

  return (
    <main className={`${app.app} ${s.screen}`} onKeyDown={keys}>
      <h1 className={s.title}>{title}</h1>
      {!her ? (
        <p className={s.nobody}>{nobody}</p>
      ) : (
        <>
          <section
            ref={area}
            className={s.space}
            aria-label={title}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onClickCapture={e => {
              // the end of a swipe is no tap
              if (flight.current.moved) e.preventDefault();
            }}
          >
            {places.words.map(w => (
              <b key={w.before} className={s.word} data-z={w.z} data-word="" data-side={w.before % 2 ? 1 : -1} style={{ zIndex: 2 * (women.length - w.before) - 1, ['--letters' as string]: Math.max(4, w.text.length) }} aria-hidden>
                {w.text}
              </b>
            ))}
            {women.map((w, i) => (
              <Link key={w.id} href={w.href} className={s.figure} data-kind={w.figure ? 'cutout' : w.photo ? 'photo' : 'none'} data-z={places.women[i]} data-side={i % 2 ? 1 : -1} style={{ zIndex: 2 * (women.length - i) }} draggable={false} aria-label={[w.name, w.when].filter(Boolean).join(', ')} onFocus={e => e.currentTarget.matches(':focus-visible') && goTo(i)} onClick={() => !flight.current.moved && remember(w.id)}>
                {/* eslint-disable @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
                {w.figure ? <img src={w.figure.src} alt="" width={810} height={2490} decoding="async" draggable={false} /> : w.photo ? <img src={w.photo.url} alt="" decoding="async" draggable={false} /> : <b aria-hidden>{w.name.trim().charAt(0)}</b>}
                {/* eslint-enable @next/next/no-img-element */}
              </Link>
            ))}
          </section>
          <footer className={s.foot}>
            <div className={s.about} aria-live="polite">
              <p className={s.name}>{her.name}</p>
              <p className={s.line}>{[her.age, her.house?.town, her.when].filter(Boolean).join(' · ')}</p>
              {note && (
                <p className={s.note} data-testid={her.example ? 'example-profile-badge' : undefined}>
                  {note}
                </p>
              )}
            </div>
            <Link href={her.href} className={s.open} onClick={() => remember(her.id)}>
              {open}
            </Link>
            <button type="button" className={s.arrow} aria-label={prev} disabled={front === 0} onClick={() => step(-1)}>
              <span aria-hidden>↓</span>
            </button>
            <button type="button" className={s.arrow} aria-label={next} disabled={front === women.length - 1} onClick={() => step(1)}>
              <span aria-hidden>↑</span>
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
