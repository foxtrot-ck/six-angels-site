'use client';
// The bonus for every sixth visit as a card (/prices): five visits filling up one after the other, then the ticket with
// the club's figure, whose stub the visitor tears to use it (tear-stub.tsx). Slip's look: square, on hairlines, a done
// visit in ink, the figure in the house's weight. A demo: the state lives in this browser (use-bonus-card.ts), and
// labelled buttons mark a visit, jump to the sixth and start over. The terms stand under it, in the page.
import type { AngelsWords } from '@/clubs/six-angels/words';
import { fill } from '@/lib/club-site/entry';
import { TearStub } from './tear-stub';
import { VISITS, useBonusCard } from './use-bonus-card';
import s from './bonus-card.module.css';

export function BonusCard({ w, figure }: { w: AngelsWords['club']['bonusCard']; figure: string }) {
  const { card, mark, sixth, redeem, reset } = useBonusCard();
  const n = String(card.visits);
  return (
    <div className={s.wrap}>
      <div className={s.card}>
        <div className={s.visits}>
          <p className={s.count} aria-live="polite">
            {fill(w.count, { n })}
          </p>
          <ol>
            {Array.from({ length: VISITS }, (_, i) => i + 1).map(v => (
              <li key={v} data-on={card.visits >= v ? '' : undefined} aria-label={fill(card.visits >= v ? w.done : w.open, { n: String(v) })}>
                <span aria-hidden>{v}</span>
              </li>
            ))}
          </ol>
        </div>
        <TearStub
          seatLabel={w.visit}
          seat={String(VISITS + 1)}
          stamp={w.used}
          tear={w.tear}
          done={w.after}
          lockedText={fill(w.locked, { n: String(VISITS - card.visits) })}
          locked={!card.redeemed && card.visits < VISITS}
          claimed={card.redeemed}
          onConfirm={redeem}
        >
          <p className={s.label}>{w.sixthVisit}</p>
          {/* a longer figure of the club's own is set smaller, so it stays on its side of the tear line */}
          <p className={s.figure} style={figure.length > 5 ? { fontSize: `${Math.floor(300 / figure.length)}px` } : undefined}>{figure}</p>
          <p className={s.on}>{w.on}</p>
        </TearStub>
      </div>
      <div className={s.demo}>
        <button type="button" onClick={mark} disabled={card.visits >= VISITS}>
          {w.mark}
        </button>
        <button type="button" onClick={sixth} disabled={card.visits >= VISITS}>
          {w.jump}
        </button>
        <button type="button" onClick={reset} disabled={card.visits === 0 && !card.redeemed}>
          {w.reset}
        </button>
        <p>{w.demo}</p>
      </div>
    </div>
  );
}
