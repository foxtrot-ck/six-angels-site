// The headlines, buttons and other words of this site's own code, which its club may change: with
// CLUB_CONTENT_SOURCE=gateway this site sends them to the sandbox as wording.json, and shows what the club made of them
// (words.json) in their place. Both are {key: {language: text}}, a key being the way to the text ("landing.line"). Words
// only: what is not in the design is never shown, and a changed text whose {n} are not the design's gives way to the
// designed one. The rules for a change are the gateway's (its gateway/core/site-wording.ts).
//
// Only what SOURCES lists is sent: the dictionaries also hold words no page shows any more, and a club that changed one
// would see nothing happen. Left out on purpose: the age rule, the imprint, that the women are invented and their pictures
// generated, what a woman's page says in her name (her boundaries, the condom, her own terms), and "Today", which stands in a
// row of days that has no room for more. HONEST also holds back every text that says this is a pitch, a demo, a placeholder
// or an example. A house's transport and rooms are not on a page until the club gives them: list their titles then. Server-only.
import 'server-only';
import { after } from 'next/server';
import { angelsWords, type AngelsWords } from '@/clubs/six-angels/words';
import { eveningWords, type EveningWords } from '@/components/club-site/evening/words';
import { phoneWords, type PhoneWords } from '@/components/club-site/phone/words';
import { keptJson, sendJson } from './gateway-content';
import { clubStrings } from './i18n';
import { contentSource } from './source';

type Wording = Record<string, Record<string, string>>;
interface Source<T> { /** what its keys begin with */ prefix: string; words: (locale: string) => T; /** the texts a page shows; `*` is one step of the way */ shown: string[] }

const PAGES: Source<AngelsWords> = {
  prefix: '',
  words: angelsWords,
  shown: [
    'landing.*', 'cta.label', 'nav.how', 'nav.houses', 'nav.write', 'nav.close',
    'app.tabs.home', 'app.tabs.girls', 'app.tabs.houses', 'app.call', 'app.back', 'app.nobodyToday', 'app.nobodyHere',
    'app.open', 'app.filter', 'app.filters', 'app.filterToday', 'app.filterAll', 'app.closed', 'app.facts', 'app.less', 'stage.later',
    'how.title', 'how.lead', 'how.screen.*.title', 'how.screen.*.text', 'how.hours.*', 'how.paymentTitle', 'how.paymentText', 'how.entry', 'how.included',
    'club.pricesTitle', 'club.ownPrices.*', 'club.bonusTitle', 'club.bonusFigure', 'club.bonusLead', 'club.bonus.*.title', 'club.bonus.*.sub', 'club.bonusCard.*', 'club.hoursFlats',
    'houses.title', 'houses.all', 'houses.open', 'houses.msg', 'houses.none', 'houses.nobody', 'houses.inToday', 'houses.girlshouse', 'houses.toConfirm',
    'houses.hoursTitle', 'houses.clubHours', 'houses.addressTitle', 'houses.addressText', 'houses.more', 'houses.mapNote',
    'houses.studio.days', 'houses.studio.next', 'houses.studio.unread',
  ],
};
/** the women's page: its headline is one of the site's shared words */
const WOMEN: Source<{ title: string }> = { prefix: 'women.', words: locale => ({ title: clubStrings(locale).girlsTitle }), shown: ['title'] };
/** a woman's page: the labels around her own words */
const HER: Source<EveningWords> = {
  prefix: 'her.',
  words: eveningWords,
  shown: ['back', 'call', 'offers.title', 'offers.show', 'offers.hide', 'houseText', 'houseLink', 'week', 'others', 'stage.photos', 'stage.about', 'stage.visit', 'stage.more'],
};
const HER_PHONE: Source<PhoneWords> = {
  prefix: 'herPhone.',
  words: phoneWords,
  shown: ['sections.*', 'tabs.profile', 'tabs.write', 'cost.title', 'cost.sub', 'write', 'back'],
};
export const SOURCES: Source<unknown>[] = [PAGES, WOMEN, HER, HER_PHONE];
const LANGUAGES = ['de', 'en', 'fr', 'it'];

const HONEST = /\b18\b|pitch|d[eé]mo|placeholder|platzhalter|segnaposto|provisoire|example|beispiel|exemple|esempio/i;
/** the bonus card's own note that it is only to try */
const LOCKED = new Set(['club.bonusCard.demo']);

const inWords = (x: unknown, at: string, put: (key: string, text: string) => string): unknown =>
  typeof x === 'string' ? put(at, x)
    : Array.isArray(x) ? x.map((v, i) => inWords(v, `${at}.${i}`, put))
      : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, inWords(v, at ? `${at}.${k}` : k, put)])) : x;
const matcher = (shown: string[]) => new RegExp(`^(?:${shown.map(s => s.replaceAll('.', '\\.').replaceAll('*', '[^.]+')).join('|')})$`);

let designed: Wording | undefined;
/** the words the club may change, as they were designed */
export function designedWording(): Wording {
  if (designed) return designed;
  const all: Wording = {};
  for (const { prefix, words, shown } of SOURCES) {
    const isShown = matcher(shown);
    for (const language of LANGUAGES) inWords(words(language), '', (key, text) => { if (isShown.test(key)) (all[prefix + key] ??= {})[language] = text; return text; });
  }
  return (designed = Object.fromEntries(Object.entries(all).filter(([key, texts]) => !LOCKED.has(key) && !Object.values(texts).some(t => HONEST.test(t)))));
}

const slots = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join();

/** the club's changes; and once for each start of the server the sandbox gets the designed words, if it has other ones */
async function ownWording(): Promise<unknown> {
  if (contentSource() !== 'gateway') return undefined;
  // a preview may have other words than the site the club sees
  if (process.env.VERCEL_ENV !== 'preview') after(() => sendJson('wording.json', designedWording()));
  return keptJson('words.json');
}

/** a dictionary in the page language, with the club's own texts in it */
async function withOwn<T>({ prefix, words }: Source<T>, locale: string): Promise<T> {
  const own = await ownWording(), said = words(locale);
  if (!own || typeof own !== 'object') return said;
  const language = locale.slice(0, 2).toLowerCase(), of = designedWording();
  return inWords(said, '', (path, text) => {
    const key = prefix + path;
    const mine = Object.hasOwn(of, key) && Object.hasOwn(own, key) ? (own as Record<string, Record<string, unknown> | null>)[key]?.[language] : undefined;
    return typeof mine === 'string' && mine.trim() && slots(mine) === slots(text) ? mine : text;
  }) as T;
}

/** the words of the site's pages (clubs/six-angels/words.ts) */
export const clubWords = (locale: string): Promise<AngelsWords> => withOwn(PAGES, locale);
/** the headline of the women's page */
export const womenTitle = async (locale: string): Promise<string> => (await withOwn(WOMEN, locale)).title;
/** the labels on a woman's page, and those only its phone layouts have */
export const herWords = (locale: string): Promise<EveningWords> => withOwn(HER, locale);
export const herPhoneWords = (locale: string): Promise<PhoneWords> => withOwn(HER_PHONE, locale);
