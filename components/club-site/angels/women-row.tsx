'use client';
// 6 Angels' women side by side as cut-outs in the studio, one screen (Matthew, 2026-12-24). It was the women page until the
// flight took its place on 2026-12-27 (fly-through.tsx); since 2026-12-30 it is a view of that page again (women-page.tsx).
// The page is fixed to the screen and never moves (Matthew, 2027-01-01: it "bounces up and down"): the wheel and an upright
// swipe of a finger move the row, sideways. The row is an ordinary sideways scroller, so a sideways swipe, Tab and a
// screen reader need nothing of ours; only what goes up and down is translated.
//
// The pace is held down on purpose: a flick of a trackpad arrives as a burst of large steps, and followed as it is
// it would run past everybody at once. The row glides after the wheel, never more than LEAD women behind it and never
// faster than SPEED women a second.
//
// With a mouse (or the keyboard) the row is only the women: her name comes up under the one in focus and a few facts beside
// her, while the others blur and step back. A touch screen has no hover: there the main ones stand under every woman.
// Not here, for more room (Matthew, 2026-12-30): whether she is in today, her town and her languages. They are on her page.
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useGirlFilter, type ClubListLabels } from '../club-girls-list';
import { ClubFilter } from '../kit/club-filter';
import { showFilter, ViewBar, type ViewSwitchProps } from './view-switch';
import type { RowWoman } from './women-row-data';
import app from './app.module.css';
import s from './women-row.module.css';

/** how far the row goes for a step of the wheel */
const PACE = 0.8;
/** the most women the row may still have to go once the wheel stops */
const LEAD = 1.6;
/** women a second, at most */
const SPEED = 3;
/** how softly it follows: the time constant of the glide */
const GLIDE_MS = 170;
/** what a mouse that counts in lines means by one line */
const LINE_PX = 34;
/** how far an upright swipe takes the row for each px of the finger */
const FINGER = 1.3;
/** px before a finger counts as swiping */
const SWIPE_PX = 8;
/** a swipe let go in motion runs on: its speed over the last FLICK_MS, for THROW_MS, at most FLICK_SPEED women a second */
const FLICK_MS = 90;
const THROW_MS = 260;
const FLICK_SPEED = 9;
/** the room the facts beside her need, in px */
const ASIDE = 250;
/** where the visitor was, for the way back from her page (sessionStorage) */
const PLACE_KEY = 'women-row-place';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The wheel and an upright swipe, turned sideways; `area` is the screen that listens. The page itself is locked
 * (women-row.module.css), so nothing under the row moves, at its ends neither. A sideways swipe stays the scroller's own.
 */
