// The dating flavour of the harmless twin, "Ufer" (twin/README.md), held to what tests/twin.test.ts asks of "6 Shapes" and more:
// not a word of the trade, of prices or of the site's own names, in any language. When this fails after a change, the
// message names the text: write it in twin/dating/words-<language>.ts.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXAMPLES } from '@/clubs/six-angels/example-women';
import { exampleShifts } from '@/clubs/six-angels/examples';
import { glowReportWords } from '@/clubs/six-angels/glow-report-words';
import { glowWords } from '@/clubs/six-angels/glow-words';
import { houseById, HOUSES } from '@/clubs/six-angels/houses';
import * as realLists from '@/clubs/six-angels/look-lists';
import { ANGELS_WORDS } from '@/clubs/six-angels/words';
import * as realLogo from '@/components/club-site/angels/club-logo';
import { eveningWords } from '@/components/club-site/evening/words';
import { INSTALL_WORDS } from '@/components/club-site/install/words';
import { GATE } from '@/components/club-site/intro/club-intro';
import { phoneWords } from '@/components/club-site/phone/words';
import type { WordsName } from '@/lib/club-site/as-written';
import { clubStrings } from '@/lib/club-site/i18n';
import { MESSAGE_WORDS } from '@/lib/club-site/message-words';
import { PLATFORM_NAME, PLATFORM_URL, platformWords } from '@/lib/club-site/platform';
import { serviceLabel } from '@/lib/club-site/profile-adapter';
import { NOT_NEUTRAL } from '@/twin/as-written';
import { asWritten, NOT_TAME } from '@/twin/dating/as-written';
import * as logo from '@/twin/dating/club-logo';
import { EXAMPLES as PROFILES } from '@/twin/dating/example-women';
import { DATING_FACTS } from '@/twin/dating/facts';
import * as lists from '@/twin/dating/look-lists';
import { twinRoute } from '@/twin/route';

const ROOT = path.resolve(import.meta.dirname, '..');
const LANGUAGES = ['de', 'en', 'fr', 'it'] as const;
const inAll = (words: (locale: string) => unknown) => Object.fromEntries(LANGUAGES.map(l => [l, words(l)]));
/** every dictionary of the site, by the name it passes to lib/club-site/as-written.ts */
const DICTIONARIES: Record<WordsName, unknown> = {
  angels: ANGELS_WORDS,
  evening: inAll(eveningWords),
  phone: inAll(phoneWords),
  glow: inAll(glowWords),
  'glow-report': inAll(glowReportWords),
  strings: inAll(clubStrings),
  gate: GATE,
  platform: inAll(platformWords),
  message: MESSAGE_WORDS,
};
const names = Object.keys(DICTIONARIES) as WordsName[];

/** every text in it, with its place; a function is tried with a name, with numbers and with a day */
function texts(words: unknown, at: string): [string, string][] {
  if (typeof words === 'string') return [[at, words]];
  if (typeof words === 'function')
    return [['Meret'], ['Meret', null], ['Meret', 'Heute'], [1, null], [2, 'Heute']].flatMap(args => {
      try {
        return texts((words as (...a: unknown[]) => unknown)(...args), `${at}()`);
      } catch {
        return [];
      }
    });
  return words && typeof words === 'object' ? Object.entries(words).flatMap(([k, v]) => texts(v, `${at}.${k}`)) : [];
}
/** the first word of it that has no place here; a {slot} is filled in on the page, a `key` is never shown */
const said = (text: string) => { const shown = text.replace(/\{\w+\}/g, ''); return (NOT_NEUTRAL.exec(shown) ?? NOT_TAME.exec(shown))?.[0]; };
const loud = (words: unknown, at: string) => texts(words, at).filter(([where, text]) => !where.endsWith('.key') && said(text)).map(([where, text]) => `${where}: "${said(text)}" in "${text}"`);

afterEach(() => vi.unstubAllEnvs());

describe('Ufer’s words', () => {
  it.each(names)('%s: tame in every language (else write it in twin/dating/words-<language>.ts)', name => {
    const words = asWritten(DICTIONARIES[name], name) as Record<string, unknown>;
    expect(Object.keys(words).sort()).toEqual([...LANGUAGES]);
    expect(texts(words, name).length).toBeGreaterThan(5);
    expect(loud(words, name)).toEqual([]);
  });

  it('knows every dictionary the site passes through, by its name', () => {
    const under = (dir: string): string[] => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? under(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
    const named = ['app', 'clubs', 'components', 'lib'].flatMap(under).filter(f => /from '.*as-written'/.test(readFileSync(path.join(ROOT, f), 'utf8')) && f !== 'lib/club-site/content.ts');
    expect(named.flatMap(f => /, '([a-z-]+)'\);/.exec(readFileSync(path.join(ROOT, f), 'utf8').split('asWritten(').slice(1).join('asWritten('))?.[1] ?? `${f}: no name`).sort()).toEqual([...names].sort());
  });

  it('are Swiss: no sharp s', () => {
    for (const name of names) expect(texts(asWritten(DICTIONARIES[name], name), name).filter(([, text]) => text.includes('ß'))).toEqual([]);
  });

  it('and the names, the facts, the profile and the install drawer are tame too', () => {
    expect(asWritten('6 Angels')).toBe('Ufer');
    expect(loud({ name: asWritten(PLATFORM_NAME), url: asWritten(PLATFORM_URL) }, 'platform')).toEqual([]);
    expect(loud(PROFILES, 'example-women')).toEqual([]);
    expect(loud(DATING_FACTS, 'facts')).toEqual([]);
    expect(loud(INSTALL_WORDS, 'install')).toEqual([]);
  });

  it('are what the blocklist is for: it finds the trade’s words in the site’s own', () => {
    for (const text of ['f-ck.co', '6 Angels', 'CHF 200', 'Her prices', 'Every 6th visit', 'Ihre Preise', 'Jeder 6. Besuch', 'Ses prix', 'I suoi prezzi', 'private flats', 'private Wohnung', 'services', '50 %']) expect(said(text), text).toBeTruthy();
  });
});

