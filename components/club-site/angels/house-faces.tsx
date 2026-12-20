'use client';
// A house card's picture (6 Angels: /houses): the women who are at that house today, printed as a halftone dot
// screen in the card's colour, one after the other. After Construct Design's "Face card"
// (https://www.tobiadonadon.com/projects/construct/design?block=face-card): a soft duotone of the photo underneath
// and a 45° screen of dots on top, each dot sized by the brightness under it. The next face arrives as a wave across
// the screen, top left to bottom right; that is the only thing that moves.
//
// It draws only while the card is on screen, and only during a change (a still print costs nothing). With one woman
// there is no cycle; with reduced motion the first face stays. The photos are her own cover photos from this site
// (the same ones her card shows): a photo that cannot be read leaves the card as it was, plain.
import { useEffect, useRef } from 'react';

export interface HouseFace {
  name: string;
  src: string;
}

type Screen = { base: HTMLCanvasElement; lum: Float32Array };
type Grid = { pts: Float32Array; n: number };

const CELL = 3.4;
/** how long a face stays, and how long the next one takes to arrive */
const HOLD = 2100;
const WAVE = 620;

const hex = (h: string): [number, number, number] => {
  const s = h.replace('#', '');
  const f = s.length === 3 ? s.split('').map(c => c + c).join('') : s.padEnd(6, '0').slice(0, 6);
  const n = parseInt(f, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 99, 225];
};
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i]! - v) * k);

/** the 45° screen: where every dot sits, for a card of w×h */
function grid(w: number, h: number): Grid {
  const K = Math.SQRT1_2;
  const list: number[] = [];
  const reach = Math.ceil(((w + h) * K) / CELL) + 2;
  for (let a = -reach; a <= reach; a++) {
    for (let b = -reach; b <= reach; b++) {
      const u = (a + 0.5) * CELL;
      const v = (b + 0.5) * CELL;
      const x = (u - v) * K + w / 2;
      const y = (u + v) * K + h / 2;
      if (x < -CELL || y < -CELL || x > w + CELL || y > h + CELL) continue;
      list.push(x, y);
    }
  }
  return { pts: new Float32Array(list), n: list.length / 2 };
}

