// scripts/moving-look.mjs with a video, on a drawn shape in a folder of its own. Needs ffmpeg; skipped without it.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const LISTS = 'clubs/six-angels/look-lists.ts';
const HOME = 'public/club-art/six-angels/moving';
const SHAPE = 'color=c=black:s=120x200:r=30:d=0.4,format=rgba,geq=r=200:g=80:b=60:a=255*lt(hypot((X-60-60*T)/25\\,(Y-100)/80)\\,1)';
const encoders = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout ?? '';

describe.skipIf(!encoders.includes('libvpx-vp9'))('a video as her moving look', () => {
  let folder = '';
  const run = (file: string) =>
    spawnSync(process.execPath, [resolve('scripts/moving-look.mjs'), 'Zoé', file], { cwd: folder, encoding: 'utf8', env: { ...process.env, TMPDIR: folder } });
  const leftovers = () => readdirSync(folder).filter(f => f.startsWith('moving-look-'));

  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'look-test-'));
    mkdirSync(join(folder, 'clubs/six-angels'), { recursive: true });
    writeFileSync(join(folder, LISTS), "export const MOVING_LOOKS: readonly string[] = ['ada'];\n");
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', SHAPE, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', join(folder, 'clip.webm')]);
  });
  afterAll(() => rmSync(folder, { recursive: true, force: true }));

  it('changes nothing when the video cannot be read', () => {
    writeFileSync(join(folder, 'broken.webm'), 'no video');
    const { status, stderr } = run('broken.webm');
    expect(status).toBe(1);
    expect(stderr).toContain('Nothing was changed');
    expect(existsSync(join(folder, HOME))).toBe(false);
    expect(readFileSync(join(folder, LISTS), 'utf8')).toContain("['ada']");
    expect(leftovers()).toEqual([]);
  });

  it('takes several, in order, and clears away the ones she had', () => {
    const both = spawnSync(process.execPath, [resolve('scripts/moving-look.mjs'), 'Zoé', 'clip.webm', 'clip.webm'], { cwd: folder, encoding: 'utf8', env: { ...process.env, TMPDIR: folder } });
    expect(both.stderr).toBe('');
    expect(readdirSync(join(folder, HOME)).sort()).toEqual(['zoe-2-still.webp', 'zoe-2.webp', 'zoe-still.webp', 'zoe.webp']);
    expect(readFileSync(join(folder, LISTS), 'utf8')).toContain("['ada', 'zoe', 'zoe-2']");
    expect(run('clip.webm').status).toBe(0);
    expect(readdirSync(join(folder, HOME)).sort()).toEqual(['zoe-still.webp', 'zoe.webp']);
    expect(readFileSync(join(folder, LISTS), 'utf8')).toContain("['ada', 'zoe']");
  });

  it('keeps the transparency and the speed, with the first frame as the still', async () => {
    const { status, stdout } = run('clip.webm');
    expect(stdout).toContain('see-through');
    expect(status).toBe(0);
    const { pages, delay } = await sharp(join(folder, HOME, 'zoe.webp')).metadata();
    expect(pages).toBe(6);
    expect(delay?.[0]).toBe(67);
    for (const file of ['zoe.webp', 'zoe-still.webp']) {
      const corner = await sharp(join(folder, HOME, file)).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
      expect(corner[3]).toBe(0);
    }
    expect(readFileSync(join(folder, LISTS), 'utf8')).toContain("['ada', 'zoe']");
    expect(leftovers()).toEqual([]);
  });
});
