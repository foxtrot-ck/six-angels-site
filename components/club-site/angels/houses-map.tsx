'use client';
// The houses, map-first (6 Angels: /houses): the towns on a real map (houses-real-map.tsx: OpenStreetMap data, drawn
// black and grey in the dark scheme and white in the light one; its tiles are fetched by this site's own server, so
// the visitor's browser makes no third-party request). Each town is an approximate area ("around here", never the
// flat): at area level only, never an address; the address comes with the confirmation. Tap a town and the house
// sheet opens under the map: who receives there when the club has confirmed it, otherwise that confirmation is still
// outstanding (assignments are never invented, and the honesty note says how many profiles are not assigned yet).
// There is no drawn stand-in: if the map cannot be shown its frame goes, and the house list below
// (app-houses.tsx) is what the visitor uses.
import Link from 'next/link';
import { useState } from 'react';
import { HOUSES } from '@/clubs/six-angels/houses';
import { MAP_ATTRIBUTION } from '@/lib/club-site/map-tiles';
import { HousesRealMap } from './houses-real-map';
import m from './houses-map.module.css';

export interface HousesMapWords {
  title: string;
  note: string;
  tap: string;
  /** shown on the skeleton while the map draws */
  loading: string;
  area: string;
  reference: string;
  /** the honesty note, already filled in; null when every profile is assigned */
  honesty: string | null;
  unassigned: string;
  here: string;
  open: string;
  soon: string;
  girlshouse: string;
  /** "1 in today", as a string so it can cross to this client component */
  countToday: string;
}

export function HousesMap({
  counts,
  assigned,
  words,
  className,
}: {
  /** who is in today, per house id */
  counts: Record<string, number>;
  /** who receives at each house, per house id — only where the club has confirmed it */
  assigned: Record<string, string[]>;
  words: HousesMapWords;
  className?: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'off'>('loading');
  const selected = HOUSES.find(h => h.id === selectedId) ?? null;
  const names = selected ? (assigned[selected.id] ?? []) : [];
  const today = selected ? (counts[selected.id] ?? 0) : 0;
  return (
    <figure className={`${m.map} ${className ?? ''}`}>
      {/* the real map (houses-real-map.tsx). While it loads the frame is a quiet block; if it cannot be shown (no
          WebGL, no network) the frame goes and the house list below is what the visitor uses */}
      {state !== 'off' && (
        <div className={m.stage} data-real={state === 'ready' ? '' : undefined}>
          <HousesRealMap counts={counts} selectedId={selectedId} onSelect={id => setSelectedId(now => (now === id ? null : id))} onReady={ok => setState(ok ? 'ready' : 'off')} label={words.title} />
          {state === 'loading' && (
            <div className={m.skeleton} role="status" aria-label={words.loading}>
              <span className={m.skeletonPin} aria-hidden />
              <span className={m.skeletonPin} aria-hidden />
              <span className={m.skeletonPin} aria-hidden />
              <p>{words.loading}</p>
            </div>
          )}
        </div>
      )}
      {state !== 'off' && <figcaption className={m.note}>{words.note}</figcaption>}
      {state === 'ready' && <p className={m.credit} dangerouslySetInnerHTML={{ __html: MAP_ATTRIBUTION }} />}
      <div className={m.sheet} aria-live="polite">
        {selected ? (
          <>
            <div className={m.sheetHead}>
              <b>{selected.town}</b>
              {selected.girlshouse && <span className={m.chip}>{words.girlshouse}</span>}
              {selected.toConfirm && <span className={m.chip}>{words.soon}</span>}
            </div>
            <p>
              {names.length ? `${words.here}: ${names.join(', ')}${today ? ` · ${words.countToday}: ${today}` : ''}` : words.unassigned}
            </p>
            <p className={m.sheetArea}>{words.area}</p>
            <Link href={`/houses/${selected.id}`} className={m.sheetLink}>
              {words.open}
            </Link>
          </>
        ) : (
          <>
            <p className={m.tapLabel}>{words.tap}</p>
            {/* the towns as plain buttons too: choosing one never depends on hitting a map pin */}
            <div className={m.towns} role="group" aria-label={words.tap}>
              {HOUSES.map(h => (
                <button key={h.id} type="button" className={m.town} onClick={() => setSelectedId(h.id)}>
                  {(counts[h.id] ?? 0) > 0 && <span className={m.townLive} aria-hidden />}
                  {h.town}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      {words.honesty && <p className={m.honesty}>{words.honesty}</p>}
    </figure>
  );
}
