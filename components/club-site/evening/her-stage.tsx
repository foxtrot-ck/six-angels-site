'use client';
// Her page as a stage with a few full pages around her (desktop, 900px and up). She stands in the middle and never
// moves. Around her there are four pages (her cover, her photos, about her, the visit), each one composed whole on the
// two sides of her, and a row of tabs under her feet says which one is showing. This replaces the scrubbed evening
// (evening-scrub.tsx, kept at /prototype?v=scrub to compare), whose seven thin scenes and free playhead Matthew found
// half done and far too fast.
//
// What the visitor can do, all of it one page at a time:
//   - press a tab, or the "Next" button in the corner
//   - turn the wheel or swipe the trackpad: ONE gesture moves ONE page, however hard or long the gesture is (see
//     onWheel: a gesture only ends after a quiet moment, and a page change locks the wheel until it has landed)
//   - arrow keys, Page Up / Down, Space, Home and End
// A column that is longer than the screen scrolls inside itself first. The address follows the page (#photos …).
//
// Nothing here is scrubbed or driven per frame: a page change is one state change, and the stylesheet moves everything
// on the same few tokens (her-stage.module.css). Still (or the system's reduced-motion setting) swaps pages with no
// movement. After her last page a white curtain falls and parts on the women before and after her.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { StudioRoom } from '../studio-room';
import { Backdrop } from './backdrop';
import { Silhouette } from '@/components/club-site/evening/silhouettes';
import type { StageLook } from './evening-stage';
import { LookPicture } from './look-picture';
import { Spin } from './spin';
import s from './evening.module.css';
import c from './her-stage.module.css';

export interface StagePage {
  /** the address of the page (#id) */
  id: string;
  /** its name on the tabs */
  tab: string;
  /** which of her looks she wears on it */
  look: number;
  left?: ReactNode;
  right?: ReactNode;
  /** a page that brings its own middle (her photos): it stands where she stands, and she steps out while it shows. It
   *  lays out its own two sides with the stage's side classes, so one piece of state drives all three. */
  whole?: ReactNode;
}

/** where the visitor's Still / Moving choice is kept (the same key as the scrubbed version) */
const MOTION_KEY = 'evening-motion';
/** a page change keeps the wheel and the keys from starting another for this long: the change itself, landed */
const TRAVEL_MS = 1500;
/** a wheel gesture is over once the wheel has been quiet for this long (a flick's momentum tail is part of it) */
const QUIET_MS = 320;
/** how much wheel a gesture needs before it counts (a resting finger on a trackpad does not turn the page) */
const WHEEL_MIN = 28;
/** inside one unbroken stream of wheel events, a clearly new push may turn one more page, this long after the last */
const REPUSH_MS = 1700;
/** the curtain: it falls, the page behind it changes, it parts */
const DROP_MS = 1100;
const PART_MS = 1300;
/** a swipe on a touch screen wide enough for the stage (a tablet on its side) */
const SWIPE_MIN = 56;

