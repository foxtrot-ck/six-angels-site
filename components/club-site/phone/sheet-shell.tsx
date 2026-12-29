'use client';
// The Sheet layout's one moving part (after Stay in the Construct Design library): a sheet that rests low under her
// and grows over her to show her page. Everything inside it is server-rendered and handed in; this island only keeps
// what is open.
//
//   at rest   one row and nothing else, so her picture is as large as it can be: her name (it opens the sheet) and
//             the contact actions
//   open      her name and status, the section names, and her whole page as one scroll (section-scroll.tsx); her head and
//             shoulders stay above the sheet (phone.module.css raises her). Each section shows one of her looks,
//             behind the cover, once the reader has settled on it.
//
// Open has two heights, each a whole view of its own rather than a crop of the other:
//
//   half      her name, the section names and the first look at About (where she is from, her pills, her facts),
//             while her upper half stays in view above the sheet
//   full      her whole page to read
//
// Her name opens it at half. The grabber steps it up a height per tap (full steps back to half) and follows a drag to
// the nearest height; scrolling her page or tapping a section name at half takes it to full. Closed by the close
// button, a tap on the dimmed area, a drag down, or Escape. While it is open the looks do not step on by themselves.
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useSheetEdge } from './edge-switch';
import { usePhone } from './phone-state';
import { SectionScroll, type PhoneSection } from './section-scroll';
import c from './phone.module.css';

export interface SheetSection extends PhoneSection {
  /** which of her looks this section shows (clamped to the looks she has) */
  look: number;
}

const DRAG_PX = 30;
/** a section scrolled past quickly doesn't change her look */
const SETTLE_MS = 250;
/** scrolling her page this far at half takes the sheet to full */
const GROW_PX = 12;

type Stop = 'rest' | 'half' | 'full';
const STOPS: Stop[] = ['rest', 'half', 'full'];

/** the three heights in pixels, as phone.module.css sets them (.sheet, [data-stop]) */
function heights(el: HTMLElement): Record<Stop, number> {
  const frame = el.parentElement?.getBoundingClientRect().height ?? window.innerHeight;
  return { rest: 104, half: Math.round(frame * 0.56), full: frame - 132 };
}

export function SheetShell({ name, status, sections, actions, label, words, switchable = false }: {
  /** her name, the one thing the sheet says at rest; tapping it opens her page */
  name: ReactNode;
  /** "In today", beside her name on the open sheet */
  status?: ReactNode;
  sections: SheetSection[];
  /** the contact actions, pinned at the foot in both states */
  actions: ReactNode;
  label: string;
  words: { close: string; grab: string; sections: string; open: string };
  /** the menu offers the shapes of its top edge (edge-switch.tsx) */
  switchable?: boolean;
}) {
  const { go, hold } = usePhone();
  const edge = useSheetEdge(switchable);
  const [stop, setStopState] = useState<Stop>('rest');
  const open = stop !== 'rest';
  const sheet = useRef<HTMLElement>(null);
  const section = useRef({ at: 0, timer: 0 });
  const rowButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ y: number; h: number; moved: boolean } | null>(null);

  const onSection = useCallback(
    (i: number) => {
      const st = section.current;
      st.at = i;
      window.clearTimeout(st.timer);
      st.timer = window.setTimeout(() => go(sections[i]?.look ?? 0), SETTLE_MS);
    },
    [go, sections],
  );
  const setStop = useCallback(
    (to: Stop, focus = true) => {
      const v = to !== 'rest';
      setStopState(prev => {
        // focus moves only when the sheet opens or closes, not between its two open heights
        if (focus && v !== (prev !== 'rest')) window.requestAnimationFrame(() => (v ? closeButton.current : rowButton.current)?.focus({ preventScroll: true }));
        return to;
      });
      hold('sheet', v);
      window.clearTimeout(section.current.timer);
      if (v) go(sections[section.current.at]?.look ?? 0);
    },
    [go, hold, sections],
  );
  const setOpen = useCallback((v: boolean, focus = true) => setStop(v ? 'half' : 'rest', focus), [setStop]);
  const step = () => setStop(stop === 'rest' ? 'half' : stop === 'half' ? 'full' : 'half', false);

  // the pitch's switch can take this shell away while it is open
  useEffect(() => {
    const st = section.current;
    return () => {
      window.clearTimeout(st.timer);
      hold('sheet', false);
    };
  }, [hold]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as Element | null)?.closest?.('dialog')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  // the grabber: the sheet follows the finger, and lets go at the nearest height; a short flick moves one height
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
    if (!d || !el || e.type !== 'pointerup') return;
    const dy = e.clientY - d.y;
    // a pointer tap steps through this handler; the keyboard's Enter and Space come through onClick
    if (!d.moved || Math.abs(dy) < DRAG_PX) {
      if (!d.moved) step();
      return;
    }
    const h = heights(el);
    const at = d.h - dy;
    const nearest = STOPS.reduce((a, b) => (Math.abs(h[b] - at) < Math.abs(h[a] - at) ? b : a));
    const from = STOPS.indexOf(stop);
    // a flick short of the next height still reaches it
    const to = nearest !== stop ? nearest : STOPS[Math.min(2, Math.max(0, from + (dy < 0 ? 1 : -1)))]!;
    setStop(to, false);
  };
  // at half, reading on means reading her whole page. Native capture listeners, because scroll does not bubble and
  // React only sees it on the element that scrolls
  useEffect(() => {
    const el = sheet.current;
    if (!el || stop !== 'half') return;
    const grow = (e: Event) => {
      const t = e.target as HTMLElement;
      if ((e.type === 'scroll' && t.scrollTop > GROW_PX) || (e.type === 'click' && t.closest?.('[data-sideways] button'))) setStop('full', false);
    };
    el.addEventListener('scroll', grow, true);
    el.addEventListener('click', grow, true);
    return () => {
      el.removeEventListener('scroll', grow, true);
      el.removeEventListener('click', grow, true);
    };
  }, [stop, setStop]);

  return (
    <>
      <div className={c.scrim} data-on={open ? '' : undefined} aria-hidden onClick={() => setOpen(false)} />
      <section ref={sheet} className={c.sheet} data-open={open} data-stop={stop} data-edge={edge} aria-label={label}>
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
            if (e.detail === 0) step();
          }}
        />

        <div className={c.sheetOpen} inert={!open}>
          <SectionScroll
            label={words.sections}
            sections={sections}
            onSection={onSection}
            head={
              <div className={c.sheetHead}>
                <div className={c.whoName}>
                  <h2>{name}</h2>
                  {status}
                </div>
                <button ref={closeButton} type="button" className={c.close} aria-label={words.close} onClick={() => setOpen(false)}>
                  <span>
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d="m7 7 10 10M17 7 7 17" />
                    </svg>
                  </span>
                </button>
              </div>
            }
          />
        </div>

        <div className={c.sheetFoot}>
          <h1 className={c.restName}>
            <button ref={rowButton} type="button" aria-expanded={open} title={words.open} onClick={() => setOpen(true)}>
              <span>{name}</span>
              <svg className={c.chev} viewBox="0 0 24 24" aria-hidden>
                <path d="m6 14.5 6-6 6 6" />
              </svg>
            </button>
          </h1>
          {actions}
        </div>
      </section>
    </>
  );
}
