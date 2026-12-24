// The Tear Stub's sounds (tear-stub.tsx), after Construct Design's: short band-passed noise ticks (a hole of the
// perforation giving, the grab, the rip) and one low falling tone (the stamp). Silent until the visitor has touched
// the page (the browser's own rule), when the page is muted (`data-cd-mute="1"` on <html>), and if Web Audio fails.

let audio: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === 'undefined' || document.documentElement.dataset.cdMute === '1') return null;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  const AC = window.AudioContext;
  if (!AC) return null;
  audio ??= new AC();
  return audio;
}

/** a noise tick: `f` the band's centre in Hz, `d` its length and `at` its delay in seconds, `g` its peak gain */
export function blip({ f, d, g, at = 0 }: { f: number; d: number; g: number; at?: number }) {
  try {
    const ctx = context();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const buf = ctx.createBuffer(1, Math.max(1, Math.ceil(ctx.sampleRate * d)), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(g, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + d + 0.01);
  } catch {
    /* no sound, no matter */
  }
}

/** a sine that falls from `f` to `to` Hz over `d` seconds, `at` seconds from now */
export function tone({ f, to, d, g, at = 0 }: { f: number; to: number; d: number; g: number; at?: number }) {
  try {
    const ctx = context();
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + d);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(g, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + d + 0.01);
  } catch {
    /* no sound, no matter */
  }
}
