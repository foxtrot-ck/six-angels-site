'use client';
// 6 Angels' women page, as a flight (Matthew, 2026-12-27; the row of cut-outs before it: women-row.tsx): one screen, the
// women standing one behind the other in the depth of the studio, left and right in turn, between the days they are in as
// huge words (use-flight.ts moves it). Her cut-out is the link to her page. The links stay in the page in their order, so
// Tab and a screen reader go from woman to woman. The filter at the top narrows it to who is in today or to one venue.
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useGirlFilter, type ClubListLabels } from '../club-girls-list';
import { ClubFilter } from '../kit/club-filter';
import { flyPlaces, type FlyWoman } from './fly-through-data';
import { useFlight } from './use-flight';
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
  women: FlyWoman[];
  /** "See her profile" */
  open: string;
  prev: string;
  next: string;
  labels: ClubListLabels;
  /** the filter it starts on: "today", "all" or a venue's id */
  start: string;
}

export function FlyThrough({ title, women, open, prev, next, labels, start }: FlyThroughProps) {
  const { filter, setFilter, shown, bar } = useGirlFilter(women, labels, start);
  // where she was left; undefined until it is asked for, null once another filter is chosen
  const back = useRef<Place | null | undefined>(undefined);
  const place = () => (back.current === undefined ? (back.current = takePlace()) : back.current);

  const show = (id: string) => {
    setFilter(id);
    window.history.replaceState(null, '', window.location.pathname + (id === 'all' ? '' : id === 'today' ? '?in=today' : `?venue=${encodeURIComponent(id)}`));
  };

  // back from her page, whose way back is the bare address: the same filter, unless nobody is left in it (once, on arrival)
  useBrowserLayoutEffect(() => {
    const was = place()?.filter;
    if (was && was !== filter && [...bar.items, ...bar.group.items].some(i => i.id === was && i.count > 0)) show(was);
  }, []);

  return (
    <main className={`${app.app} ${s.screen}`}>
      <h1 className={s.title}>{title}</h1>
      <div className={s.filter}>
        <ClubFilter
          {...bar}
          onSelect={id => {
            back.current = null;
            show(id);
          }}
          compact
        />
      </div>
      {shown.length ? (
        // another filter is another flight, from its first woman
        <Flight key={filter} title={title} women={shown} open={open} prev={prev} next={next} example={labels.exampleProfile} start={() => Math.max(0, shown.findIndex(w => w.id === place()?.id))} remember={id => rememberPlace(id, filter)} />
      ) : (
        <p className={s.nobody}>{filter === 'today' ? labels.nobodyToday : labels.nobody}</p>
      )}
    </main>
  );
}

interface FlightProps extends Pick<FlyThroughProps, 'title' | 'women' | 'open' | 'prev' | 'next'> {
  /** "Example profile" */
  example?: string;
  /** the woman to open on */
  start: () => number;
  remember: (id: string) => void;
}

function Flight({ title, women, open, prev, next, example, start, remember }: FlightProps) {
  const places = useMemo(() => flyPlaces(women.map(w => w.day)), [women]);
  const { front, area, space, step } = useFlight<HTMLElement>(places.women, start);

  const her = women[front]!;
  const note = [her.example ? example : undefined, (her.figure ?? her.photo)?.aiLabel].filter(Boolean).join(' · ');

  return (
    <>
      <section ref={area} className={s.space} aria-label={title} {...space}>
        {places.words.map(w => (
          <b key={w.before} className={s.word} data-z={w.z} data-fade="word" data-at={`${w.before % 2 ? -0.16 : 0.16} -0.1`} data-phone="0 -0.42" style={{ zIndex: 2 * (women.length - w.before) - 1, ['--letters' as string]: Math.max(4, w.text.length) }} aria-hidden>
            {w.text}
          </b>
        ))}
        {women.map((w, i) => (
          <Link key={w.id} href={w.href} className={s.figure} data-kind={w.figure ? 'cutout' : w.photo ? 'photo' : 'none'} data-z={places.women[i]} data-stop={i} data-at={`${i % 2 ? 0.2 : -0.2} 0`} data-phone={`${i % 2 ? 0.2 : -0.2} 0.02`} style={{ zIndex: 2 * (women.length - i) }} draggable={false} aria-label={[w.name, w.when].filter(Boolean).join(', ')} onClickCapture={() => remember(w.id)}>
            {/* eslint-disable @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
            {w.figure ? <img src={w.figure.src} alt="" width={810} height={2490} decoding="async" draggable={false} /> : w.photo ? <img src={w.photo.url} alt="" decoding="async" draggable={false} /> : <b aria-hidden>{w.name.trim().charAt(0)}</b>}
            {/* eslint-enable @next/next/no-img-element */}
          </Link>
        ))}
      </section>
      <footer className={s.foot}>
        <div className={s.about} aria-live="polite">
          <p className={s.name}>{her.name}</p>
          <p className={s.line}>{[her.age, her.house?.town, her.when].filter(Boolean).join(' · ')}</p>
          {note && (
            <p className={s.note} data-testid={her.example ? 'example-profile-badge' : undefined}>
              {note}
            </p>
          )}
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
