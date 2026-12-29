// The twin's pictures (twin/README.md): every picture address of the site answers with a drawing made here from its name,
// so a picture added to the real site has a harmless stand-in at once, without a new file. Figures are stacks of blocks,
// never bodies. Pure: app/twin-art serves them, scripts/twin/make-clips.mjs films them.

/** the figures' frame, as the site's own looks have it: feet at the bottom edge, nothing behind them */
export const FIGURE = { width: 810, height: 2490 };

const PALETTES: readonly (readonly [string, string, string])[] = [
  ['#e07a5f', '#8c3f2b', '#f6d2c6'],
  ['#5b8fd6', '#2c538c', '#cfe0f7'],
  ['#d6a53a', '#86631a', '#f7e6bd'],
  ['#4fa58f', '#256152', '#c9ebe2'],
  ['#a883d8', '#604189', '#e6d9f7'],
  ['#d86f9b', '#8a3459', '#f8d3e2'],
];
const SHAPES = ['cone', 'cube', 'drum', 'kite', 'dome', 'prism'] as const;
type Shape = (typeof SHAPES)[number];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** a colour of its own for each figure, another for each of its looks */
const paletteOf = (name: string, look: string) => PALETTES[(SHAPES.indexOf(shapeOf(name)) + hash(look)) % PALETTES.length]!;
const pick = <T>(list: readonly T[], s: string): T => list[hash(s) % list.length]!;
const shapeOf = (name: string): Shape => SHAPES.find(s => s === name) ?? pick(SHAPES, name);

/** one block: its outline in a box, around x = 405 */
function outline(shape: Shape, top: number, w: number, h: number): string {
  const [l, r, b, m] = [405 - w / 2, 405 + w / 2, top + h, top + h / 2];
  switch (shape) {
    case 'cone': return `M405 ${top}L${r} ${b}H${l}Z`;
    case 'cube': return `M${l} ${top}H${r}V${b}H${l}Z`;
    case 'drum': return `M${l} ${top + 40}Q405 ${top - 40} ${r} ${top + 40}V${b - 40}Q405 ${b + 40} ${l} ${b - 40}Z`;
    case 'kite': return `M405 ${top}L${r} ${top + h * 0.38}L405 ${b}L${l} ${top + h * 0.38}Z`;
    case 'dome': return `M${l} ${b}V${m}A${w / 2} ${h / 2} 0 0 1 ${r} ${m}V${b}Z`;
    case 'prism': return `M${l + w * 0.25} ${top}H${r - w * 0.25}L${r} ${m}L${r - w * 0.25} ${b}H${l + w * 0.25}L${l} ${m}Z`;
  }
}

/** the figure's blocks, from the floor up; `turn` (0 to 1) carries the light once around them */
function blocks(name: string, look: string, turn = 0): string {
  const shape = shapeOf(name);
  const [mid, dark, light] = paletteOf(name, look);
  const id = `${name}-${look}`.replace(/[^a-z0-9-]/g, '');
  const parts: [Shape, number, number, number, string][] = [
    ['drum', 2380, 440, 110, dark],
    ['cube', 1500, 190 + (hash(look) % 4) * 25, 890, mid],
    ['drum', 1420, 380, 110, dark],
    [shape, 720, 620, 720, mid],
    ['drum', 610, 200, 130, dark],
    [shape, 170, 430, 450, light],
  ];
  const at = Math.sin(turn * 2 * Math.PI) * 260;
  return `<defs><linearGradient id="l-${id}" gradientUnits="userSpaceOnUse" x1="${405 - 330 + at}" x2="${405 + 330 + at}" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>${parts
    .map(([s, top, w, h, fill]) => {
      const d = outline(s, top, w, h);
      return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#l-${id})"/>`;
    })
    .join('')}`;
}

const svg = (width: number, height: number, body: string, box = `0 0 ${width} ${height}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

export const drawFigure = (name: string, look: string, turn = 0) => svg(FIGURE.width, FIGURE.height, blocks(name, look, turn));

/** a framed picture of the figure: 1 close up, 2 half, 3 in full */
export function drawPhoto(name: string, n: number, width = 912, height = 1140): string {
  const [, dark, light] = paletteOf(name, `photo-${n}`);
  const scale = [1.5, 0.78, 0.42][(n - 1) % 3]!;
  const top = [110, 60, 60][(n - 1) % 3]!;
  return svg(width, height, `<rect width="912" height="1140" fill="${light}"/><rect y="860" width="912" height="280" fill="${dark}" opacity=".35"/><g transform="translate(${456 - 405 * scale} ${top - 150 * scale + (n - 1) * 10}) scale(${scale})">${blocks(name, `photo-${n}`)}</g>`, '0 0 912 1140');
}

/** a room: wall, floor, window, table */
function drawRoom(name: string, width: number): string {
  const [mid, dark, light] = pick(PALETTES, name);
  const x = 180 + (hash(name) % 5) * 90;
  return svg(width, Math.round(width / 1.5), `<rect width="1200" height="800" fill="${light}"/><rect y="580" width="1200" height="220" fill="${dark}"/><rect x="${x}" y="110" width="300" height="320" fill="#fff"/><path d="M${x + 150} 110V430M${x} 270H${x + 300}" stroke="${dark}" stroke-width="10"/><rect x="${x + 380}" y="490" width="340" height="22" fill="${mid}"/><path d="M${x + 410} 512V680M${x + 690} 512V680" stroke="${mid}" stroke-width="18"/><circle cx="${x + 470}" cy="452" r="38" fill="${dark}"/><path d="M${x + 580} 490V400L${x + 640} 490Z" fill="${mid}"/>`, '0 0 1200 800');
}

/** white cloth in folds; its edges meet, because the curtain repeats it sideways */
function drawCloth(): string {
  const folds = Array.from({ length: 8 }, (_, i) => `<rect x="${i * 128}" width="128" height="1536" fill="url(#fold)"/>`).join('');
  return svg(1024, 1536, `<defs><linearGradient id="fold"><stop offset="0" stop-color="#cfd0d3"/><stop offset=".45" stop-color="#fdfdfd"/><stop offset="1" stop-color="#cfd0d3"/></linearGradient></defs>${folds}`);
}

/** the drawing for a picture's place under /club-art/<club>/, without its ending; whatever the name, there is one */
export function drawingFor(path: string): string {
  const small = path.endsWith('-800');
  const name = path.replace(/-(?:800|1600)$/, '');
  const look = /^looks\/([a-z0-9]+)-([a-z0-9-]+)$/.exec(name);
  if (look) return drawFigure(look[1]!, look[2]!);
  const film = /^moving\/([a-z0-9]+?)(?:-\d+)?(-still)?$/.exec(name);
  if (film) return drawFigure(film[1]!, film[2] ? 'still' : 'moving');
  const photo = /^examples\/([a-z0-9-]+?)-(\d+)$/.exec(name);
  if (photo) return drawPhoto(photo[1]!, Number(photo[2]), ...(small ? ([800, 1000] as const) : []));
  if (name.startsWith('curtain/')) return drawCloth();
  return drawRoom(name, small ? 800 : 1600);
}
