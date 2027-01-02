'use client';

// A chapter's quiz: the cards of /why-us, one per question with two big answers, dealt onto a pile. A few are dealt by
// scrolling, as there; a long quiz would make the page endless, so its pile is dealt with the two arrows or a swipe.
// Picking an answer locks the card, stamps it RIGHT or NOPE, marks the correct answer and shows the verdict, the why
// and the source, announced through the card's live region. The chapter's score stands beside the pile, on phones
// under it. Scoring: lib/guide/quiz-score.ts (the rules of Maxim's quiz); state: ./store.ts (this browser only).
import { useRef, useState, type FocusEvent, type TouchEvent } from 'react';
import type { CGQuestion } from '@/lib/guide/company';
import { fill, isRight, scoreOf } from '@/lib/guide/quiz-score';
import s from './guide.module.css';
import { clearPicks, pick, useGuideState } from './store';

export interface QuizWords {
  question: string;
  right: string;
  wrong: string;
  answerWas: string;
  score: string;
  left: string;
  retry: string;
  source: string;
  next: string;
  previous: string;
  scores: { all: string; most: string; few: string };
}

/** more questions than this are dealt by hand */
const MOST_BY_SCROLL = 6;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

function Card({ q, n, chapter, words, chosen, waiting, inert }: { q: CGQuestion; n: number; chapter: string; words: QuizWords; chosen: string | undefined; /** not dealt yet */ waiting?: boolean; /** not dealt yet, or under another card */ inert?: boolean }) {
  const answered = q.options.some(o => o.id === chosen);
  const right = answered && isRight(q, chosen);
  const correct = q.options.find(o => o.correct)!;
  const promptId = `q-${q.id}`;
  return (
    <li className={cx(s.qCard, answered && (right ? s.qRight : s.qWrong), waiting && s.qWaiting)} inert={inert}>
      <p className={s.qMeta}>
        <span className={s.srOnly}>
          {words.question} {chapter}.{String(n).padStart(2, '0')}
        </span>
        <span aria-hidden className={s.qNum}>
          {n}
        </span>
        <span>{q.kind}</span>
      </p>
      <p className={s.qPrompt} id={promptId}>
        {q.prompt}
      </p>
      <div className={s.qOptions} role="group" aria-labelledby={promptId}>
        {q.options.map(o => {
          const mine = o.id === chosen;
          return (
            <button
              key={o.id}
              type="button"
              className={cx(s.qOption, answered && o.correct && s.qOptionCorrect, mine && s.qOptionMine, o.id === 'green' && s.qGreen, o.id === 'red' && s.qRed)}
              aria-pressed={answered ? mine : undefined}
              aria-disabled={answered || undefined}
              onClick={() => {
                if (!answered) pick(q.id, o.id);
              }}
            >
              <span aria-hidden className={s.qMark}>
                {answered && o.correct ? '✓' : answered && mine ? '✕' : ''}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
      <div className={s.qFeedback} aria-live="polite">
        {answered && (
          <>
            <span className={cx(s.stamp, right ? s.stampRight : s.stampWrong)}>{right ? words.right : words.wrong}</span>
            {!right && <span className={s.srOnly}>{fill(words.answerWas, { answer: correct.label })}</span>}
            <p className={s.qVerdict}>{q.verdict}</p>
            <p className={s.qWhy}>{q.why}</p>
            {q.source.url && (
              <a href={q.source.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
                {words.source}: {q.source.name} <span aria-hidden>↗</span>
              </a>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export function ChapterQuiz({ chapter, title, intro, questions, words }: { chapter: string; title: string; intro: string; questions: CGQuestion[]; words: QuizWords }) {
  const { picks } = useGuideState();
  const score = scoreOf(questions, picks);
  const list = useRef<HTMLOListElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [at, setAt] = useState(0);
  const last = questions.length - 1;
  const byHand = questions.length > MOST_BY_SCROLL;
  const turn = (by: 1 | -1) => setAt(now => Math.min(last, Math.max(0, now + by)));
  // in a pile dealt by scrolling, a card reached with the keyboard may lie under later ones: scroll back to where it is on top
  const uncover = (e: FocusEvent<HTMLOListElement>) => {
    const el = list.current;
    const cards = [...(el?.children ?? [])] as HTMLElement[];
    const i = cards.findIndex(c => c.contains(e.target));
    if (!el || i < 0 || !e.target.matches(':focus-visible')) return;
    const { position, top } = getComputedStyle(cards[i]!);
    if (position !== 'sticky') return;
    const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
    const before = cards.slice(0, i).reduce((sum, c) => sum + c.offsetHeight + gap, 0);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + before - parseFloat(top), behavior: 'instant' });
  };
  const swiped = (e: TouchEvent) => {
    const from = touch.current;
    const to = e.changedTouches[0];
    touch.current = null;
    if (!from || !to) return;
    const x = to.clientX - from.x;
    if (Math.abs(x) > 48 && Math.abs(x) > 2 * Math.abs(to.clientY - from.y)) turn(x < 0 ? 1 : -1);
  };
  return (
    <div className={s.quiz}>
      <div className={s.quizHead}>
        <h3 className={s.quizTitle}>{title}</h3>
        <p className={s.quizIntro}>{intro}</p>
      </div>
      <ol
        ref={list}
        className={cx(s.qList, byHand ? s.qDeck : questions.length > 1 && s.qPile)}
        onFocus={byHand ? undefined : uncover}
        onTouchStart={byHand ? e => void (touch.current = e.touches.length === 1 ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : null) : undefined}
        onTouchEnd={byHand ? swiped : undefined}
      >
        {questions.map((q, i) => (
          <Card key={q.id} q={q} n={i + 1} chapter={chapter} words={words} chosen={picks[q.id]} waiting={byHand && i > at} inert={byHand && i !== at} />
        ))}
      </ol>
      {byHand && (
        <div className={s.qTurn}>
          <button type="button" className={s.qArrow} aria-label={words.previous} disabled={at === 0} onClick={() => turn(-1)}>
            <span aria-hidden>←</span>
          </button>
          <span className={s.qAt} aria-hidden>
            {at + 1}/{questions.length}
          </span>
          <button type="button" className={s.qArrow} aria-label={words.next} disabled={at === last} onClick={() => turn(1)}>
            <span aria-hidden>→</span>
          </button>
        </div>
      )}
      <div className={cx(s.qScore, score.done > 0 && s.qScoreOn)} role="status">
        <span className={s.qScoreNum}>{fill(words.score, { right: score.right, done: score.done })}</span>
        <span className={s.qScoreText}>{score.verdict ? words.scores[score.verdict] : fill(words.left, { n: score.total - score.done })}</span>
        {score.done > 0 && (
          <button
            type="button"
            className={s.qAgain}
            onClick={() => {
              clearPicks(questions.map(q => q.id));
              setAt(0);
            }}
          >
            {words.retry}
          </button>
        )}
      </div>
    </div>
  );
}
