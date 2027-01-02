// The harmless twin (twin/README.md): it says nothing of the club's trade in any language, serves none of the site's
// pictures, and keeps up with the site. When this fails after a change, the message names the word or the list to add to.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXAMPLES } from '@/clubs/six-angels/example-women';
import { clubRoute } from '@/lib/club-site/routes';
import { glowReportWords } from '@/clubs/six-angels/glow-report-words';
import { glowWords } from '@/clubs/six-angels/glow-words';
import * as realLists from '@/clubs/six-angels/look-lists';
import { ANGELS_WORDS } from '@/clubs/six-angels/words';
import { eveningWords } from '@/components/club-site/evening/words';
import { GATE } from '@/components/club-site/intro/club-intro';
import { phoneWords } from '@/components/club-site/phone/words';
import { asWritten as unchanged } from '@/lib/club-site/as-written';
import { clubStrings } from '@/lib/club-site/i18n';
import { platformWords } from '@/lib/club-site/platform';
import { asWritten, NOT_NEUTRAL } from '@/twin/as-written';
import { drawingFor } from '@/twin/draw';
import { EXAMPLES as FIGURES } from '@/twin/example-women';
import { TWIN_FACTS } from '@/twin/facts';
import * as twinLists from '@/twin/look-lists';
import { twinRoute } from '@/twin/route';

const ROOT = path.resolve(import.meta.dirname, '..');
const under = (dir: string): string[] => readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? under(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));
const files = ['app', 'clubs', 'components', 'lib'].flatMap(under);
const inAll = (words: (locale: string) => unknown) => Object.fromEntries(['de', 'en', 'fr', 'it'].map(l => [l, words(l)]));
/** every dictionary of the site that passes through lib/club-site/as-written.ts, by its file */
const DICTIONARIES: Record<string, unknown> = {
  'clubs/six-angels/words.ts': ANGELS_WORDS,
  'clubs/six-angels/glow-report-words.ts': inAll(glowReportWords),
  'clubs/six-angels/glow-words.ts': inAll(glowWords),
  'components/club-site/evening/words.ts': inAll(eveningWords),
  'components/club-site/phone/words.ts': inAll(phoneWords),
  'components/club-site/intro/club-intro.tsx': GATE,
  'lib/club-site/i18n.ts': inAll(clubStrings),
  'lib/club-site/platform.ts': inAll(platformWords),
};

/** every text in it, with its place; a function is tried with a name and with numbers */
function texts(words: unknown, at: string): [string, string][] {
  if (typeof words === 'string') return [[at, words]];
  if (typeof words === 'function')
    return [['Kite'], [2, null], [2, 'Kite']].flatMap(args => {
      try {
        return texts((words as (...a: unknown[]) => unknown)(...args), `${at}()`);
      } catch {
        return [];
      }
    });
  return words && typeof words === 'object' ? Object.entries(words).flatMap(([k, v]) => texts(v, `${at}.${k}`)) : [];
}
const loud = (words: unknown, at: string) => texts(words, at).filter(([, text]) => NOT_NEUTRAL.test(text)).map(([where, text]) => `${where}: "${NOT_NEUTRAL.exec(text)![0]}"`);

afterEach(() => vi.unstubAllEnvs());

describe('the twin’s words', () => {
  it.each(Object.entries(DICTIONARIES))('%s: neutral in every language (else add a rule in twin/as-written.ts)', (file, words) => {
    expect(texts(words, file).length).toBeGreaterThan(5);
    expect(loud(asWritten(words), file)).toEqual([]);
  });

  it('knows every dictionary that passes through', () => {
    const wrapped = files.filter(f => /from '.*as-written'/.test(readFileSync(path.join(ROOT, f), 'utf8')));
    // content.ts passes the club's record, not a dictionary
    expect(wrapped.filter(f => f !== 'lib/club-site/content.ts').sort()).toEqual(Object.keys(DICTIONARIES).sort());
  });

  it('are the real site’s own there: nothing is changed', () => {
    for (const words of Object.values(DICTIONARIES)) expect(unchanged(words)).toBe(words);
  });

  it('and its figures and facts are neutral too', () => {
    expect(loud(FIGURES, 'example-women')).toEqual([]);
    expect(loud(TWIN_FACTS, 'facts')).toEqual([]);
  });
});

