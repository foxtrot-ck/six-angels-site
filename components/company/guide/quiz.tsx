'use client';

// A chapter's quiz: one card per question, two big answers. Picking one locks the card, stamps it RIGHT or NOPE,
// marks the correct answer and shows the verdict, the why and the source, announced through the card's live region.
// The chapter's score sits under the cards. Scoring: lib/guide/quiz-score.ts (the rules of Maxim's quiz); state:
// ./store.ts (this browser only).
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
  scores: { all: string; most: string; few: string };
}

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

function Card({ q, n, chapter, words, chosen }: { q: CGQuestion; n: number; chapter: string; words: QuizWords; chosen: string | undefined }) {
  const answered = q.options.some(o => o.id === chosen);
  const right = answered && isRight(q, chosen);
  const correct = q.options.find(o => o.correct)!;
  const promptId = `q-${q.id}`;
  return (
    <li className={cx(s.qCard, answered && (right ? s.qRight : s.qWrong))}>
      <p className={s.qMeta}>
        <span>
          {words.question} {chapter}.{String(n).padStart(2, '0')}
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
  return (
    <div className={s.quiz}>
      <div className={s.quizHead}>
        <h3 className={s.quizTitle}>{title}</h3>
        <p className={s.quizIntro}>{intro}</p>
      </div>
      <ol className={s.qList}>
        {questions.map((q, i) => (
          <Card key={q.id} q={q} n={i + 1} chapter={chapter} words={words} chosen={picks[q.id]} />
        ))}
      </ol>
      <div className={cx(s.qScore, score.done > 0 && s.qScoreOn)} role="status">
        <span className={s.qScoreNum}>{fill(words.score, { right: score.right, done: score.done })}</span>
        <span className={s.qScoreText}>{score.verdict ? words.scores[score.verdict] : fill(words.left, { n: score.total - score.done })}</span>
        {score.done > 0 && (
          <button type="button" className={s.qAgain} onClick={() => clearPicks(questions.map(q => q.id))}>
            {words.retry}
          </button>
        )}
      </div>
    </div>
  );
}
