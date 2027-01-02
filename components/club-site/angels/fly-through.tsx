'use client';
// 6 Angels' women page, as a flight (Matthew, 2026-12-27; the row of cut-outs before it: women-row.tsx): one screen, the
// // women who are in today standing one behind the other in the depth of the studio, left and right in turn, as large as the
// screen allows (use-flight.ts moves it). Her cut-out is the link to her page. The links stay in the page in their order, so
// Tab and a screen reader go from woman to woman. The filter at the top narrows it to one venue. That the women of a pitch
// are invented is said and confirmed at the age question (intro/club-intro.tsx), not here.
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useGirlFilter, type ClubListLabels } from '../club-girls-list';
import { ClubFilter } from '../kit/club-filter';
import { flyPlaces } from './fly-through-data';
import { useFlight } from './use-flight';
import { showFilter, ViewBar, type ViewSwitchProps } from './view-switch';
import type { RowWoman } from './women-row-data';
import { isShort } from '../install/whole-screen';
import app from './app.module.css';
import s from './fly-through.module.css';

/** the woman the visitor went to and the filter she was found with, for the way back (sessionStorage) */
const PLACE_KEY = 'fly-through-place';
interface Place {
  id: string;
  filter?: string;
}

export const rememberPlace = (id: string, filter?: string) => {
  try {
    sessionStorage.setItem(PLACE_KEY, JSON.stringify({ id, filter } satisfies Place));
  } catch {}
};

function takePlace(): Place | null {
  try {
    const place = JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? 'null') as Place | null;
    sessionStorage.removeItem(PLACE_KEY);
    return place;
  } catch {
    return null;
  }
}

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface FlyThroughProps {
  title: string;
  women: RowWoman[];
  /** "See her profile" */
  open: string;
  prev: string;
  next: string;
  labels: ClubListLabels;
  /** the filter it starts on: "today" (everyone here) or a venue's id */
  start: string;
  /** the page's other views, if it has any */
  switcher?: ViewSwitchProps;
}

const NO_SWITCH: ViewSwitchProps = { views: [], view: 'flight', labels: { label: '', flight: '', row: '', grid: '' } };

export function FlyThrough({ title, women, open, prev, next, labels, start, switcher = NO_SWITCH }: FlyThroughProps) {
  const { filter, setFilter, shown, bar } = useGirlFilter(women, labels, women.some(w => w.house?.id === start) ? start : 'today');
  // where she was left; undefined until it is asked for, null once another filter is chosen
  const back = useRef<Place | null | undefined>(undefined);
  const place = () => (back.current === undefined ? (back.current = takePlace()) : back.current);

  const show = (id: string) => {
    setFilter(id);
    showFilter(id === 'today' ? null : id);
  };

  // back from her page, whose way back is the bare address: the same filter, unless nobody is left in it (once, on arrival)
  useBrowserLayoutEffect(() => {
    const was = place()?.filter;
    if (was && was !== filter && [...bar.items, ...bar.group.items].some(i => i.id === was && i.count > 0)) show(was);
  }, []);

  // opened from the home screen, iOS can lay the page out short by the status bar's height (WebKit bug 313800): while it
  // does, the strip that leaves already keeps clear of the phone's own bar, so her name needs no second gap above it
  const screen = useRef<HTMLElement>(null);
  useEffect(() => {
    const look = () => {
      if (isShort()) screen.current?.style.setProperty('--foot-room', '8px');
      else screen.current?.style.removeProperty('--foot-room');
    };
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, []);

  return (
    <main ref={screen} className={`${app.app} ${s.screen}`} data-one-screen data-screen-frame="">
      <h1 className={s.title}>{title}</h1>
      <div className={s.filter}>
        <ViewBar {...switcher}>
          <ClubFilter
            {...bar}
            items={bar.items.filter(i => i.id === 'today')}
            selected={filter === 'all' ? 'today' : filter}
            base="today"
            onSelect={id => {
              back.current = null;
              show(id);
            }}
            compact
          />
        </ViewBar>
      </div>
      {shown.length ? (
        // another filter is another flight, from its first woman
        <Flight key={filter} title={title} women={shown} open={open} prev={prev} next={next} start={() => Math.max(0, shown.findIndex(w => w.id === place()?.id))} remember={id => rememberPlace(id, filter)} />
      ) : (
        <p className={s.nobody}>{labels.nobodyToday}</p>
      )}
    </main>
  );
}

interface FlightProps extends Pick<FlyThroughProps, 'title' | 'women' | 'open' | 'prev' | 'next'> {
  /** the woman to open on */
  start: () => number;
  remember: (id: string) => void;
}

function Flight({ title, women, open, prev, next, start, remember }: FlightProps) {
  const places = useMemo(() => flyPlaces(women.length), [women]);
  const { front, area, space, step } = useFlight<HTMLElement>(places, start);

  const her = women[front]!;

  // only the women around the front one fetch their picture; the rest wait until she is flown towards
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set());
  const near = [front - 1, front, front + 1, front + 2].filter(i => i >= 0 && i < women.length);
  if (near.some(i => !seen.has(i))) setSeen(new Set([...seen, ...near]));

  return (
    <>
      <section ref={area} className={`${s.space} ${s.women}`} aria-label={title} {...space}>
        {women.map((w, i) => (
          <Link key={w.id} href={w.href} className={s.figure} data-kind={w.figure ? 'cutout' : w.photo ? 'photo' : 'none'} data-z={places[i]} data-stop={i} data-at={`${i % 2 ? 0.14 : -0.14} 0`} data-phone={`${i % 2 ? 0.16 : -0.16} 0`} style={{ zIndex: women.length - i }} draggable={false} aria-label={[w.name, w.age, w.house?.town].filter(Boolean).join(', ')} onClickCapture={() => remember(w.id)}>
            {/* eslint-disable @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
            {!seen.has(i) && (w.figure || w.photo) ? null : w.figure ? <img src={w.figure.src} alt="" width={810} height={2490} decoding="async" fetchPriority={i === front ? 'high' : 'low'} draggable={false} /> : w.photo ? <img src={w.photo.url} alt="" decoding="async" fetchPriority={i === front ? 'high' : 'low'} draggable={false} /> : <b aria-hidden>{w.name.trim().charAt(0)}</b>}
            {/* eslint-enable @next/next/no-img-element */}
          </Link>
        ))}
      </section>
      <footer className={s.foot}>
        <div className={s.about} aria-live="polite">
          <p className={s.name}>
            {her.name}
            {/* how many there are, and that there is a next one; a screen reader has the links themselves */}
            {women.length > 1 && (
              <span className={s.count} aria-hidden>
                {front + 1} / {women.length}
              </span>
            )}
          </p>
          <p className={s.line}>{[her.age, her.house?.town].filter(Boolean).join(' · ')}</p>
        </div>
        <Link href={her.href} className={s.open} onClickCapture={() => remember(her.id)}>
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
  );
}
