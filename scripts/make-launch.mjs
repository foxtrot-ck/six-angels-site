// The iPhone's launch pictures (lib/club-site/launch.ts), one plain colour each: node scripts/make-launch.mjs
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('..', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const background = read('themes/index.ts').match(/manifest: \{ background: '(#[0-9a-f]{6})'/)[1];
for (const [, w, h, r] of read('lib/club-site/launch.ts').matchAll(/^ {2}\[(\d+), (\d+), (\d)\],$/gm)) {
  const [width, height] = [w * r, h * r];
  await sharp({ create: { width, height, channels: 3, background } }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(new URL(`public/icons/app-launch-${width}x${height}.png`, root).pathname);
}
