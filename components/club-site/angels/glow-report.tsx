'use client';
// Next to a failure of Glow, or quietly under an answer: tells the operator, and lets the visitor add what they wanted
// (app/api/glow/report). The same steps as in the consoles (directory, gateway/ui/helper/glow-report.tsx).
import { useId, useState } from 'react';
import type { GlowReportWords } from '@/clubs/six-angels/glow-report-words';
import s from './glow-report.module.css';

export type Failure = { key: string; kind: 'answer' | 'connection' | 'reported' };
export const failureKey = () => `visit:${crypto.randomUUID()}`;
const NOTE_MAX = 500;

async function report(failure: Failure, note?: string): Promise<boolean> {
  try {
    const r = await fetch('/api/glow/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...failure, note }), signal: AbortSignal.timeout(12_000) });
    return r.ok;
  } catch {
    return false;
  }
}

export function GlowReport({ failure, words: w }: { failure: Failure; words: GlowReportWords }) {
  const wrong = failure.kind === 'reported';
  const [step, setStep] = useState<'closed' | 'open' | 'thanks'>('closed');
  const [logged, setLogged] = useState<'sending' | 'yes' | 'no'>('sending');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const field = useId();

  const open = async () => {
    setStep('open');
    // an answer is only wrong once the visitor says so with Send; a failure is told of at once
    if (wrong || logged === 'yes') return;
    setLogged('sending');
    setLogged((await report(failure)) ? 'yes' : 'no');
  };
  const send = async () => {
    setSending(true);
    setFailed(false);
    const ok = await report(failure, note.trim() || undefined);
    setSending(false);
    if (ok) setStep('thanks');
    else setFailed(true);
  };

  if (step === 'closed') return <button type="button" className={wrong ? s.quiet : s.button} onClick={() => void open()} data-testid={wrong ? 'glow-wrong' : 'glow-report'}>{wrong ? w.wrong : w.button}</button>;
  if (step === 'thanks') return <p className={s.thanks} role="status">{w.thanks}</p>;
  return (
    <form className={s.form} data-testid="glow-report-box" onSubmit={e => { e.preventDefault(); void send(); }}>
      <p role="status">{wrong ? w.about : logged === 'sending' ? w.logging : logged === 'yes' ? w.logged : w.failed}</p>
      <label htmlFor={field}>{w.more}</label>
      <textarea id={field} rows={3} maxLength={NOTE_MAX} value={note} onChange={e => setNote(e.target.value)} />
      <small>{w.seen}</small>
      {failed && <p role="alert">{w.failed}</p>}
      <div>
        <button type="submit" className={s.send} disabled={sending || (!wrong && logged === 'yes' && !note.trim())}>{w.send}</button>
        <button type="button" className={s.button} onClick={() => { setStep('closed'); setFailed(false); }}>{w.close}</button>
      </div>
    </form>
  );
}
