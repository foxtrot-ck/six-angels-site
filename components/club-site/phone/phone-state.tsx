'use client';
// What the phone profile's small islands share (components/club-site/phone): which of her looks is showing, whether
// the visitor chose Moving or Still, and what is holding the looks from stepping on by themselves. It renders one
// plain wrapper and her page inside it stays server-rendered; the islands (figure-stage.tsx, looks.tsx, the two
// shells) read this context.
//
// Looks step like stories: the bar of the current look fills in LOOK_SECONDS and its end moves her to the next look;
// she stops on her last. Anything can hold the looks (a finger on her, the open sheet, another tab). A look never
// changes in view: the cover drops, the look swaps behind it, the cover lifts (COVER_MS, the swap at half).
//
// Still (the visitor's switch, kept on this device, or the system's reduced-motion setting): looks do not advance by
// themselves, the cover does not play, ambient motion stops and no clip is loaded. Every look stays reachable by tap
// and by the arrow keys.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

export const LOOK_SECONDS = 6;
export const COVER_MS = 600;

/** the visitor's choice, the same key as the desktop stage (her-stage.tsx) */
const MOTION_KEY = 'evening-motion';
const MOTION_EVENT = 'evening-motion-change';
const REDUCE = '(prefers-reduced-motion: reduce)';

function subscribeMotion(change: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener('change', change);
  window.addEventListener(MOTION_EVENT, change);
  window.addEventListener('storage', change);
  return () => {
    mq.removeEventListener('change', change);
    window.removeEventListener(MOTION_EVENT, change);
    window.removeEventListener('storage', change);
  };
}
/** 'reduced': the system asks for no motion (Still, whatever was chosen); else the visitor's choice, Moving at first */
function readMotion(): 'reduced' | 'still' | 'moving' {
  if (window.matchMedia(REDUCE).matches) return 'reduced';
  try {
    return window.localStorage.getItem(MOTION_KEY) === 'still' ? 'still' : 'moving';
  } catch {
    return 'moving';
  }
}

interface PhoneState {
  look: number;
  count: number;
  still: boolean;
  /** the system's reduced-motion setting is on: Still, and the switch cannot change it */
  reduced: boolean;
  /** nothing holds the looks: they may step on, and taps and arrow keys on her change the look */
  free: boolean;
  /** counts up each time the cover plays (its key, so the animation restarts) */
  coverRun: number;
  /** show look n (clamped); plays the cover unless Still */
  go: (n: number) => void;
  step: (by: number) => void;
  /** hold the looks for a reason, or let that reason go */
  hold: (reason: string, on: boolean) => void;
  setStill: (still: boolean) => void;
}

const Ctx = createContext<PhoneState | null>(null);

export function usePhone(): PhoneState {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePhone outside <PhoneRoot>');
  return v;
}

export function PhoneRoot({ looks, layout, panels, className, children }: { /** how many looks she has */ looks: number; layout: string; panels?: string; className?: string; children: ReactNode }) {
  const count = Math.max(1, looks);
  const motion = useSyncExternalStore(subscribeMotion, readMotion, () => 'moving' as const);
  const still = motion !== 'moving';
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
      window.clearTimeout(st.timer);
      if (to === st.look) return;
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
  const setStill = useCallback((v: boolean) => {
    try {
      window.localStorage.setItem(MOTION_KEY, v ? 'still' : 'moving');
    } catch {}
    window.dispatchEvent(new Event(MOTION_EVENT));
  }, []);

  const value = useMemo<PhoneState>(
    () => ({ look, count, still, reduced: motion === 'reduced', free: holds.length === 0, coverRun, go, step, hold, setStill }),
    [look, count, still, motion, holds, coverRun, go, step, hold, setStill],
  );
  return (
    <Ctx.Provider value={value}>
      <div className={className} data-layout={layout} data-panels={panels} data-still={still ? '' : undefined} data-phone-profile="">
        {children}
      </div>
    </Ctx.Provider>
  );
}
