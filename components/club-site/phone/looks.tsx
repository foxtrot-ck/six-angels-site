'use client';
// Her looks as stories, and the cover that hides every change. Shared by both phone layouts, unchanged:
//
//   LookBars    a bar per look, 3px tall; the current one fills in six seconds and its end shows the next look. Her
//               last look stays. With one look nothing renders.
//   LookMade    "AI", on a look whose picture is generated
//   LookCover   a panel drops, the look swaps behind it, the panel lifts: 600 ms, the swap at 300. Not while Still,
//               not with one look.
//   LookTaps    the surface over her: a tap on the right half shows the next look, on the left half the one before;
//               a finger resting on her holds the bars; the arrow keys do the same as the taps. `swipe` lets a
//               sideways drag change the look too (Sheet); Tabs leaves sideways to the pager.
import { useEffect, useRef, type PointerEvent } from 'react';
import type { StageLook } from '../evening/evening-stage';
import { usePhone } from './phone-state';
import c from './phone.module.css';

export function LookBars({ looks }: { looks: StageLook[] }) {
  const { look, count, still, free, step } = usePhone();
  if (count < 2) return null;
  return (
    <div className={c.lookHead}>
      <div className={c.bars} aria-hidden>
        {looks.map((l, i) => (
          <span key={l.id} data-s={i < look ? 'past' : i > look ? 'next' : still ? 'past' : free ? 'now' : 'hold'}>
            <i onAnimationEnd={i === look ? () => step(1) : undefined} />
          </span>
        ))}
      </div>
      {/* the bars say it to the eye (Matthew, 2026-12-27: no caption, no "3/3"); this says it to a screen reader */}
      <p className="sr-only" aria-live="polite">
        {looks[look]?.name} {look + 1}/{count}
      </p>
    </div>
  );
}

/** a generated picture of her says so, small, near her feet */
export function LookMade({ looks }: { looks: StageLook[] }) {
  const label = looks[usePhone().look]?.aiLabel;
  return label ? <small className={c.made}>{label}</small> : null;
}

export function LookCover() {
  const { count, still, coverRun } = usePhone();
  if (count < 2 || still || coverRun === 0) return null;
  return <div key={coverRun} className={c.cover} aria-hidden />;
}

const SWIPE_PX = 60;
const TAP_PX = 8;

export function LookTaps({ label, swipe = false }: { label: string; swipe?: boolean }) {
  const { count, free, step, hold } = usePhone();
  const down = useRef<{ x: number; y: number } | null>(null);

  // the arrow keys change her look wherever the focus is, as long as nothing holds the looks and no field has it
  useEffect(() => {
    if (count < 2 || !free) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, dialog, [contenteditable]')) return;
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, free, step]);

  if (count < 2) return null;
  const end = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current;
    down.current = null;
    hold('press', false);
    if (!d || e.type !== 'pointerup') return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const r = e.currentTarget.getBoundingClientRect();
    if (Math.abs(dx) < TAP_PX && Math.abs(dy) < TAP_PX) step(e.clientX - r.left > r.width / 2 ? 1 : -1);
    else if (swipe && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };
  return (
    <div
      className={c.taps}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onPointerDown={e => {
        if (!e.isPrimary) return;
        down.current = { x: e.clientX, y: e.clientY };
        hold('press', true);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerLeave={end}
    />
  );
}
