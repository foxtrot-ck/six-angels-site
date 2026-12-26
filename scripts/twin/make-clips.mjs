// Films the twin's clips from its drawings (twin/draw.ts): node scripts/twin/make-clips.mjs. Needs ffmpeg; run it again only
// when a figure's drawing changes. The turning ones carry colour on top and transparency below, as spin.tsx reads them,
// and stand in the frame spin.module.css expects.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import sharp from 'sharp';
import { drawFigure, drawPhoto } from '../../twin/draw.ts';

const OUT = path.resolve(import.meta.dirname, '../../public/twin');
const FRAMES = 80;
const H264 = ['-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
const AV1 = ['-c:v', 'libsvtav1', '-crf', '40', '-preset', '8', '-svtav1-params', 'lp=1', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];

async function film(width, height, fps, frames, outputs) {
  const ffmpeg = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${width}x${height}`, '-r', String(fps), '-i', '-', ...outputs.flatMap(([file, how]) => [...how, path.join(OUT, file)])], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ffmpeg, 'exit');
  for (const frame of frames) if (!ffmpeg.stdin.write(await frame())) await once(ffmpeg.stdin, 'drain');
  ffmpeg.stdin.end();
  const [code] = await done;
  if (code) throw new Error(`ffmpeg stopped with ${code}`);
}

const turning = (look, turn) => async () => {
  const figure = sharp(Buffer.from(drawFigure('cone', look, turn))).resize(406, 1248, { fit: 'fill' }).extend({ left: 77, right: 77, top: 16, bottom: 16, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const [colour, alpha] = await Promise.all([figure.clone().removeAlpha().raw().toBuffer(), figure.clone().extractChannel(3).toColourspace('b-w').raw().toBuffer()]);
  const mask = Buffer.alloc(alpha.length * 3);
  for (let i = 0; i < alpha.length; i++) mask.fill(alpha[i], i * 3, i * 3 + 3);
  return Buffer.concat([colour, mask]);
};
await Promise.all(
  ['dress', 'ski', 'everyday'].map(look =>
    film(560, 2560, 32, Array.from({ length: FRAMES + 1 }, (_, i) => turning(look, i / FRAMES)), [[`cone-${look}.mp4`, H264], [`cone-${look}.av1.mp4`, AV1]]),
  ),
);
// the framed clip: slowly closer to one drawing
const still = await sharp(Buffer.from(drawPhoto('cube', 2, 1080, 1920))).removeAlpha().png().toBuffer();
await film(720, 1280, 24, Array.from({ length: 96 }, (_, i) => () => {
  const by = Math.round(60 * Math.sin((i / 96) * Math.PI));
  return sharp(still).extract({ left: by, top: Math.round(by * 16 / 9), width: 1080 - 2 * by, height: 1920 - 2 * Math.round(by * 16 / 9) }).resize(720, 1280, { fit: 'fill' }).raw().toBuffer();
}), [['clip.mp4', H264]]);
