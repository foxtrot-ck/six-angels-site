'use client';

// The guide's small client islands besides the quiz: the country scope and switch, the chapter index (sticky on
// desktop) with its quiz progress, the phone's progress bar, "copy link to this chapter" and the final score. All
// share ./store.ts. Everything they show is also plain text in the page, so it reads without script.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { fill, scoreOf, type Scorable } from '@/lib/guide/quiz-score';
import s from './guide.module.css';
import { clearPicks, setCountry, useGuideState, type GuideCountry } from './store';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** wraps the chapters: entries of other countries are hidden by CSS (data-country) */
export function CountryScope({ children, className }: { children: ReactNode; className?: string }) {
  const { country } = useGuideState();
  return (
    <div className={className} data-country={country}>
      {children}
    </div>
  );
}

export function CountrySwitch({ label, countries }: { label: string; countries: { id: GuideCountry; name: string }[] }) {
  const { country } = useGuideState();
  return (
    <div className={s.switch} role="group" aria-label={label}>
      <span className={s.switchLabel} aria-hidden>
        {label}
      </span>
      {countries.map(c => (
        <button key={c.id} type="button" className={s.switchBtn} aria-pressed={country === c.id} onClick={() => setCountry(c.id)}>
          <span aria-hidden>{c.id.toUpperCase()}</span>
          <span className={s.switchName}>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

export interface IndexChapter {
  id: string;
  num: string;
  label: string;
  questions: Scorable[];
}

/** the chapter whose top passed the upper third of the screen last */
function useActive(chapterIds: string[]): string {
  const key = chapterIds.join('|');
  const [active, setActive] = useState(chapterIds[0] ?? '');
  useEffect(() => {
    const ids = key.split('|');
    const els = ids.map(id => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.33;
      let current = ids[0] ?? '';
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key]);
  return active;
}

export function GuideIndex({ chapters, label, progress, overall }: { chapters: IndexChapter[]; label: string; progress: string; overall: string }) {
  const { picks } = useGuideState();
  const active = useActive(chapters.map(c => c.id));
  const all = scoreOf(
    chapters.flatMap(c => c.questions),
    picks,
  );
  return (
    <nav aria-label={label} className={s.index}>
      <div className={s.indexInner}>
        <p className={s.indexLabel}>{label}</p>
        <ol className={s.indexList}>
          {chapters.map(c => {
            const sc = scoreOf(c.questions, picks);
            return (
              <li key={c.id}>
                <a href={`#${c.id}`} className={cx(s.indexLink, active === c.id && s.indexActive)} aria-current={active === c.id ? 'location' : undefined}>
                  <span className={s.indexNum}>{c.num}</span>
                  <span className={s.indexName}>{c.label}</span>
                  {sc.total > 0 && <span className={cx(s.indexProg, sc.complete && s.indexDone)}>{fill(progress, { done: sc.done, total: sc.total })}</span>}
                </a>
              </li>
            );
          })}
        </ol>
        <p className={s.indexScore}>
          <span>{overall}</span>
          <span className={s.indexScoreNum}>{fill(progress, { done: all.right, total: all.total })}</span>
        </p>
      </div>
    </nav>
  );
}

/** phones: a bar under the nav with the current chapter (opens the list), the score and how far down you are */
export function PhoneBar({ chapters, label, progress }: { chapters: IndexChapter[]; label: string; progress: string }) {
  const { picks } = useGuideState();
  const active = useActive(chapters.map(c => c.id));
  const [read, setRead] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.getElementById('guide-chapters');
      if (!root) return;
      const r = root.getBoundingClientRect();
      const span = r.height - window.innerHeight * 0.5;
      setRead(Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / Math.max(1, span))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  const current = chapters.find(c => c.id === active) ?? chapters[0]!;
  const all = scoreOf(
    chapters.flatMap(c => c.questions),
    picks,
  );
  return (
    <div className={s.phoneBar}>
      <details className={s.phoneMenu} open={open} onToggle={e => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <span className={s.phoneNum}>
            {current.num}/{chapters[chapters.length - 1]!.num}
          </span>
          <span className={s.phoneName}>{current.label}</span>
          <span className={s.phoneScore} aria-label={`${all.right} / ${all.total}`}>
            ✓ {fill(progress, { done: all.right, total: all.total })}
          </span>
        </summary>
        <ol className={s.phoneList} aria-label={label}>
          {chapters.map(c => (
            <li key={c.id}>
              <a href={`#${c.id}`} onClick={() => setOpen(false)} aria-current={active === c.id ? 'location' : undefined}>
                <span className={s.indexNum}>{c.num}</span> {c.label}
              </a>
            </li>
          ))}
        </ol>
      </details>
      <span aria-hidden className={s.phoneLine} style={{ transform: `scaleX(${read})` }} />
    </div>
  );
}

export function CopyLink({ id, label, done, failed }: { id: string; label: string; done: string; failed: string }) {
  const [said, setSaid] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setSaid(done);
    } catch {
      window.history.replaceState(null, '', `#${id}`);
      setSaid(failed);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <span className={s.copyWrap}>
      <button type="button" className={s.copy} onClick={copy}>
        <span aria-hidden>#</span> {label}
      </button>
      <span className={s.copySaid} role="status">
        {said}
      </span>
    </span>
  );
}

export function ScoreBoard({ chapters, words }: { chapters: IndexChapter[]; words: { score: string; noScore: string; overall: string; reset: string; progress: string; scores: { all: string; most: string; few: string } } }) {
  const { picks } = useGuideState();
  const withQuiz = chapters.filter(c => c.questions.length > 0);
  const all = scoreOf(
    withQuiz.flatMap(c => c.questions),
    picks,
  );
  return (
    <div className={s.board}>
      <ul className={s.boardList}>
        {withQuiz.map(c => {
          const sc = scoreOf(c.questions, picks);
          return (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                <span className={s.indexNum}>{c.num}</span> {c.label}
              </a>
              <span className={s.boardNum}>{fill(words.progress, { done: sc.right, total: sc.total })}</span>
            </li>
          );
        })}
      </ul>
      <div className={s.boardTotal} role="status">
        <p className={s.boardBig}>
          <span className={s.srOnly}>{words.overall}: </span>
          {all.right}
          <span className={s.boardOf}>/{all.total}</span>
        </p>
        <p className={s.boardText}>{all.done === 0 ? words.noScore : all.verdict ? words.scores[all.verdict] : fill(words.score, { right: all.right, done: all.done })}</p>
        {all.done > 0 && (
          <button type="button" className={s.qAgain} onClick={() => clearPicks()}>
            {words.reset}
          </button>
        )}
      </div>
    </div>
  );
}
