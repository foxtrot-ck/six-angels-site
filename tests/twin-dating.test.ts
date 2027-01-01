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
import * as realNames from '@/clubs/six-angels/names';
import * as realLists from '@/clubs/six-angels/look-lists';
import { ANGELS_WORDS } from '@/clubs/six-angels/words';
import * as realLogo from '@/components/club-site/angels/club-logo';
import { eveningWords } from '@/components/club-site/evening/words';
import { INSTALL_WORDS } from '@/components/club-site/install/words';
import { phoneWords } from '@/components/club-site/phone/words';
import type { WordsName } from '@/lib/club-site/as-written';
import { callHref, contactWays, DEMO_HREF, writeHref } from '@/lib/club-site/contact';
import { clubStrings } from '@/lib/club-site/i18n';
import { PLATFORM_NAME, PLATFORM_URL, platformWords } from '@/lib/club-site/platform';
import { serviceLabel } from '@/lib/club-site/profile-adapter';
import { NOT_NEUTRAL } from '@/twin/as-written';
import { asWritten } from '@/twin/dating/as-written';
import * as logo from '@/twin/dating/club-logo';
import { EXAMPLES as PROFILES } from '@/twin/dating/example-women';
import { DATING_FACTS } from '@/twin/dating/facts';
import { GATE } from '@/twin/dating/gate-words';
import * as lists from '@/twin/dating/look-lists';
import { MESSAGE_WORDS } from '@/twin/dating/message-words';
import * as ownNames from '@/twin/dating/names';
import { NOT_SHIPPED, NOT_TAME } from '@/twin/dating/not-tame';
import { PROFILE_LABELS } from '@/twin/dating/profile-labels';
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
  platform: inAll(platformWords),
};
const names = Object.keys(DICTIONARIES) as WordsName[];
/** dictionaries in the browser's code: next.config.ts puts this flavour's own in their place, whole */
const WHOLE = ['components/club-site/intro/gate-words.ts', 'lib/club-site/message-words.ts'];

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

  it('are complete where the browser’s code has them, and the site’s own are not in it', () => {
    for (const [name, words] of Object.entries({ GATE, MESSAGE_WORDS })) {
      expect(Object.keys(words).sort()).toEqual([...LANGUAGES]);
      expect(loud(words, name)).toEqual([]);
    }
    expect(loud(PROFILE_LABELS, 'profile-labels')).toEqual([]);
    for (const l of LANGUAGES) expect(MESSAGE_WORDS[l].demo).toBe(MESSAGE_WORDS[l].text);
  });

  it('knows every dictionary the site passes through, by its name', () => {
    const under = (dir: string): string[] => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? under(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
    const named = ['app', 'clubs', 'components', 'lib'].flatMap(under).filter(f => /from '.*as-written'/.test(readFileSync(path.join(ROOT, f), 'utf8')) && !['lib/club-site/content.ts', ...WHOLE].includes(f));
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

describe('Ufer’s contact', () => {
  it('is nobody: “Write” and “Call” lead to the demo notice, without a number', () => {
    expect(DATING_FACTS.contact).toEqual({ template: 'demo' });
    const ways = contactWays(DATING_FACTS.contact!)!;
    expect(ways).toEqual({ phone: null });
    expect([callHref(ways), writeHref(ways, 'Hello')]).toEqual([DEMO_HREF, DEMO_HREF]);
    expect(JSON.stringify(DATING_FACTS)).not.toMatch(/\+41|wa\.me|tel:/);
  });

  it('is as it was on the real site and for “6 Shapes”', () => {
    const ways = contactWays({ template: 'central', phone: '+41441234567', whatsapp: '+41791234567' })!;
    expect(callHref(ways)).toBe('tel:+41441234567');
    expect(writeHref(ways, 'Hi')).toBe('https://wa.me/41791234567?text=Hi');
    expect(contactWays({ template: 'direct' })).toBeNull();
  });

  it('is asked for in one way: no page of the angels chrome builds a call or WhatsApp link past it', () => {
    const files = ['components/club-site/angels', 'components/club-site/evening', 'components/club-site/phone', 'components/club-site/kit', 'components/profile'].flatMap(dir => readdirSync(path.join(ROOT, dir)).filter(f => /\.tsx?$/.test(f)).map(f => `${dir}/${f}`));
    // How it works asks for the number first; a demo has none
    expect(files.filter(f => /telHref\(|whatsappHref\(|`tel:|wa\.me/.test(readFileSync(path.join(ROOT, f), 'utf8')))).toEqual(['components/club-site/angels/app-how.tsx']);
  });
});

describe('Ufer’s names', () => {
  it('replace the site’s where the browser sees them', () => {
    expect(Object.keys(ownNames).sort()).toEqual(Object.keys(realNames).sort());
    expect(Object.keys(ownNames.KEEPS)).toEqual(Object.keys(realNames.KEEPS));
    expect(JSON.stringify(ownNames)).not.toMatch(NOT_SHIPPED);
    expect(JSON.stringify(DATING_FACTS.publicId)).not.toMatch(NOT_SHIPPED);
  });

  it('are what the check of the built site looks for (scripts/twin/check-dating.mjs)', () => {
    for (const text of ['wa.me/41790000000', 'tel:+41790000000', '/club-art/six-angels/hero.webp', 'condomsRequired', 'CHF 12', 'f-ck.co', 'pubic_hair']) expect(text).toMatch(NOT_SHIPPED);
    for (const text of ['/club-art/ufer/hero.webp', 'tel:!0', 'Espresso', '18:04']) expect(text).not.toMatch(NOT_SHIPPED);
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
    const shifts = exampleShifts(['ufer-example-1'], new Date('2026-12-25T12:00:00Z'), 'Europe/Zurich');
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
    const art = ['hero-stage-1288', 'hero-stage-2576', 'hero-stage-tall-720', 'hero-stage-tall-1080', ...HOUSES.flatMap(h => [`${h.photo.name}-800`, `${h.photo.name}-1600`]), ...[1, 2, 3].flatMap(n => [`examples/meret-${n}`, `examples/meret-${n}-800`]), 'looks/meret-everyday', 'looks/meret-ski', 'moving/anybody', 'looks/anybody-dress', 'anything/new-one'];
    for (const a of art) {
      const to = twinRoute(`${ownNames.ART_DIR}/${a}.webp`);
      expect(to, a).toMatch(/^\/(?:twin\/dating|disguise\/flowers)\//);
      expect(existsSync(file(to)), to).toBe(true);
    }
    expect(twinRoute('/club-art/ufer/houses-ground.svg')).toBe('/club-art/six-angels/houses-ground.svg');
    expect(twinRoute('/icons/app-club-ufer-192.png')).toBe('/twin/dating/icon-192.png');
    expect(twinRoute('/club-art/six-angels/curtain/white.webp')).toBe('/twin-art/curtain/white.webp');
    for (const clip of ['spins/meret-everyday.mp4', 'spins/meret-everyday.av1.mp4', 'spins/meret-ski.mp4', 'spins/meret-ski.av1.mp4', 'spins/anybody-dress.mp4', 'anybody/clip-1.mp4']) {
      const to = twinRoute(`${ownNames.ART_DIR}/${clip}`);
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
