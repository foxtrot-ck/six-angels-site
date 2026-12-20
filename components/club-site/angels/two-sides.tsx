'use client';
// "One visit, two sides" (/how-it-works, replacing the client-FAQ lead): the same four moments mirrored —
// as a guest, and as her — with the toggle between them, ending in the three guarantees. The practical
// part (steps, prices, bonus, discretion, payment, hours, contact, FAQ) follows below in app-how.tsx.
// Words: clubs/six-angels/words.ts `how.twoSides`, in de/en/fr/it.
import { useState } from 'react';
import type { AngelsWords } from '@/clubs/six-angels/words';
import a from './app.module.css';
import m from './two-sides.module.css';

export function TwoSides({ words }: { words: AngelsWords['how']['twoSides'] }) {
  const [side, setSide] = useState<'guest' | 'her'>('guest');
  const steps = side === 'guest' ? words.guest : words.her;
  return (
    <section className={a.block} aria-label={`${words.guestTab} / ${words.herTab}`}>
      <div className={m.toggle} role="tablist" aria-label={`${words.guestTab} / ${words.herTab}`}>
        <button type="button" role="tab" aria-selected={side === 'guest'} className={side === 'guest' ? m.on : undefined} onClick={() => setSide('guest')}>
          {words.guestTab}
        </button>
        <button type="button" role="tab" aria-selected={side === 'her'} className={side === 'her' ? m.on : undefined} onClick={() => setSide('her')}>
          {words.herTab}
        </button>
      </div>
      <ol className={a.steps} key={side}>
        {steps.map((s, i) => (
          <li key={s.title} className={a.step}>
            <span className={a.stepNo} aria-hidden>
              {i + 1}
            </span>
            <div>
              <h2 className={a.stepTitle}>{s.title}</h2>
              <p className={a.note}>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className={m.guarantees}>
        {words.guarantees.map(g => (
          <div key={g.title} className={m.guarantee}>
            <b>{g.title}</b>
            <span>{g.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
