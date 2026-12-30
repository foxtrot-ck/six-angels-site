// The real map of a club site (lib/club-site/map-tiles.ts, app/club-map): what the tile proxy forwards and nothing
// else, how the map's own addresses become this site's, and where each house sits on the globe.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOUSES, HOUSES_BOUNDS, houseById, houseLonLat, houseOfTown } from '@/clubs/six-angels/houses';
import { clubGate } from '@/lib/club-site/gate';
import { MAP_PREFIX, MAP_STYLES, MAP_UPSTREAM, MAP_WORKER, mapCacheSeconds, mapUpstream, rewriteMapJson } from '@/lib/club-site/map-tiles';
import { clubRoute } from '@/lib/club-site/routes';

describe('the map proxy', () => {
  it('forwards the two styles, the tiles, the fonts and the sprites', () => {
    for (const style of Object.values(MAP_STYLES)) expect(mapUpstream(`styles/${style}`)).toBe(`${MAP_UPSTREAM}/styles/${style}`);
    expect(mapUpstream('planet')).toBe(`${MAP_UPSTREAM}/planet`);
    expect(mapUpstream('planet/20261122_124456_pt/8/133/89.pbf')).toBe(`${MAP_UPSTREAM}/planet/20261122_124456_pt/8/133/89.pbf`);
    expect(mapUpstream('fonts/Noto Sans Regular/0-255.pbf')).toBe(`${MAP_UPSTREAM}/fonts/Noto Sans Regular/0-255.pbf`);
    expect(mapUpstream('sprites/ofm_f384/ofm.json')).not.toBeNull();
    expect(mapUpstream('sprites/ofm_f384/ofm@2x.png')).not.toBeNull();
    expect(mapUpstream('natural_earth/ne2sr/6/33/22.png')).not.toBeNull();
  });

  it('forwards nothing else: it is not an open proxy', () => {
    for (const path of ['', 'styles/liberty', 'styles/../planet', 'planet/../../etc/passwd', 'https://example.org/x', '//example.org/x', 'styles/dark/extra', 'fonts/x/0-255.txt', 'sprites/ofm/ofm.svg', 'anything/else', 'planet\\x']) {
      expect(mapUpstream(path), path).toBeNull();
    }
  });

  it('turns the map’s own addresses into this site’s', () => {
    const style = JSON.stringify({ sources: { openmaptiles: { url: `${MAP_UPSTREAM}/planet` } }, glyphs: `${MAP_UPSTREAM}/fonts/{fontstack}/{range}.pbf`, sprite: `${MAP_UPSTREAM}/sprites/ofm_f384/ofm` });
    const mine = rewriteMapJson(style, 'https://club.example');
    expect(mine).not.toContain(MAP_UPSTREAM);
    expect(JSON.parse(mine).sources.openmaptiles.url).toBe(`https://club.example${MAP_PREFIX}/planet`);
    expect(JSON.parse(mine).glyphs).toBe(`https://club.example${MAP_PREFIX}/fonts/{fontstack}/{range}.pbf`);
  });

  it('keeps tiles longer than the style', () => {
    expect(mapCacheSeconds('styles/dark')).toBeLessThan(mapCacheSeconds('planet/v/8/1/1.pbf'));
    expect(mapCacheSeconds('planet')).toBe(mapCacheSeconds('styles/positron'));
  });

  it('is part of the club site, behind its password', () => {
    expect(clubRoute(`${MAP_PREFIX}/styles/dark`)).toEqual({ kind: 'pass' });
    const gate = (signedIn: boolean) => clubGate({ pathname: `${MAP_PREFIX}/styles/dark`, search: '', method: 'GET', signedIn, passwordSet: true, secretSet: true, production: true, adminOn: false });
    expect(gate(false)).toEqual({ kind: 'deny' });
    expect(gate(true)).toEqual({ kind: 'pass' });
  });
});

describe('the map worker', () => {
  it('is the installed library\'s own, at an address the club site lets through', () => {
    const version = (JSON.parse(readFileSync('node_modules/maplibre-gl/package.json', 'utf8')) as { version: string }).version;
    expect(MAP_WORKER).toBe(`/club-map-worker/maplibre-gl-worker-${version}.mjs`);
    expect(readFileSync(`public${MAP_WORKER}`).equals(readFileSync('node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs'))).toBe(true);
    expect(clubRoute(MAP_WORKER)).toEqual({ kind: 'pass' });
    expect(clubRoute('/club-map-worker/other.mjs')).toMatchObject({ kind: 'notFound' });
  });
});

describe('the houses on the globe', () => {
  it('puts every town inside the frame, near where it is', () => {
    const [[west, south], [east, north]] = HOUSES_BOUNDS;
    for (const h of HOUSES) {
      const [lon, lat] = houseLonLat(h);
      expect(lon, h.town).toBeGreaterThan(west);
      expect(lon, h.town).toBeLessThan(east);
      expect(lat, h.town).toBeGreaterThan(south);
      expect(lat, h.town).toBeLessThan(north);
    }
    // town centres, to a couple of kilometres: Stäfa 8.724 E 47.242 N, Wohlen AG 8.279 E 47.352 N
    const near = (id: string, lon: number, lat: number) => {
      const [x, y] = houseLonLat(HOUSES.find(h => h.id === id)!);
      expect(Math.abs(x - lon), id).toBeLessThan(0.03);
      expect(Math.abs(y - lat), id).toBeLessThan(0.02);
    };
    near('staefa', 8.724, 47.242);
    near('wohlen-ag', 8.279, 47.352);
  });

  it('leaves out a house that is away', () => {
    expect(HOUSES).toHaveLength(7);
    expect(houseById('zug')).toBeUndefined();
    expect(houseOfTown('Zug')).toBeUndefined();
  });
});
