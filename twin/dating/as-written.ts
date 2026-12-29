// The dating flavour's words (twin/README.md): takes the place of lib/club-site/as-written.ts. "6 Shapes" says the site's
// sentences with other nouns; a dating app needs sentences of its own, so they are written here (words-<language>.ts) and laid
// over the site's dictionaries. What nobody has written here yet is the site's own text, with the names in RULES replaced:
// tests/twin-dating.test.ts fails when that says something of NOT_TAME, and names the place.
import type { WordsName } from '@/lib/club-site/as-written';
import type { Said } from './said';
import { de } from './words-de';
import { en } from './words-en';
import { fr } from './words-fr';
import { it } from './words-it';

/** what this flavour never shows, beside what no twin shows (NOT_NEUTRAL in ../as-written.ts): the trade's everyday words */
export const NOT_TAME =
  /f-ck|\bCHF\b|\bFr\. ?\d|%|\bprices?\b|\bpreis|\bprix\b|\bprezz|\bvisit(?:s|ors?)?\b|\bbesuch|\bvisites?\b|\bvisit[ae]\b|\bvenues?\b|\bstandort|\bservices?\b|dienstleist|\bservizi|\bclub|\breceives?\b|empfäng|empfang|\breçoi|\bricev[eo]no\b|\briceve\b|\bclients?\b|\bkund|\bguests?\b|\bgäste|\bstammg|\bospiti\b|\bflats?\b|\bbonus|\broster|\bbook(?:ed|ing|ings|able)?\b|\bbuchung|\bgebucht|\bbuchbar|\bprenot|\bréserv|\bextras?\b|\bpitch|\bworker|\bhouse\b|\bstudios?\b|\bshapes?\b|zeichenstudio|\bfigures?\b|\bconsent|\bmassage|\bangels?\b/i;

const RULES: readonly (readonly [RegExp, string])[] = [
  [/6 Angels/g, 'Ufer'],
  [/6angels\.ch|f-ck\.co/g, 'example.com'],
  [/VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa/g, 'Example Operator GmbH, Musterstrasse 1, 3600 Thun'],
];

const SAID: Readonly<Record<string, Said>> = { de, en, fr, it };

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x) && !(x instanceof Date);

/** the site's texts with this flavour's over them */
const over = (site: unknown, own: unknown): unknown => (own === undefined ? site : isRecord(site) && isRecord(own) ? Object.fromEntries(Object.entries(site).map(([k, v]) => [k, over(v, own[k])])) : own);

function renamed(words: unknown): unknown {
  if (typeof words === 'string') return RULES.reduce((text, [from, to]) => text.replace(from, to), words);
  if (typeof words === 'function') return (...args: unknown[]) => renamed((words as (...a: unknown[]) => unknown)(...args));
  if (Array.isArray(words)) return words.map(renamed);
  return isRecord(words) ? Object.fromEntries(Object.entries(words).map(([k, v]) => [k, renamed(v)])) : words;
}

/** a dictionary (its languages, by `name`) in this flavour's words; anything without a name only loses the site's names */
export function asWritten<T>(words: T, name?: WordsName): T {
  const own = name && isRecord(words) ? Object.fromEntries(Object.keys(words).map(language => [language, SAID[language]?.[name]])) : undefined;
  return renamed(over(words, own)) as T;
}
