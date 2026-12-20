'use client';
// The real map under the houses (6 Angels: /houses): the same towns on real geography (MapLibre GL JS, OpenFreeMap's
// light or dark style with the page's scheme). Every request for it goes to this site (/club-map, app/club-map): the
// visitor's browser never talks to the map provider. It opens on the drawn map's own frame, stays at area level (no
// closer than a town: there is never an address to zoom to), and marks each town as an area, not a pin on a flat.
// Until it has drawn its frame is a quiet block; when it cannot draw (no WebGL, no network, the provider down) it
// says so once to this site's server log and the frame goes (houses-map.tsx).
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { HOUSES, HOUSES_BOUNDS, houseLonLat } from '@/clubs/six-angels/houses';
import { MAP_PREFIX, MAP_STYLES, MAP_WORKER } from '@/lib/club-site/map-tiles';
import 'maplibre-gl/dist/maplibre-gl.css';
import m from './houses-map.module.css';

type MapLibre = typeof import('maplibre-gl');
type MapInstance = InstanceType<MapLibre['Map']>;

const styleUrl = (dark: boolean) => `${window.location.origin}${MAP_PREFIX}/styles/${dark ? MAP_STYLES.dark : MAP_STYLES.light}`;

/** a little more than the drawn frame, so the map can be nudged but not carried off */
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [HOUSES_BOUNDS[0][0] - 0.35, HOUSES_BOUNDS[0][1] - 0.25],
  [HOUSES_BOUNDS[1][0] + 0.35, HOUSES_BOUNDS[1][1] + 0.25],
];

export function HousesRealMap({
  counts,
  selectedId,
  onSelect,
  onReady,
  label,
}: {
  counts: Record<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** the map has drawn (true) or cannot be shown (false): the drawn map gives way only on true */
  onReady: (ready: boolean) => void;
  label: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapInstance | null>(null);
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const select = useRef(onSelect);
  const ready = useRef(onReady);
  const [drawn, setDrawn] = useState(false);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== 'light';
  const scheme = useRef(dark);

  useEffect(() => {
    select.current = onSelect;
    ready.current = onReady;
  });

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let gone = false;
    let instance: MapInstance | null = null;
    const buttons = markers.current;
    let told = false;
    const fail = (why: string) => {
      if (gone) return;
      setDrawn(false);
      ready.current(false);
      // one line to this site's own server log, so a map that does not draw somewhere can be found out
      // (app/club-map: nothing about the visitor, only what failed)
      if (!told) {
        told = true;
        void fetch(`${MAP_PREFIX}/report?why=${encodeURIComponent(why.slice(0, 160))}`, { cache: 'no-store' }).catch(() => {});
      }
    };
    // a map that has not drawn after a while is treated as one that cannot
    const patience = window.setTimeout(() => {
      if (!instance?.loaded()) fail('not drawn after 20 s');
    }, 20000);
    (async () => {
      let ml: MapLibre;
      try {
        ml = await import('maplibre-gl');
        // the worker is this site's own file at a fixed address (public/club-map-worker, a copy of the library's own:
        // tests/club-map.test.ts keeps the two the same), not a bundler-named asset
        ml.setWorkerUrl(`${window.location.origin}${MAP_WORKER}`);
      } catch (e) {
        return fail(`library: ${String(e)}`);
      }
      if (gone) return;
      try {
        instance = new ml.Map({
          container: el,
          style: styleUrl(scheme.current),
          bounds: HOUSES_BOUNDS,
          // room for the names beside the eastern towns on a narrow frame
          fitBoundsOptions: { padding: el.clientWidth < 480 ? { top: 24, bottom: 24, left: 16, right: 84 } : 28 },
          maxBounds: MAX_BOUNDS,
          minZoom: 7,
          // area level: a town and its surroundings, never a street
          maxZoom: 11,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          // one finger scrolls the page, two move the map: the map never traps a scroll on a phone
          cooperativeGestures: true,
          // the sources are named under the map (houses-map.tsx): the frame is too small to carry them
          attributionControl: false,
        });
      } catch (e) {
        return fail(`map: ${String(e)}`);
      }
      map.current = instance;
      instance.touchZoomRotate.disableRotation();
      instance.keyboard.disableRotation();
      instance.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
      for (const house of HOUSES) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = m.pin!;
        button.dataset.house = house.id;
        button.dataset.label = house.map.label;
        button.innerHTML = `<span class="${m.pinArea}"></span><span class="${m.pinDot}"></span><span class="${m.pinLabel}"></span>`;
        button.addEventListener('click', e => {
          e.stopPropagation();
          select.current(house.id);
        });
        buttons.set(house.id, button);
        new ml.Marker({ element: button, anchor: 'center' }).setLngLat(houseLonLat(house)).addTo(instance);
      }
      instance.once('load', () => {
        if (gone) return;
        window.clearTimeout(patience);
        setDrawn(true);
        ready.current(true);
      });
      // before the first draw an error means no map; after it (one tile missing) the map stays
      instance.on('error', e => {
        if (!instance?.loaded()) fail(`error: ${String((e as { error?: unknown }).error ?? '')}`);
      });
    })();
    return () => {
      gone = true;
      window.clearTimeout(patience);
      buttons.clear();
      instance?.remove();
      map.current = null;
    };
  }, []);

  // the page's scheme: the light or the dark ground
  useEffect(() => {
    if (scheme.current === dark) return;
    scheme.current = dark;
    map.current?.setStyle(styleUrl(dark));
  }, [dark]);

  // each town's name, how many are in today, and which one is open in the sheet
  useEffect(() => {
    for (const house of HOUSES) {
      const button = markers.current.get(house.id);
      if (!button) continue;
      const n = counts[house.id] ?? 0;
      const text = `${house.town}${n > 0 ? ` · ${n}` : ''}`;
      button.setAttribute('aria-label', text);
      button.setAttribute('aria-pressed', String(house.id === selectedId));
      button.toggleAttribute('data-live', n > 0);
      button.toggleAttribute('data-active', house.id === selectedId);
      const name = button.querySelector(`.${m.pinLabel}`);
      if (name) name.textContent = text;
    }
  }, [counts, selectedId, drawn]);

  return <div ref={container} className={m.real} data-drawn={drawn ? '' : undefined} role="group" aria-label={label} />;
}