function useSideways(area: React.RefObject<HTMLElement | null>, row: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const screen = area.current;
    if (!screen) return;
    let raf = 0;
    let at = 0;
    let to = 0;
    let last = 0;
    let speed = SPEED;
    let drag: { id: number; x: number; y: number; left: number; on: boolean; seen: { y: number; t: number }[] } | null = null;
    /** the click after a swipe is none */
    let swiped = false;

    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const stop = () => {
      pause();
      row.current?.removeAttribute('data-moving');
    };
    const most = (el: HTMLElement) => Math.max(0, el.scrollWidth - el.clientWidth);
    const womanWidth = (el: HTMLElement) => el.querySelector('li')?.offsetWidth ?? 280;
    /** glides to `to`, at most `pace` women a second */
    const glide = (el: HTMLElement, pace: number) => {
      speed = pace;
      if (calm()) {
        el.scrollLeft = to;
        return stop();
      }
      if (raf) return;
      const woman = womanWidth(el);
      el.setAttribute('data-moving', '');
      last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(48, Math.max(0, now - last));
        last = now;
        const step = (speed * woman * dt) / 1000;
        at += Math.min(step, Math.max(-step, (to - at) * (1 - Math.exp(-dt / GLIDE_MS))));
        const there = Math.abs(to - at) < 0.5;
        if (there) at = to;
        el.scrollLeft = at;
        if (there) stop();
        else raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const wheel = (e: WheelEvent) => {
      const el = row.current;
      // zooming, and a sideways swipe, which the scroller takes itself
      if (!el || e.ctrlKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return stop();
      // at the ends too: the page stays where it is
      e.preventDefault();
      if (!raf) at = to = el.scrollLeft;
      const ahead = LEAD * womanWidth(el);
      const step = e.deltaY * PACE * (e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? el.clientWidth : 1);
      to = Math.min(most(el), Math.max(0, Math.min(at + ahead, Math.max(at - ahead, to + step))));
      if (Math.abs(to - at) >= 0.5) glide(el, SPEED);
    };

    /** the place near `left` where a woman stands in the middle, as the row's own snapping has it */
    const middle = (el: HTMLElement, left: number) => {
      const box = el.getBoundingClientRect();
      const places = [...el.querySelectorAll('li')].map(li => {
        const r = li.getBoundingClientRect();
        return Math.min(most(el), Math.max(0, el.scrollLeft + r.left + r.width / 2 - box.left - box.width / 2));
      });
      return places.reduce((best, p) => (Math.abs(p - left) < Math.abs(best - left) ? p : best), places[0] ?? 0);
    };

    const down = (e: PointerEvent) => {
      swiped = false;
      const el = row.current;
      if (e.pointerType === 'mouse' || !el) return stop();
      // a second finger: zooming
      if (!e.isPrimary) {
        drag = null;
        return stop();
      }
      pause();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.scrollLeft, on: false, seen: [] };
    };
    const move = (e: PointerEvent) => {
      const el = row.current;
      if (!drag || !el || e.pointerId !== drag.id) return;
      const up = drag.y - e.clientY;
      if (!drag.on) {
        if (Math.abs(up) < SWIPE_PX || Math.abs(up) < Math.abs(drag.x - e.clientX)) return;
        // from here on it follows the finger, without a jump for the way it took to be sure
        drag = { ...drag, y: e.clientY, left: el.scrollLeft, on: true };
        swiped = true;
        el.setAttribute('data-moving', '');
        return;
      }
      drag.seen = [...drag.seen.filter(p => e.timeStamp - p.t < FLICK_MS), { y: e.clientY, t: e.timeStamp }];
      el.scrollLeft = drag.left + up * FINGER;
    };
    const up = (e: PointerEvent) => {
      const el = row.current;
      if (!drag || !el || e.pointerId !== drag.id) return;
      const { on, seen } = drag;
      drag = null;
      // the scroller took the finger for a sideways swipe: the rest is its own
      if (e.type === 'pointercancel' && !on) return stop();
      // a tap that caught the row in its glide, or nothing at all
      if (!on && !el.hasAttribute('data-moving')) return;
      const first = seen.find(p => e.timeStamp - p.t < FLICK_MS);
      const flick = first && e.timeStamp > first.t ? ((first.y - e.clientY) / (e.timeStamp - first.t)) * FINGER * THROW_MS : 0;
      at = el.scrollLeft;
      to = middle(el, at + flick);
      glide(el, FLICK_SPEED);
    };
    const click = (e: MouseEvent) => {
      if (!swiped) return;
      swiped = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const key = () => {
      swiped = false;
      stop();
    };

    // a click, a key or a finger takes over from the glide
    screen.addEventListener('wheel', wheel, { passive: false });
    screen.addEventListener('pointerdown', down);
    screen.addEventListener('pointermove', move);
    screen.addEventListener('pointerup', up);
    screen.addEventListener('pointercancel', up);
    screen.addEventListener('click', click, true);
    screen.addEventListener('keydown', key);
    return () => {
      stop();
      screen.removeEventListener('wheel', wheel);
      screen.removeEventListener('pointerdown', down);
      screen.removeEventListener('pointermove', move);
      screen.removeEventListener('pointerup', up);
      screen.removeEventListener('pointercancel', up);
      screen.removeEventListener('click', click, true);
      screen.removeEventListener('keydown', key);
    };
  }, [area, row]);
}

