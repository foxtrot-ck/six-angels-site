'use client';
// Flying through a page in depth, for the women (fly-through.tsx) and for one woman's page (fly-profile.tsx). The wheel, a
// finger or the arrow keys fly forward and back; let go, and it settles on the next stop.
//
// What stands in the space says where in its own attributes: data-z how far along; data-at "x y" and data-phone "x y" its
// place at full size, in parts of the screen from the middle; data-fade "text" (there only while it can be read); data-stop which stop it belongs to, so that the camera follows the keyboard.
//
// Nothing re-renders in flight: every frame writes transform and opacity to those elements. React only hears which stop is
// in front.
//
// data-flying stands on the space only while it moves: the style sheet hands the pictures to the graphics card for as long
// (will-change). Left there at rest, the browser keeps a picture resampled twice and it looks soft and smoothed, most of all
// a small one; without it, whoever stands still is drawn anew from her own picture, sharp.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react';

/** the lens: smaller, and what passes at the edges rushes by faster */
const LENS = 7;
/** how far away something comes out of the distance */
const FAR = 26;
/** how quickly the camera follows the hand, per second */
const PULL = 6;
/** px of wheel and of finger for one step of depth */
const WHEEL_PX = 90;
const DRAG_PX = 55;
const LINE_PX = 34;
/** the wheel has come to rest after this long */
const REST_MS = 220;
/** how far to go before it settles on the next stop, not back on the last one */
const ENOUGH = 0.8;
/** px a mouse and a finger may move and still be a click or a tap: a thumb rolls, and the tap has to open her page */
const CLICK_PX = 7;
const TAP_PX = 14;

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const nearest = (stops: readonly number[], z: number) => stops.reduce((best, at, i) => (Math.abs(at - z) < Math.abs(stops[best]! - z) ? i : best), 0);
const pair = (v = '0 0') => v.split(' ').map(Number) as [number, number];

function clearness(z: number, fade: string | undefined): number {
  const far = Math.min(1, (FAR - z) / (FAR - 4));
  if (fade === 'text') return Math.max(0, Math.min(1, 1.6 - Math.abs(z) / 2.4));
  return z < -0.4 ? far * Math.max(0, 1 + (z + 0.4) / 2.6) : far;
}

/**
 * @param stops how far along each stop is, rising; keep the array between renders
 * @param start the stop to open on, asked once in the browser; `from` flies in from that far before it
 */
