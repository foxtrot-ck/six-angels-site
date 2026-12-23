// The plain names and icons for the home screen (lib/club-site/looks.ts) and the installed app's PIN (lib/club-site/pin.ts).
import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as manifest } from '../app/manifest.webmanifest/route';
import { LOOKS, lookIcon, makeLook, readLook } from '../lib/club-site/looks';
import { NO_PIN, PIN_GRACE_MS, checkPin, hasPin, hashPin, pinWait, seenLately } from '../lib/club-site/pin';
import { ALWAYS_PUBLIC } from '../lib/club-site/routes';

afterEach(() => vi.unstubAllEnvs());

describe('looks', () => {
  it('a token names a look and its language, and nothing else does', () => {
    expect(makeLook('weather', 'de').name).toBe('Wetter');
    expect(readLook(makeLook('garden', 'fr').token)).toEqual({ token: 'garden-fr', id: 'garden', name: 'Jardin' });
    for (const bad of [null, '', 'weather', 'weather-xx', 'angels-de', 'constructor-de', '<b>-de']) expect(readLook(bad)).toBeNull();
  });

  it('every icon is there and readable before the password', () => {
    for (const id of LOOKS)
      for (const size of [180, 192, 512] as const) {
        expect(existsSync(`public${lookIcon(id, size)}`), id).toBe(true);
        expect(ALWAYS_PUBLIC.test(lookIcon(id, size))).toBe(true);
      }
  });

  it('a look’s manifest never names the club, and keeps the look in the start address', async () => {
    vi.stubEnv('CLUB_SITE', 'six-angels');
    const own = await manifest(new Request('https://x.test/manifest.webmanifest')).json();
    expect(own).toMatchObject({ id: '/', name: '6 Angels', start_url: '/', display: 'standalone' });
    const text = await manifest(new Request('https://x.test/manifest.webmanifest?as=recipes-en')).text();
    expect(text).not.toMatch(/angels/i);
    expect(JSON.parse(text)).toMatchObject({ id: '/?as=recipes-en', name: 'Recipes', start_url: '/?as=recipes-en', display: 'standalone' });
  });
});

describe('PIN', () => {
  it('is kept as a salted hash', async () => {
    const stored = await hashPin('1234');
    expect(stored).not.toContain('1234.');
    expect(stored).not.toBe(await hashPin('1234'));
    expect(await checkPin('1234', stored)).toBe(true);
    expect(await checkPin('1235', stored)).toBe(false);
    expect(await checkPin('1234', 'broken')).toBe(false);
  });

  it('asks again after half a minute away, and when the clock went back', () => {
    expect(seenLately('1000', 1000 + PIN_GRACE_MS - 1)).toBe(true);
    expect(seenLately('1000', 1000 + PIN_GRACE_MS)).toBe(false);
    expect(seenLately('5000', 1000)).toBe(false);
    expect(seenLately(null, 1000)).toBe(false);
  });

  it('knows none from set, and slows down guessing', () => {
    expect(hasPin(null)).toBe(false);
    expect(hasPin(NO_PIN)).toBe(false);
    expect([1, 4, 5, 6, 20].map(pinWait)).toEqual([0, 0, 30_000, 60_000, 900_000]);
  });
});
