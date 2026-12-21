'use client';
// The phone profile's two small controls, shared by both layouts:
//
//   MotionSwitch   Moving or Still, the visitor's choice, remembered on this device (phone-state.tsx)
//   AlbumButton    her photo album: a small pill that opens the gallery of all her photos (evening-parts.tsx)
import { useState } from 'react';
import { Gallery, type EveningPhoto } from '../evening/evening-parts';
import { usePhone } from './phone-state';
import c from './phone.module.css';

export function MotionSwitch({ moving, still: stillWord }: { moving: string; still: string }) {
  const { still, reduced, setStill } = usePhone();
  return (
    <button type="button" className={`${c.glass} ${c.pill}`} aria-pressed={still} aria-disabled={reduced || undefined} onClick={() => !reduced && setStill(!still)}>
      {still ? stillWord : moving}
    </button>
  );
}

export function AlbumButton({ photos, label, labels }: { photos: EveningPhoto[]; label: string; labels: { close: string; prev: string; next: string; gallery: string } }) {
  const [at, setAt] = useState<number | null>(null);
  const { hold } = usePhone();
  if (!photos.length) return null;
  const set = (v: number | null) => {
    setAt(v);
    hold('album', v !== null);
  };
  return (
    <>
      <button type="button" className={`${c.glass} ${c.pill} ${c.album}`} aria-haspopup="dialog" aria-label={`${labels.gallery}: ${photos.length}`} onClick={() => set(0)}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="4" y="5" width="16" height="14" rx="3" />
          <path d="m4 15 4.5-4 4 3.5 2.5-2 5 4" />
        </svg>
        {label}
      </button>
      <Gallery photos={photos} at={at} onClose={() => set(null)} onMove={set} labels={labels} />
    </>
  );
}
