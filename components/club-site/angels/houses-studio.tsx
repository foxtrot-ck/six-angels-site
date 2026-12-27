'use client';
// The houses (/venues) as one studio: the grey ground is the map itself, only the lakes and faint borders drawn on it,
// and the women stand small at the town where they are that day (Matthew, 21 Dec 2026). The days along the bottom move
// each woman to the house she is at then (docs/HOUSES.md in the gateway repository: a shift says where, never her
// profile). A house opens in place, as her own cover does: the town's name behind the women, the chosen woman's words
// beside them. Below 900px there is no map (four of the towns stand too close together): one line per house on one
// screen, the women's heads on the lines, large enough to know a face, and an open house turns to the next with a swipe.
//
// A house nobody is at on the chosen day is not there at all; it comes back on a day when someone is. One whose roster
// could not be read stays, and says so. A day with nobody anywhere leads to the next day with someone.
//
// The towns are approximate places, never a flat. A woman without a full-length cut-out is a plain grey stand-in.
/* eslint-disable @next/next/no-img-element -- cut-outs behind the site password, as her stage */
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/instrument-serif/latin-ext-400-italic.css';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { cn } from '@/lib/utils';
import { useBackClose } from '../use-back-close';
import { groundAt, groundOf, halfGroup, isWide, LINE, lineOf, nameOnLine, onGround, standAtTown, standInHouse, standOnLine, type Size, type Stand } from './houses-layout';
import { StandIn } from '@/components/club-site/angels/stand-in';
import s from './houses-studio.module.css';

export interface StudioHouse {
  id: string;
  town: string;
  href: string;
  /** its place in the units of the drawn ground */
  at: { x: number; y: number };
  label: 'left' | 'right' | 'below';
  raised?: boolean;
}
export interface StudioWoman {
  id: string;
  name: string;
  href: string;
  /** her own line, when she wrote one */
  said?: string;
  /** her full-length cut-out; `borrowed`: a stand-in's until she has her own (clubs/six-angels/looks.ts) */
  figure?: { src: string; aiLabel?: string; borrowed?: boolean };
}
export interface StudioDay {
  date: string;
  /** "Today", "Tue" */
  short: string;
  /** the day of the month; none for today */
  num?: string;
  /** "3 in today" */
  sum: string;
  /** woman id → house id */
  at: Record<string, string>;
  /** house id → "3 in today"; none for a house with nobody in */
  counts: Record<string, string>;
  /** the houses on the page that day: those with someone in, and those whose roster could not be read */
  shown: string[];
}
export interface StudioWords {
  title: string;
  days: string;
  all: string;
  next: string;
  open: string;
  address: string;
  /** at a house whose roster could not be read */
  unread: string;
  note: string;
  /** whose map it is; only where the map is drawn */
  credit: string;
  /** per woman id */
  herPage: Record<string, string>;
  ownWords: Record<string, string>;
}

const PAD = 20;
const STILL: CSSProperties = { visibility: 'hidden' };

function useStageSize() {
  const ref = useRef<HTMLElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const css = getComputedStyle(el);
      const px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0;
      setSize({ width: el.clientWidth, height: el.clientHeight, top: px('--top'), bottom: px('--foot') });
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return { ref, size };
}

