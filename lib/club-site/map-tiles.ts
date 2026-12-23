// The map behind a club site's real maps (6 Angels: /venues): OpenFreeMap's styles and tiles, fetched by this site's
// own server (app/club-map/[...path]) so a visitor's browser talks to this site only. The privacy text stays true:
// nothing is loaded from an outside host, and the map provider never sees who looks at the map.
//
// Pure: which paths the proxy forwards (an allow-list, never an open proxy) and how a JSON answer's addresses are
// turned into this site's own. OpenFreeMap needs no key; its attribution is shown on the map.
export const MAP_UPSTREAM = 'https://tiles.openfreemap.org';
export const MAP_PREFIX = '/club-map';
/** MapLibre's worker, served by this site from public/ (a copy of node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs
 *  of the installed version: tests/club-map.test.ts fails when the two differ) */
export const MAP_WORKER = '/club-map-worker/maplibre-gl-worker-6.22.0.mjs';
export const MAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

/** the two styles a club site draws: a light and a dark ground */
export const MAP_STYLES = { light: 'positron', dark: 'dark' } as const;

const ALLOWED = [
  /^styles\/(?:positron|dark)$/,
  // the vector tiles: the TileJSON, then <version>/<z>/<x>/<y>.pbf
  /^planet(?:\/[A-Za-z0-9_.-]+){0,5}$/,
  /^fonts\/[A-Za-z0-9 ,%_-]{1,200}\/\d{1,5}-\d{1,5}\.pbf$/,
  /^sprites\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+(?:@2x)?\.(?:json|png)$/,
  /^natural_earth\/[A-Za-z0-9_-]+\/\d{1,2}\/\d{1,7}\/\d{1,7}\.png$/,
];

/** the upstream address for a path under /club-map, or null when the proxy does not forward it */
export function mapUpstream(path: string): string | null {
  if (path.includes('..') || path.includes('//') || path.includes('\\')) return null;
  return ALLOWED.some(re => re.test(path)) ? `${MAP_UPSTREAM}/${path}` : null;
}

/** a JSON answer (a style, a TileJSON) with every upstream address turned into this site's */
export function rewriteMapJson(body: string, origin: string): string {
  return body.split(MAP_UPSTREAM).join(`${origin}${MAP_PREFIX}`);
}

/** how long a browser may keep an answer: the style and TileJSON briefly, tiles, fonts and sprites for a day */
export function mapCacheSeconds(path: string): number {
  return path.startsWith('styles/') || path === 'planet' ? 600 : 86400;
}
