'use client';
/* eslint-disable @next/next/no-img-element -- example pictures from the club's own art folder, as on the prototype */
// The try-out of the stage's parts on two other pages (/prototype?v=kit): the women grid and "How it works", so the look
// of her page can be judged away from it before any live page changes. Three switches float at the bottom, as the tabs
// she stands on: which page, which ground (the studio sweep, flat studio grey, black), and on the grid which card (her
// name under a square photo, the photo as a print, her name on the photo). The choices are kept in the address
// (?ground=…&card=…&page=…) so a view can be shared. Everything shown is an invented example.
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/instrument-serif/latin-ext-400-italic.css';
import { useId, useState, type CSSProperties } from 'react';
import k from './kit.module.css';

export interface TryGirl {
  name: string;
  age: number;
  photo: string;
  /** her roster line, short ("Today", "Next in: Fri") */
  when: string;
  today: boolean;
  town: string;
  href: string;
}
interface Step {
  title: string;
  text: string;
}
export interface TryWords {
  notice: string;
  women: string;
  how: string;
  kicker: string;
  lead: string;
  today: string;
  all: string;
  ai: string;
  guestTab: string;
  herTab: string;
  guest: Step[];
  her: Step[];
  practicalTitle: string;
  steps: Step[];
  guarantees: Step[];
  discretionTitle: string;
  discretion: string[];
  faqTitle: string;
  faq: { q: string; a: string[] }[];
  write: string;
  call: string;
}

const GROUNDS = ['studio', 'flat', 'black'] as const;
const GROUND_NAMES = { studio: 'Studio', flat: 'Flat grey', black: 'Black' } as const;
const CARDS = ['under', 'print', 'on'] as const;
const CARD_NAMES = { under: 'Name under', print: 'Print', on: 'Name on photo' } as const;
const PAGES = ['women', 'how'] as const;

function Seg<T extends string>({ label, items, names, value, onPick }: { label: string; items: readonly T[]; names: Record<T, string>; value: T; onPick: (v: T) => void }) {
  return (
    <div className={k.seg} role="group" aria-label={label} style={{ ['--n' as string]: items.length, ['--i' as string]: items.indexOf(value) } as CSSProperties}>
      <i aria-hidden />
      {items.map(it => (
        <button key={it} type="button" aria-pressed={it === value} onClick={() => onPick(it)}>
          {names[it]}
        </button>
      ))}
    </div>
  );
}

