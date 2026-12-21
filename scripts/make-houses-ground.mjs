// Draws the ground of the houses page (components/club-site/angels/houses-studio.tsx): the lakes and the faint
// municipal and cantonal borders around Lake Zurich, as one SVG with a symbol per layer. The page colours the layers.
//
// The source is not a dependency of the site: unpack two npm packages somewhere, then
//   npm pack swiss-maps@4.7.0 topojson-client@3.1.0   (and unpack each)
//   node scripts/make-houses-ground.mjs <swiss-maps dir>/2026/ch-combined.json <topojson-client dir>/dist/topojson-client.js
// Geodata: Federal Statistical Office (generalised boundaries) and swisstopo; named on the page.
//
// Units: x = degrees east of 8.2 × cos(47.28°) × 1000, y = degrees south of 47.46 × 1000 (clubs/six-angels/houses.ts
// houseGround uses the same).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [topoFile, clientFile] = process.argv.slice(2);
if (!topoFile || !clientFile) throw new Error('usage: make-houses-ground.mjs <ch-combined.json> <topojson-client.js>');
const { feature, mesh } = createRequire(import.meta.url)(resolve(clientFile));
const topo = JSON.parse(readFileSync(topoFile, 'utf8'));

const COS = Math.cos((47.28 * Math.PI) / 180);
const inView = ([x, y]) => x > 7.75 && x < 9.45 && y > 46.88 && y < 47.72;

/** a line as relative steps in half units, repeated points dropped: a third of the size of absolute decimals */
function path(points) {
  let at = null;
  let out = '';
  for (const [lon, lat] of points) {
    const p = [Math.round((lon - 8.2) * COS * 2000), Math.round((47.46 - lat) * 2000)];
    if (at && p[0] === at[0] && p[1] === at[1]) continue;
    out += at ? `l${p[0] - at[0]} ${p[1] - at[1]}` : `M${p[0]} ${p[1]}`;
    at = p;
  }
  return out;
}

const lakes = feature(topo, topo.objects.lakes)
  .features.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
  .filter(rings => rings[0].some(inView))
  .map(rings => rings.map(r => `${path(r)}Z`).join(''))
  .join('');
const borders = object => mesh(topo, object, (a, b) => a !== b).coordinates.filter(l => l.some(inView)).map(path).join('');

// drawn at half units, so each layer is scaled back; the strokes keep their width at any zoom
const layer = (id, d) => `<g id="${id}"><path vector-effect="non-scaling-stroke" transform="scale(.5)" d="${d}"/></g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg">${layer('towns', borders(topo.objects.municipalities))}${layer('cantons', borders(topo.objects.cantons))}${layer('lakes', lakes)}</svg>\n`;
writeFileSync('public/club-art/six-angels/houses-ground.svg', svg);
console.log(`houses-ground.svg: ${svg.length} bytes`);