function Woman({ w, i, turned, open, on, side, onEnter, onLeave, eager }: { w: RowWoman; i: number; /** mirrored: the woman beside her borrows the same picture */ turned: boolean; open: string; on: boolean; side: 'left' | 'right'; onEnter: (el: HTMLElement) => void; onLeave: () => void; eager: boolean }) {
  return (
    <li className={s.woman} data-on={on || undefined} style={{ '--i': Math.min(i, 8) } as CSSProperties} onPointerEnter={e => e.pointerType === 'mouse' && onEnter(e.currentTarget)} onPointerLeave={onLeave}>
      <Link href={w.href} className={s.link} draggable={false} onFocus={e => e.currentTarget.matches(':focus-visible') && onEnter(e.currentTarget)} onBlur={onLeave}>
        <span className={s.figure} data-turned={turned || undefined} data-kind={w.figure ? 'cutout' : w.photo ? 'photo' : 'none'}>
          {/* eslint-disable @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
          {w.figure ? (
            <img src={w.figure.src} alt="" width={810} height={2490} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          ) : w.photo ? (
            <img src={w.photo.url} alt={w.photo.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          ) : (
            <b aria-hidden>{w.name.trim().charAt(0)}</b>
          )}
          {/* eslint-enable @next/next/no-img-element */}
        </span>
        <span className={s.caption}>
          <span className={s.name}>
            {w.name}
            {w.age && <small className={s.touch}>{w.age}</small>}
          </span>
          {w.facts[0] && <span className={`${s.line} ${s.touch}`}>{w.facts[0]}</span>}
        </span>
        <span className={s.aside} data-side={side}>
          {w.age && <span className={s.age}>{w.age}</span>}
          {w.headline && <span className={s.said}>{w.headline}</span>}
          {w.facts.map(f => (
            <span key={f} className={s.fact}>
              {f}
            </span>
          ))}
          <span className={s.open}>{open}</span>
        </span>
      </Link>
    </li>
  );
}

export interface WomenRowProps {
  title: string;
  kicker?: string | null;
  women: RowWoman[];
  /** the site has said elsewhere that its example women are invented: no line about them here */
  said?: boolean;
  labels: ClubListLabels;
  /** "See her profile" */
  open: string;
  /** the filter it starts on: "today", "all" or a venue's id */
  start: string;
  /** the page's other views, if it has any */
  switcher: ViewSwitchProps;
}

