'use client';
// The slow zoom and pan on two of her looks (zoomsOf in clubs/six-angels/looks.ts; the menu can switch it off, zoom-switch.tsx): the camera moves in towards
// her face, or starts there and widens until she stands whole. It lasts as long as the look's bar and holds when the bar
// holds (a finger on her, her album). When the sheet or a side screen opens she goes back to her ordinary place, where
// the layout expects her, and the move picks up again afterwards. When the look changes, the camera glides from where it
// was to where the next look wants it while one dissolves into the other. Still: no move at all.
import { useEffect, useRef, type RefObject } from 'react';
import type { Zoom } from '@/clubs/six-angels/looks';
import { CHANGE_MS, LOOK_SECONDS, usePhone } from './phone-state';

const CLOSE = 'translateY(calc(var(--fig-h) * .06)) scale(1.32)';
const WHOLE = 'translateY(0) scale(1)';
const PATH: Record<Zoom, [string, string]> = { in: [WHOLE, CLOSE], out: [CLOSE, WHOLE] };
/** the sheet's and the pager's own pace (phone.module.css) */
const ASIDE_MS = 600;

export function useSlowZoom(ref: RefObject<HTMLElement | null>, look: number, zoom: Zoom | undefined, /** the menu's switch */ on: boolean) {
  const { still, free, aside } = usePhone();
  /** the move, and over it the way to her ordinary place (id 'aside') or from there back into the move */
  const move = useRef<Animation | null>(null);
  const back = useRef<Animation | null>(null);
  /** where the camera stood when the last look went */
  const left = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    const run = zoom ? el.animate({ transform: PATH[zoom] }, { duration: LOOK_SECONDS * 1000, easing: 'cubic-bezier(.37, 0, .63, 1)', fill: 'both' }) : null;
    run?.pause();
    move.current = run;
    // over the move, and without an end of its own: it ends wherever the move has got to by then
    const glide = left.current ? el.animate([{ transform: left.current, offset: 0 }], { duration: CHANGE_MS, easing: 'cubic-bezier(.45, 0, .55, 1)' }) : null;
    return () => {
      left.current = getComputedStyle(el).transform;
      glide?.cancel();
      run?.cancel();
      back.current?.cancel();
      move.current = back.current = null;
    };
  }, [ref, look, zoom, still]);

  // switched off, the move goes on in place: switched on again in the middle of a look, it is where the bar is
  useEffect(() => {
    if (zoom) (move.current?.effect as KeyframeEffect | undefined)?.setKeyframes({ transform: on ? PATH[zoom] : [WHOLE, WHOLE] });
  }, [look, zoom, still, on]);

  useEffect(() => {
    const el = ref.current;
    const run = move.current;
    if (!el || !run) return;
    // the move keeps the bar's time, also under the way back
    if (free) run.play();
    else run.pause();
    const before = back.current;
    if (aside === (before?.id === 'aside')) return;
    const at = getComputedStyle(el).transform;
    // without an end of its own, the way back ends wherever the move has got to by then
    const way = aside ? el.animate({ transform: [at, WHOLE] }, { id: 'aside', duration: ASIDE_MS, easing: 'ease-out', fill: 'both' }) : el.animate([{ transform: at, offset: 0 }], { duration: ASIDE_MS, easing: 'ease-out' });
    // a look that came on while she stands aside is in its ordinary place from the start
    if (aside && !run.currentTime) way.finish();
    before?.cancel();
    back.current = way;
  }, [ref, look, zoom, still, free, aside]);
}
