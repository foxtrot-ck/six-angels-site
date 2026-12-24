// Plays her clips over her still pictures. A clip is an ordinary video with the colour in the top half and the
// transparency in the bottom half (Safari and Chrome share no transparent video format); a small shader joins the two.
//
//   const p = new LooksPlayer(canvas, { base: '/clips/', clips, look: 'ski', onLook: (look) => swap the still picture });
//   p.change('evening')  -> true: the clip plays and onLook('evening') comes at its end; false: no clip, fade as before
//
// The canvas covers the clip's frame, not the still's: see FRAME for where the still stands inside it.

/** the still picture's box inside the clip, as parts of the clip's size (from shots.py) */
export const FRAME = { left: (157 - 80) / 560, top: 16 / 1280, width: 406 / 560, height: 1248 / 1280, ratio: 560 / 1280 };

const FADE_MS = 200;
const REST_MS = [3500, 7000];

const VERTEX = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
// half a pixel is kept clear of the seam between the halves, so neither bleeds into the other
const FRAGMENT = `precision mediump float; varying vec2 v; uniform sampler2D t; uniform float h;
void main() {
  float y = clamp(v.y, h, 1.0 - h) * 0.5;
  float a = clamp((texture2D(t, vec2(v.x, y + 0.5)).g - 0.02) / 0.96, 0.0, 1.0);
  gl_FragColor = vec4(texture2D(t, vec2(v.x, y)).rgb * a, a);
}`;

export class LooksPlayer {
  constructor(canvas, { base = '', clips, look, onLook = () => {} }) {
    Object.assign(this, { canvas, base, clips, look, onLook, videos: new Map(), playing: null, timer: 0, gone: false });
    canvas.style.opacity = '0';
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.still || !this.#setUp()) return;
    canvas.addEventListener('webglcontextlost', this.#lost = () => this.destroy());
    document.addEventListener('visibilitychange', this.#seen = () => (document.hidden ? this.#stop() : this.#rest()));
    this.#load();
    this.#rest();
  }
  #lost;
  #seen;

  /** the clip from the look she wears to this one, or false if the page should fade instead */
  change(to) {
    if (to === this.look) return true;
    const name = [`${this.look}-${to}`, `${to}-${this.look}-back`].find(n => this.videos.has(n));
    const video = name && this.videos.get(name);
    if (this.gone || this.still || !video || video.readyState < 3 || this.playing?.change) {
      this.#stop();
      this.look = to;
      this.#load();
      this.#rest();
      return false;
    }
    const start = () => this.#play(video, true, () => {
      this.look = to;
      this.onLook(to);
      this.#load();
    });
    clearTimeout(this.timer);
    if (this.playing) {
      // an idle movement is running: let it fade into the still picture first, which is where the change begins
      this.playing.video.pause();
      this.playing = { video, change: true };
      this.#fade(0);
      this.timer = setTimeout(start, FADE_MS);
    } else start();
    return true;
  }

  destroy() {
    this.gone = true;
    this.#stop();
    this.canvas.removeEventListener('webglcontextlost', this.#lost);
    document.removeEventListener('visibilitychange', this.#seen);
    for (const v of this.videos.values()) {
      v.removeAttribute('src');
      v.replaceChildren();
      v.load();
    }
    this.videos.clear();
  }

  #setUp() {
    const gl = (this.gl = this.canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }));
    if (!gl) return false;
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [['MIN_FILTER', gl.LINEAR], ['MAG_FILTER', gl.LINEAR], ['WRAP_S', gl.CLAMP_TO_EDGE], ['WRAP_T', gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], v);
    this.half = gl.getUniformLocation(program, 'h');
    return true;
  }

  /** only what can be needed next: this look's idle movement and the changes that start from it */
  #load() {
    if (this.gone || this.still) return;
    const wanted = new Set([`${this.look}-idle`]);
    for (const n of Object.keys(this.clips)) {
      const [from, to] = n.split('-');
      if (to === 'idle') continue;
      if (from === this.look) wanted.add(n);
      if (to === this.look) wanted.add(`${n}-back`);
    }
    for (const n of wanted) {
      if (this.videos.has(n) || !this.clips[n.replace(/-back$/, '')]) continue;
      const v = document.createElement('video');
      Object.assign(v, { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous' });
      for (const [file, codecs] of [['av1.mp4', 'av01.0.08M.08'], ['mp4', 'avc1.640033']]) {
        const s = document.createElement('source');
        s.src = `${this.base}${n}.${file}`;
        s.type = `video/mp4; codecs="${codecs}"`;
        v.append(s);
      }
      this.videos.set(n, v);
      v.load();
    }
  }

  #draw(video) {
    const { gl, canvas } = this;
    const w = video.videoWidth, h = video.videoHeight / 2;
    if (!w) return;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    gl.viewport(0, 0, w, h);
    gl.uniform1f(this.half, 1 / h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  #play(video, change, done) {
    const mine = (this.playing = { video, change });
    let shown = false;
    const next = video.requestVideoFrameCallback ? f => video.requestVideoFrameCallback(f) : requestAnimationFrame;
    const frame = () => {
      if (this.playing !== mine) return;
      this.#draw(video);
      // the first frame is the still picture itself, so it can appear at once
      if (!shown) {
        shown = true;
        this.canvas.style.transition = 'none';
        this.canvas.style.opacity = '1';
      }
      next(frame);
    };
    const end = () => {
      video.onended = null;
      if (this.playing !== mine) return;
      this.playing = null;
      done?.();
      // the last frame is the next still picture: give the page two frames to put it underneath, then step aside
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!this.playing) this.#fade(0);
        this.#rest();
      }));
    };
    video.onended = end;
    video.currentTime = 0;
    next(frame);
    video.play().catch(end); // a phone saving power may refuse: the still picture takes over
  }

  #rest() {
    clearTimeout(this.timer);
    if (this.gone || this.still || document.hidden || this.playing) return;
    const wait = REST_MS[0] + Math.random() * (REST_MS[1] - REST_MS[0]);
    this.timer = setTimeout(() => {
      const idle = this.videos.get(`${this.look}-idle`);
      if (idle?.readyState >= 3 && !this.playing) this.#play(idle, false);
      else this.#rest();
    }, wait);
  }

  #stop() {
    clearTimeout(this.timer);
    this.playing?.video.pause();
    this.playing = null;
    this.#fade(0);
  }

  #fade(to) {
    this.canvas.style.transition = `opacity ${FADE_MS}ms linear`;
    this.canvas.style.opacity = String(to);
  }
}
