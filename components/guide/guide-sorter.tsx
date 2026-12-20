'use client';

// The flag sorter: one thing you might notice at a time; call it a green flag or a red one. The card answers
// (right or not, and why, with its source), then the next one comes. At the end, the count. The whole list is also on
// the page as plain text (guide-page.tsx), for anyone who would rather read than play.
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import s from './guide.module.css';

export interface FlagText {
  id: string;
  flag: 'green' | 'red';
  text: string;
  why: string;
  source?: { name: string; url: string };
}

interface SorterWords {
  green: string;
  red: string;
  right: string;
  wrong: string;
  next: string;
  /** "{i} of {n}" */
  flagOf: string;
  /** "{right} of {n} sorted right." */
  flagsDone: string;
  reset: string;
  source: string;
}

const put = (t: string, vars: Record<string, number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

export function GuideSorter({ cards, words }: { cards: FlagText[]; words: SorterWords }) {
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<'green' | 'red' | null>(null);
  const [right, setRight] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const green = useRef<HTMLButtonElement>(null);
  const card = cards[at];

  const choose = (flag: 'green' | 'red') => {
    if (!card || pick) return;
    setPick(flag);
    if (flag === card.flag) setRight(r => r + 1);
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  };
  const go = () => {
    setPick(null);
    setAt(a => a + 1);
    requestAnimationFrame(() => green.current?.focus({ preventScroll: true }));
  };
  const reset = () => {
    setPick(null);
    setRight(0);
    setAt(0);
    requestAnimationFrame(() => green.current?.focus({ preventScroll: true }));
  };

  if (!card) {
    return (
      <div className={s.sorter}>
        <div className={cn(s.flagCard, s.flagDone)} role="status">
          <p className={s.flagCount}>{put(words.flagsDone, { right, n: cards.length })}</p>
          <button ref={green} type="button" className={s.flagNext} onClick={reset}>
            {words.reset}
          </button>
        </div>
      </div>
    );
  }

  const ok = pick === card.flag;
  return (
    <div className={s.sorter}>
      <p className={s.flagCount} aria-hidden>
        {put(words.flagOf, { i: at + 1, n: cards.length })}
      </p>
      <div key={card.id} className={cn(s.flagCard, pick && (card.flag === 'green' ? s.flagGreen : s.flagRed))}>
        <p className={s.flagText} id="flag-text">
          {card.text}
        </p>
        <div className={s.flagAnswer} aria-live="polite">
          {pick && (
            <>
              <p className={s.flagVerdict}>
                <span className={cn(s.stamp, ok ? s.stampRight : s.stampWrong)}>{ok ? words.right : words.wrong}</span>
                {card.flag === 'green' ? words.green : words.red}
              </p>
              <p className={s.why}>{card.why}</p>
              {card.source && (
                <a href={card.source.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
                  {words.source}: {card.source.name} <span aria-hidden>↗</span>
                </a>
              )}
            </>
          )}
        </div>
      </div>
      {pick ? (
        <div className={s.flagButtons}>
          <button ref={next} type="button" className={s.flagNext} onClick={go}>
            {words.next} <span aria-hidden>→</span>
          </button>
        </div>
      ) : (
        <div className={s.flagButtons} role="group" aria-labelledby="flag-text">
          <button ref={green} type="button" className={cn(s.flagBtn, s.flagBtnGreen)} onClick={() => choose('green')}>
            <span className={s.flagDot} aria-hidden />
            {words.green}
          </button>
          <button type="button" className={cn(s.flagBtn, s.flagBtnRed)} onClick={() => choose('red')}>
            <span className={s.flagDot} aria-hidden />
            {words.red}
          </button>
        </div>
      )}
    </div>
  );
}
