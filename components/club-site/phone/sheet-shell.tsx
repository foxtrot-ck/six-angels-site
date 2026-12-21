'use client';
// The Sheet layout's one moving part (after Stay in the Construct Design library): a sheet that rests low under her
// and grows over her to show her page. Everything inside it is server-rendered and handed in; this island only keeps
// what is open.
//
//   at rest   `rest` (her name and status, the fact pills, the "Her page" row) over the pinned contact actions
//   open      a title, a row of section labels and the current section; her head and shoulders stay above the sheet
//             (phone.module.css raises her). Each section shows one of her looks, behind the cover.
//
// Opened by the row, the grabber (a tap, or a drag up); closed by the close button, a tap on the dimmed area, a drag
// down on the grabber, or Escape. While it is open the looks do not step on by themselves.
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { usePhone } from './phone-state';
import c from './phone.module.css';

export interface SheetSection {
  id: string;
  title: string;
  /** which of her looks this section shows (clamped to the looks she has) */
  look: number;
  node: ReactNode;
}

const DRAG_PX = 30;

export function SheetShell({ rest, row, sections, actions, label, words }: {
  rest: ReactNode;
  /** the "Her page" row: its title and the line under it */
  row: { title: string; sub: string };
  sections: SheetSection[];
  /** the contact actions, pinned at the foot in both states */
  actions: ReactNode;
  label: string;
  words: { close: string; grab: string; sections: string };
}) {
  const { go, hold } = usePhone();
  const [open, setOpenState] = useState(false);
  const [at, setAt] = useState(0);
  const sheet = useRef<HTMLElement>(null);
  const panes = useRef<HTMLDivElement>(null);
  const rowButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ y: number; h: number; moved: boolean } | null>(null);

  const show = useCallback(
    (i: number) => {
      setAt(i);
      if (panes.current) panes.current.scrollTop = 0;
      const s = sections[i];
      if (s) go(s.look);
    },
    [go, sections],
  );
  const setOpen = useCallback(
    (v: boolean, focus = true) => {
      setOpenState(v);
      hold('sheet', v);
      if (v) show(at);
      if (focus) window.requestAnimationFrame(() => (v ? closeButton.current : rowButton.current)?.focus({ preventScroll: true }));
    },
    [at, hold, show],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as Element | null)?.closest?.('dialog')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  // the grabber: the sheet follows the finger, and lets go to open or closed
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    const el = sheet.current;
    if (!el || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, h: el.getBoundingClientRect().height, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = sheet.current;
    if (!d || !el) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) < 4) return;
    d.moved = true;
    el.dataset.drag = '';
    el.style.height = `${Math.max(120, d.h - dy)}px`;
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = sheet.current;
    drag.current = null;
    if (el) {
      delete el.dataset.drag;
      el.style.height = '';
    }
    if (!d || e.type !== 'pointerup') return;
    const dy = e.clientY - d.y;
    // a pointer tap toggles through this handler; the keyboard's Enter and Space come through onClick
    if (dy < -DRAG_PX) setOpen(true, false);
    else if (dy > DRAG_PX) setOpen(false, false);
    else if (!d.moved) setOpen(!open, false);
  };

  const cur = sections[at];
  return (
    <>
      <div className={c.scrim} data-on={open ? '' : undefined} aria-hidden onClick={() => setOpen(false)} />
      <section ref={sheet} className={c.sheet} data-open={open} aria-label={label}>
        <button
          type="button"
          className={c.grab}
          aria-label={words.grab}
          aria-expanded={open}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={e => {
            // detail 0: the keyboard (a pointer tap was handled on pointerup)
            if (e.detail === 0) setOpen(!open);
          }}
        />

        <div className={c.sheetRest} inert={open}>
          {rest}
          <button ref={rowButton} type="button" className={c.pageRow} aria-expanded={open} onClick={() => setOpen(true)}>
            <span>
              <b>{row.title}</b>
              <small>{row.sub}</small>
            </span>
            <svg className={c.chev} viewBox="0 0 24 24" aria-hidden>
              <path d="m9.5 6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <div className={c.sheetOpen} inert={!open}>
          <div className={c.sheetHead}>
            <h2>{cur?.title}</h2>
            <button ref={closeButton} type="button" className={c.close} aria-label={words.close} onClick={() => setOpen(false)}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="m7 7 10 10M17 7 7 17" />
                </svg>
              </span>
            </button>
          </div>
          <nav className={c.sectionTabs} aria-label={words.sections}>
            {sections.map((s, i) => (
              <button key={s.id} type="button" aria-current={i === at ? 'true' : undefined} onClick={() => show(i)}>
                {s.title}
              </button>
            ))}
          </nav>
          <div ref={panes} className={c.panes}>
            {sections.map((s, i) => (
              <div key={s.id} className={c.pane} hidden={i !== at}>
                {s.node}
              </div>
            ))}
          </div>
        </div>

        <div className={c.sheetFoot}>{actions}</div>
      </section>
    </>
  );
}