describe('the twin keeps up with the site', () => {
  it('has as many figures as the site has invented women, each with the same facts', () => {
    expect(Object.keys(FIGURES)).toEqual(Object.keys(EXAMPLES));
    const facts = new Set(Object.values(EXAMPLES).flatMap(e => Object.keys(e)));
    for (const figure of Object.values(FIGURES)) expect([...facts].filter(k => !(k in figure)), figure.name).toEqual([]);
  });

  it('has every list, and every kind of look', () => {
    expect(Object.keys(twinLists).sort()).toEqual(Object.keys(realLists).sort());
    const kinds = (lists: Record<string, readonly string[]>) => [...new Set(Object.values(lists).flat())].sort();
    expect(kinds(twinLists.EXAMPLE_LOOKS)).toEqual(kinds(realLists.EXAMPLE_LOOKS));
  });
});

describe('the modules the twin puts in the site’s place', () => {
  it('are asked for by the one name next.config.ts swaps, never by a relative path', () => {
    const config = readFileSync(path.join(ROOT, 'next.config.ts'), 'utf8');
    const swapped = [...config.matchAll(/'@\/([^']+)': '\.\/twin\/([^']+)'/g)].map(m => [m[1]!, m[2]!] as const);
    expect(swapped.length).toBeGreaterThan(3);
    for (const [module, file] of swapped) {
      expect(existsSync(path.join(ROOT, 'twin', file)), file).toBe(true);
      const relative = new RegExp(`from '\\.[^']*/${path.basename(module)}'`);
      expect(files.filter(f => relative.test(readFileSync(path.join(ROOT, f), 'utf8'))), module).toEqual([]);
    }
  });
});

describe('the twin’s pictures', () => {
  it('are drawn, whatever the address, and a clip is one of its own', () => {
    vi.stubEnv('SITE_TWIN', 'on');
    for (const art of ['looks/cone-dress.webp', 'hero-stage-1288.webp', 'curtain/white.webp', 'anything/new-one.webp']) expect(twinRoute(`/club-art/six-angels/${art}`)).toBe(`/twin-art/${art}`);
    for (const clip of ['spins/cone-dress.mp4', 'spins/cone-ski.av1.mp4', 'spins/other-dress.mp4', 'somebody/clip-1.mp4']) {
      const to = twinRoute(`/club-art/six-angels/${clip}`)!;
      expect(to).toMatch(/^\/twin\//);
      expect(existsSync(path.join(ROOT, 'public', to)), to).toBe(true);
    }
    for (const [name, looks] of Object.entries(twinLists.EXAMPLE_LOOKS)) if (twinLists.SPINS.includes(name)) for (const look of looks) for (const end of ['mp4', 'av1.mp4']) expect(existsSync(path.join(ROOT, `public/twin/${name}-${look}.${end}`)), `${name}-${look}.${end}`).toBe(true);
    expect(twinRoute('/guide')).toBe('/club-site/how-it-works');
    expect(twinRoute('/women')).toBeUndefined();
    expect(twinRoute('/fly-through')).toBe('/club-site/fly-through');
    expect(twinRoute('/fly-through/cone')).toBe('/club-site/fly-through/cone');
    expect(drawingFor('looks/cone-dress')).toMatch(/^<svg [^>]*width="810" height="2490"/);
    expect(drawingFor('moving/cube')).toMatch(/^<svg [^>]*width="810" height="2490"/);
    expect(drawingFor('moving/cube-still')).toMatch(/^<svg [^>]*width="810" height="2490"/);
    // the home's stage: every layer has the picture's own shape, or they would not lie on each other
    for (const layer of ['curtain', 'floor', 'women']) {
      expect(drawingFor(`hero-${layer}-2576`)).toMatch(/^<svg [^>]*width="1288" height="904"/);
      expect(drawingFor(`hero-${layer}-tall-720`)).toMatch(/^<svg [^>]*width="720" height="1280"/);
    }
    expect(drawingFor('hero-women-1288')).not.toBe(drawingFor('hero-floor-1288'));
    expect(drawingFor('no/such-thing')).toMatch(/^<svg /);
  });

  it('are the real site’s own there', () => {
    vi.stubEnv('SITE_TWIN', '');
    expect(clubRoute('/fly-through')).toEqual({ kind: 'redirect', to: '/women' });
    expect(clubRoute('/women-row')).toEqual({ kind: 'rewrite', to: '/club-site/women-row' });
    expect(clubRoute('/fly-through/cone')).toEqual({ kind: 'notFound', api: false });
    for (const p of ['/fly-through', '/fly-through/cone', '/club-art/six-angels/hero-stage-1288.webp', '/guide', '/club-art/six-angels/somebody/clip-1.mp4']) expect(twinRoute(p)).toBeUndefined();
  });
});
