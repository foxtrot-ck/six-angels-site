'use client';

// The quiz: cards with a statement ("true or false?") or a scene ("would you?") on the front and two answers. Picking
// one turns the card over: whether you were right, the verdict, why, and the source. Every control is a button; the
// face that is turned away is inert, and focus moves to the face that shows. The texts arrive already in the page
// language.
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import s from './guide.module.css';

export interface QuizCardText {
  id: string;
  /** "True or false?" / "Would you?" */
  kind: string;
  prompt: string;
  yes: string;
  no: string;
  answer: boolean;
  verdict: string;
  why: string;
  source: { name: string; url: string };
}

interface QuizWords {
  card: string;
  right: string;
  wrong: string;
  again: string;
  /** "{right} of {done} right" */
  score: string;
  /** "{n} to go" */
  left: string;
  reset: string;
  source: string;
  scores: { all: string; most: string; few: string };
}

const put = (t: string, vars: Record<string, number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

function Card({ card, n, words, pick, onPick }: { card: QuizCardText; n: number; words: QuizWords; pick: boolean | undefined; onPick: (v: boolean | undefined) => void }) {
  const back = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const turned = pick !== undefined;
  const right = pick === card.answer;
  const num = String(n).padStart(2, '0');
  const answer = (v: boolean) => {
    onPick(v);
    // after the turn has begun: the back is no longer inert
    requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
  };
  const again = () => {
    onPick(undefined);
    requestAnimationFrame(() => first.current?.focus({ preventScroll: true }));
  };
  return (
    <li className={cn(s.card, turned && s.cardTurned)}>
      <div className={s.cardTurn}>
        <div className={cn(s.face, s.front)} inert={turned}>
          <p className={s.cardLabel}>
            {words.card} {num} · {card.kind}
          </p>
          <p className={s.cardPrompt} id={`quiz-${card.id}`}>
            {card.prompt}
          </p>
          <div className={s.answers} role="group" aria-labelledby={`quiz-${card.id}`}>
            <button ref={first} type="button" className={s.answer} onClick={() => answer(true)}>
              {card.yes}
            </button>
            <button type="button" className={s.answer} onClick={() => answer(false)}>
              {card.no}
            </button>
          </div>
        </div>
        <div ref={back} className={cn(s.face, s.back)} inert={!turned} tabIndex={-1} role="group" aria-label={`${words.card} ${num}`}>
          <p className={s.cardLabel}>
            <span className={cn(s.stamp, turned && (right ? s.stampRight : s.stampWrong))}>{turned ? (right ? words.right : words.wrong) : ''}</span>
            <span>
              {words.card} {num}
            </span>
          </p>
          <p className={s.verdict}>{card.verdict}</p>
          <p className={s.why}>{card.why}</p>
          <p className={s.cardFoot}>
            <a href={card.source.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
              {words.source}: {card.source.name} <span aria-hidden>↗</span>
            </a>
            <button type="button" className={s.again} onClick={again}>
              {words.again}
            </button>
          </p>
        </div>
      </div>
    </li>
  );
}

export function GuideQuiz({ cards, words }: { cards: QuizCardText[]; words: QuizWords }) {
  const [picks, setPicks] = useState<Record<string, boolean | undefined>>({});
  const list = useRef<HTMLOListElement>(null);
  const reset = () => {
    setPicks({});
    // the button goes with the score; the first card takes the focus, once it is turned back and no longer inert
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>('button')?.focus());
  };
  const done = cards.filter(c => picks[c.id] !== undefined);
  const right = done.filter(c => picks[c.id] === c.answer).length;
  const all = done.length === cards.length;
  const verdict = right === cards.length ? words.scores.all : right >= cards.length * 0.6 ? words.scores.most : words.scores.few;
  return (
    <div className={s.quiz}>
      <ol ref={list} className={s.cards}>
        {cards.map((card, i) => (
          <Card key={card.id} card={card} n={i + 1} words={words} pick={picks[card.id]} onPick={v => setPicks(p => ({ ...p, [card.id]: v }))} />
        ))}
      </ol>
      <div className={cn(s.score, done.length > 0 && s.scoreOn)} role="status">
        <span className={s.scoreNum}>{put(words.score, { right, done: done.length })}</span>
        <span className={s.scoreText}>{all ? verdict : put(words.left, { n: cards.length - done.length })}</span>
        {done.length > 0 && (
          <button type="button" className={s.again} onClick={reset}>
            {words.reset}
          </button>
        )}
      </div>
    </div>
  );
}