/** one photo as a print: its duotone ground (half size), and the brightness under every dot of the grid */
function screenOf(img: HTMLImageElement, w: number, h: number, ink: string, g: Grid, focus: number, paper: boolean): Screen | null {
  const gw = Math.round(w / 2);
  const gh = Math.round(h / 2);
  const c = document.createElement('canvas');
  c.width = gw;
  c.height = gh;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx || !img.naturalWidth) return null;
  const s = Math.max(gw / img.naturalWidth, gh / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.filter = 'blur(1.1px)';
  // a portrait is taller than the card: `focus` says how far down the photo the card looks (her face, not her hair)
  ctx.drawImage(img, (gw - dw) / 2, (gh - dh) * focus, dw, dh);
  ctx.filter = 'none';
  const data = ctx.getImageData(0, 0, gw, gh);
  const px = data.data;
  const L = new Float32Array(gw * gh);
  const hist = new Uint32Array(256);
  for (let i = 0; i < L.length; i++) {
    const v = px[i * 4]! * 0.299 + px[i * 4 + 1]! * 0.587 + px[i * 4 + 2]! * 0.114;
    L[i] = v;
    hist[v | 0]!++;
  }
  let acc = 0;
  let lo = 0;
  let hi = 255;
  for (let i = 0; i < 256; i++) { acc += hist[i]!; if (acc > L.length * 0.04) { lo = i; break; } }
  acc = 0;
  for (let i = 255; i >= 0; i--) { acc += hist[i]!; if (acc > L.length * 0.01) { hi = i; break; } }
  const span = Math.max(20, hi - lo);
  const T = hex(ink);
  // on a dark card the ground runs from near black up to the tint; on paper (a light card) from a pale tint up to white
  const dark = paper ? mix([255, 255, 255], T, 0.34) : mix([7, 7, 12], T, 0.26);
  const mid = paper ? mix([255, 255, 255], T, 0.14) : mix([7, 7, 12], T, 0.86);
  const top = paper ? [255, 255, 255] : mix(T, [255, 255, 255], 0.3);
  const gain = paper ? 1 : 0.9;
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const i = y * gw + x;
      const vx = (x / gw - 0.5) * 2;
      const vy = (y / gh - 0.38) * 1.6;
      const l = Math.min(1, Math.max(0, (L[i]! - lo) / span)) * (1 - 0.28 * Math.min(1, vx * vx * 0.6 + vy * vy * 0.5));
      L[i] = l;
      const col = l < 0.5 ? mix(dark, mid, l / 0.5) : mix(mid, top, (l - 0.5) / 0.5);
      px[i * 4] = col[0]! * gain;
      px[i * 4 + 1] = col[1]! * gain;
      px[i * 4 + 2] = col[2]! * gain;
      px[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  const lum = new Float32Array(g.n);
  for (let i = 0; i < g.n; i++) {
    const sx = Math.min(gw - 1, Math.max(0, Math.round((g.pts[i * 2]! / w) * gw)));
    const sy = Math.min(gh - 1, Math.max(0, Math.round((g.pts[i * 2 + 1]! / h) * gh)));
    // a dot's size follows the brightness under it; on paper the dots are the dark of the picture
    lum[i] = paper ? 1 - L[sy * gw + sx]! : L[sy * gw + sx]!;
  }
  return { base: c, lum };
}

/** the print: face `a`, with face `b` arriving as a wave (p 0–1) from the top left */
function draw(ctx: CanvasRenderingContext2D, g: Grid, a: Screen, b: Screen | null, p: number, w: number, h: number, dpr: number, dot: string) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(a.base, 0, 0, w, h);
  if (b && p > 0) {
    ctx.globalAlpha = Math.min(1, p * 1.15);
    ctx.drawImage(b.base, 0, 0, w, h);
  }
  ctx.fillStyle = dot;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  const span = w + h * 0.4;
  for (let i = 0; i < g.n; i++) {
    const x = g.pts[i * 2]!;
    const y = g.pts[i * 2 + 1]!;
    let l = a.lum[i]!;
    let k = 1;
    if (b && p > 0) {
      // where the wave is for this dot: 0 before it, 1 after; the dots swell a little as it passes
      const t = Math.min(1, Math.max(0, (p * 1.5 - (x + y * 0.4) / span) / 0.5));
      l += (b.lum[i]! - l) * t;
      k += 0.45 * Math.sin(Math.PI * t);
    }
    const r = CELL * (0.04 + 0.5 * l) * k;
    if (r < 0.2) continue;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, Math.min(r, CELL * 0.74), 0, 6.2832);
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function HouseFaces({
  faces,
  ink,
  paper = false,
  focus = 0.24,
  delay = 0,
  className,
  onFace,
}: {
  faces: HouseFace[];
  /** the card's colour: the print's tint */
  ink: string;
  /** a light card: a pale ground with dark dots, where a dark card has a dark ground with light ones */
  paper?: boolean;
  /** how far down a portrait the card looks, 0 (its top) to 1 (its foot) */
  focus?: number;
  /** ms before the first change, so neighbouring cards do not turn together */
  delay?: number;
  className?: string;
  /** which face the card shows now (its index in `faces`) */
  onFace?: (index: number) => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const tell = useRef(onFace);
  useEffect(() => {
    tell.current = onFace;
  });
  const key = faces.map(f => f.src).join('|');

  useEffect(() => {
    const c = cv.current;
    if (!c || !faces.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const T = hex(ink);
    const dot = `rgb(${mix(T, paper ? [24, 22, 20] : [255, 255, 255], paper ? 0.45 : 0.5).map(v => Math.round(v)).join(',')})`;
    let dead = false;
    let seen = false;
    let w = 0;
    let h = 0;
    let g: Grid | null = null;
    const images: (HTMLImageElement | null)[] = faces.map(() => null);
    let screens: (Screen | null)[] = faces.map(() => null);
    let at = 0;
    let raf = 0;
    let timer = 0;
    const ctx = c.getContext('2d');

    const ready = (i: number) => {
      if (screens[i] || !g || !images[i]) return screens[i] ?? null;
      try {
        screens[i] = screenOf(images[i]!, w, h, ink, g, focus, paper);
      } catch {
        screens[i] = null; // a photo that cannot be read (another origin without CORS): no print of it
      }
      return screens[i];
    };
    const still = () => {
      const s = ready(at);
      if (!ctx || !g || !s) return;
      draw(ctx, g, s, null, 0, w, h, dpr, dot);
      c.dataset.drawn = '';
    };
    const size = () => {
      const r = c.getBoundingClientRect();
      const nw = Math.round(r.width);
      const nh = Math.round(r.height);
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw;
      h = nh;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      g = grid(w, h);
      screens = faces.map(() => null);
      still();
    };
    const turn = () => {
      timer = 0;
      if (dead || !seen || document.hidden || reduced.matches || faces.length < 2 || !g || !ctx) return;
      // the next face that has loaded and can be printed
      let to = -1;
      for (let step = 1; step < faces.length; step++) {
        const i = (at + step) % faces.length;
        if (ready(i)) { to = i; break; }
      }
      const from = ready(at);
      if (to < 0 || !from) return void (timer = window.setTimeout(turn, HOLD));
      const next = screens[to]!;
      const t0 = performance.now();
      const frame = (now: number) => {
        raf = 0;
        if (dead || !g) return;
        const p = Math.min(1, (now - t0) / WAVE);
        draw(ctx, g, from, next, p, w, h, dpr, dot);
        if (p < 1) return void (raf = requestAnimationFrame(frame));
        at = to;
        tell.current?.(at);
        timer = window.setTimeout(turn, HOLD);
      };
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!timer && !raf && seen && !document.hidden) timer = window.setTimeout(turn, HOLD + delay);
    };

    faces.forEach((f, i) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        if (dead) return;
        images[i] = im;
        if (i === at) still();
      };
      im.src = f.src;
    });
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      seen = !!e?.isIntersecting;
      if (seen) { size(); kick(); }
    });
    io.observe(c);
    document.addEventListener('visibilitychange', kick);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', kick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for the faces
  }, [key, ink, paper, focus, delay]);

  if (!faces.length) return null;
  return <canvas ref={cv} className={className} aria-hidden />;
}
