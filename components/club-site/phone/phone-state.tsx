'use client';
// What the phone profile's small islands share (components/club-site/phone): which of her looks is showing, which
// layout is on show, whether the device asks for less motion, and what is holding the looks from stepping on by themselves. It renders one
// plain wrapper and her page inside it stays server-rendered; the islands (figure-stage.tsx, looks.tsx, the two
// shells) read this context.
//
// Looks step like stories: the bar of the current look fills in LOOK_SECONDS and its end moves her to the next look;
// she stops on her last. Anything can hold the looks (a finger on her, the open sheet, another tab). A look never
// changes in view: the cover drops, the look swaps behind it, the cover lifts (COVER_MS, the swap at half).
//
// Still (the system's reduced-motion setting): looks do not advance by
// themselves, the cover does not play, ambient motion stops and no clip is loaded. Every look stays reachable by tap
// and by the arrow keys.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { PhoneChoice } from '@/lib/club-site/phone-layout';
import { usePhoneChoice } from './layout-choice';

export const LOOK_SECONDS = 6;
export const COVER_MS = 600;

const REDUCE = '(prefers-reduced-motion: reduce)';

function subscribeReduce(change: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener('change', change);
  return () => mq.removeEventListener('change', change);
}

interface PhoneState {
  look: number;
  count: number;
  /** the system's reduced-motion setting is on */
  still: boolean;
  /** the layout on show */
  choice: PhoneChoice;
  /** nothing holds the looks: they may step on, and taps and arrow keys on her change the look */
  free: boolean;
  /** she stands aside: the sheet or one of the side screens is open */
  aside: boolean;
  /** counts up each time the cover plays (its key, so the animation restarts) */
  coverRun: number;
  /** show look n (clamped); plays the cover unless Still */
  go: (n: number) => void;
  step: (by: number) => void;
  /** hold the looks for a reason, or let that reason go */
  hold: (reason: string, on: boolean) => void;
}

const Ctx = createContext<PhoneState | null>(null);

export function usePhone(): PhoneState {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePhone outside <PhoneRoot>');
  return v;
}

export function PhoneRoot({ looks, start, switchable, className, children }: { /** how many looks she has */ looks: number; /** the layout her page opens in */ start: PhoneChoice; /** the pitch's switch is on (layout-switch.tsx) */ switchable: boolean; className?: string; children: ReactNode }) {
  const count = Math.max(1, looks);
  const choice = usePhoneChoice(start, switchable);
  const still = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const [look, setLook] = useState(0);
  const [coverRun, setCoverRun] = useState(0);
  const [holds, setHolds] = useState<readonly string[]>([]);
  const live = useRef({ look: 0, still, timer: 0 });
  useEffect(() => {
    live.current.still = still;
  }, [still]);
  useEffect(() => {
    const st = live.current;
    return () => window.clearTimeout(st.timer);
  }, []);

  const go = useCallback(
    (n: number) => {
      const st = live.current;
      const to = Math.min(count - 1, Math.max(0, n));
      // already on its way there: leave its timer be, or the picture would never change
      if (to === st.look) return;
      window.clearTimeout(st.timer);
      st.look = to;
      if (st.still) {
        setLook(to);
        return;
      }
      setCoverRun(k => k + 1);
      st.timer = window.setTimeout(() => setLook(to), COVER_MS / 2);
    },
    [count],
  );
  const step = useCallback((by: number) => go(live.current.look + by), [go]);
  const hold = useCallback((reason: string, on: boolean) => {
    setHolds(prev => (on === prev.includes(reason) ? prev : on ? [...prev, reason] : prev.filter(r => r !== reason)));
  }, []);

  const value = useMemo<PhoneState>(
    () => ({ look, count, still, choice, free: holds.length === 0, aside: holds.includes('sheet') || holds.includes('screen'), coverRun, go, step, hold }),
    [look, count, still, choice, holds, coverRun, go, step, hold],
  );
  return (
    <Ctx.Provider value={value}>
      <div className={className} data-layout={choice === 'sheet' ? 'sheet' : 'tabs'} data-panels={choice === 'raised' ? 'raised' : undefined} data-still={still ? '' : undefined} data-phone-profile="">
        {children}
      </div>
    </Ctx.Provider>
  );
}

/** the shell of the layout on show */
export function LayoutShell({ sheet, tabs }: { sheet: ReactNode; tabs: ReactNode }) {
  return usePhone().choice === 'sheet' ? sheet : tabs;
}
