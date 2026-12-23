'use client';
// The pull-up sheet's motion, shared (first written for 6 Angels' phone profile):
// the sheet follows the finger 1:1, gets heavier past either end (a rubber band), keeps the speed it was let go with
// and lands on the nearer height with a slightly under-damped spring; a flick always goes the way it was thrown.
// Raised, a pull down from the top of its content takes it back down (iOS sheets do this); Escape lowers it. Reduced
// motion: no spring, it goes straight to its height. Where it rests is painted through CSS custom properties on the
// root (--y: px from the top, --p: 0 low … 1 raised, --low: how much of it shows at rest), so a drag never re-renders.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react';
import { opensDrag } from './motion';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// past an end the sheet follows less and less: d px of finger gives at most DIM px
const DIM = 60;
const band = (d: number) => DIM * (1 - 1 / ((d * 0.55) / DIM + 1));

/**
 * `plain`: from this width up there is no sheet (a plain column), nothing drags. Returns the refs to put on the parts:
 * `root` (carries --y, --p and --low), `head` (what shows at rest: the sheet rests so that it ends just above the
 * dock), `scroller` (the content, scrolling when raised), `dock` (the pinned action at the foot) and `top` (the bar at
 * the top of the photos: raised, the sheet stops just under it).
 */
export function useSheet(plain: string) {
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const [raised, setRaised] = useState(false);
  const geo = useRef({ low: 0, high: 0, ready: false });
  const st = useRef({ y: 0, v: 0, target: 0, raf: 0 });
  const reduced = useRef(false);
  const drag = useRef({ id: -1, startY: 0, startPos: 0, moved: false, samples: [] as { y: number; t: number }[] });

  const paint = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const { low, high } = geo.current;
    el.style.setProperty('--y', `${st.current.y.toFixed(2)}px`);
    el.style.setProperty('--p', Math.max(0, Math.min(1, (low - st.current.y) / Math.max(1, low - high))).toFixed(3));
  }, []);

  const land = useCallback(
    (up: boolean) => {
      setRaised(up);
      if (!up && scroller.current) scroller.current.scrollTop = 0;
    },
    [],
  );

  const springTo = useCallback(
    (up: boolean) => {
      const s = st.current;
      cancelAnimationFrame(s.raf);
      s.target = up ? geo.current.high : geo.current.low;
      if (reduced.current) {
        s.y = s.target;
        s.v = 0;
        paint();
        land(up);
        return;
      }
      // loose enough that a throw overshoots a few px and comes back: the weight
      const k = 360;
      const c = 2 * 0.62 * Math.sqrt(k);
      let last = performance.now();
      let landed = false;
      const step = (now: number) => {
        let dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        while (dt > 0) {
          const h = Math.min(dt, 1 / 240);
          s.v += (-k * (s.y - s.target) - c * s.v) * h;
          s.y += s.v * h;
          dt -= h;
        }
        if (!landed && Math.abs(s.y - s.target) < 8) {
          landed = true;
          land(up);
        }
        if (Math.abs(s.v) < 6 && Math.abs(s.y - s.target) < 0.25) {
          s.y = s.target;
          s.v = 0;
          paint();
          return;
        }
        paint();
        s.raf = requestAnimationFrame(step);
      };
      s.raf = requestAnimationFrame(step);
    },
    [land, paint],
  );

  // low shows the head above the dock; raised leaves the photos' top bar in view
  const measure = useCallback(() => {
    const el = root.current;
    const hd = head.current;
    if (!el || !hd) return;
    const H = el.clientHeight;
    const visible = hd.offsetTop + hd.offsetHeight + 14 + (dock.current?.offsetHeight ?? 0);
    const low = Math.max(H * 0.45, H - visible);
    const high = (top.current?.offsetTop ?? 20) + 56;
    const was = geo.current;
    const up = was.ready && st.current.target === was.high;
    geo.current = { low, high, ready: true };
    el.style.setProperty('--low', `${H - low}px`);
    st.current.target = up ? high : low;
    // under a moving finger the sheet stays where the finger has it; it lands on the new height when let go
    if (drag.current.id === -1 || !drag.current.moved) drag.current.startPos = st.current.y = st.current.target;
    paint();
  }, [paint]);

  useIsoLayout(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    measure();
    const ro = new ResizeObserver(() => measure());
    if (root.current) ro.observe(root.current);
    if (head.current) ro.observe(head.current);
    const s = st.current;
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
    };
  }, [measure]);

  /* ------------------------------------------------------------ dragging: the head always, the whole sheet when low */
  const swallow = useRef(false);

  const begin = (clientY: number, id: number) => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.v = 0;
    drag.current = { id, startY: clientY, startPos: s.y, moved: false, samples: [{ y: s.y, t: performance.now() }] };
    swallow.current = false;
  };
  const follow = (clientY: number) => {
    const d = drag.current;
    const { low, high } = geo.current;
    const raw = d.startPos + (clientY - d.startY);
    const s = st.current;
    s.y = raw < high ? high - band(high - raw) : raw > low ? low + band(raw - low) : raw;
    const now = performance.now();
    d.samples.push({ y: s.y, t: now });
    while (d.samples.length > 2 && now - d.samples[0]!.t > 90) d.samples.shift();
    paint();
  };
  // let go without having moved it: a sheet caught on its way goes on to where it was going
  const resume = () => {
    const s = st.current;
    if (s.y !== s.target) springTo(s.target === geo.current.high);
  };
  const release = () => {
    const d = drag.current;
    const s = st.current;
    const { low, high } = geo.current;
    const now = performance.now();
    const first = d.samples[0]!;
    const v = now - first.t < 140 && now > first.t ? ((s.y - first.y) / (now - first.t)) * 1000 : 0;
    const coast = s.y + v * 0.24;
    let up = Math.abs(coast - high) < Math.abs(coast - low);
    // a flick is a decision: however short, it goes the way it was thrown
    if (Math.abs(v) > 520) up = v < 0;
    s.v = Math.max(-3600, Math.min(3600, v));
    springTo(up);
  };

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (window.matchMedia(plain).matches) return;
    if (!opensDrag(drag.current, e.isPrimary)) return;
    // raised, the content scrolls natively; the touch listener below takes a pull-down from its top
    if (raised && scroller.current?.contains(e.target as Node)) return;
    begin(e.clientY, e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientY - d.startY) < 5) return;
      d.moved = true;
      swallow.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    follow(e.clientY);
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (d.moved) return release();
    // a tap on the name (not on a link or button) raises the sheet
    const t = e.target as HTMLElement;
    if (!raised && head.current?.contains(t) && !t.closest('a,button')) springTo(true);
    else resume();
  };
  const onPointerCancel = (e: PointerEvent<HTMLElement>) => {
    if (drag.current.id !== e.pointerId) return;
    drag.current.id = -1;
    if (drag.current.moved) release();
    else resume();
  };
  // a drag is not a click on what it started on
  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if (!swallow.current) return;
    e.preventDefault();
    e.stopPropagation();
    swallow.current = false;
  };
  // the keyboard (or a screen reader's focus) moving into the content raises the sheet, so what has focus is in view
  const onFocusCapture = (e: FocusEvent<HTMLElement>) => {
    if (raised || window.matchMedia(plain).matches) return;
    const t = e.target as HTMLElement;
    if (scroller.current?.contains(t) && !head.current?.contains(t)) springTo(true);
  };

  // raised: a pull down from the top of the content takes the sheet with it
  useEffect(() => {
    const sc = scroller.current;
    if (!sc || !raised) return;
    let y0 = 0;
    let on = false;
    const start = (e: TouchEvent) => {
      y0 = e.touches[0]?.clientY ?? 0;
      on = false;
    };
    const move = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      if (!on) {
        if (sc.scrollTop > 0 || y - y0 < 6 || !opensDrag(drag.current, true)) return;
        on = true;
        begin(y, -2);
        drag.current.moved = true;
      }
      e.preventDefault();
      follow(y);
    };
    const end = () => {
      if (!on) return;
      on = false;
      drag.current.id = -1;
      release();
    };
    sc.addEventListener('touchstart', start, { passive: true });
    sc.addEventListener('touchmove', move, { passive: false });
    sc.addEventListener('touchend', end);
    sc.addEventListener('touchcancel', end);
    return () => {
      sc.removeEventListener('touchstart', start);
      sc.removeEventListener('touchmove', move);
      sc.removeEventListener('touchend', end);
      sc.removeEventListener('touchcancel', end);
    };
    // begin/follow/release only touch refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raised]);

  useEffect(() => {
    if (!raised) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && springTo(false);
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [raised, springTo]);

  return { root, head, scroller, dock, top, raised, springTo, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClickCapture, onFocusCapture } };
}
