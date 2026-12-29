'use client';
// Her pinned figure on the evening prototype (evening-page.tsx), after the rum bottle of Esther's product page: the
// figure stays put while the page moves past it, her look changes between blocks, and at the end a curtain falls in front of her
// in front of her, the way the bottle drops into its box.
//
// How it is driven: blocks of the page carry a marker attribute (`data-look-desk="1"`, `data-look-mob="1"`); the look
// is the highest marker whose block top has passed 55% of the screen. Only the top layer fades: going down, the next
// look is there at once, solid, under the one that fades; going back up, the returning look fades in over the one
// under it, which stays until the fade is done. So she never turns see-through. The door's position follows the
// closing block (`data-door-desk` / `data-door-mob`) as a CSS variable, no React render per frame.
//
// Reduced motion: one still look (her first), no door; the closing block is plain.
import { useEffect, useRef, useState } from 'react';
import { Silhouette, type LookId } from '@/components/club-site/evening/silhouettes';
import type { Zoom } from '@/clubs/six-angels/looks';
import s from './evening.module.css';

// her look crossfade on the scrolling page: 280 ms, as on the stage (the motion brief)
const FADE_MS = 280;

/** one look: her own transparent full-length picture, or a placeholder silhouette until she has one */
export interface StageLook {
  id: string;
  name: string;
  src?: string;
  /** the visible label of a generated picture */
  aiLabel?: string;
  silhouette?: LookId;
  /** a short silent clip of this look (the phone figure stage plays it while Moving; Still never loads it) */
  clip?: string;
  /** the same look as a moving picture (an animated .webp), shown in place of `src`; Still never loads it */
  moving?: string;
  /** a clip of her turning once in this look, without its ending (spin.tsx); Still never loads it */
  spin?: string;
  /** a whole outfit of its own, not a layer of one: the change to it is a quick one */
  outfit?: boolean;
  /** the phone figure stage moves slowly in on her, or out from close by, while this look is on (phone/slow-zoom.ts) */
  zoom?: Zoom;
  /** ambient motion over this look on the phone figure stage (Still stops it) */
  ambient?: 'snow';
}

export function EveningStage({ looks, markers, door, label, startLook = 0, maxLook }: {
  looks: StageLook[];
  /** the marker attribute's name after `data-` (look-desk, look-mob); none: the look stays at startLook */
  markers?: string;
  /** the door block's attribute after `data-` (door-desk, door-mob); none: no door */
  door?: string;
  /** what the placeholder stands for, shown small on the stage */
  label: string;
  startLook?: number;
  /** the last look this stage may reach (phones stop at the dress) */
  maxLook?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ look: startLook, dir: 'down' as 'down' | 'up', still: false });
  const top = Math.min(maxLook ?? looks.length - 1, looks.length - 1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sel = markers ? `[data-${markers}]` : null;
    const key = markers?.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
    const doorEl = door ? document.querySelector<HTMLElement>(`[data-${door}]`) : null;
    let raf = 0;
    let last = -1;

    const tick = () => {
      raf = 0;
      if (el.offsetParent === null) return; // hidden at this width
      const vh = window.innerHeight;
      const still = reduce.matches;
      let look = startLook;
      if (sel && key && !still) {
        document.querySelectorAll<HTMLElement>(sel).forEach(m => {
          if (m.getBoundingClientRect().top < vh * 0.55) look = Math.max(look, Number(m.dataset[key] ?? 0));
        });
      }
      look = Math.min(look, top);
      if (look !== last) {
        setState({ look, dir: look > last ? 'down' : 'up', still });
        last = look;
      }
      if (doorEl) {
        // open while the closing block's top is below 60% of the screen; closed once it is 30% above the screen
        const r = doorEl.getBoundingClientRect();
        const p = still ? 0 : Math.min(1, Math.max(0, (vh * 0.6 - r.top) / (vh * 0.9)));
        el.style.setProperty('--door', p.toFixed(3));
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    reduce.addEventListener('change', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      reduce.removeEventListener('change', on);
    };
  }, [markers, door, startLook, top]);

  return (
    <div ref={ref} className={s.stageInner} data-dir={state.dir} style={{ ['--fade' as string]: `${FADE_MS}ms` }}>
      <div className={s.figure}>
        {looks.map((l, i) =>
          i > top ? null : (
            <div key={l.id} className={s.look} style={{ zIndex: looks.length - i }} data-state={i === state.look ? 'on' : i < state.look ? 'above' : 'below'}>
              {l.src ? (
                // eslint-disable-next-line @next/next/no-img-element -- her picture comes from the gated media route, as her photos
                <img src={l.src} alt="" className={s.lookImg} draggable={false} />
              ) : (
                <Silhouette look={l.silhouette ?? 'dress'} />
              )}
            </div>
          ),
        )}
      </div>
      {door && !state.still && (
        <div className={s.door} aria-hidden>
          <span className={s.doorHandle} />
        </div>
      )}
      {label ? (
        <p className={s.stageLabel}>
          {label} · {looks[state.look]?.name}
          {looks.length > 1 && (
            <span>
              {' '}
              ({state.look + 1}/{Math.min(looks.length, top + 1)})
            </span>
          )}
        </p>
      ) : (
        looks[state.look]?.aiLabel && <p className={s.stageLabel}>{looks[state.look]?.aiLabel}</p>
      )}
    </div>
  );
}