function Answers({ items }: { items: { q: string; a: string[] }[] }) {
  const base = useId();
  const [open, setOpen] = useState(0);
  return (
    <div className={k.answers}>
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.q} className={k.answer} data-on={on ? '' : undefined}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`${base}-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                <span>{it.q}</span>
                <span className={k.plus} aria-hidden />
              </button>
            </h3>
            <div id={`${base}-${i}`} className={k.fold} inert={!on}>
              <div>
                {it.a.map(p => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const pick = <T extends string>(all: readonly T[], v: string | undefined, d: T): T => (all as readonly string[]).includes(v ?? '') ? (v as T) : d;

export function KitTryout({ girls, w, write, call, start }: { girls: TryGirl[]; w: TryWords; write: string | null; call: string | null; start: { ground?: string; card?: string; page?: string } }) {
  const [ground, setGround] = useState(pick(GROUNDS, start.ground, 'studio'));
  const [card, setCard] = useState(pick(CARDS, start.card, 'under'));
  const [page, setPage] = useState(pick(PAGES, start.page, 'women'));
  const [filter, setFilter] = useState('all');
  const [side, setSide] = useState<'guest' | 'her'>('guest');

  const keep = (key: string, value: string) => {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set(key, value);
      window.history.replaceState(null, '', u);
    } catch {}
  };
  const towns = [...new Set(girls.map(g => g.town))];
  const chips = [
    { id: 'today', label: w.today, count: girls.filter(g => g.today).length, dot: true },
    { id: 'all', label: w.all, count: girls.length, dot: false },
    ...towns.map(t => ({ id: t, label: t, count: girls.filter(g => g.town === t).length, dot: false })),
  ];
  const shown = girls.filter(g => (filter === 'all' ? true : filter === 'today' ? g.today : g.town === filter));

  return (
    <main className={k.page} data-ground={ground} data-kit="">
      <p className={k.notice}>{w.notice}</p>

      {page === 'women' ? (
        <>
          <header className={k.head}>
            <p className={k.kicker}>{w.kicker}</p>
            <h1 className={k.title}>{w.women}</h1>
          </header>
          <div className={k.chips} role="group" aria-label={w.women}>
            {chips.map(c => (
              <button key={c.id} type="button" className={k.chip} aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>
                {c.dot && c.count > 0 && <span className={k.dot} aria-hidden />}
                {c.label} <small>{c.count}</small>
              </button>
            ))}
          </div>
          <ul className={k.grid} data-card={card}>
            {shown.map((g, i) => (
              <li key={g.name}>
                <a href={g.href} className={k.card}>
                  <span className={k.photo}>
                    <img src={g.photo} alt="" loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
                    <span className={k.ai}>{w.ai}</span>
                  </span>
                  <span className={k.text}>
                    <span className={k.name}>
                      {g.name}
                      <small>{g.age}</small>
                    </span>
                    <span className={k.line}>
                      {g.today && <span className={k.dot} aria-hidden />}
                      {g.when} · {g.town}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <header className={k.head}>
            <p className={k.kicker}>{w.kicker}</p>
            <h1 className={k.title}>{w.how}</h1>
          </header>
          <p className={k.statement}>{w.lead}</p>

          <section className={k.section}>
            <div className={k.chips} role="group" aria-label={`${w.guestTab} / ${w.herTab}`}>
              <button type="button" className={k.chip} aria-pressed={side === 'guest'} onClick={() => setSide('guest')}>
                {w.guestTab}
              </button>
              <button type="button" className={k.chip} aria-pressed={side === 'her'} onClick={() => setSide('her')}>
                {w.herTab}
              </button>
            </div>
            {/* her side of the visit is in her voice: the serif */}
            <ol className={k.steps} data-her={side === 'her' ? '' : undefined} key={side}>
              {(side === 'guest' ? w.guest : w.her).map(s => (
                <li key={s.title}>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${k.section} ${k.cols}`}>
            <div>
              <p className={k.kicker}>{w.practicalTitle}</p>
              <ol className={k.steps}>
                {w.steps.map(s => (
                  <li key={s.title}>
                    <div>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {(write || call) && (
                <div className={k.actions}>
                  {write && (
                    <a href={write} className={k.btn} data-kind="write">
                      {w.write}
                    </a>
                  )}
                  {call && (
                    <a href={call} className={k.btn}>
                      {w.call}
                    </a>
                  )}
                </div>
              )}
            </div>
            <div>
              <p className={k.kicker}>{w.discretionTitle}</p>
              <ul className={k.rows}>
                {w.discretion.map(d => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className={`${k.section} ${k.cols}`}>
            <ul className={k.rows}>
              {w.guarantees.map(g => (
                <li key={g.title}>
                  {g.title}
                  <small>{g.text}</small>
                </li>
              ))}
            </ul>
            <div>
              <p className={k.kicker}>{w.faqTitle}</p>
              <Answers items={w.faq} />
            </div>
          </section>
        </>
      )}

      <div className={k.bar}>
        <Seg label="Page" items={PAGES} names={{ women: w.women, how: w.how }} value={page} onPick={v => (setPage(v), keep('page', v), window.scrollTo({ top: 0 }))} />
        <Seg label="Ground" items={GROUNDS} names={GROUND_NAMES} value={ground} onPick={v => (setGround(v), keep('ground', v))} />
        {page === 'women' && <Seg label="Card" items={CARDS} names={CARD_NAMES} value={card} onPick={v => (setCard(v), keep('card', v))} />}
      </div>
    </main>
  );
}
