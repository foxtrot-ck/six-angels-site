'use client';
// The cloth version of the white curtain (?curtain=cloth on /prototype), after the Verlet cloth in Matthew's curtain demo.
// Two halves of real cloth, each a grid of points held together by springs, drawn with WebGL and textured with
// Matthew's curtain photo. The top row of each half is pinned to a rail: on 'down' the rails lower from above the screen
// and the cloth trails, swings and settles; on 'open' each rail slides out to its side and gathers, so the cloth lags
// behind and its hem swings after it. Nothing is keyframed, so it never plays quite the same way twice.
// EncoreCurtain drives it by phase; the photo curtain (plain CSS) stays the default and the fallback without WebGL.
import { useEffect, useRef } from 'react';

export type ClothPhase = 'idle' | 'down' | 'hold' | 'open';

const NX = 18; // points across one half
const NY = 26; // points down
const DROP_S = 1.0; // the rails lower over this long
const OPEN_S = 1.3; // and draw apart over this long
const TEX = '/club-art/six-angels/curtain/white.webp';
const TEX_ASPECT = 640 / 948; // one repeat of the photo, width over height

type Pt = { x: number; y: number; z: number; px: number; py: number; pz: number; rx: number };
type Half = { side: -1 | 1; pts: Pt[]; cons: [number, number, number][] };

const at = (x: number, y: number) => y * NX + x;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
// the drop eases in and out, so the rails don't stop dead and whip the cloth up into a ball
const easeDrop = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

function makeHalf(side: -1 | 1, W: number, H: number): Half {
  const w = W / 2 + 24; // a little overlap in the middle so no seam shows
  const x0 = side < 0 ? -24 : W / 2;
  const pts: Pt[] = [];
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      const px = x0 + (w * x) / (NX - 1);
      const py = -H + (H * y) / (NY - 1);
      const pz = Math.sin(x * 1.9) * 7 + Math.sin(x * 0.7 + 1.3) * 4;
      pts.push({ x: px, y: py, z: pz, px, py, pz, rx: px });
    }
  const dx = w / (NX - 1), dy = H / (NY - 1), dg = Math.hypot(dx, dy);
  const cons: [number, number, number][] = [];
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      if (x < NX - 1) cons.push([at(x, y), at(x + 1, y), dx]);
      if (y < NY - 1) cons.push([at(x, y), at(x, y + 1), y === NY - 2 ? dy * (1 + 0.05 * Math.sin(x * 1.7)) : dy]);
      if (x < NX - 1 && y < NY - 1) {
        cons.push([at(x, y), at(x + 1, y + 1), dg]);
        cons.push([at(x + 1, y), at(x, y + 1), dg]);
      }
      if (x < NX - 2) cons.push([at(x, y), at(x + 2, y), dx * 2]);
      if (y < NY - 2) cons.push([at(x, y), at(x, y + 2), dy * 2]);
    }
  return { side, pts, cons };
}