describe('Ufer’s one profile', () => {
  const [profile, ...more] = Object.values(PROFILES);

  it('is alone, a grown-up, and has every fact the site’s women have', () => {
    expect(more).toEqual([]);
    expect(Object.keys(PROFILES)).toEqual(['1']);
    expect(profile!.age).toBeGreaterThanOrEqual(29);
    const facts = new Set(Object.values(EXAMPLES).flatMap(e => Object.keys(e)));
    expect([...facts].filter(k => !(k in profile!))).toEqual([]);
    for (const texts of [profile!.headline, profile!.bio, ...profile!.photos]) for (const l of LANGUAGES) expect(texts[l].length, l).toBeGreaterThan(5);
    expect(houseById(profile!.house)).toBeDefined();
  });

  it('likes things that read the same in every language', () => {
    for (const id of [...profile!.offered, ...profile!.boundaries]) expect(new Set(LANGUAGES.map(l => serviceLabel(id, l))).size, id).toBe(1);
  });

  it('is free every day: with one woman nobody has a day off', () => {
    const shifts = exampleShifts(['six-angels-example-1'], new Date('2026-12-25T12:00:00Z'), 'Europe/Zurich');
    expect(shifts).toHaveLength(8);
  });

  it('has every list, and only looks she has pictures of', () => {
    expect(Object.keys(lists).sort()).toEqual(Object.keys(realLists).sort());
    expect(Object.keys(lists.EXAMPLE_LOOKS)).toEqual([profile!.name.toLowerCase()]);
    expect(lists.STAND_IN).toBe(profile!.name.toLowerCase());
    expect(Object.keys(logo).sort()).toEqual(Object.keys(realLogo).sort());
  });
});

describe('Ufer’s pictures', () => {
  const file = (to: string | undefined) => path.join(ROOT, 'public', to ?? 'missing');

  it('are the few mild ones it has copies of, flowers and cloth, and never the site’s own address', () => {
    vi.stubEnv('SITE_TWIN', 'dating');
    const art = ['hero-800', 'hero-1600', ...HOUSES.flatMap(h => [`${h.photo.name}-800`, `${h.photo.name}-1600`]), ...[1, 2, 3].flatMap(n => [`examples/meret-${n}`, `examples/meret-${n}-800`]), 'looks/meret-everyday', 'looks/meret-ski', 'moving/anybody', 'looks/anybody-dress', 'anything/new-one'];
    for (const a of art) {
      const to = twinRoute(`/club-art/six-angels/${a}.webp`);
      expect(to, a).toMatch(/^\/(?:twin\/dating|disguise\/flowers)\//);
      expect(existsSync(file(to)), to).toBe(true);
    }
    expect(twinRoute('/club-art/six-angels/curtain/white.webp')).toBe('/twin-art/curtain/white.webp');
    for (const clip of ['spins/meret-everyday.mp4', 'spins/meret-everyday.av1.mp4', 'spins/meret-ski.mp4', 'spins/meret-ski.av1.mp4', 'spins/anybody-dress.mp4', 'anybody/clip-1.mp4']) {
      const to = twinRoute(`/club-art/six-angels/${clip}`);
      expect(to).toMatch(/^\/twin\/dating\/turn-(?:everyday|ski)/);
      expect(existsSync(file(to)), to).toBe(true);
    }
    for (const size of [180, 192, 512]) expect(existsSync(file(twinRoute(`/icons/app-club-six-angels-${size}.png`)))).toBe(true);
  });

  it('come only from the jumper and the ski jacket', () => {
    const script = readFileSync(path.join(ROOT, 'scripts/twin/make-dating-pictures.mjs'), 'utf8');
    expect([...script.matchAll(/ART, `([^`]+)`/g)].map(m => m[1])).toEqual(['looks/tilda-${look}.webp', 'spins/tilda-${look}.${end}']);
    expect(script).toContain("for (const look of ['everyday', 'ski'])");
  });

  it('leave the pages as they are, and the guide opens “How it works”', () => {
    vi.stubEnv('SITE_TWIN', 'dating');
    for (const p of ['/', '/women', '/women/meret', '/venues', '/prices', '/messages']) expect(twinRoute(p)).toBeUndefined();
    for (const p of ['/guide', '/straight-talk', '/for-the-house']) expect(twinRoute(p)).toBe('/club-site/how-it-works');
  });

  it('are neither the real site’s nor those of “6 Shapes”', () => {
    vi.stubEnv('SITE_TWIN', 'on');
    expect(twinRoute('/club-art/six-angels/hero-800.webp')).toBe('/twin-art/hero-800.webp');
    expect(twinRoute('/icons/app-club-six-angels-192.png')).toBeUndefined();
    for (const value of ['', 'datng']) {
      vi.stubEnv('SITE_TWIN', value);
      expect(twinRoute('/club-art/six-angels/hero-800.webp')).toBeUndefined();
      expect(twinRoute('/icons/app-club-six-angels-192.png')).toBeUndefined();
    }
  });
});