export function WomenRow({ title, kicker, women, said, labels, open, start, switcher }: WomenRowProps) {
  const { filter, setFilter, shown, bar } = useGirlFilter(women, labels, start);
  const [on, setOn] = useState<{ id: string; side: 'left' | 'right' } | null>(null);
  // the pictures past the first screen load once the row is touched, before they come into view
  const [near, setNear] = useState(false);
  const area = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const back = useRef<{ filter: string; left: number } | null>(null);
  const drawn = useRef(filter);
  useSideways(area, row);

  // the thin line at the bottom: how much of the row is in view, and which part
  const measure = useCallback(() => {
    const el = row.current;
    const bar = line.current;
    if (!el || !bar) return;
    const max = el.scrollWidth - el.clientWidth;
    bar.toggleAttribute('data-whole', max < 1);
    bar.style.setProperty('--part', String(el.clientWidth / Math.max(1, el.scrollWidth)));
    bar.style.setProperty('--at', String(max < 1 ? 0 : el.scrollLeft / max));
  }, []);

  // back from her page: the same filter and the same place
  useBrowserLayoutEffect(() => {
    try {
      const place = JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? 'null') as { search: string; filter: string; left: number } | null;
      sessionStorage.removeItem(PLACE_KEY);
      if (!place || place.search !== window.location.search) return;
      back.current = place;
      setFilter(place.filter);
    } catch {}
  }, []);

  useBrowserLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    if (back.current?.filter === filter) {
      el.scrollLeft = back.current.left;
      back.current = null;
    } else if (drawn.current !== filter) el.scrollLeft = 0;
    drawn.current = filter;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [filter, measure]);

  const select = (id: string) => {
    setOn(null);
    setFilter(id);
    showFilter(id === 'all' ? null : id);
  };

  const enter = (id: string) => (el: HTMLElement) => {
    // a mouse left lying on the row does not take over from the keyboard as the women pass under it
    const key = row.current?.querySelector('a:focus-visible');
    if (key && !el.contains(key)) return;
    // beside her on the right, unless the row's edge is too close
    setOn({ id, side: el.getBoundingClientRect().right + ASIDE > window.innerWidth ? 'left' : 'right' });
  };
  const leave = (id: string) => () => setOn(now => (now?.id === id ? null : now));

  const remember = () => {
    try {
      sessionStorage.setItem(PLACE_KEY, JSON.stringify({ search: window.location.search, filter, left: row.current?.scrollLeft ?? 0 }));
    } catch {}
  };

  // the arrow keys go from woman to woman
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step || e.metaKey || e.ctrlKey || e.altKey) return;
    const links = [...(row.current?.querySelectorAll<HTMLElement>('li > a') ?? [])];
    const next = links[links.indexOf(document.activeElement as HTMLElement) + step];
    if (!next) return;
    e.preventDefault();
    next.scrollIntoView({ inline: 'center', block: 'nearest' });
    next.focus({ preventScroll: true });
  };

  // narrowed: what is showing stands over the title, in the kicker's place
  const chosen = filter === 'all' ? undefined : [...bar.items, ...bar.group.items].find(i => i.id === filter);

  // two neighbours in the same borrowed picture: the second is mirrored
  const turned = shown.reduce<boolean[]>((all, w, i) => [...all, !!w.figure?.borrowed && w.figure.src === shown[i - 1]?.figure?.src && !all[i - 1]], []);
  const noted = said ? shown.filter(w => !w.example) : shown;
  const ai = noted.map(w => (w.figure ?? w.photo)?.aiLabel).find(Boolean);
  const example = noted.some(w => w.example) ? labels.exampleProfile : undefined;

  return (
    <main ref={area} className={`${app.app} ${s.screen}`} data-one-screen="" data-screen-frame="">
      <header className={s.head}>
        <div className={s.heading}>
          {(chosen || kicker) && <p className={s.kicker}>{chosen ? `${chosen.label} · ${chosen.count}` : kicker}</p>}
          <h1 className={app.large} style={{ '--letters': title.length } as CSSProperties}>{title}</h1>
        </div>
        <ViewBar {...switcher}>
          <ClubFilter {...bar} onSelect={select} compact iconOnly base="all" />
        </ViewBar>
      </header>
      <div
        ref={row}
        className={s.row}
        data-on={on ? '' : undefined}
        onScroll={() => {
          measure();
          if (!near) setNear(true);
        }}
        onClickCapture={remember}
        onKeyDown={keys}
      >
        {shown.length ? (
          <ul key={filter} className={s.women}>
            {shown.map((w, i) => (
              <Woman key={w.id} w={w} i={i} turned={turned[i]!} open={open} on={on?.id === w.id} side={on?.id === w.id ? on.side : 'right'} onEnter={enter(w.id)} onLeave={leave(w.id)} eager={near || i < 8} />
            ))}
          </ul>
        ) : (
          <p className={s.nobody}>{filter === 'today' ? labels.nobodyToday : labels.nobody}</p>
        )}
      </div>
      <div className={s.foot}>
        <div ref={line} className={s.progress} aria-hidden>
          <span />
        </div>
        {(example || ai) && (
          <p className={s.note} data-testid={example ? 'example-profile-badge' : undefined}>
            {[example, ai].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
    </main>
  );
}
