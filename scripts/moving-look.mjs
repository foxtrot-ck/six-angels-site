// Puts a moving picture of a woman first on her page, in place of the one she has (components/club-site/evening/from-club.ts):
//   node scripts/moving-look.mjs <her name> <animated .webp>
// It is cut to her outline, so that she stands as tall as in her other pictures: to what is not see-through, or, when the
// file has a solid light background, to what is not near white (the background itself stays: this does not remove it).
// Saved as public/club-art/six-angels/moving/<name>.webp, with <name>-still.webp for visitors who want no motion, and
// her name is added to MOVING_LOOKS in clubs/six-angels/look-lists.ts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const LISTS = 'clubs/six-angels/look-lists.ts';
const HOME = 'public/club-art/six-angels/moving';
const HEIGHT = 1760; // a phone draws her about 1,650 px tall
const stop = message => {
  console.error(`${message}\nNothing was changed.`);
  process.exit(1);
};

const [who, file] = process.argv.slice(2);
if (!who || !file) stop('Use: node scripts/moving-look.mjs <her name> <animated .webp>');
// as looks.ts movingSrc
const name = who.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
if (!/^[a-z]+$/.test(name)) stop(`"${who}" is not a first name`);
const lists = readFileSync(LISTS, 'utf8');
const line = lists.match(/^export const MOVING_LOOKS: readonly string\[\] = \[(.*)\];$/m) ?? stop(`MOVING_LOOKS is not in ${LISTS}`);

const { pages = 1, delay = [], loop = 0 } = await sharp(file, { limitInputPixels: false }).metadata().catch(e => stop(`${file} cannot be read: ${e.message}`));
if (pages < 2) stop(`${file} does not move. It has to be an animated .webp`);
const page = i => sharp(file, { page: i, pages: 1, limitInputPixels: false }).ensureAlpha();

/** every frame through `job`, six at a time: each one is large */
const each = async job => {
  const out = [];
  for (let i = 0; i < pages; i += 6) out.push(...(await Promise.all(Array.from({ length: Math.min(6, pages - i) }, (_, k) => job(page(i + k))))));
  return out;
};

// where she is in any of the frames, measured small
const SMALL = 600;
const { width, height } = (await page(0).png({ compressionLevel: 0 }).toBuffer({ resolveWithObject: true })).info;
const seeThrough = !(await page(0).stats()).isOpaque;
const box = [Infinity, Infinity, -1, -1];
for (const { data, info } of await each(p => p.resize({ height: SMALL }).raw().toBuffer({ resolveWithObject: true }))) {
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const at = (y * info.width + x) * 4;
      if (seeThrough ? data[at + 3] > 40 : Math.min(data[at], data[at + 1], data[at + 2]) < 200) {
        box[0] = Math.min(box[0], x);
        box[1] = Math.min(box[1], y);
        box[2] = Math.max(box[2], x);
        box[3] = Math.max(box[3], y);
      }
    }
  }
}
if (box[2] < 0) stop('Nobody was found in the picture');
const scale = height / SMALL;
const left = Math.max(0, Math.floor((box[0] - 4) * scale));
const top = Math.max(0, Math.floor((box[1] - 4) * scale));
const area = { left, top, width: Math.min(width, Math.ceil((box[2] + 5) * scale)) - left, height: Math.min(height, Math.ceil((box[3] + 2) * scale)) - top };

const frames = await each(p => p.extract(area).resize({ height: HEIGHT, withoutEnlargement: true }).png({ compressionLevel: 1 }).toBuffer());
const moving = await sharp(frames, { join: { animated: true } }).webp({ quality: 82, delay, loop }).toBuffer();
const still = await sharp(frames[0]).webp({ quality: 90 }).toBuffer();

mkdirSync(HOME, { recursive: true });
writeFileSync(`${HOME}/${name}.webp`, moving);
writeFileSync(`${HOME}/${name}-still.webp`, still);
const names = [...new Set([...line[1].matchAll(/'([^']+)'/g)].map(m => m[1]).concat(name))];
writeFileSync(LISTS, lists.replace(line[0], () => `export const MOVING_LOOKS: readonly string[] = [${names.map(n => `'${n}'`).join(', ')}];`));
console.log(`${name}: ${pages} frames, ${(moving.length / 1e6).toFixed(1)} MB, ${seeThrough ? 'see-through' : 'WITH A SOLID BACKGROUND, which will show on the page'}`);
