'use client';
// Her page with no scroll (desktop, 900px and up): the evening on one fixed stage, after Matthew's "no traditional
// scroll, but never take the position away from the visitor". The page does not move. The wheel or trackpad moves a
// playhead through the evening instead, forwards and backwards, like scrubbing a film: her words come and go beside
// her, her name rises behind her and shrinks away, the coat comes off, and at the end a white curtain falls and parts on
// the women before and after her, with the footer below.
//
// The visitor keeps control of where they are:
//   - a chapter rail on the right edge shows where you are; click a chapter to go there, drag along it to scrub
//   - arrow keys, Page Up/Down, Space and Home/End step one scene at a time
//   - when you stop, the playhead settles softly on the nearest scene, so nothing is left half-faded; it never plays on
//     by itself
//   - the address follows the scene (#her, #limits …), so a shared link or a reload lands on the same scene
//   - the chapters are numbered (01 Arrival, 02 Her …)
//   - a Still / Moving switch under the rail (after the Energy usage switch on enpowertrading.co.za): Still swaps scenes
//     without sliding or zooming, one scene per gesture; it starts from the system's reduced-motion setting and the
//     choice is remembered on this device
// A panel whose content is longer than the screen scrolls inside itself first; an open gallery keeps the wheel.
//
// The layout around her is fixed (after Vesper and Ondo in the Construct Design library), so every chapter reads as the
// same page and only its content changes:
//   - four slots around her, the same in every scene: a (upper left), b (lower left), c (right, from the top) and
//     d (lower right). One slot of a scene stands forward, sharp and whole; the others sit a step back, smaller and
//     paler, and come forward under the pointer or the keyboard focus
//   - one frame holds the small things: L-shaped ticks in its corners, her strip along the top, the AI label and the
//     Still / Moving switch along the bottom, the chapter rail on the right edge
//   - under her, Coat / Dress / Robe is a switch: the look she wears is lit, and pressing another goes to the first
//     scene she wears it in
//   - on the rail a dark pill slides from chapter to chapter (after Flow index), turning the label it covers light
//
// Everything that moves is set straight on the elements from one animation frame loop (no React render per frame).
// Reduced motion (or Still): the wheel and keys still move scene by scene, but scenes swap without sliding or zooming.
//
// One clock for all of it (Matthew's motion brief, 21 Dec): a move from one scene to another is a timed move of the
// playhead that lands exactly on its scene and stops, never a chase that crawls in at the end. The timings are the
// stage's motion tokens (scrub.module.css: --stage-travel, --stage-out, --stage-in, and the site's --ease-in-out and
// --ease-out), read once:
//   - a rail click, a key or one flick of the wheel moves one scene in --stage-travel (520 ms) on --ease-in-out; every
//     extra scene in a jump adds 80 ms, up to 800 ms. A new target mid-move starts from where the playhead is on screen
//   - the wheel moves one scene per gesture (Matthew's choice); dragging the rail line follows the pointer directly and,
//     120 ms after it stops, settles on the nearest scene in 300 ms on --ease-out
//   - the words of the scene being left go in --stage-out (150 ms) from the start of the move; the next scene's come
//     in --stage-in (250 ms) from its midpoint. A jump over several scenes shows only the two ends
//   - her look crossfades in 280 ms around the middle of the move, ending a little before it lands; a jump crossfades
//     straight from the first look to the last, and through the curtain it fades through white instead of dropping
import { CLOTH } from '@/clubs/six-angels/names';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { Silhouette } from '@/components/club-site/evening/silhouettes';
import { Backdrop } from './backdrop';
import type { StageLook } from './evening-stage';
import sc from './scrub.module.css';
import s from './evening.module.css';

/** the four places around her: a upper left, b lower left, c right from the top, d lower right */
export type Slot = 'a' | 'b' | 'c' | 'd';
export const SLOTS: Slot[] = ['a', 'b', 'c', 'd'];

