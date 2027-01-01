'use client';
// /glow (6 Angels, a try-out): the orb, one question, a slim prompt with amber light around it, and "See who's in". The
// suggestions come up under the prompt, each with its reason and the way to her page; the page is one screen until then.
// The prompt is the one of the consoles' Glow page (directory, gateway/ui/helper/glow-prompt.tsx), in this site's tokens.
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GlowReply } from '@/app/api/glow/route';
import type { GlowReportWords } from '@/clubs/six-angels/glow-report-words';
import type { GlowWords } from '@/clubs/six-angels/glow-words';
import { cn } from '@/lib/utils';
import { GlowOrb } from './glow-orb';
import { type Failure, failureKey, GlowReport } from './glow-report';
import a from './app.module.css';
import s from './glow.module.css';

/** the running light in parts of the outline's length (100): strokes with one head, each shorter than the last, add up to a tail that fades */
const TAILS = Array.from({ length: 12 }, (_, i) => 36 - i * 3);

/** `why` and `lacks` only where Glow suggests her itself */
type Shown = Extract<GlowReply, { kind: 'write' }>['women'][number] & { why?: string; lacks?: string[] };

/** what Glow says when it names nobody */
function line(reply: Exclude<GlowReply, { kind: 'women' | 'write' }>, w: GlowWords): string {
  switch (reply.kind) {
    case 'nobody':
      return reply.today ? w.nobodyToday : w.nobody;
    case 'prices':
      return w.prices;
    case 'stop':
      return w.stop;
    case 'busy':
      return w.busy;
    case 'failed':
      return w.failed;
  }
}

