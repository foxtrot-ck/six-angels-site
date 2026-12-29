'use client';
// The slow zoom and pan on one or two of her looks (ZOOMS in clubs/six-angels/look-lists.ts): the camera moves in towards
// her face, or starts there and widens until she stands whole. It lasts as long as the look's bar and holds when the bar
// holds (a finger on her, her album). When the sheet or a side screen opens she goes back to her ordinary place, where
// the layout expects her, and the move picks up again afterwards. Still: no move at all.
import { useEffect, useRef, type RefObject } from 'react';
import type { Zoom } from '@/clubs/six-angels/looks';
import { COVER_MS, LOOK_SECONDS, usePhone } from './phone-state';

const CLOSE = 'translateY(calc(var(--fig-h) * .06)) scale(1.32)';
const WHOLE = 'translateY(0) scale(1)';
const PATH: Record<Zoom, [string, string]> = { in: [WHOLE, CLOSE], out: [CLOSE, WHOLE] };
/** the sheet's and the pager's own pace (phone.module.css) */
const ASIDE_MS = 600;

export function useSlowZoom(ref: RefObject<HTMLElement | null>, look: number, zoom: Zoom | undefined) {
  const { still, free, aside } = usePhone();
  /** the move, and the way back to her ordinary place that lies over it while she stands aside */
  const move = useRef<Animation | null>(null);
  const back = useRef<Animation | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !zoom || still) return;
    // on until the cover has closed over her, so she never stops in view
    const run = el.animate({ transform: PATH[zoom] }, { duration: LOOK_SECONDS * 1000 + COVER_MS / 2, easing: 'cubic-bezier(.37, 0, .63, 1)', fill: 'both' });
    run.pause();
    move.current = run;
    return () => {
      run.cancel();
      back.current?.cancel();
      move.current = back.current = null;
    };
  }, [ref, look, zoom, still]);

  useEffect(() => {
    const el = ref.current;
    const run = move.current;
    if (!el || !run) return;
    if (!free) run.pause();
    if (aside) {
      if (back.current) {
        // she was on her way to the move again: turn round
        back.current.onfinish = null;
        if (back.current.playbackRate < 0) back.current.reverse();
        return;
      }
      const away = el.animate({ transform: [getComputedStyle(el).transform, WHOLE] }, { duration: ASIDE_MS, easing: 'ease-out', fill: 'both' });
      // a look that came on while she stands aside is in its ordinary place from the start
      if (!run.currentTime) away.finish();
      back.current = away;
      return;
    }
    const away = back.current;
    if (!away) {
      if (free) run.play();
      return;
    }
    if (away.playbackRate > 0) away.reverse();
    away.onfinish = () => {
      away.cancel();
      back.current = null;
      if (free) run.play();
    };
  }, [ref, look, zoom, still, free, aside]);
}
