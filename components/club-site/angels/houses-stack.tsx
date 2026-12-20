'use client';
// The houses on a phone (6 Angels, /houses under 768px): the fold-stack of Construct Design's "Almanac" screen
// (https://www.tobiadonadon.com/projects/construct/design?block=almanac), made the club's. One tall card per house,
// each a shade of the scheme that is on, lying over each other like folders in a drawer; the open one is the page's
// one colour, an orange with a dark pool in its middle. The
// town in the corner, and as its one drawing the women who are there today, printed in dots and turning from one to
// the next (house-faces.tsx); a house with nobody in shows the number, set in round dots. Tap a card and it
// opens on a spring (the number rises, its line and the way into the house come in) while the others tuck to make
// room; tap it again and the stack settles. Its motion is tuned by hand: leave the curves.
//
// Left out on purpose: the screen's sounds and its playing by itself (this is a page someone reads, not a demo),
// and its voice bar. From 768px up the houses stay the photo cards beside the map (app-houses.tsx).
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useState, type CSSProperties } from 'react';
import { ChevronIcon } from './app-icons';
import { HouseFaces, type HouseFace } from './house-faces';
import { HOUSE_ACCENT, HOUSE_GREY } from './house-inks';
import s from './houses-stack.module.css';

export interface StackHouse {
  id: string;
  town: string;
  href: string;
  /** women in today at this house */
  count: number;
  /** "3 in today", or who receives here, or that the club has still to confirm it */
  line: string;
  /** open or closed now, when hours are known */
  note?: string;
  chips: string[];
  /** the women who are here today (her name, her cover photo): the card prints them, one after the other */
  faces: HouseFace[];
}

/* ---------------------------------------------------------------- the stack
   Where each card's top edge sits. The cards share one room; an open card takes OPEN px of it and the rest split
   what is left, so the stack never changes height and nothing below it moves. */
const STRIP = 84;
const OPEN = 262;
export function stackTops(n: number, open: number | null): number[] {
  const room = n * STRIP;
  const out: number[] = [];
  let y = 0;
  for (let i = 0; i < n; i++) {
    out.push(y);
    y += open === null ? STRIP : i === open ? OPEN : (room - OPEN) / (n - 1);
  }
  return out;
}

/* ---------------------------------------------------------------- dot digits
   Every glyph is a 6×9 grid of round dots; a dot that is off is a faint ring, a dot that is on is filled. Each dot
   waits a little longer the further it is from the top left, so the number arrives as a wave when the card opens. */
const FONT: Record<string, string[]> = {
  '0': ['.####.', '#....#', '#....#', '#....#', '#....#', '#....#', '#....#', '#....#', '.####.'],
  '1': ['...#..', '..##..', '...#..', '...#..', '...#..', '...#..', '...#..', '...#..', '.#####'],
  '2': ['.####.', '#....#', '.....#', '.....#', '....#.', '...#..', '..#...', '.#....', '######'],
  '3': ['.####.', '#....#', '.....#', '.....#', '..###.', '.....#', '.....#', '#....#', '.####.'],
  '4': ['....#.', '...##.', '..#.#.', '.#..#.', '#...#.', '######', '....#.', '....#.', '....#.'],
  '5': ['######', '#.....', '#.....', '#####.', '.....#', '.....#', '.....#', '#....#', '.####.'],
  '6': ['..###.', '.#....', '#.....', '#.....', '#####.', '#....#', '#....#', '#....#', '.####.'],
  '7': ['######', '.....#', '.....#', '....#.', '....#.', '...#..', '...#..', '..#...', '..#...'],
  '8': ['.####.', '#....#', '#....#', '#....#', '.####.', '#....#', '#....#', '#....#', '.####.'],
  '9': ['.####.', '#....#', '#....#', '#....#', '.#####', '.....#', '.....#', '....#.', '.###..'],
};
function Dots({ text, lit }: { text: string; lit: boolean }) {
  return (
    <span className={s.dots} aria-hidden>
      {text.split('').map((ch, g) => {
        const rows = FONT[ch] ?? FONT['0']!;
        return (
          <span key={g} className={s.glyph}>
            {rows.map((row, r) => row.split('').map((bit, c) => <i key={`${r}-${c}`} data-on={lit && bit === '#'} style={{ transitionDelay: `${g * 80 + (r + c) * 22}ms` }} />))}
          </span>
        );
      })}
    </span>
  );
}

/** one card: its print turns through the women who are here; open, it names the one it shows */
function Card({ h, i, on, y, light, toggle, words }: { h: StackHouse; i: number; on: boolean; y: number; light: boolean; toggle: () => void; words: { open: string; today: string } }) {
  const [face, setFace] = useState(0);
  const who = h.faces[face]?.name;
  return (
    <li className={s.card} data-open={on} data-print={h.faces.length ? '' : undefined} style={{ transform: `translate3d(0, ${y.toFixed(1)}px, 0)`, zIndex: i + 1 } as CSSProperties}>
      {h.faces.length > 0 && (
        <>
          <HouseFaces className={s.print} faces={h.faces} ink={on ? HOUSE_ACCENT : light ? HOUSE_GREY.light : HOUSE_GREY.dark} paper={light && !on} delay={i * 280} onFace={setFace} />
          <span className={s.shade} aria-hidden />
        </>
      )}
      {/* the whole card is the button; the way into the house lies over it */}
      <button type="button" className={s.hit} aria-expanded={on} aria-controls={`house-stack-${h.id}`} onClick={toggle}>
        <span className={s.name}>{h.town}</span>
        <span className={s.tally}>
          {h.count > 0 && <span className={s.live} aria-hidden />}
          <span className={s.sr}>{h.line}</span>
          {h.count > 0 && <span aria-hidden>{h.count}</span>}
          <ChevronIcon size={18} className={s.chev} />
        </span>
      </button>
      <div id={`house-stack-${h.id}`} className={s.body} inert={!on}>
        <p className={s.sub}>
          {h.line}
          {h.note ? ` · ${h.note}` : ''}
        </p>
        {h.faces.length ? (
          <p className={s.who}>
            <small>{words.today}</small>
            <span key={who}>{who}</span>
          </p>
        ) : (
          <p className={s.figure}>
            <Dots text={String(h.count)} lit={on} />
            <span className={s.unit}>{words.today}</span>
          </p>
        )}
        <div className={s.foot}>
          <span className={s.chips}>
            {h.chips.map(c => (
              <span key={c} className={s.chip}>
                {c}
              </span>
            ))}
          </span>
          <Link href={h.href} className={s.go}>
            {words.open}
            <ChevronIcon size={16} />
          </Link>
        </div>
      </div>
    </li>
  );
}

export function HousesStack({ houses, words }: { houses: StackHouse[]; words: { open: string; today: string } }) {
  const [open, setOpen] = useState<number | null>(null);
  const y = stackTops(houses.length, open);
  // the cards at rest take the scheme that is on (dark until the page knows)
  const light = useTheme().resolvedTheme === 'light';
  return (
    <ul className={s.stack} style={{ height: houses.length * STRIP }} data-testid="houses-stack">
      {houses.map((h, i) => (
        <Card key={h.id} h={h} i={i} on={open === i} y={y[i]!} light={light} toggle={() => setOpen(open === i ? null : i)} words={words} />
      ))}
      <li className={s.grain} aria-hidden />
    </ul>
  );
}