export interface ScrubStep {
  /** the address of the scene (#id) */
  id: string;
  /** set on the first scene of a chapter: its name on the rail */
  chapter?: string;
  /** which of her looks she wears in this scene */
  look: number;
  /** what stands in each slot in this scene (c and d are never used together: c runs the whole right side) */
  slots?: Partial<Record<Slot, ReactNode>>;
  /** the slot (or slots) that stand forward (default: the first one used, in the order a, c, b, d) */
  front?: Slot | Slot[];
  /** in the middle, over her (the closing line) */
  over?: ReactNode;
}

/** where the visitor's Still / Moving choice is kept */
const MOTION_KEY = 'evening-motion';
/** quiet time after a drag on the rail before the playhead settles on a scene */
const SETTLE_AFTER_MS = 120;
/** the settle itself */
const SETTLE_MS = 300;
/** a jump over several scenes: this much more per extra scene, and never longer than the cap */
const JUMP_EXTRA_MS = 80;
const JUMP_MAX_MS = 800;
/** her look's crossfade, and how long before the move lands it ends */
const LOOK_MS = 280;
const LOOK_END_BEFORE_MS = 50;
/** a wheel gesture ends after this much quiet: one scene per gesture */
const GESTURE_GAP_MS = 160;
/** how hard the grain's edge is: higher, crisper specks */
const GRAIN_SLOPE = 9;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** a CSS cubic-bezier as a function of time (0..1) to progress (0..1) */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let n = 0; n < 24; n++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}
/** a curve token's value (cubic-bezier(a, b, c, d)) as a function; the fallback when it can't be read */
function curveOf(value: string, fallback: [number, number, number, number]) {
  const n = value.match(/-?[\d.]+/g)?.map(Number);
  const [a, b, c, d] = n && n.length === 4 ? n : fallback;
  return bezier(a!, b!, c!, d!);
}
/** a duration token (150ms or .15s) in ms */
function msOf(value: string, fallback: number) {
  const v = parseFloat(value);
  if (!Number.isFinite(v)) return fallback;
  return value.trim().endsWith('ms') ? v : v * 1000;
}

/** the stage's clock, read from its tokens once it is on the page */
type Clock = { travel: number; out: number; in: number; inOut: (x: number) => number; out_: (x: number) => number };
const DEFAULT_CLOCK: Clock = { travel: 520, out: 150, in: 250, inOut: bezier(0.65, 0, 0.35, 1), out_: bezier(0.22, 1, 0.36, 1) };