function Suggestion({ w, words }: { w: Shown; words: GlowWords }) {
  const src = w.photo?.url ?? w.figure?.src;
  const aiLabel = w.photo ? w.photo.aiLabel : w.figure?.aiLabel;
  return (
    <li>
      <Link href={w.href} className={cn(s.card, a.press)}>
        <span className={s.photo} data-kind={w.photo ? 'photo' : 'cutout'}>
          {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
          {src ? <img src={src} alt={w.photo?.alt ?? ''} decoding="async" /> : <b aria-hidden>{w.name.trim().charAt(0)}</b>}
          {src && aiLabel && <small>{aiLabel}</small>}
        </span>
        <span className={s.text}>
          <span className={s.name}>
            {w.name}
            {w.age && <small>{w.age}</small>}
          </span>
          <span className={s.when}>{[w.when, w.house?.town].filter(Boolean).join(', ')}</span>
          {w.why && <span className={s.why}>{w.why}</span>}
          {!!w.lacks?.length && <span className={s.lacks}>{`${words.lacks}: ${w.lacks.join(', ')}`}</span>}
          <span className={s.open}>{words.open}</span>
        </span>
      </Link>
    </li>
  );
}

export function AskGlow({ words: w, report, on, maxLength }: { words: GlowWords; /** null: nobody would read a report */ report: GlowReportWords | null; /** Glow has a key */ on: boolean; maxLength: number }) {
  const [question, setQuestion] = useState('');
  const [thinking, setThinking] = useState(false);
  const [reply, setReply] = useState<GlowReply | null>(null);
  /** what a report would be about: the failure, or an answer that is wrong */
  const [failure, setFailure] = useState<Failure | null>(null);
  const running = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => () => running.current?.abort(), []);
  // the field is as tall as what is written in it, up to its max-height; by hand, for browsers without `field-sizing`
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = 'auto';
    if (question) el.style.height = `${el.scrollHeight}px`;
  }, [question]);
  // the answer comes up under the prompt: on a phone the keyboard makes room for it, on a low screen the page moves to it
  useEffect(() => {
    const el = answer.current;
    if (!reply || !el) return;
    if (window.matchMedia('(pointer: coarse)').matches) input.current?.blur();
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [reply]);

  const ready = !!question.trim() && !thinking;
  const ask = async () => {
    if (!ready) return;
    const run = new AbortController();
    running.current = run;
    // the server answers within 30 seconds; after that nothing more comes
    const late = setTimeout(() => run.abort('late'), 35_000);
    setThinking(true);
    setFailure(null);
    let said: GlowReply = { kind: 'failed' }, answered = false;
    try {
      const response = await fetch('/api/glow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: question.trim() }), signal: run.signal });
      const body = (await response.json()) as Partial<GlowReply>;
      if (body.kind) {
        said = body as GlowReply;
        answered = true;
      }
    } catch {
      // no connection: the same calm line
    }
    clearTimeout(late);
    if (run.signal.aborted && run.signal.reason !== 'late') return;
    setReply(said);
    // not where danger or force came up, nor where it only has too many questions
    if (said.kind === 'failed') setFailure({ key: said.report ?? failureKey(), kind: answered ? 'answer' : 'connection' });
    else if (said.kind === 'women' || said.kind === 'nobody') setFailure({ key: failureKey(), kind: 'reported' });
    setThinking(false);
  };

  return (
    <div className={cn(a.app, s.page)} data-one-screen="" data-answered={reply ? '' : undefined}>
      <div className={s.top}>
        <GlowOrb thinking={thinking} className={s.orb} />
        <h1 className={s.title}>{w.title}</h1>
        {on ? (
          <form
            className={s.prompt}
            data-thinking={thinking || undefined}
            onSubmit={e => {
              e.preventDefault();
              void ask();
            }}
          >
            <div className={s.light} aria-hidden />
            <div className={s.box}>
              <textarea
                ref={input}
                rows={1}
                value={question}
                maxLength={maxLength}
                aria-label={w.title}
                aria-describedby="glow-notice"
                placeholder={w.placeholder}
                enterKeyHint="send"
                autoComplete="off"
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => {
                  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  void ask();
                }}
              />
              <button type="submit" aria-label={w.send} disabled={!ready}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </button>
            </div>
            <svg className={s.edge} aria-hidden>
              {TAILS.map(t => (
                <rect key={t} pathLength={100} style={{ strokeDasharray: `0 ${100 - t} ${t} 0` }} />
              ))}
            </svg>
          </form>
        ) : (
          <p className={s.said}>{w.off}</p>
        )}
        <Link href="/women?in=today" className={cn(s.who, a.press)}>
          {w.whoIsIn}
        </Link>
      </div>

      <div ref={answer} className={s.answer} aria-live="polite" aria-busy={thinking}>
        {thinking ? (
          <p className={s.said}>{w.thinking}</p>
        ) : reply?.kind === 'women' ? (
          <>
            <h2 className={s.found}>{reply.today ? w.foundToday : w.found}</h2>
            <ul className={s.cards}>
              {reply.women.map(x => (
                <Suggestion key={x.id} w={x} words={w} />
              ))}
            </ul>
            <p className={s.terms}>{w.terms}</p>
          </>
        ) : reply?.kind === 'write' ? (
          <>
            <p className={s.said}>{w.write}</p>
            {reply.women.length > 0 && (
              <ul className={s.cards}>
                {reply.women.map(x => (
                  <Suggestion key={x.id} w={x} words={w} />
                ))}
              </ul>
            )}
          </>
        ) : (
          reply && (
            <>
              <p className={s.said}>{line(reply, w)}</p>
              {reply.kind === 'prices' && (
                <p className="text-center">
                  <Link href="/prices" className={cn(s.who, a.press)}>
                    {w.toPrices}
                  </Link>
                </p>
              )}
            </>
          )
        )}
        {!thinking && failure && report && <GlowReport key={failure.key} failure={failure} words={report} />}
      </div>

      {on && (
        <p id="glow-notice" className={s.notice}>
          {w.notice} <span>{w.noticeMore}</span>
        </p>
      )}
    </div>
  );
}
