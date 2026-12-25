// The site without its club (scripts/unbranded/make.mjs): it can still be made from the site as it is now, and holds
// nothing of the club's. When this fails after a change here, the message names the file and the word: scripts/unbranded/rules.mjs.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import config from '@/clubs/six-angels/config';
import { exampleShifts } from '@/clubs/six-angels/examples';
import { houseById } from '@/clubs/six-angels/houses';

const dir = mkdtempSync(path.join(tmpdir(), 'unbranded-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const make = (...args: string[]) => execFileSync('node', ['scripts/unbranded/make.mjs', ...args], { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, VERCEL: '' } });

describe('the site without its club', () => {
  it('is made under the next club’s name, without the club’s keys, pictures and logo', () => {
    const out = path.join(dir, 'next');
    // it fails by itself when a word of the club's is left
    make(out, '--id', 'salon-x', '--name', 'Salon X');
    expect(readFileSync(path.join(out, 'clubs/salon-x/config.ts'), 'utf8')).toContain("name: 'Salon X'");
    for (const file of ['clubs/six-angels', 'secrets', 'public/club-art/salon-x/raluca', 'scripts/unbranded']) expect(existsSync(path.join(out, file)), file).toBe(false);
    expect(existsSync(path.join(out, 'public/icons/app-club-salon-x-512.png'))).toBe(true);
  }, 60_000);

  it('never rewrites a checkout outside the build server, or a folder that holds something', () => {
    expect(() => make('--in-place')).toThrow(/only runs on Vercel/);
    expect(() => make('.')).toThrow(/is not empty/);
  }, 60_000);
});

describe('the invented women’s invented days', () => {
  const ids = [1, 2, 3, 4, 5, 6].map(n => `six-angels-example-${n}`);
  const shifts = exampleShifts(ids, new Date('2026-12-25T12:00:00Z'), 'Europe/Zurich');

  it('has all but one of them in on each of eight days, at houses the site has', () => {
    const days = new Map<number, Set<string>>();
    for (const s of shifts) days.set(+s.start, (days.get(+s.start) ?? new Set()).add(s.profileId));
    expect([...days.values()].map(d => d.size)).toEqual(Array(8).fill(5));
    expect(shifts[0]!.start.toISOString()).toBe('2026-12-24T23:00:00.000Z');
    for (const s of shifts) expect(houseById(s.houseId!), s.houseId).toBeDefined();
  });

  it('stays off for a club that did not ask for it', () => expect(config.exampleRoster).toBeUndefined());
});
