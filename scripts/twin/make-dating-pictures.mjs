// Makes the pictures of the twin's dating flavour (twin/README.md) from ones this repository already has:
// node scripts/twin/make-dating-pictures.mjs. Nothing is generated: an invented woman's two everyday outfits (AI-generated,
// public/club-art/six-angels/looks) are copied and cropped, and stood before the site's own flower photographs, out of focus.
// Only the jumper and the ski jacket are ever read. Run it again when one of those files changes.
import { copyFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { DISC, WAVES } from '../../twin/dating/mark.ts';

const PUBLIC = path.resolve(import.meta.dirname, '../../public');
const ART = path.join(PUBLIC, 'club-art/six-angels');
const OUT = path.join(PUBLIC, 'twin/dating');
mkdirSync(OUT, { recursive: true });

for (const look of ['everyday', 'ski']) {
  copyFileSync(path.join(ART, `looks/tilda-${look}.webp`), path.join(OUT, `look-${look}.webp`));
  for (const end of ['mp4', 'av1.mp4']) copyFileSync(path.join(ART, `spins/tilda-${look}.${end}`), path.join(OUT, `turn-${look}.${end}`));
}

// the site's photo frame (clubs/six-angels/examples.ts EXAMPLE_PHOTO); `wide` is her width in it, `top` where her picture begins (above the frame: her head is higher in it)
const FRAME = { width: 912, height: 1140 };
const PHOTOS = [
  { look: 'everyday', ground: 'heliconia', side: 'left', blur: 48, wide: 1130, top: -130 },
  { look: 'ski', ground: 'anthurium', side: 'right', blur: 40, wide: 800, top: 70 },
  { look: 'everyday', ground: 'king-protea', side: 'left', blur: 90, wide: 610, top: 90 },
];
for (const [i, { look, ground, side, blur, wide, top }] of PHOTOS.entries()) {
  const back = await sharp(path.join(PUBLIC, `disguise/flowers/${ground}.jpg`)).resize({ ...FRAME, fit: 'cover', position: side }).blur(blur).toBuffer();
  const her = sharp(await sharp(path.join(OUT, `look-${look}.webp`)).resize({ width: wide }).png().toBuffer());
  const { height } = await her.metadata();
  const left = Math.max(0, Math.round((wide - FRAME.width) / 2));
  const cut = await her.extract({ left, top: Math.max(0, -top), width: Math.min(wide, FRAME.width), height: Math.min(height + Math.min(0, top), FRAME.height - Math.max(0, top)) }).toBuffer();
  const photo = await sharp(back).composite([{ input: cut, left: Math.max(0, Math.round((FRAME.width - wide) / 2)), top: Math.max(0, top) }]).png().toBuffer();
  await sharp(photo).webp({ quality: 84 }).toFile(path.join(OUT, `photo-${i + 1}.webp`));
  await sharp(photo).resize(800, 1000).webp({ quality: 82 }).toFile(path.join(OUT, `photo-${i + 1}-800.webp`));
}

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1f2a2c"/><g transform="translate(106 70) scale(3)" fill="#fff" stroke="none"><circle cx="${DISC.cx}" cy="${DISC.cy}" r="${DISC.r}"/>${WAVES.map(d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`).join('')}</g></svg>`;
for (const size of [180, 192, 512]) await sharp(Buffer.from(icon), { density: 144 }).resize(size, size).png().toFile(path.join(OUT, `icon-${size}.png`));