export function EveningScrub({ steps, looks, label, name, age, dock, mark, after, backdrop }: {
  steps: ScrubStep[];
  looks: StageLook[];
  /** what a placeholder figure stands for */
  label: string;
  name: string;
  age?: number;
  /** her strip that stays under the top bar from the second scene to the close */
  dock: ReactNode;
  /** the names written on the curtain */
  mark: string;
  /** whether the curtain parts on something below the stage: the women before and after her, then the footer */
  after?: boolean;
  /** the studio behind her (her backdrop picture, or true for the plain sweep) */
  backdrop?: string | true;
}) {
  // the last scene is the curtain's: the stage scrolled away and the women after her shown
  const close = steps.length - 1;
  const last = after ? close + 1 : close;
  const root = useRef<HTMLDivElement>(null);
  // the playhead: t on screen, the move under way (from, target, its start and length, on which curve), and the two
  // scenes at its ends (a move over several scenes shows only those)
  const play = useRef({
    t: 0, target: 0, from: 0, start: 0, dur: 0, raf: 0, settle: 0, end: false, reduce: false,
    moving: false, curve: DEFAULT_CLOCK.inOut, leave: 0, reach: 0, jump: false, shown: new Map<HTMLElement, number>(),
  });
  const clock = useRef<Clock>(DEFAULT_CLOCK);
  const [at, setAt] = useState(0);
  const [still, setStill] = useState(false);
  const atRef = useRef(0);

  // the chapters on the rail: the first scene of each, then the women after her
  const chapters = useMemo(() => {
    const c = steps.flatMap((x, i) => (x.chapter ? [{ i, label: x.chapter }] : []));
    if (after) c.push({ i: last, label: mark.replace(/\s+·\s+/g, ' · ') });
    return c;
  }, [after, last, mark, steps]);

  /* ------------------------------------------------------------ measuring, and the grain ------------------------------------------------------------ */
  // where her name and her line go when they shrink up into her strip: the distance from their place on the stage to
  // their place in the strip, and the scale between them. Measured untransformed, again after a resize.
  type Fly = { dx: number; dy: number; k: number };
  const sizes = useRef<{ name?: Fly; quote?: Fly & { el: HTMLElement }; ok: boolean }>({ ok: false });
  const measure = useCallback(() => {
    const m = sizes.current;
    const el = root.current;
    if (m.ok || !el) return m;
    const fly = (from: HTMLElement, to: HTMLElement, box: HTMLElement): Fly => {
      const keep = box.style.transform;
      box.style.transform = 'none';
      const a = from.getBoundingClientRect();
      box.style.transform = keep;
      const b = to.getBoundingClientRect();
      return { dx: b.left + b.width / 2 - (a.left + a.width / 2), dy: b.top + b.height / 2 - (a.top + a.height / 2), k: a.width ? b.width / a.width : 0 };
    };
    const nm = el.querySelector<HTMLElement>('[data-name]');
    const dn = el.querySelector<HTMLElement>('[data-dock-name]');
    const qt = el.querySelector<HTMLElement>('[data-keep="quote"]');
    const dq = el.querySelector<HTMLElement>('[data-dock-quote]');
    const qp = qt?.closest<HTMLElement>('[data-scene]');
    if (nm && dn) m.name = fly(nm, dn, nm);
    if (qt && dq && qp) {
      // the panel is hidden while measured from far away; its box still has its place in the grid
      m.quote = { ...fly(qt, dq, qp), el: qt };
      m.quote.k = Math.min(1, m.quote.k);
    }
    m.ok = true;
    return m;
  }, []);

  // a soft grain dissolve: each element that builds up or dissolves away gets its own SVG filter, a noise whose
  // threshold moves with o (0 gone, 1 whole). The filter is only on while it is in between.
  const grain = useCallback((node: HTMLElement, o: number) => {
    const id = node.dataset.grain;
    if (!id) return;
    if (o >= 0.999 || o <= 0.001) {
      node.style.filter = '';
      return;
    }
    document.getElementById(`${id}-a`)?.setAttribute('intercept', (-GRAIN_SLOPE * (0.86 - 0.78 * o)).toFixed(3));
    node.style.filter = `url(#${id})`;
  }, []);

  /* ------------------------------------------------------------ drawing one frame ------------------------------------------------------------ */
  const draw = useCallback(
    (t: number) => {
      const el = root.current;
      if (!el) return;
      const reduce = play.current.reduce;
      el.style.setProperty('--p', (t / last).toFixed(4));

      // the panels of each scene build up in their place and dissolve away in it, through a soft grain (after
      // garcy.studio/approach: nothing travels up the screen); her line, once read, shrinks up into her strip and stays
      const m = measure();
      const st = play.current;
      const ck = clock.current;
      const elapsed = st.moving ? performance.now() - st.start : 0;
      el.querySelectorAll<HTMLElement>('[data-scene]').forEach(p => {
        const scene = Number(p.dataset.scene);
        const d = t - scene;
        const a = Math.abs(d);
        const keep = m.quote && p.contains(m.quote.el) && d > 0;
        let o: number;
        if (keep) o = 1 - ease(clamp(d * 1.45));
        else if (!st.moving) o = 1 - ease(clamp(a * 2)); // at rest, or following a drag
        else if (scene === st.reach) o = ck.out_(clamp((elapsed - st.dur / 2) / ck.in)); // arrives second
        else o = (st.shown.get(p) ?? 0) * (1 - ck.out_(clamp(elapsed / ck.out))); // leaves at once, from where it was
        if (!keep && !st.moving) st.shown.delete(p);
        p.style.opacity = keep ? o.toFixed(3) : '1';
        p.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        p.dataset.o = o.toFixed(3);
        p.inert = a > 0.4;
        if (keep && !reduce && m.quote) {
          const q = 1 - o;
          const { dx, dy, k } = m.quote;
          p.style.transform = `translate(${(dx * q).toFixed(1)}px, ${(dy * q).toFixed(1)}px) scale(${(1 + (k - 1) * q).toFixed(4)})`;
          grain(p, 1);
        } else {
          p.style.transform = '';
          grain(p, reduce ? (o >= 0.5 ? 1 : 0) : o);
        }
      });
      const dq = el.querySelector<HTMLElement>('[data-dock-quote]');
      if (dq) {
        const qs = Number(m.quote?.el.closest<HTMLElement>('[data-scene]')?.dataset.scene ?? Infinity);
        dq.style.opacity = (reduce ? (t >= qs + 0.5 ? 1 : 0) : ease(clamp((t - qs - 0.07) * 1.45))).toFixed(3);
      }

      // her looks: the next look is there solid underneath, the one before fades off over it, so she never shows through
      // On a move it runs on the move's clock: from the look of the scene left to the look of the scene reached, in
      // LOOK_MS ending LOOK_END_BEFORE_MS before the move lands. Following a drag it runs on the playhead.
      const k = Math.min(Math.floor(t), close);
      let A = steps[k]?.look ?? 0;
      let B = steps[Math.min(k + 1, close)]?.look ?? A;
      let f = reduce ? Math.round(t - k) : ease(clamp((t - k - 0.24) / 0.52));
      if (st.moving && !reduce) {
        A = steps[Math.min(st.leave, close)]?.look ?? 0;
        B = steps[Math.min(st.reach, close)]?.look ?? A;
        const end = Math.max(LOOK_MS, st.dur - LOOK_END_BEFORE_MS);
        f = ck.inOut(clamp((elapsed - (end - LOOK_MS)) / LOOK_MS));
      }
      el.querySelectorAll<HTMLElement>('[data-look]').forEach(l => {
        const i = Number(l.dataset.look);
        const top = i === A && A !== B;
        // the next look only comes in under her once the change has begun (a robe's sleeves would show past a dress)
        const shown = A === B ? i === A : (i === B && f > 0) || (top && f < 1);
        l.style.visibility = shown ? 'visible' : 'hidden';
        l.style.zIndex = top ? '2' : '1';
        l.style.opacity = top ? (1 - f).toFixed(3) : '1';
      });
      // the switch under her: the look she wears is lit, handing over half way through the change
      const wearing = A === B || f < 0.5 ? A : B;
      el.querySelectorAll<HTMLElement>('[data-look-word]').forEach(wd => {
        const on = Number(wd.dataset.lookWord) === wearing;
        if (wd.hasAttribute('aria-pressed') && (wd.getAttribute('aria-pressed') === 'true') === on) return;
        wd.setAttribute('aria-pressed', String(on));
      });

      // the pill on the rail rests on the chapter you are in and slides to the next over the last scene before it
      let pill = 0;
      for (let n = 0; n < chapters.length; n++) {
        const c = chapters[n]!.i;
        const next = chapters[n + 1]?.i;
        if (t < c) break;
        pill = next === undefined ? c : c + (next - c) * (reduce ? (t >= next - 0.5 ? 1 : 0) : ease(clamp(t - (next - 1))));
      }
      el.style.setProperty('--pill', (pill / last).toFixed(4));

      // her name: rises from below to the middle behind her, then shrinks up into her strip at the top and stays there
      const nm = el.querySelector<HTMLElement>('[data-name]');
      const dn = el.querySelector<HTMLElement>('[data-dock-name]');
      if (nm) {
        const r = reduce ? (t >= 0.5 ? 1 : 0) : ease(clamp(t));
        const q = reduce ? (t >= 1.5 ? 1 : 0) : ease(clamp((t - 1) / 1.0));
        const { dx, dy, k } = m.name ?? { dx: 0, dy: 0, k: 0 };
        nm.style.transform = `translate(${(dx * q).toFixed(1)}px, calc(${((1 - r) * 75).toFixed(2)}svh + ${(dy * q).toFixed(1)}px)) scale(${(1 + (k - 1) * q).toFixed(4)})`;
        nm.style.visibility = q >= 0.98 ? 'hidden' : 'visible';
        if (dn) dn.style.opacity = q >= 0.98 ? '1' : '0';
      }

      // her strip: from the second scene to the close
      const dk = el.querySelector<HTMLElement>('[data-dock]');
      if (dk) {
        const o = clamp((t - 1.1) / 0.6) * (1 - clamp((t - close + 0.8) / 0.4));
        dk.style.opacity = o.toFixed(3);
        dk.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      }
      const hint = el.querySelector<HTMLElement>('[data-hint]');
      if (hint) hint.style.opacity = clamp(1 - t / 0.3).toFixed(3);

      // the curtain, between the close and the women after her: it drops, the stage gives way to them behind it, it parts
      const cu = el.querySelector<HTMLElement>('[data-curtain]');
      if (cu && after) {
        const c = clamp(t - close);
        // a jump through it: no drop and part, the closed curtain fades in and out (white) while the page changes
        const fade = st.jump && !reduce;
        cu.style.opacity = fade ? (1 - Math.abs(c - 0.5) / 0.5).toFixed(3) : '';
        const drop = fade ? 1 : reduce ? (c > 0 ? 1 : 0) : clock.current.out_(clamp(c / 0.45));
        const part = fade ? 0 : reduce ? (c >= 1 ? 1 : 0) : clock.current.inOut(clamp((c - 0.55) / 0.45));
        cu.style.visibility = c <= 0 || c >= 1 || part >= 1 ? 'hidden' : 'visible';
        // as it lands it sways a little, less and less (tied to the playhead, so scrolling back plays it backwards); as it
        // parts, the hem trails behind the top and catches up at the end
        const raw = clamp(c / 0.5);
        const sway = reduce || fade ? 0 : Math.sin(raw * 46) * (1 - raw) * 4 * (raw > 0.45 ? 1 : 0);
        const pr = clamp((c - 0.55) / 0.45);
        cu.querySelectorAll<HTMLElement>('[data-half]').forEach(h => {
          const dir = h.dataset.half === 'left' ? -1 : 1;
          const trail = reduce || fade ? 0 : -dir * Math.sin(pr * Math.PI) * 4;
          h.style.transform = `translate(${(dir * part * 104 + 0).toFixed(2)}%, ${((drop - 1) * 104).toFixed(2)}%) translateX(${sway.toFixed(2)}px) skewX(${(sway * 0.25 + trail).toFixed(3)}deg)`;
        });
        const mk = cu.querySelector<HTMLElement>('[data-mark]');
        if (mk) mk.style.opacity = fade ? '0' : clamp(1 - Math.abs(c - 0.5) / 0.22).toFixed(3);
        const veil = cu.querySelector<HTMLElement>('[data-veil]');
        if (veil) veil.style.opacity = fade ? '0' : (c < 0.5 ? 0 : 1 - part).toFixed(3);
        // behind the closed curtain the page goes to its end (the women and the footer), or back to the stage
        const end = c >= 0.5;
        if (end !== play.current.end) {
          play.current.end = end;
          window.scrollTo({ top: end ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
        }
      }
    },
    [after, chapters, close, grain, last, measure, steps],
  );

  /* ------------------------------------------------------------ the playhead ------------------------------------------------------------ */
  // a timed move of the playhead from where it is on screen to target, landing exactly and stopping
  const go = useCallback(
    (target: number, opts: { instant?: boolean; settle?: boolean } = {}) => {
      const st = play.current;
      const ck = clock.current;
      st.target = clamp(target, 0, last);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      if (opts.instant || st.reduce || Math.abs(st.target - st.t) < 1e-4) {
        st.t = st.target;
        st.moving = false;
        st.jump = false;
        draw(st.t);
        return;
      }
      const dist = Math.abs(st.target - st.t);
      const scenes = Math.max(1, Math.ceil(dist - 1e-3));
      // what each panel shows as the move begins: the ones leaving fade from there
      st.shown.clear();
      root.current?.querySelectorAll<HTMLElement>('[data-scene]').forEach(p => {
        const o = Number(p.dataset.o ?? 0);
        if (o > 0.001) st.shown.set(p, o);
      });
      st.from = st.t;
      st.leave = Math.round(st.t);
      st.reach = Math.round(st.target);
      st.jump = !opts.settle && scenes > 1;
      st.dur = opts.settle ? SETTLE_MS : Math.min(JUMP_MAX_MS, ck.travel + JUMP_EXTRA_MS * (scenes - 1));
      st.curve = opts.settle ? ck.out_ : ck.inOut;
      st.start = performance.now();
      st.moving = true;
      const tick = (now: number) => {
        const k = clamp((now - st.start) / st.dur);
        st.t = k >= 1 ? st.target : st.from + (st.target - st.from) * st.curve(k);
        if (k >= 1) {
          st.moving = false;
          st.jump = false;
          st.shown.clear();
        }
        draw(st.t);
        st.raf = k >= 1 ? 0 : requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    },
    [draw, last],
  );

  // the playhead follows a drag on the rail directly; once the pointer rests, it settles on the nearest scene
  const follow = useCallback(
    (to: number) => {
      const st = play.current;
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      st.moving = false;
      st.jump = false;
      st.t = st.target = clamp(to, 0, last);
      draw(st.t);
    },
    [draw, last],
  );
  const settle = useCallback(() => {
    const st = play.current;
    window.clearTimeout(st.settle);
    st.settle = window.setTimeout(() => go(Math.round(st.t), { settle: true }), SETTLE_AFTER_MS);
  }, [go]);

  // the scene the playhead is on, for the rail and the address
  useEffect(() => {
    const id = window.setInterval(() => {
      const n = Math.round(play.current.target);
      if (n === atRef.current) return;
      atRef.current = n;
      setAt(n);
      const id = n > close ? 'next' : steps[n]?.id;
      if (id) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
    }, 120);
    return () => window.clearInterval(id);
  }, [close, steps]);

  /* ------------------------------------------------------------ wheel, keys, the address ------------------------------------------------------------ */
  useEffect(() => {
    const el = root.current;
    if (!el || el.offsetParent === null) return; // phones: the scrolling page instead
    const st = play.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const chosen = () => {
      try {
        return window.localStorage.getItem(MOTION_KEY);
      } catch {
        return null;
      }
    };
    const pick = () => {
      const c = chosen();
      st.reduce = c ? c === 'still' : mq.matches;
      setStill(st.reduce);
    };
    pick();
    const css = getComputedStyle(el);
    clock.current = {
      travel: msOf(css.getPropertyValue('--stage-travel'), DEFAULT_CLOCK.travel),
      out: msOf(css.getPropertyValue('--stage-out'), DEFAULT_CLOCK.out),
      in: msOf(css.getPropertyValue('--stage-in'), DEFAULT_CLOCK.in),
      inOut: curveOf(css.getPropertyValue('--ease-in-out'), [0.65, 0, 0.35, 1]),
      out_: curveOf(css.getPropertyValue('--ease-out'), [0.22, 1, 0.36, 1]),
    };
    const onReduce = () => {
      pick();
      draw(st.t);
    };
    mq.addEventListener('change', onReduce);

    // a shared link or a reload: straight to that scene
    const h = window.location.hash.slice(1);
    const from = h === 'next' ? last : steps.findIndex(x => x.id === h);
    st.end = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    go(Math.max(0, from), { instant: true });

    const busy = () => !!document.querySelector('dialog[open]');
    let gesture = 0;
    const onWheel = (e: WheelEvent) => {
      if (busy() || e.ctrlKey) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      // a panel that is longer than the screen scrolls inside itself first
      const inner = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-scene]');
      if (inner && inner.scrollHeight > inner.clientHeight + 1) {
        const room = dy > 0 ? inner.scrollHeight - inner.clientHeight - inner.scrollTop : inner.scrollTop;
        if (room > 1) return;
      }
      e.preventDefault();
      if (after && !st.reduce && dy > 0 && st.target >= last - 0.001) {
        turn(dy);
        return;
      }
      // one scene per gesture (a flick, with its momentum, is one gesture), in Moving and in Still
      const now = performance.now();
      if (now - gesture > GESTURE_GAP_MS && Math.abs(dy) > 4) go(Math.round(st.target) + Math.sign(dy));
      gesture = now;
    };
    const onKey = (e: KeyboardEvent) => {
      if (busy() || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === ' ' && t?.closest('button, a, summary')) return;
      const n = Math.round(st.target);
      const to =
        e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? n + 1
        : e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? n - 1
        : e.key === 'Home' ? 0
        : e.key === 'End' ? last
        : null;
      if (to === null) return;
      e.preventDefault();
      go(to);
    };
    const onResize = () => {
      sizes.current.ok = false;
      draw(st.t);
      if (st.end) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    };
    // the name and her line are measured in their own type, once it has loaded
    document.fonts?.ready.then(() => {
      sizes.current.ok = false;
      draw(st.t);
    });

    // at the very end the wheel still has something to do: it turns the ring of their names (garcy.studio's end badge)
    const ring = { at: 0, to: 0, raf: 0 };
    const turn = (dy: number) => {
      const svg = document.querySelector<SVGElement>('[data-ring]');
      if (!svg) return;
      ring.to += dy * 0.12;
      if (ring.raf) return;
      const tick = () => {
        ring.at += (ring.to - ring.at) * 0.12;
        if (Math.abs(ring.to - ring.at) < 0.05) ring.at = ring.to;
        svg.style.transform = `rotate(${ring.at.toFixed(2)}deg)`;
        ring.raf = ring.at === ring.to ? 0 : requestAnimationFrame(tick);
      };
      ring.raf = requestAnimationFrame(tick);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onReduce);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      window.clearTimeout(st.settle);
      cancelAnimationFrame(ring.raf);
    };
  }, [after, draw, go, last, steps]);

  const toggleStill = () => {
    const st = play.current;
    st.reduce = !st.reduce;
    setStill(st.reduce);
    try {
      window.localStorage.setItem(MOTION_KEY, st.reduce ? 'still' : 'moving');
    } catch {}
    // land on the scene, then draw it in the new way
    cancelAnimationFrame(st.raf);
    st.raf = 0;
    st.moving = false;
    st.jump = false;
    st.t = st.target = Math.round(st.target);
    draw(st.t);
  };

  /* ------------------------------------------------------------ the rail: click a chapter, or drag to scrub ------------------------------------------------------------ */
  const track = useRef<HTMLDivElement>(null);
  const scrubTo = (y: number) => {
    const r = track.current?.getBoundingClientRect();
    if (r) follow(((y - r.top) / r.height) * last);
  };
  const num = (n: number) => String(n + 1).padStart(2, '0');
  const chapterAt = chapters.reduce((c, x) => (x.i <= at ? x.i : c), 0);

  return (
    <div ref={root} className={sc.scrub} data-backdrop={backdrop ? '' : undefined} data-still={still ? '' : undefined}>
      {backdrop && <Backdrop src={backdrop} className={sc.backdrop} />}
      {/* the grain filters, one per element that builds up or dissolves (see grain()) */}
      <svg className={sc.defs} aria-hidden>
        {[
          ...steps.flatMap((x, i) => [...SLOTS.filter(k => x.slots?.[k]), ...(x.over ? ['over'] : [])].map(k => `grain-${i}-${k}`)),
        ].map((id, n) => (
          <filter key={id} id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.38" numOctaves={2} seed={n + 1} result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="speck" />
            <feComponentTransfer in="speck" result="mask">
              <feFuncA id={`${id}-a`} type="linear" slope={GRAIN_SLOPE} intercept={0} />
            </feComponentTransfer>
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
        ))}
      </svg>
      <div className={sc.grid}>
        {/* her name, behind her */}
        <div className={sc.name} aria-hidden style={{ ['--chars' as string]: Math.max(4, name.length + (age ? 1.2 : 0)) }}>
          <p data-name="">
            {name}
            {age ? <span>{age}</span> : null}
          </p>
        </div>

        {/* her looks, stacked */}
        <div className={sc.figure} aria-hidden>
          {looks.map((l, i) => (
            <div key={l.id} className={sc.look} data-look={i}>
              {l.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- her picture comes from the gated media route, as her photos
                <img src={l.src} alt="" className={s.lookImg} draggable={false} />
              ) : (
                <Silhouette look={l.silhouette ?? 'dress'} />
              )}
            </div>
          ))}
        </div>

        {/* what she wears, as a switch: press a look to go to the first scene she wears it in */}
        {looks.length > 1 && (
          <div className={sc.looks} role="group" aria-label="Her looks">
            {looks.map((l, i) => (
              <button
                key={l.id}
                type="button"
                data-look-word={i}
                aria-pressed={i === 0}
                onClick={() => {
                  const n = steps.findIndex(x => x.look === i);
                  if (n >= 0) go(n);
                }}
              >
                {l.name}
              </button>
            ))}
          </div>
        )}

        {/* the scenes */}
        {steps.map((x, i) => {
          const used = SLOTS.filter(k => x.slots?.[k]);
          const front = [x.front ?? (['a', 'c', 'b', 'd'] as const).find(k => x.slots?.[k])].flat();
          return (
          <div key={x.id} className={sc.sceneSet} id={x.id}>
            {used.map(k => (
              <div key={k} className={sc.panel} data-scene={i} data-side={k} data-grain={`grain-${i}-${k}`}>
                <div className={sc.tile} data-front={front.includes(k) ? '' : undefined}>
                  {x.slots?.[k]}
                </div>
              </div>
            ))}
            {x.over && (
              <div className={sc.panel} data-scene={i} data-side="over" data-grain={`grain-${i}-over`}>
                {x.over}
              </div>
            )}
          </div>
          );
        })}
      </div>

      {/* the frame: ticks in its corners; her strip runs along its top, the label and the switch along its bottom */}
      <div className={sc.frame} aria-hidden>
        <i data-corner="tl" />
        <i data-corner="tr" />
        <i data-corner="bl" />
        <i data-corner="br" />
      </div>
      <p className={sc.frameLabel}>{label || looks[0]?.aiLabel || ''}</p>

      <div className={sc.dock} data-dock="">
        {dock}
      </div>

      <p className={sc.hint} data-hint="" aria-hidden>
        Scroll, drag the line on the right, or use the arrow keys
      </p>

      <nav className={sc.rail} aria-label="Chapters of her page">
        <div
          ref={track}
          className={sc.track}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubTo(e.clientY);
          }}
          onPointerMove={e => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            scrubTo(e.clientY);
            settle();
          }}
          onPointerUp={settle}
          onPointerCancel={settle}
        >
        </div>
        <ol>
          {chapters.map((c, n) => (
            <li key={c.i} style={{ top: `${(c.i / last) * 100}%` }}>
              <button type="button" onClick={() => go(c.i)} aria-current={c.i === chapterAt ? 'step' : undefined}>
                <span className={sc.num}>{num(n)}</span>
                {c.label}
              </button>
            </li>
          ))}
        </ol>
        {/* the pill: a light copy of the labels, seen only through it */}
        <div className={sc.pill} aria-hidden>
          <ol>
            {chapters.map((c, n) => (
              <li key={c.i} style={{ top: `${(c.i / last) * 100}%` }}>
                <span>
                  <span className={sc.num}>{num(n)}</span>
                  {c.label}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </nav>
      <button type="button" className={sc.motion} onClick={toggleStill} aria-pressed={still} title={still ? 'Scenes change without moving' : 'Scenes slide and zoom'}>
        <span data-on={!still ? '' : undefined}>Moving</span>
        <span data-on={still ? '' : undefined}>Still</span>
      </button>

      {after && (
        <div className={sc.curtain} style={{ '--cloth': CLOTH } as CSSProperties} data-curtain="" aria-hidden>
          <i data-veil="" />
          <span data-half="left" />
          <span data-half="right" />
          <b data-mark="">{mark}</b>
        </div>
      )}
    </div>
  );
}
