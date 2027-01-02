// The pitch's looks (lib/club-site/skin.ts): what counts as one, that the proxy passes a pick on and keeps it, that
// nobody can set it past the proxy, and that type stays readable on the warm grounds (themes/angels/warm.css).
import { readFileSync } from 'node:fs';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isDarkLook, isSkin, LOOK_SKIN, lookOf, LOOKS, SKIN_BARS, SKIN_COOKIE, SKIN_HEADER } from '../lib/club-site/skin';
import { proxy } from '../proxy';

const passed = (r: Response) => r.headers.get(`x-middleware-request-${SKIN_HEADER}`);
const ask = (path: string, headers: Record<string, string> = {}) => proxy(new NextRequest(`http://localhost${path}`, { headers }));

describe('skin', () => {
  beforeEach(() => {
    vi.stubEnv('CLUB_SITE', 'six-angels');
    vi.stubEnv('FCKCO_REALM', 'sandbox');
    vi.stubEnv('CLUB_SITE_PASSWORD', '');
    vi.stubEnv('CLUB_SITE_SECRET', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('knows its names', () => {
    expect(isSkin('warm')).toBe(true);
    expect(isSkin('studio')).toBe(true);
    expect(isSkin('black')).toBe(true);
    expect(isSkin('constructor')).toBe(false);
    expect(isSkin(null)).toBe(false);
  });

  it('offers four looks, with one dark for both light skins and black beside it', () => {
    for (const look of LOOKS) expect(lookOf(LOOK_SKIN[look] ?? 'studio', isDarkLook(look))).toBe(look);
    expect(lookOf('warm', true)).toBe('dark');
    expect(lookOf('black', false)).toBe('grey');
    expect(SKIN_BARS.studio.dark).toBe(SKIN_BARS.warm.dark);
  });

  it('takes the address first, keeps it in the cookie, and reads the cookie after that', async () => {
    const picked = await ask('/women?skin=warm', { cookie: `${SKIN_COOKIE}=studio` });
    expect(passed(picked)).toBe('warm');
    expect(picked.headers.get('set-cookie')).toContain(`${SKIN_COOKIE}=warm`);
    const later = await ask('/women', { cookie: `${SKIN_COOKIE}=warm` });
    expect(passed(later)).toBe('warm');
    expect(later.headers.get('set-cookie')).toBeNull();
  });

  it('ignores an unknown name and a header from outside', async () => {
    const r = await ask('/women?skin=neon', { [SKIN_HEADER]: 'warm' });
    expect(passed(r)).toBeNull();
    expect(r.headers.get('set-cookie')).toBeNull();
  });

  const css = readFileSync('themes/angels/warm.css', 'utf8');
  const block = { light: css.split(':not(.dark) {')[1]!.split('\n}')[0]!, dark: css.split('[data-skin].dark {')[1]!.split('\n}')[0]!, black: css.split('[data-skin="black"].dark {')[1]!.split('\n}')[0]! };
  const token = (s: keyof typeof block, name: string) => block[s].match(new RegExp(`${name}: (#[0-9a-f]{6});`))![1]!;
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };

  it.each(['light', 'dark', 'black'] as const)('is readable in %s, and colours the browser bars as the page', scheme => {
    for (const ground of ['--a-ground', '--a-card', '--a-sunk']) {
      expect(contrast(token(scheme, '--a-text'), token(scheme, ground))).toBeGreaterThan(7);
      expect(contrast(token(scheme, '--a-dim'), token(scheme, ground))).toBeGreaterThan(4.5);
    }
    expect(contrast(token(scheme, '--a-action-ink'), token(scheme, '--a-ground'))).toBeGreaterThan(4.5);
    const onAction = scheme !== 'light' ? token(scheme, '--a-on-action') : '#ffffff';
    for (const button of ['--a-action', '--a-action-hover', '--primary']) expect(contrast(onAction, token(scheme, button))).toBeGreaterThan(4.5);
    expect(scheme === 'black' ? SKIN_BARS.black.dark : SKIN_BARS.warm[scheme]).toBe(token(scheme, '--room-wall-top'));
  });

  // Matthew, 2026-12-29: dark had its own serif titles and an orange button; it keeps white's type and stays neutral
  it('sets dark in the same type as white, without a colour of its own', () => {
    expect(css).not.toMatch(/font-source-serif|typeface-serif/);
    expect(block.dark).not.toMatch(/--(?:a-title|a-name|typeface|font)-/);
    for (const name of ['--primary', '--accent', '--ring', '--switch-on', '--a-action', '--a-action-hover', '--a-action-ink']) {
      const [r, g, b] = [1, 3, 5].map(i => parseInt(token('dark', name).slice(i, i + 2), 16));
      expect(Math.max(r!, g!, b!) - Math.min(r!, g!, b!), name).toBeLessThan(20);
    }
  });
});
