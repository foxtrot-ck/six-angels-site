'use client';
// The Tabs layout's one moving part (the bar and the screen slide after Beamline in the Construct Design library):
// three screens side by side over a row of three small tabs (icons only, the current one in a soft pill). She stands on the middle one. Her profile is one swipe to
// one side and Write one swipe to the other, and she never leaves: on a side screen she and the big name behind her
// have slid only partway, about a third of her still standing at the edge, and the tab bar has slid the same way as
// the screen that came in, so its place says where you are while the eye stays on her.
//
// This island only keeps which screen is showing and follows the finger. It writes one number, --pos (-1 her
// profile, 0 her, 1 Write), on the phone root; the stylesheet moves her, the screens and the bar from it
// (phone.module.css). The three screens' content is server-rendered and handed in.
//
// Raised (the pitch's switch, phone-state.tsx `choice`): the same three screens in depth, after the Claude app's side
// panel. Her screen is a sheet with round corners lying over the other two; it slides aside to show one of them and
// stays in view as a strip at the edge (--strip), where a tap brings her back.
//
// Gestures: sideways moves between screens; up and down belongs to a screen's own scroll (touch-action: pan-y);
// her looks change by tap only, so nothing competes with the sideways swipe.
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { StudioRoom } from '../studio-room';
import { usePhone } from './phone-state';
import c from './phone.module.css';

/** a drag becomes a swipe after this much sideways travel … */
const LOCK_PX = 10;
/** … that is at least this many times the vertical travel */
const LOCK_RATIO = 1.2;
/** let go past this and the next screen comes in; short of it the screen settles back */
const COMMIT_PX = 60;
/** at the first and last screen the drag follows at this share of the finger */
const RUBBER = 0.35;

const HER = 1;

export function TabsShell({ her, profile, write, tabs, label }: {
  /** what lies over her on the middle screen (her looks' bars and taps, her name and status, the album) */
  her: ReactNode;
  profile: ReactNode;
  write: ReactNode;
  /** the three tabs, in screen order: profile, her, write */
  tabs: [string, string, string];
  label: string;
}) {
  const { hold, choice } = usePhone();
  const raised = choice === 'raised';
  const [page, setPage] = useState(HER);
  const pager = useRef<HTMLDivElement>(null);
  const live = useRef({ page: HER, pd: null as null | { x: number; y: number; dx: number; lock: boolean; id: number; width: number }, dragged: false });

  const root = () => pager.current?.closest<HTMLElement>('[data-phone-profile]') ?? null;
  const place = useCallback((pos: number, dragging: boolean) => {
    const el = root();
    if (!el) return;
    el.style.setProperty('--pos', pos.toFixed(4));
    if (dragging) el.dataset.drag = '';
    else delete el.dataset.drag;
  }, []);

  const go = useCallback(
    (n: number) => {
      const to = Math.min(2, Math.max(0, n));
      live.current.page = to;
      setPage(to);
      place(to - HER, false);
      hold('screen', to !== HER);
    },
    [hold, place],
  );

  useEffect(() => {
    const el = root();
    place(live.current.page - HER, false);
    // the pitch's switch can take this shell away on a side screen: she goes back to the middle, her looks go on
    return () => {
      el?.style.removeProperty('--pos');
      if (el) delete el.dataset.drag;
      hold('screen', false);
    };
  }, [hold, place]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    // a row that scrolls sideways itself (the section names, section-scroll.tsx) keeps its own swipe
    const row = (e.target as Element).closest('[data-sideways]');
    if (row && row.scrollWidth > row.clientWidth) return;
    // the panel's own width is what a full swipe travels, so the screen's edge stays under the finger
    const panel = pager.current?.querySelector<HTMLElement>('[data-screen="write"]');
    live.current.pd = { x: e.clientX, y: e.clientY, dx: 0, lock: false, id: e.pointerId, width: panel?.offsetWidth || window.innerWidth };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = live.current;
    const pd = st.pd;
    if (!pd || e.pointerId !== pd.id) return;
    let dx = e.clientX - pd.x;
    const dy = e.clientY - pd.y;
    if (!pd.lock) {
      if (Math.abs(dx) > LOCK_PX && Math.abs(dx) > Math.abs(dy) * LOCK_RATIO) {
        pd.lock = true;
        try {
          e.currentTarget.setPointerCapture(pd.id);
        } catch {}
      } else if (Math.abs(dy) > LOCK_PX) {
        st.pd = null; // this is a scroll: leave it to the screen
        return;
      } else return;
    }
    if ((st.page === 0 && dx > 0) || (st.page === 2 && dx < 0)) dx *= RUBBER;
    pd.dx = dx;
    place(st.page - HER - dx / pd.width, true);
  };
  const onEnd = () => {
    const st = live.current;
    const pd = st.pd;
    st.pd = null;
    if (!pd) return;
    if (!pd.lock) return;
    st.dragged = true;
    window.setTimeout(() => (st.dragged = false), 50);
    go(pd.dx < -COMMIT_PX ? st.page + 1 : pd.dx > COMMIT_PX ? st.page - 1 : st.page);
  };

  const icons = [
    <path key="p" d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 19.5c1-3.5 3.8-5 7-5s6 1.5 7 5" />,
    <g key="h">
      <rect x="4" y="5" width="16" height="14" rx="3" />
      <path d="m4 15 4.5-4 4 3.5 2.5-2 5 4" />
    </g>,
    <path key="w" d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 19 16.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5Z" />,
  ];

  return (
    <>
      <div
        ref={pager}
        className={c.pager}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onClickCapture={e => {
          // the click that ends a swipe is not a tap on what lies under it
          if (live.current.dragged) {
            e.preventDefault();
            e.stopPropagation();
          } else if (raised && page !== HER && e.target === e.currentTarget) go(HER); // a tap on the strip of her sheet
        }}
      >
        {raised && <StudioRoom className={c.plate} />}
        <section className={c.screen} data-screen="her" aria-label={tabs[1]} inert={page !== 1}>
          {her}
        </section>
        <section className={c.screen} data-screen="profile" aria-label={tabs[0]} inert={page !== 0}>
          {profile}
        </section>
        <section className={c.screen} data-screen="write" aria-label={tabs[2]} inert={page !== 2}>
          {write}
        </section>
      </div>
      <nav className={c.tabBar} aria-label={label}>
        {tabs.map((t, i) => (
          <button key={t} type="button" className={c.tab} data-act={i === 2 ? '' : undefined} aria-label={t} title={t} aria-current={i === page ? 'page' : undefined} onClick={() => go(i)}>
            <svg viewBox="0 0 24 24" aria-hidden>
              {icons[i]}
            </svg>
          </button>
        ))}
      </nav>
    </>
  );
}
