'use client';
// Four dots and ten keys: our own keys, so no keyboard slides over the drawer. A real keyboard works too.
import { useCallback, useEffect, useRef, useState } from 'react';
import { PIN_LENGTH } from '@/lib/club-site/pin';
import s from './lock.module.css';

export function PinPad({ label, note, erase, disabled = false, onPin }: { label: string; note?: string; erase: string; disabled?: boolean; onPin: (pin: string) => void }) {
  const [pin, setPin] = useState('');
  const typed = useRef('');

  const press = useCallback(
    (key: string) => {
      if (disabled) return;
      const next = key === 'back' ? typed.current.slice(0, -1) : (typed.current + key).slice(0, PIN_LENGTH);
      const full = key !== 'back' && next.length === PIN_LENGTH;
      typed.current = full ? '' : next;
      setPin(typed.current);
      if (full) onPin(next);
    },
    [disabled, onPin],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('back');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  return (
    <div className={s.pad} role="group" aria-label={label}>
      <div className={s.dots} aria-hidden>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span key={i} className={s.dot} data-on={i < pin.length || undefined} />
        ))}
      </div>
      <p className={s.note} role="status">{note}</p>
      <div className={s.keys}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => (
          <button key={k} type="button" className={s.key} disabled={disabled} onClick={() => press(k)}>{k}</button>
        ))}
        <span />
        <button type="button" className={s.key} disabled={disabled} onClick={() => press('0')}>0</button>
        <button type="button" className={s.back} disabled={disabled} onClick={() => press('back')} aria-label={erase}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 5.5h10a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3.5 12ZM12 9.5l5 5M17 9.5l-5 5" /></svg>
        </button>
      </div>
    </div>
  );
}