export function useFlight<T extends HTMLElement>(stops: readonly number[], start: () => number, from = 0) {
  const [front, setFront] = useState(0);
  const area = useRef<T>(null);
  const flight = useRef({ at: 0, to: 0, from: 0, raf: 0, last: 0, rest: undefined as ReturnType<typeof setTimeout> | undefined, drag: null as { x: number; y: number; to: number } | null, moved: false });
  const opening = useRef({ start, from });

  const draw = useCallback(() => {
    const el = area.current;
    if (!el) return;
    const { at } = flight.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    for (const o of el.querySelectorAll<HTMLElement>('[data-z]')) {
      const z = Number(o.dataset.z) - at;
      const clear = z < -4.6 || z > FAR ? 0 : clearness(z, o.dataset.fade);
      o.style.opacity = clear.toFixed(3);
      o.style.pointerEvents = clear < 0.35 || (o.dataset.fade === 'text' && Math.abs(z) > 1) ? 'none' : 'auto';
      if (!clear) continue;
      const scale = LENS / (LENS + z);
      const [x, y] = pair(w < 768 ? o.dataset.phone : o.dataset.at);
      o.style.transform = `translate(-50%, -50%) translate(${(x * w * scale).toFixed(1)}px, ${(y * h * scale).toFixed(1)}px) scale(${scale.toFixed(4)})`;
    }
    setFront(nearest(stops, at));
  }, [stops]);

  const fly = useCallback(
    (to: number, jump = false) => {
      const f = flight.current;
      f.to = Math.max(-1.2, Math.min((stops.at(-1) ?? 0) + 1.2, to));
      if (jump || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cancelAnimationFrame(f.raf);
        f.raf = 0;
        area.current?.removeAttribute('data-flying');
        f.at = f.to;
        return draw();
      }
      if (f.raf) return;
      area.current?.setAttribute('data-flying', '');
      f.last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - f.last) / 1000);
        f.last = now;
        f.at += (f.to - f.at) * (1 - Math.exp(-dt * PULL));
        const there = Math.abs(f.to - f.at) < 0.002;
        if (there) f.at = f.to;
        draw();
        f.raf = there ? 0 : requestAnimationFrame(tick);
        if (there) area.current?.removeAttribute('data-flying');
      };
      f.raf = requestAnimationFrame(tick);
    },
    [draw, stops],
  );

  const goTo = useCallback(
    (i: number, jump = false) => {
      const f = flight.current;
      clearTimeout(f.rest);
      f.from = stops[Math.max(0, Math.min(stops.length - 1, i))] ?? 0;
      fly(f.from, jump);
    },
    [fly, stops],
  );
  const step = useCallback((by: number) => goTo(nearest(stops, flight.current.to) + by), [goTo, stops]);

  /** let go: on to the next stop in the direction of travel */
  const settle = useCallback(() => {
    const { to, from: left } = flight.current;
    if (Math.abs(to - left) < ENOUGH) return goTo(nearest(stops, left));
    const ahead = to > left ? stops.findIndex(z => z > to - ENOUGH) : stops.findLastIndex(z => z < to + ENOUGH);
    goTo(ahead < 0 ? nearest(stops, to) : ahead);
  }, [goTo, stops]);

  // the first picture, and again when the screen changes size
  useBrowserLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const f = flight.current;
    const first = opening.current.start();
    goTo(first, true);
    if (opening.current.from) {
      f.at -= opening.current.from;
      draw();
      goTo(first);
    }
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f.raf);
      clearTimeout(f.rest);
      f.raf = 0;
    };
  }, [draw, goTo]);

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

  const up = () => {
    const f = flight.current;
    if (f.drag) settle();
    f.drag = null;
  };

  /** for the element that holds the space (with the ref `area`) */
  const space = {
    onPointerDown: (e: PointerEvent<T>) => {
      const f = flight.current;
      f.moved = false;
      if (e.button || !e.isPrimary) return;
      clearTimeout(f.rest);
      f.drag = { x: e.clientX, y: e.clientY, to: f.to };
    },
    onPointerMove: (e: PointerEvent<T>) => {
      const f = flight.current;
      if (!f.drag || !e.isPrimary) return;
      const dx = f.drag.x - e.clientX;
      const dy = f.drag.y - e.clientY;
      const by = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (!f.moved && Math.abs(by) > (e.pointerType === 'mouse' ? CLICK_PX : TAP_PX)) {
        f.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if (f.moved) fly(f.drag.to + by / DRAG_PX);
    },
    onPointerUp: up,
    onPointerCancel: up,
    onClickCapture: (e: MouseEvent<T>) => {
      // the end of a swipe is no tap
      if (!flight.current.moved) return;
      e.preventDefault();
      e.stopPropagation();
    },
    onFocus: (e: FocusEvent<T>) => {
      const stop = (e.target as HTMLElement).closest<HTMLElement>('[data-stop]');
      if (stop && e.target.matches(':focus-visible')) goTo(Number(stop.dataset.stop));
    },
  };

  // the arrow keys, wherever the focus is, but not while a menu, a dialog or a field has it
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // Enter on a link after a swipe is a real click
      flight.current.moved = false;
      const by = { ArrowUp: 1, ArrowRight: 1, PageDown: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!by || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"], [role="listbox"]')) return;
      e.preventDefault();
      step(by);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step]);

  return { front, area, space, step };
}