const feet = (p: Stand): CSSProperties => ({ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${(p.h / 600).toFixed(4)})`, zIndex: Math.round(p.y) });

export function HousesStudio({ houses, women, days, ground, words }: { houses: StudioHouse[]; women: StudioWoman[]; days: StudioDay[]; ground: string; words: StudioWords }) {
  const { ref, size } = useStageSize();
  const [dayIndex, setDay] = useState(0);
  const [openId, setOpen] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  /** the woman under the mouse in an open house: the others blur */
  const [focus, setFocus] = useState<string | null>(null);
  const backKey = useRef<HTMLButtonElement>(null);
  const townKeys = useRef(new Map<string, HTMLButtonElement>());
  const lastOpen = useRef<string | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const day = days[dayIndex] ?? days[0]!;
  const shown = houses.filter(h => day.shown.includes(h.id));
  const openAt = shown.findIndex(h => h.id === openId);
  const open = shown[openAt];
  const nextHouse = shown[(openAt + 1) % shown.length];
  /** nobody anywhere: the next day with someone */
  const nextDay = shown.length ? -1 : days.findIndex((d, i) => i > dayIndex && d.shown.length > 0);
  const wide = size ? isWide(size) : true;
  const inHouse = (id: string) => women.filter(w => day.at[w.id] === id);
  const here = open ? inHouse(open.id) : [];
  const her = here.find(w => w.id === chosen) ?? here[0];

  const show = (id: string | null) => {
    setOpen(id);
    setChosen(null);
    setHover(null);
    setFocus(null);
  };
  const close = useCallback(() => {
    setOpen(null);
    setFocus(null);
    setChosen(null);
  }, []);
  useBackClose(!!open, close);
  const pickDay = (i: number) => {
    // the open house has nobody in that day: back to all of them
    if (openId && !days[i]!.shown.includes(openId)) close();
    setDay(i);
  };

  // the keyboard follows: into the house, and back to the town it was opened from
  useEffect(() => {
    if (openId && !lastOpen.current) backKey.current?.focus({ preventScroll: true });
    if (!openId && lastOpen.current) townKeys.current.get(lastOpen.current)?.focus({ preventScroll: true });
    lastOpen.current = openId;
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    const step = (n: number) => {
      const ids = day.shown;
      setOpen(ids[(ids.indexOf(openId) + n + ids.length) % ids.length]!);
      setChosen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      // the language menu and the other pop-ups use the same keys
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof Element && e.target.closest('[role="menu"], [role="dialog"], input, textarea'))) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, day, close]);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const from = touch.current, t = e.changedTouches[0];
    touch.current = null;
    if (!open || !from || !t) return;
    const dx = t.clientX - from.x;
    if (Math.abs(dx) < 50 || Math.abs(dx) < 1.5 * Math.abs(t.clientY - from.y)) return;
    show(shown[(openAt + (dx < 0 ? 1 : -1) + shown.length) % shown.length]!.id);
  };

  // the map keeps its place whatever the day: every house counts for it, shown or not
  const plan = size && wide ? groundOf(size, houses.map(h => h.at)) : null;
  const view = plan && size && open ? groundAt(size, plan, open.at) : plan;

  // two women side by side in the same borrowed picture: the second is mirrored
  const mirrored = new Set<string>();
  for (const group of open ? [here] : shown.map(h => inHouse(h.id))) {
    group.forEach((w, j) => {
      const before = group[j - 1];
      if (w.figure?.borrowed && before && before.figure?.src === w.figure.src && !mirrored.has(before.id)) mirrored.add(w.id);
    });
  }

  /** where she stands now; a woman who is not in view keeps no place and fades where she was */
  const standOf = (w: StudioWoman): Stand | null => {
    if (!size) return null;
    if (open) {
      const j = here.indexOf(w);
      return j < 0 ? null : standInHouse(size, j, here.length);
    }
    const i = shown.findIndex(h => h.id === day.at[w.id]);
    if (i < 0) return null;
    const group = inHouse(shown[i]!.id);
    const j = group.indexOf(w);
    return plan ? standAtTown(size, onGround(plan, shown[i]!.at), j, group.length) : standOnLine(size, lineOf(size, i, shown.length), j, group.length, PAD);
  };

  const townStyle = (h: StudioHouse, i: number, n: number): CSSProperties => {
    if (!size) return STILL;
    if (!plan) {
      const line = lineOf(size, i, shown.length);
      return { top: line.top, height: line.height, '--names': `${nameOnLine(size, line, n, PAD)}px` } as CSSProperties;
    }
    const p = onGround(plan, h.at), half = halfGroup(size, n) + 10;
    const up = h.raised ? '-150%' : '-88%';
    if (h.label === 'right') return { transform: `translate(${p.x + half}px, ${p.y}px) translateY(${up})` };
    if (h.label === 'left') return { transform: `translate(${p.x - half}px, ${p.y}px) translate(-100%, ${up})` };
    return { transform: `translate(${p.x}px, ${p.y + 12}px) translateX(-50%)` };
  };

  const enter = (id: string | undefined) => ({
    onPointerMove: (e: { pointerType: string }) => {
      if (e.pointerType === 'mouse' && wide && !open && id && hover !== id) setHover(id);
    },
    onPointerLeave: () => setHover(null),
  });
  // several women whose pictures say the same: said once under them all, where one each would run together on a phone
  const sharedLabel = here.length > 1 && here.every(w => w.figure?.aiLabel === here[0]!.figure?.aiLabel) ? here[0]!.figure?.aiLabel : undefined;
  /** a woman under the mouse: on the map her whole house comes forward, in an open house she does, with her words */
  const over = (w: StudioWoman) => {
    if (!open) return enter(day.at[w.id]);
    return {
      onPointerMove: (e: { pointerType: string }) => {
        if (e.pointerType !== 'mouse' || focus === w.id || !here.includes(w)) return;
        setFocus(w.id);
        setChosen(w.id);
      },
      onPointerLeave: () => setFocus(null),
    };
  };
  const ai = women.find(w => w.figure?.aiLabel && day.at[w.id])?.figure?.aiLabel;

  return (
    <main
      ref={ref}
      className={s.studio}
      data-view={open ? 'house' : 'all'}
      data-sized={size ? '' : undefined}
      style={{ '--n': shown.length, '--line': `${LINE}px` } as CSSProperties}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      data-one-screen=""
      data-testid="houses-studio"
    >
      {view && (
        <svg className={s.ground} aria-hidden focusable="false">
          <g style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
            <use href={`${ground}#towns`} className={s.towns} />
            <use href={`${ground}#cantons`} className={s.cantons} />
            <use href={`${ground}#lakes`} className={s.lakes} />
          </g>
        </svg>
      )}

      <div className={s.title} inert={!!open}>
        <h1>{words.title}</h1>
        <p className={s.live} data-none={Object.keys(day.at).length ? undefined : ''} aria-live="polite">{day.sum}</p>
        {nextDay > 0 && (
          <button type="button" className={cn(s.link, s.later)} onClick={() => pickDay(nextDay)}>
            {days[nextDay]!.sum}
            <Arrow />
          </button>
        )}
      </div>

      <p className={s.big} style={{ '--chars': Math.max(6, open?.town.length ?? 6) } as CSSProperties} role="heading" aria-level={2} aria-hidden={!open}>
        {open?.town}
      </p>

      {size &&
        women.map((w, i) => (
          <Figure key={w.id} woman={w} look={i} mirrored={mirrored.has(w.id)} stand={standOf(w)} dimmed={!open && !!hover && day.at[w.id] !== hover} blurred={open ? here.some(x => x.id === focus) && focus !== w.id : !!hover && day.at[w.id] !== hover} onClick={() => (open ? setChosen(w.id) : show(day.at[w.id] ?? null))} {...over(w)} />
        ))}

      <ul className={s.houses} inert={!!open}>
        {shown.map((h, i) => {
          const group = inHouse(h.id);
          const p = plan && onGround(plan, h.at);
          return (
            <li key={h.id}>
              {p && !group.length && <span className={s.dot} style={{ transform: `translate(${p.x}px, ${p.y}px)` }} aria-hidden />}
              <button
                ref={el => {
                  if (el) townKeys.current.set(h.id, el);
                  else townKeys.current.delete(h.id);
                }}
                type="button"
                className={s.town}
                style={townStyle(h, i, group.length)}
                data-label={h.label}
                data-empty={group.length ? undefined : ''}
                data-hover={hover === h.id ? '' : undefined}
                onClick={() => show(h.id)}
                {...enter(h.id)}
              >
                <strong>{h.town}</strong>
                <small>{group.length ? group.map(w => w.name).join(', ') : words.unread}</small>
              </button>
            </li>
          );
        })}
      </ul>

      {open && size && (
        <>
          <button ref={backKey} type="button" className={s.back} data-own-back="" onClick={close}>
            <Arrow back />
            {words.all}
          </button>
          {here.map((w, j) => {
            const p = standInHouse(size, j, here.length);
            return (
              <button key={w.id} type="button" className={s.name} aria-pressed={w === her} style={{ transform: `translate(${p.x}px, ${p.y + 6}px) translateX(-50%)` }} onClick={() => setChosen(w.id)}>
                <span>{w.name}</span>
                {!sharedLabel && w.figure?.aiLabel && <small>{w.figure.aiLabel}</small>}
              </button>
            );
          })}
          {sharedLabel && (
            <p className={s.shared} style={{ top: standInHouse(size, 0, here.length).y + 40 }}>
              {sharedLabel}
            </p>
          )}
          <div className={cn(s.side, s.left)} aria-live="polite">
            {her ? (
              <>
                {her.said && <p className={s.said} data-long={her.said.length > 50 ? '' : undefined}>{her.said}</p>}
                {her.said && <p className={s.by}>{words.ownWords[her.id]}</p>}
                <Link href={her.href} className={s.link}>
                  {words.herPage[her.id]}
                  <Arrow />
                </Link>
              </>
            ) : (
              <p className={s.quiet}>{words.unread}</p>
            )}
          </div>
          <div className={cn(s.side, s.right)}>
            <p className={s.live} data-none={here.length ? undefined : ''}>{day.counts[open.id] ?? words.unread}</p>
            <p className={s.quiet}>{words.address}</p>
            <Link href={open.href} className={s.link}>
              {words.open}
              <Arrow />
            </Link>
          </div>
          {/* on a phone the column at the right is not there: its link stands beside Next */}
          <Link href={open.href} className={cn(s.link, s.toHouse)}>
            {words.open}
          </Link>
          {nextHouse && nextHouse !== open && (
            <button type="button" className={s.next} onClick={() => show(nextHouse.id)}>
              <span>{words.next}</span> {nextHouse.town}
            </button>
          )}
        </>
      )}

      <p className={s.note}>
        {[words.note, wide && `${words.credit}.`, ai].filter(Boolean).join(' ')}
      </p>

      <div className={s.days} role="group" aria-label={words.days} style={{ '--of': days.length, '--day': dayIndex } as CSSProperties}>
        <span className={s.pill} aria-hidden />
        {days.map((d, i) => (
          <button key={d.date} type="button" aria-pressed={i === dayIndex} onClick={() => pickDay(i)}>
            {d.short}
            {d.num && <small> {d.num}</small>}
          </button>
        ))}
      </div>
    </main>
  );
}