export function HerStage({ pages, looks, label, top, id, actions, after, afterTab, backTo, mark, backdrop, words }: {
  pages: StagePage[];
  looks: StageLook[];
  /** the small label in the corner (what a placeholder figure stands for, or the AI label of her pictures) */
  label?: string;
  /** top left on every page (the way back to all the women) */
  top?: ReactNode;
  /** the rail along the top, the same on every page: who she is (name, age, in today) on the left … */
  id: ReactNode;
  /** … and Write / Call on the right, so the main action never moves */
  actions: ReactNode;
  /** below the stage, behind the curtain: the women before and after her */
  after?: ReactNode;
  /** that last stop's name on the tabs */
  afterTab?: string;
  /** the button that brings the visitor back up from there */
  backTo?: string;
  /** the names written on the curtain */
  mark?: string;
  backdrop?: string | true;
  words: { tabs: string; next: string; moving: string; still: string };
}) {
  const end = after ? pages.length : -1;
  const last = after ? pages.length : pages.length - 1;
  const [at, setAt] = useState(0);
  const [still, setStill] = useState(false);
  const [curtain, setCurtain] = useState<'up' | 'drop' | 'part'>('up');
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ at: 0, lockUntil: 0, busy: false, still: false, timers: [] as number[] });

  const idOf = useCallback((n: number) => (n === end ? 'next' : (pages[n]?.id ?? '')), [end, pages]);

  const land = useCallback(
    (n: number) => {
      live.current.at = n;
      setAt(n);
      try {
        window.history.replaceState(null, '', n === 0 ? window.location.pathname + window.location.search : `#${idOf(n)}`);
      } catch {}
    },
    [idOf],
  );

  /** go to page n: at once between her pages, through the curtain to and from the women after her */
  const go = useCallback(
    (n: number, opts: { instant?: boolean } = {}) => {
      const st = live.current;
      const to = Math.min(last, Math.max(0, n));
      if (to === st.at || st.busy) return;
      const through = to === end || st.at === end;
      const page = () => window.scrollTo({ top: to === end ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
      if (!through) {
        st.lockUntil = performance.now() + (st.still ? 160 : TRAVEL_MS);
        land(to);
        return;
      }
      if (opts.instant || st.still) {
        page();
        land(to);
        st.lockUntil = performance.now() + 160;
        return;
      }
      st.busy = true;
      setCurtain('drop');
      st.timers.push(
        window.setTimeout(() => {
          page();
          land(to);
          setCurtain('part');
          st.timers.push(
            window.setTimeout(() => {
              setCurtain('up');
              st.busy = false;
              st.lockUntil = performance.now() + 120;
            }, PART_MS),
          );
        }, DROP_MS),
      );
    },
    [end, land, last],
  );

  useEffect(() => {
    const el = root.current;
    if (!el || el.offsetParent === null) return; // phones: the scrolling page instead
    const st = live.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pick = () => {
      let chosen: string | null = null;
      try {
        chosen = window.localStorage.getItem(MOTION_KEY);
      } catch {}
      st.still = chosen ? chosen === 'still' : mq.matches;
      setStill(st.still);
    };
    pick();
    mq.addEventListener('change', pick);

    // a shared link or a reload: straight to that page
    // (this runs again when the page's data is refreshed: a visitor already at the women after her stays there)
    window.scrollTo({ top: end >= 0 && st.at === end ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
    const h = window.location.hash.slice(1);
    const from = h === 'next' && end >= 0 ? end : pages.findIndex(x => x.id === h);
    if (from > 0) go(from, { instant: true });

    const busy = () => !!document.querySelector('dialog[open]');
    // the guest chat, the menu and any other panel over the page keep their own wheel, keys and swipes (an event inside
    // the chat's shadow root arrives here with the chat's host as its target)
    const elsewhere = (e: Event) => !!(e.target instanceof Element && e.target.closest('[data-guest-chat], [role="dialog"], [role="menu"]'));

    // The wheel: one gesture, one page. A gesture is everything up to a quiet moment (QUIET_MS), so a hard flick with
    // a long momentum tail, a free-spinning wheel and a slow two-finger drag each count once. After a page change the
    // wheel is spent until the gesture ends; the one exception is a clearly new push inside an unbroken stream (the
    // visitor flicks again while the last flick is still coasting), which may turn one more page, never sooner than
    // REPUSH_MS after the last.
    const wheel = { lastAt: 0, armed: true, sum: 0, level: 0, steppedAt: 0 };
    const onWheel = (e: WheelEvent) => {
      if (busy() || elsewhere(e) || e.ctrlKey) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      const now = performance.now();
      // a column that is longer than the screen scrolls inside itself first, and that gesture stays its own
      const inner = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-scroll]');
      if (inner && st.at !== end && inner.scrollHeight > inner.clientHeight + 1) {
        const room = dy > 0 ? inner.scrollHeight - inner.clientHeight - inner.scrollTop : inner.scrollTop;
        if (room > 1) {
          wheel.lastAt = now;
          wheel.armed = false;
          return;
        }
      }
      e.preventDefault();
      const size = Math.abs(dy);
      const quiet = now - wheel.lastAt;
      wheel.lastAt = now;
      if (quiet > QUIET_MS) {
        wheel.armed = true;
        wheel.sum = 0;
        wheel.level = 0;
      } else if (!wheel.armed && now - wheel.steppedAt > REPUSH_MS && size > 40 && size > wheel.level * 3) {
        wheel.armed = true;
        wheel.sum = 0;
      }
      wheel.level = wheel.level ? wheel.level * 0.7 + size * 0.3 : size;
      if (!wheel.armed || st.busy || now < st.lockUntil) return;
      wheel.sum += dy;
      if (Math.abs(wheel.sum) < WHEEL_MIN) return;
      wheel.armed = false;
      wheel.steppedAt = now;
      go(st.at + Math.sign(wheel.sum));
    };

    const onKey = (e: KeyboardEvent) => {
      if (busy() || elsewhere(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"], [role="menu"]')) return;
      if (e.key === ' ' && t?.closest('button, a, summary')) return;
      const to =
        e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? st.at + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? st.at - 1
        : e.key === 'Home' ? 0
        : e.key === 'End' ? last
        : null;
      if (to === null) return;
      e.preventDefault();
      // a held key repeats: one page per press, and never faster than a page can land
      if (e.repeat || performance.now() < st.lockUntil) return;
      go(to);
    };

    // a tablet on its side gets the stage too: a swipe up or down is one page
    let y0: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      y0 = e.touches.length === 1 && !elsewhere(e) ? e.touches[0]!.clientY : null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (y0 === null || busy()) return;
      const dy = y0 - (e.changedTouches[0]?.clientY ?? y0);
      y0 = null;
      if (Math.abs(dy) < SWIPE_MIN || performance.now() < st.lockUntil) return;
      const inner = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-scroll]');
      if (inner && st.at !== end && inner.scrollHeight > inner.clientHeight + 1) return;
      go(st.at + Math.sign(dy));
    };
    const onResize = () => {
      if (st.at === end) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', pick);
      st.timers.forEach(t => window.clearTimeout(t));
      st.timers = [];
      st.busy = false;
    };
  }, [end, go, last, pages]);

  const toggleStill = () => {
    const st = live.current;
    st.still = !st.still;
    setStill(st.still);
    try {
      window.localStorage.setItem(MOTION_KEY, st.still ? 'still' : 'moving');
    } catch {}
  };

  const shown = Math.min(at, pages.length - 1);
  const look = pages[shown]?.look ?? 0;
  // Her looks are layers of one outfit, outermost first (the coat goes over the dress). So she is never see-through
  // and nothing pops, a change always fades the OUTER of the two looks, over the inner one standing whole underneath:
  // putting the coat on fades it in over the dress, taking it off fades it away from the dress.
  const [worn, setWorn] = useState({ now: look, before: look });
  if (worn.now !== look) setWorn({ now: look, before: worn.now });
  const lookMove = (i: number) => {
    if (worn.before === worn.now) return 'now';
    if (i === worn.now) return worn.before > i ? 'fade' : 'now';
    if (i === worn.before) return worn.now < i ? 'hold' : 'fade';
    return 'now';
  };
  const tabs = [...pages.map(x => x.tab), ...(after && afterTab ? [afterTab] : [])];
  const nextTab = at < last ? tabs[at + 1] : undefined;

  return (
    <>
      <div
        ref={root}
        className={c.stage}
        data-stage=""
        data-page={pages[shown]?.id}
        data-still={still ? '' : undefined}
        data-backdrop={backdrop ? '' : undefined}
        data-outfits={looks.some(l => l.spin || l.outfit) ? '' : undefined}
      >
        {backdrop === true ? <StudioRoom /> : backdrop ? <Backdrop src={backdrop} className={c.backdrop} /> : null}

        {/* her looks, stacked, the outermost on top; she steps out while a page brings its own middle */}
        <div className={c.figure} data-away={pages[shown]?.whole && at !== end ? '' : undefined} aria-hidden>
          {looks.map((l, i) => (
            <div key={l.id} className={c.look} data-on={i === look ? '' : undefined} data-move={lookMove(i)} style={{ zIndex: looks.length - i }}>
              {l.src ? (
                <Spin src={still ? undefined : l.spin} on={i === look} wait={1100}>
                  <LookPicture src={l.src} moving={l.moving} play={!still} near={i === look || i === look + 1} alt="" className={s.lookImg} />
                </Spin>
              ) : (
                <Silhouette look={l.silhouette ?? 'dress'} />
              )}
            </div>
          ))}
        </div>

        {/* her pages: the two sides of her */}
        {pages.map((x, i) => (
          <section key={x.id} className={c.page} data-id={x.id} data-on={i === at ? '' : undefined} inert={i !== at} aria-label={x.tab}>
            {x.left && (
              <div className={c.side} data-side="left" data-scroll="">
                <div className={c.sideIn}>{x.left}</div>
              </div>
            )}
            {x.right && (
              <div className={c.side} data-side="right" data-scroll="">
                <div className={c.sideIn}>{x.right}</div>
              </div>
            )}
            {x.whole}
          </section>
        ))}

        {/* the rail: the same on every page, so who she is and how to reach her never move */}
        <header className={c.rail}>
          <div className={c.railId}>
            {top}
            {top && <span className={c.railRule} aria-hidden />}
            {id}
          </div>
          <div className={c.railActions}>{actions}</div>
        </header>

        {/* the tabs she stands on, and the step onward beside them */}
        <div className={c.bottom}>
          <nav className={c.tabs} aria-label={words.tabs} style={{ ['--i' as string]: Math.min(at, tabs.length - 1), ['--n' as string]: tabs.length } as CSSProperties}>
            <i className={c.tabPill} aria-hidden />
            {tabs.map((t, i) => (
              <button key={t} type="button" aria-current={i === at ? 'page' : undefined} onClick={() => go(i)}>
                {t}
              </button>
            ))}
          </nav>
          {nextTab && (
            <button type="button" className={c.next} onClick={() => go(live.current.at + 1)} aria-label={`${words.next}: ${nextTab}`} title={`${words.next}: ${nextTab}`}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          )}
        </div>

        <p className={c.count} aria-hidden>
          {Math.min(at, pages.length - 1) + 1} / {pages.length}
        </p>

        <div className={c.corner}>
          {(label || looks[0]?.aiLabel) && <span>{label || looks[0]?.aiLabel}</span>}
          <button type="button" className={c.motion} onClick={toggleStill} aria-pressed={still}>
            <span data-on={!still ? '' : undefined}>{words.moving}</span>
            <span data-on={still ? '' : undefined}>{words.still}</span>
          </button>
        </div>
      </div>

      {after && (
        <div className={c.after} data-after="" inert={at !== end}>
          {backTo && (
            <button type="button" className={c.backUp} onClick={() => go(pages.length - 1)}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="M8 14V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              {backTo}
            </button>
          )}
          {after}
        </div>
      )}

      {after && (
        <div className={c.curtain} data-state={curtain} aria-hidden>
          <span data-half="left" />
          <span data-half="right" />
          {mark && <b>{mark}</b>}
        </div>
      )}
    </>
  );
}
