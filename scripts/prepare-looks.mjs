// Makes the site's looks from the pictures somebody dropped into a woman's folder, before every build (npm run looks):
//
//   public/club-art/six-angels/<her name>/look-1.png  →  public/club-art/six-angels/looks/<her name>-look-1.webp
//
// So a picture can be replaced on GitHub's website, in any size, without preparing it first. The empty space around her
// is cut off and she is fitted into the site's frame (810 x 2490, see-through, her feet at the bottom edge). The made
// files are not in git. Clips in the folder are used as they are.
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ART = path.resolve(import.meta.dirname, '../public/club-art/six-angels');
const OUT = path.join(ART, 'looks');
/** whose folders, and how many looks each has (clubs/six-angels/looks.ts EXAMPLE_LOOKS) */
const WOMEN = { raluca: 5 };
const WIDTH = 810;
const HEIGHT = 2490;
/** fainter than this (of 255) counts as empty: cut-outs often leave a trace of haze around the figure */
const HAZE = 16;

/** the box around everything that is not see-through; null for an empty picture */
async function outline(picture) {
  const { data, info } = await picture.clone().ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let left = info.width, right = -1, top = info.height, bottom = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[y * info.width + x] <= HAZE) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      bottom = y;
    }
  }
  return right < 0 ? null : { box: { left, top, width: right - left + 1, height: bottom - top + 1 }, whole: left === 0 && top === 0 && right === info.width - 1 && bottom === info.height - 1 };
}

mkdirSync(OUT, { recursive: true });
for (const [name, count] of Object.entries(WOMEN)) {
  const folder = path.join(ART, name);
  const files = readdirSync(folder);
  for (let n = 1; n <= count; n++) {
    const file = `look-${n}.png`;
    if (!existsSync(path.join(folder, file))) throw new Error(`${name}: ${file} is missing in public/club-art/six-angels/${name} (found: ${files.join(', ')})`);
    // turned upright first, so the outline is measured on the picture as it is seen
    const upright = sharp(await sharp(path.join(folder, file)).rotate().png().toBuffer());
    const found = await outline(upright);
    if (!found) throw new Error(`${name}: ${file} is completely see-through`);
    if (found.whole) console.warn(`${name}: ${file} has no see-through background, so it will show as a rectangle`);
    const none = { r: 0, g: 0, b: 0, alpha: 0 };
    await upright
      .extract(found.box)
      .resize(WIDTH, HEIGHT, { fit: 'contain', position: 'bottom', background: none })
      .webp({ quality: 86, alphaQuality: 95 })
      .toFile(path.join(OUT, `${name}-look-${n}.webp`));
  }
  console.log(`${name}: ${count} looks made`);
}
