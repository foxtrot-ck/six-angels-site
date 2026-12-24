// A woman in a grid (Slip; the card picked on the try-out, /prototype?v=kit): one photo, her name on it in the
// house's heavy grotesk, written as she writes it, her roster line in mono under it. Her town sits small at the top left; the notes a pitch must
// carry (example profile, AI-generated) are the last, quiet line. One photo and no swiping: on a phone the card is a thumb
// wide, and a tap anywhere opens her page. Used by the women list (club-girls-list.tsx) and the landing's "In today".
import Link from 'next/link';
import { ViewTransition, type ReactNode } from 'react';
import k from './slip.module.css';

export interface WomanCardProps {
  href: string;
  name: string;
  age?: string | number | null;
  photo?: { url: string; srcSet?: string; alt: string } | null;
  /** her roster line, short ("Now · until 02:00", "Next in: Fri") */
  when?: string | null;
  /** in today: the green dot */
  today?: boolean;
  town?: string | null;
  /** the required notes, the last line; `testId` marks one for the tests */
  notes?: { text: string; testId?: string }[];
  eager?: boolean;
  sizes?: string;
  /** a view-transition name shared with her page (the photo morphs into it) */
  morph?: string;
}

/** her typographic monogram (as lib/club-site/profile-adapter.ts monogramOf, which is server-only) */
function monogram(name: string): string {
  const words = name.replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map(w => w.replace(/[^\p{L}\p{N}]/gu, '').charAt(0)).filter(Boolean);
  return (letters.join('') || name.trim().charAt(0) || '?').toUpperCase();
}

const GRID_SIZES = '(min-width: 1100px) 24vw, (min-width: 700px) 32vw, 48vw';

export function WomanCard({ href, name, age, photo, when, today, town, notes = [], eager = false, sizes = GRID_SIZES, morph }: WomanCardProps) {
  const picture = photo ? (
    <span className={k.photo}>
      {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
      <img src={photo.url} srcSet={photo.srcSet} sizes={sizes} alt={photo.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </span>
  ) : (
    // no photo: her typographic monogram holds the card, never a substituted picture
    <span className={k.photo} data-testid="profile-monogram">
      <span className={k.mono} aria-hidden>
        {monogram(name)}
      </span>
    </span>
  );
  return (
    <Link href={href} className={k.card}>
      {morph && photo ? (
        <ViewTransition name={morph} share="morph" default="none">
          {picture}
        </ViewTransition>
      ) : (
        picture
      )}
      {town && (
        <span className={k.tags}>
          <span className={k.tag}>{town}</span>
        </span>
      )}
      <span className={k.text}>
        <span className={k.name}>
          {name}
          {age ? <small>{age}</small> : null}
        </span>
        {when && (
          <span className={k.line}>
            <span className={k.dot} data-off={today ? undefined : ''} aria-hidden />
            <span>{when}</span>
          </span>
        )}
        {notes.length > 0 && (
          <span className={k.notes}>
            {notes.map(n => (
              <span key={n.text} data-testid={n.testId}>
                {n.text}
              </span>
            ))}
          </span>
        )}
      </span>
    </Link>
  );
}

export function WomanGrid({ children, few = false }: { children: ReactNode; few?: boolean }) {
  return (
    <ul className={`${k.slip} ${k.grid}`} data-few={few || undefined}>
      {children}
    </ul>
  );
}
