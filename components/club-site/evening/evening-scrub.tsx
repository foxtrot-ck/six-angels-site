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
// Everything that moves is set straight on the elements from one animation frame loop (no React render per frame).
// Reduced motion (or Still): the wheel and keys still move scene by scene, but scenes swap without sliding or zooming.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Silhouette } from './silhouettes';
import { Backdrop } from './backdrop';
import type { StageLook } from './evening-stage';
import sc from './scrub.module.css';
import s from './evening.module.css';

export interface ScrubStep {
  /** the address of the scene (#id) */
  id: string;
  /** set on the first scene of a chapter: its name on the rail */
  chapter?: string;
  /** which of her looks she wears in this scene */
  look: number;
  left?: ReactNode;
  right?: ReactNode;
  /** in the middle, over her (the closing line) */
  over?: ReactNode;
}

/** wheel pixels for one scene */
const PX_PER_STEP = 620;
/** where the visitor's Still / Moving choice is kept */
const MOTION_KEY = 'evening-motion';
/** quiet time before the playhead settles on a scene */
const SETTLE_MS = 170;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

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
  const play = useRef({ t: 0, target: 0, raf: 0, last: 0, settle: 0, end: false, reduce: false });
  const [at, setAt] = useState(0);
  const [still, setStill] = useState(false);
  const atRef = useRef(0);

  /* ------------------------------------------------------------ drawing one frame ------------------------------------------------------------ */
  const draw = useCallback(
    (t: number) => {
      const el = root.current;
      if (!el) return;
      const reduce = play.current.reduce;
      el.style.setProperty('--p', (t / last).toFixed(4));

      // the panels of each scene: they come in from slightly larger, hold, and leave smaller (toward her)
      el.querySelectorAll<HTMLElement>('[data-scene]').forEach(p => {
        const d = t - Number(p.dataset.scene);
        const a = Math.abs(d);
        const o = clamp(1 - a * 2.2);
        p.style.opacity = o.toFixed(3);
        p.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        p.inert = a > 0.45;
        if (reduce) p.style.transform = '';
        else {
          const k = d > 0 ? 1 - Math.min(d, 1) * 0.22 : 1 + Math.min(-d, 1) * 0.08;
          p.style.transform = `translateY(${(-d * 36).toFixed(1)}px) scale(${k.toFixed(3)})`;
        }
      });

      // her looks: the next look is there solid underneath, the one before fades off over it, so she never shows through
      const k = Math.min(Math.floor(t), close);
      const A = steps[k]?.look ?? 0;
      const B = steps[Math.min(k + 1, close)]?.look ?? A;
      const f = reduce ? Math.round(t - k) : ease(clamp((t - k - 0.25) / 0.5));
      el.querySelectorAll<HTMLElement>('[data-look]').forEach(l => {
        const i = Number(l.dataset.look);
        const top = i === A && A !== B;
        // the next look only comes in under her once the change has begun (a robe's sleeves would show past a dress)
        const shown = A === B ? i === A : (i === B && f > 0) || (top && f < 1);
        l.style.visibility = shown ? 'visible' : 'hidden';
        l.style.zIndex = top ? '2' : '1';
        l.style.opacity = top ? (1 - f).toFixed(3) : '1';
      });
      const lab = el.querySelector<HTMLElement>('[data-look-name]');
      if (lab) lab.textContent = looks[f >= 0.5 ? B : A]?.name ?? '';

      // her name: rises from below to the middle behind her, then shrinks into nothing
      const nm = el.querySelector<HTMLElement>('[data-name]');
      if (nm) {
        const r = reduce ? (t >= 0.5 ? 1 : 0) : ease(clamp(t));
        const q = reduce ? (t >= 1.5 ? 1 : 0) : ease(clamp((t - 1) / 0.85));
        nm.style.transform = `translateY(${((1 - r) * 75).toFixed(2)}svh) scale(${(1 - q).toFixed(4)})`;
        nm.style.visibility = q >= 1 ? 'hidden' : 'visible';
      }

      // her strip: from the second scene to the close
      const dk = el.querySelector<HTMLElement>('[data-dock]');
      if (dk) {
        const o = clamp((t - 1.2) / 0.5) * (1 - clamp((t - close + 0.8) / 0.4));
        dk.style.opacity = o.toFixed(3);
        dk.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      }
      const hint = el.querySelector<HTMLElement>('[data-hint]');
      if (hint) hint.style.opacity = clamp(1 - t / 0.3).toFixed(3);

      // the curtain, between the close and the women after her: it drops, the stage gives way to them behind it, it parts
      const cu = el.querySelector<HTMLElement>('[data-curtain]');
      if (cu && after) {
        const c = clamp(t - close);
        const drop = reduce ? (c > 0 ? 1 : 0) : ease(clamp(c / 0.5));
        const part = reduce ? (c >= 1 ? 1 : 0) : ease(clamp((c - 0.5) / 0.5));
        cu.style.visibility = c <= 0 || part >= 1 ? 'hidden' : 'visible';
        // as it lands it sways a little, less and less (tied to the playhead, so scrolling back plays it backwards); as it
        // parts, the hem trails behind the top and catches up at the end
        const raw = clamp(c / 0.5);
        const sway = reduce ? 0 : Math.sin(raw * 46) * (1 - raw) * 4 * (raw > 0.45 ? 1 : 0);
        const pr = clamp((c - 0.5) / 0.5);
        cu.querySelectorAll<HTMLElement>('[data-half]').forEach(h => {
          const dir = h.dataset.half === 'left' ? -1 : 1;
          const trail = reduce ? 0 : -dir * Math.sin(pr * Math.PI) * 4;
          h.style.transform = `translate(${(dir * part * 104 + 0).toFixed(2)}%, ${((drop - 1) * 104).toFixed(2)}%) translateX(${sway.toFixed(2)}px) skewX(${(sway * 0.25 + trail).toFixed(3)}deg)`;
        });
        const mk = cu.querySelector<HTMLElement>('[data-mark]');
        if (mk) mk.style.opacity = clamp(1 - Math.abs(c - 0.5) / 0.22).toFixed(3);
        const veil = cu.querySelector<HTMLElement>('[data-veil]');
        if (veil) veil.style.opacity = (c < 0.5 ? 0 : 1 - part).toFixed(3);
        // behind the closed curtain the page goes to its end (the women and the footer), or back to the stage
        const end = c >= 0.5;
        if (end !== play.current.end) {
          play.current.end = end;
          window.scrollTo({ top: end ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
        }
      }
    },
    [after, close, last, looks, steps],
  );

  /* ------------------------------------------------------------ the playhead ------------------------------------------------------------ */
  const go = useCallback(
    (target: number, instant = false) => {
      const st = play.current;
      st.target = clamp(target, 0, last);
      if (instant || st.reduce) st.t = st.target;
      if (instant || st.reduce) draw(st.t);
      if (st.raf || st.t === st.target) return;
      st.last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(64, now - st.last);
        st.last = now;
        const k = 1 - Math.pow(1 - 0.15, dt / 16.7);
        st.t += (st.target - st.t) * k;
        if (Math.abs(st.target - st.t) < 0.0008) st.t = st.target;
        draw(st.t);
        st.raf = st.t === st.target ? 0 : requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    },
    [draw, last],
  );

  const settle = useCallback(() => {
    const st = play.current;
    window.clearTimeout(st.settle);
    st.settle = window.setTimeout(() => go(Math.round(st.target)), SETTLE_MS);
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
    go(Math.max(0, from), true);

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
      if (st.reduce) {
        // one scene per gesture
        const now = performance.now();
        if (now - gesture > 450 && Math.abs(dy) > 4) go(Math.round(st.target) + Math.sign(dy));
        gesture = now;
        return;
      }
      go(st.target + dy / PX_PER_STEP);
      settle();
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
    const onResize = () => st.end && window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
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
    };
  }, [draw, go, last, settle, steps]);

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
    st.t = st.target = Math.round(st.target);
    draw(st.t);
  };

  /* ------------------------------------------------------------ the rail: click a chapter, or drag to scrub ------------------------------------------------------------ */
  const track = useRef<HTMLDivElement>(null);
  const scrubTo = (y: number) => {
    const r = track.current?.getBoundingClientRect();
    if (r) go(((y - r.top) / r.height) * last);
  };
  const chapters = steps.flatMap((x, i) => (x.chapter ? [{ i, label: x.chapter }] : []));
  if (after) chapters.push({ i: last, label: mark.replace(/\s+·\s+/g, ' · ') });
  const num = (n: number) => String(n + 1).padStart(2, '0');
  const chapterAt = chapters.reduce((c, x) => (x.i <= at ? x.i : c), 0);

  return (
    <div ref={root} className={sc.scrub} data-backdrop={backdrop ? '' : undefined}>
      {backdrop && <Backdrop src={backdrop} className={sc.backdrop} />}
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
          <p className={sc.lookLabel}>
            {label ? `${label} · ` : looks[0]?.aiLabel ? `${looks[0].aiLabel} · ` : ''}
            <span data-look-name="">{looks[0]?.name}</span>
          </p>
        </div>

        {/* the scenes */}
        {steps.map((x, i) => (
          <div key={x.id} className={sc.sceneSet} id={x.id}>
            {x.left && (
              <div className={sc.panel} data-scene={i} data-side="left">
                {x.left}
              </div>
            )}
            {x.right && (
              <div className={sc.panel} data-scene={i} data-side="right">
                {x.right}
              </div>
            )}
            {x.over && (
              <div className={sc.panel} data-scene={i} data-side="over">
                {x.over}
              </div>
            )}
          </div>
        ))}
      </div>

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
          onPointerMove={e => e.currentTarget.hasPointerCapture(e.pointerId) && scrubTo(e.clientY)}
          onPointerUp={settle}
          onPointerCancel={settle}
        >
          <span className={sc.dot} />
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
        <button type="button" className={sc.motion} onClick={toggleStill} aria-pressed={still} title={still ? 'Scenes change without moving' : 'Scenes slide and zoom'}>
          <span data-on={!still ? '' : undefined}>Moving</span>
          <span data-on={still ? '' : undefined}>Still</span>
        </button>
      </nav>

      {after && (
        <div className={sc.curtain} data-curtain="" aria-hidden>
          <i data-veil="" />
          <span data-half="left" />
          <span data-half="right" />
          <b data-mark="">{mark}</b>
        </div>
      )}
    </div>
  );
}
