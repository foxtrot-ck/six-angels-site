'use client';
// She turns once in what she wears: her still picture stands first, then a short clip plays in its place and ends on the
// same picture. One outfit per turn; a change of outfit is the page's own (her-stage.tsx, phone/figure-stage.tsx).
//
// The clip is an ordinary video with the colour in the top half and the transparency in the bottom half, because Safari
// and Chrome share no transparent video format; a small shader joins the two (after scripts/animate-looks/player.js).
// Nothing is loaded for a visitor who asks for less motion or less data, or while she is not on screen, and wherever the
// clip cannot play her still picture simply stays.
import { useEffect, useRef, type ReactNode } from 'react';
import c from './spin.module.css';

/** how long her last frame stays while the look fades out of view, when the visitor leaves in the middle of a turn */
const LEAVE_MS = 1200;

const VERTEX = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
// half a pixel is kept clear of the seam between the halves, so neither bleeds into the other
const FRAGMENT = `precision mediump float; varying vec2 v; uniform sampler2D t; uniform float h;
void main() {
  float y = clamp(v.y, h, 1.0 - h) * 0.5;
  float a = clamp((texture2D(t, vec2(v.x, y + 0.5)).g - 0.02) / 0.96, 0.0, 1.0);
  gl_FragColor = vec4(texture2D(t, vec2(v.x, y)).rgb * a, a);
}`;

/** draws a frame of the clip on the canvas; null where the browser has no WebGL */
function painter(canvas: HTMLCanvasElement): ((video: HTMLVideoElement) => boolean) | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const half = gl.getUniformLocation(program, 'h');
  return video => {
    const w = video.videoWidth;
    const h = video.videoHeight / 2;
    if (!w || gl.isContextLost()) return false;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(half, 1 / h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };
}

export function Spin({ src, on, wait, children }: {
  /** the clip without its ending; none: only her picture */
  src?: string;
  /** she is wearing this look now: she turns once, each time it comes on */
  on: boolean;
  /** how long she stands before she turns, in ms */
  wait: number;
  /** her still picture */
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leaving = useRef(0);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv || !src || !on) return;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    window.clearTimeout(leaving.current);
    el.removeAttribute('data-turning');

    let gone = false;
    let timer = 0;
    let raf = 0;
    let video: HTMLVideoElement | null = null;
    const stand = () => el.removeAttribute('data-turning');

    const turn = () => {
      const v = video;
      if (gone || !v) return;
      // the entry question (intro/club-intro.tsx) lies over the page: she waits until the visitor can see her
      if (document.querySelector('[data-club-intro]')) {
        timer = window.setTimeout(turn, 500);
        return;
      }
      const draw = painterOf(cv);
      if (!draw) return;
      const frame = () => {
        if (gone || v.ended) return;
        // the first frame is her picture itself, so the clip can take its place at once
        if (v.readyState >= 2 && draw(v) && !el.hasAttribute('data-turning')) el.setAttribute('data-turning', '');
        raf = requestAnimationFrame(frame);
      };
      v.onended = stand;
      // a phone saving power may refuse to play: her picture stays
      v.play().then(() => {
        raf = requestAnimationFrame(frame);
      }, stand);
    };

    const load = () => {
      const since = performance.now();
      const v = document.createElement('video');
      video = v;
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      for (const [file, codecs] of [['av1.mp4', 'av01.0.08M.08'], ['mp4', 'avc1.640033']]) {
        const s = document.createElement('source');
        s.src = `${src}.${file}`;
        s.type = `video/mp4; codecs="${codecs}"`;
        v.append(s);
      }
      v.oncanplaythrough = () => {
        v.oncanplaythrough = null;
        timer = window.setTimeout(turn, Math.max(0, wait - (performance.now() - since)));
      };
      v.load();
    };

    // both of her pages (desktop and phone) are in the document; only the one on show loads the clip
    const seen = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      seen.disconnect();
      load();
    });
    seen.observe(el);

    return () => {
      gone = true;
      seen.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      leaving.current = window.setTimeout(stand, LEAVE_MS);
      if (!video) return;
      video.oncanplaythrough = null;
      video.onended = null;
      video.pause();
      video.replaceChildren();
      video.load();
    };
  }, [src, on, wait]);

  if (!src) return children;
  return (
    <div ref={box} className={c.spin}>
      {children}
      <canvas ref={canvas} className={c.canvas} aria-hidden />
    </div>
  );
}

/** one painter per canvas: it is made the first time she turns and kept for the next */
const painters = new WeakMap<HTMLCanvasElement, ReturnType<typeof painter>>();
function painterOf(canvas: HTMLCanvasElement) {
  if (!painters.has(canvas)) painters.set(canvas, painter(canvas));
  return painters.get(canvas) ?? null;
}