export function ClothCurtain({ phase, className }: { phase: ClothPhase; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase);
  const startRef = useRef<{ phase: ClothPhase; at: number }>({ phase, at: 0 });

  useEffect(() => {
    phaseRef.current = phase;
    startRef.current = { phase, at: performance.now() };
  }, [phase]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!canvas || !gl) return;

    const vs = `attribute vec2 pos; attribute vec2 uv; attribute float shade; uniform vec2 size;
      varying vec2 vuv; varying float vsh;
      void main(){ vuv=uv; vsh=shade; gl_Position=vec4(pos.x/size.x*2.0-1.0, 1.0-pos.y/size.y*2.0, 0.0, 1.0); }`;
    const fs = `precision mediump float; varying vec2 vuv; varying float vsh; uniform sampler2D tex;
      void main(){ vec4 c=texture2D(tex, vec2(fract(vuv.x), vuv.y)); if(c.a<0.04) discard; gl_FragColor=vec4(c.rgb*vsh, c.a); }`;
    const shader = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const aPos = gl.getAttribLocation(prog, 'pos'), aUv = gl.getAttribLocation(prog, 'uv'), aSh = gl.getAttribLocation(prog, 'shade');
    const uSize = gl.getUniformLocation(prog, 'size');
    const posBuf = gl.createBuffer(), uvBuf = gl.createBuffer(), shBuf = gl.createBuffer(), ixBuf = gl.createBuffer();

    const ix: number[] = [];
    for (let y = 0; y < NY - 1; y++)
      for (let x = 0; x < NX - 1; x++) ix.push(at(x, y), at(x, y + 1), at(x + 1, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ixBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);

    const tex = gl.createTexture();
    let ready = false;
    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
    };
    img.src = TEX;

    let W = 0, H = 0, CH = 0;
    let halves: Half[] = [];
    let uvs: Float32Array[] = [];
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      CH = H * 1.07; // a touch taller than the screen, as the photo curtain
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      halves = [makeHalf(-1, W, CH), makeHalf(1, W, CH)];
      // the photo repeats across each half at its own aspect; the right half is mirrored so the middle edges match
      const tileW = CH * TEX_ASPECT;
      uvs = halves.map(h => {
        const u = new Float32Array(NX * NY * 2);
        const w = W / 2 + 24;
        for (let y = 0; y < NY; y++)
          for (let x = 0; x < NX; x++) {
            const i = at(x, y), across = (w * x) / (NX - 1);
            u[i * 2] = (h.side < 0 ? w - across : across) / tileW + 8; // +8 keeps fract() positive
            u[i * 2 + 1] = y / (NY - 1);
          }
        return u;
      });
    };
    resize();
    window.addEventListener('resize', resize);

    // where the pinned top row of a half is now
    const rail = (h: Half, x: number, ph: ClothPhase, t: number) => {
      const w = W / 2 + 24, x0 = h.side < 0 ? -24 : W / 2;
      const rest = x0 + (w * x) / (NX - 1);
      if (ph === 'down') return { x: rest, y: -CH + CH * easeDrop(t / DROP_S) };
      if (ph === 'hold') return { x: rest, y: 0 };
      if (ph === 'open') {
        // the rail slides out to its side and gathers toward its outer end, then keeps going off screen
        const e = easeDrop(t / OPEN_S);
        const outer = h.side < 0 ? x0 : x0 + w;
        const gathered = outer + (rest - outer) * (1 - 0.8 * e);
        return { x: gathered + h.side * e * (W * 0.62), y: 0 };
      }
      return { x: rest, y: -CH * 1.2 };
    };

    const step = (dt: number, now: number) => {
      const { phase: ph, at: t0 } = startRef.current;
      const t = (now - t0) / 1000;
      const g = 1500 * dt * dt;
      // a gust that kicks in as she lands and dies away
      const shake = ph === 'down' || ph === 'hold' ? Math.exp(-Math.max(0, (ph === 'hold' ? t + DROP_S : t) - 0.8) * 2.4) * 60 : 0;
      for (const h of halves) {
        const P = h.pts;
        for (let x = 0; x < NX; x++) {
          const r = rail(h, x, ph, t), p = P[at(x, 0)]!;
          p.x = r.x; p.y = r.y; p.px = p.x; p.py = p.y;
        }
        for (let i = NX; i < P.length; i++) {
          const p = P[i]!;
          const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985, vz = (p.z - p.pz) * 0.94;
          p.px = p.x; p.py = p.y; p.pz = p.z;
          const gust = Math.sin(now / 1000 * 1.6 + p.x * 0.012 + p.y * 0.004) * 4;
          const hem = Math.max(0, p.y) / Math.max(1, H);
          const sh = Math.sin(now / 1000 * 30 + p.x * 0.008) * shake * dt * hem;
          p.x += vx + sh * 0.35;
          p.y += vy + g;
          p.z += vz + gust * dt + sh * 0.4;
        }
        for (let k = 0; k < 5; k++)
          for (const [a, b, rest] of h.cons) {
            const A = P[a]!, B = P[b]!;
            const aPin = a < NX, bPin = b < NX;
            if (aPin && bPin) continue;
            const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z;
            const d = Math.hypot(dx, dy, dz) || 1e-6, diff = (d - rest) / d;
            if (aPin) { B.x -= dx * diff; B.y -= dy * diff; B.z -= dz * diff; }
            else if (bPin) { A.x += dx * diff; A.y += dy * diff; A.z += dz * diff; }
            else {
              A.x += dx * diff * 0.5; A.y += dy * diff * 0.5; A.z += dz * diff * 0.5;
              B.x -= dx * diff * 0.5; B.y -= dy * diff * 0.5; B.z -= dz * diff * 0.5;
            }
          }
      }
    };

    // jump a half straight to hanging under its rail (no swing), for the start of a drop
    const hang = (ph: ClothPhase) => {
      for (const h of halves)
        for (let y = 0; y < NY; y++)
          for (let x = 0; x < NX; x++) {
            const r = rail(h, x, ph, 0), p = h.pts[at(x, y)]!;
            p.x = p.px = r.x;
            p.y = p.py = r.y + (CH * y) / (NY - 1);
            p.z = p.pz = Math.sin(x * 1.9) * 7 + Math.sin(x * 0.7 + 1.3) * 4;
          }
    };

    const draw = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!ready || startRef.current.phase === 'idle') return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(uSize, W, H);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      halves.forEach((h, n) => {
        const pos = new Float32Array(NX * NY * 2), shade = new Float32Array(NX * NY);
        for (let y = 0; y < NY; y++)
          for (let x = 0; x < NX; x++) {
            const i = at(x, y), p = h.pts[i]!;
            pos[i * 2] = p.x;
            pos[i * 2 + 1] = p.y;
            const zl = h.pts[at(Math.max(0, x - 1), y)]!.z, zr = h.pts[at(Math.min(NX - 1, x + 1), y)]!.z;
            // the photo has its own folds and light; the sim only adds the swing's shading on top
            shade[i] = Math.min(1.08, Math.max(0.78, 1 + (zr - zl) * 0.01 * h.side));
          }
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
        gl.bufferData(gl.ARRAY_BUFFER, uvs[n]!, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aUv);
        gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, shBuf);
        gl.bufferData(gl.ARRAY_BUFFER, shade, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aSh);
        gl.vertexAttribPointer(aSh, 1, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ixBuf);
        gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      });
    };

    let raf = 0, last = performance.now(), acc = 0, seen: ClothPhase = 'idle';
    const loop = (now: number) => {
      const ph = startRef.current.phase;
      if (ph === 'down' && seen !== 'down') hang('down');
      seen = ph;
      if (ph !== 'idle') {
        acc += Math.min(50, now - last);
        let n = 0;
        while (acc >= 1000 / 60 && n < 4) { step(1 / 60, now); acc -= 1000 / 60; n++; }
        if (n === 4) acc = 0;
      }
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className={className} />;
}
