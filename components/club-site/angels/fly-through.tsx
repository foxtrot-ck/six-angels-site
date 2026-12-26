'use client';
// 6 Angels' women as a flight (Matthew, 2026-12-26; beside the women page, to compare): one screen, the women standing one behind the other in the
// depth of the studio, left and right in turn, between the days they are in as huge words (use-flight.ts moves it). Her
// cut-out is the link to her page, on the twin a flight too (fly-profile.tsx). The links stay in the page in their order, so Tab and
// a screen reader go from woman to woman.
import Link from 'next/link';
import { useMemo } from 'react';
import { flyPlaces, type FlyWoman } from './fly-through-data';
import { useFlight } from './use-flight';
import app from './app.module.css';
import s from './fly-through.module.css';

/** the woman the visitor went to, for the way back (sessionStorage) */
const PLACE_KEY = 'fly-through-place';

export const rememberPlace = (id: string) => {
  try {
    sessionStorage.setItem(PLACE_KEY, id);
  } catch {}
};

function placeOf(women: readonly FlyWoman[]): number {
  try {
    const id = sessionStorage.getItem(PLACE_KEY);
    sessionStorage.removeItem(PLACE_KEY);
    return Math.max(0, women.findIndex(w => w.id === id));
  } catch {
    return 0;
  }
}

export interface FlyThroughProps {
  title: string;
  women: FlyWoman[];
  /** "See her profile" */
  open: string;
  prev: string;
  next: string;
  nobody: string;
  /** "Example profile" */
  example?: string;
}

export function FlyThrough({ title, women, open, prev, next, nobody, example }: FlyThroughProps) {
  const places = useMemo(() => flyPlaces(women.map(w => w.day)), [women]);
  const { front, area, space, step } = useFlight<HTMLElement>(places.women, () => placeOf(women));

  const her = women[front];
  const note = her && [her.example ? example : undefined, (her.figure ?? her.photo)?.aiLabel].filter(Boolean).join(' · ');

  return (
    <main className={`${app.app} ${s.screen}`}>
      <h1 className={s.title}>{title}</h1>
      {!her ? (
        <p className={s.nobody}>{nobody}</p>
      ) : (
        <>
          <section ref={area} className={s.space} aria-label={title} {...space}>
            {places.words.map(w => (
              <b key={w.before} className={s.word} data-z={w.z} data-fade="word" data-at={`${w.before % 2 ? -0.16 : 0.16} -0.1`} data-phone="0 -0.42" style={{ zIndex: 2 * (women.length - w.before) - 1, ['--letters' as string]: Math.max(4, w.text.length) }} aria-hidden>
                {w.text}
              </b>
            ))}
            {women.map((w, i) => (
              <Link key={w.id} href={w.href} className={s.figure} data-kind={w.figure ? 'cutout' : w.photo ? 'photo' : 'none'} data-z={places.women[i]} data-stop={i} data-at={`${i % 2 ? 0.2 : -0.2} 0`} data-phone={`${i % 2 ? 0.2 : -0.2} 0.02`} style={{ zIndex: 2 * (women.length - i) }} draggable={false} aria-label={[w.name, w.when].filter(Boolean).join(', ')} onClick={() => rememberPlace(w.id)}>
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
            <Link href={her.href} className={s.open} onClick={() => rememberPlace(her.id)}>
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
      )}
    </main>
  );
}