/** one woman, the same element on the map, on a line and in the house, so she walks from one to the other */
function Figure({ woman, look, mirrored, stand, dimmed, blurred, ...on }: { woman: StudioWoman; look: number; mirrored: boolean; stand: Stand | null; dimmed: boolean; blurred: boolean; onClick: () => void; onPointerMove: (e: { pointerType: string }) => void; onPointerLeave: () => void }) {
  // out of view she keeps her last place, and fades there
  const [last, setLast] = useState<Stand | null>(stand);
  if (stand && (!last || last.x !== stand.x || last.y !== stand.y || last.h !== stand.h || last.head !== stand.head)) setLast(stand);
  const at = stand ?? last;
  return (
    <div className={s.figure} style={at ? feet(at) : STILL} data-off={stand ? undefined : ''} data-dimmed={dimmed ? '' : undefined} data-blurred={blurred ? '' : undefined} data-head={at?.head ? '' : undefined} aria-hidden {...on}>
      {woman.figure ? <img src={woman.figure.src} data-mirrored={mirrored ? '' : undefined} alt="" decoding="async" draggable={false} /> : <StandIn look={look} />}
    </div>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={back ? 'M13 8H3M7 4 3 8l4 4' : 'M3 8h10M9 4l4 4-4 4'} />
    </svg>
  );
}
