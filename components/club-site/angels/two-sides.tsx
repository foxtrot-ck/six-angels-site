'use client';
// "One visit, two sides" (/how-it-works): the same four moments mirrored, as a guest and as her, with a pill for each
// side, ending in the three guarantees. Slip's rows on hairlines (kit/slip.module.css): numbered, no boxes; her side is
// set in her voice, the serif. The practical part (steps, discretion, hours, contact, questions) follows in app-how.tsx.
// Words: clubs/six-angels/words.ts `how.twoSides`, in de/en/fr/it.
import { useState } from 'react';
import '@fontsource/instrument-serif/400-italic.css';
import type { AngelsWords } from '@/clubs/six-angels/words';
import k from '../kit/slip.module.css';

export function TwoSides({ words }: { words: AngelsWords['how']['twoSides'] }) {
  const [side, setSide] = useState<'guest' | 'her'>('guest');
  const steps = side === 'guest' ? words.guest : words.her;
  const label = `${words.guestTab} / ${words.herTab}`;
  return (
    <>
      <section className={k.sec} aria-label={label}>
        <div className={k.chips} role="tablist" aria-label={label}>
          <button type="button" role="tab" aria-selected={side === 'guest'} className={k.chip} onClick={() => setSide('guest')}>
            {words.guestTab}
          </button>
          <button type="button" role="tab" aria-selected={side === 'her'} className={k.chip} onClick={() => setSide('her')}>
            {words.herTab}
          </button>
        </div>
        <ol className={k.steps} data-her={side === 'her' ? '' : undefined} key={side}>
          {steps.map(s => (
            <li key={s.title}>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className={k.sec}>
        <ul className={k.rows}>
          {words.guarantees.map(g => (
            <li key={g.title}>
              {g.title}
              <small>{g.text}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
