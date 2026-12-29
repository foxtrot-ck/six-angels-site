'use client';
// The bonus card's demo state (bonus-card.tsx): how many visits are marked toward the next sixth (0 to 5) and whether
// the last bonus was used, in this browser's localStorage only, never sent anywhere. Tearing the stub starts the count
// again and keeps the used ticket showing until the next visit is marked. The club counts real visits itself; here
// demo buttons do. Other tabs follow through the storage event.
import { KEEPS } from '@/clubs/six-angels/names';
import { useCallback, useSyncExternalStore } from 'react';

export const BONUS_CARD_KEY = KEEPS.bonus;
/** after five visits the sixth has the bonus (the club's own offer, 6angels.ch; its terms: clubs/six-angels/words.ts) */
export const VISITS = 5;

export interface BonusCard { visits: number; redeemed: boolean }

const EMPTY: BonusCard = { visits: 0, redeemed: false };
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: BonusCard } = { raw: null, value: EMPTY };

function read(): BonusCard {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BONUS_CARD_KEY);
  } catch {
    return cache.value;
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const p: unknown = raw ? JSON.parse(raw) : null;
    if (p && typeof p === 'object') {
      const visits = Number((p as { visits?: unknown }).visits);
      const redeemed = (p as { redeemed?: unknown }).redeemed === true;
      const n = Number.isFinite(visits) ? Math.min(VISITS, Math.max(0, Math.floor(visits))) : 0;
      value = { visits: n, redeemed };
    }
  } catch {
    /* a broken entry reads as an empty card */
  }
  cache = { raw, value };
  return value;
}

function write(next: BonusCard) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(BONUS_CARD_KEY, raw);
  } catch {
    /* private mode: for this page only */
  }
  cache = { raw, value: next };
  listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === BONUS_CARD_KEY && listener();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** the card, and what the visitor (redeem: the torn stub) and the demo (mark, sixth, reset) can do to it */
export function useBonusCard() {
  const card = useSyncExternalStore(subscribe, read, () => EMPTY);
  const mark = useCallback(() => {
    const now = read();
    if (now.visits < VISITS) write({ visits: now.visits + 1, redeemed: false });
  }, []);
  const sixth = useCallback(() => write({ visits: VISITS, redeemed: false }), []);
  const redeem = useCallback(() => {
    const now = read();
    if (now.visits >= VISITS) write({ visits: 0, redeemed: true });
  }, []);
  const reset = useCallback(() => write(EMPTY), []);
  return { card, mark, sixth, redeem, reset };
}
