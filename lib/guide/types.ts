// The guide to sex work ("Straight talk"): an honest explainer for clients and the curious, with quiz cards, a flag
// sorter, facts, the law per country, what to do when something is off, and who to call. Pure data: the page
// (components/guide) only lays it out, so the same guide runs on a club site (clubs/<id>/guide.ts) and on the
// directory (lib/guide/data.ts is the neutral default).
//
// Rules for whoever edits a guide:
//   - every statement of fact is a GuideFact (or carries a GuideSource): the claim, the country it holds in, the
//     source's address, the source's own date and the day somebody last checked it;
//   - a fact nobody has checked yet is `draft: true`: the page labels it and tests/club-site.test.ts counts them;
//   - both languages are written out for every text (`Said`); German is Swiss German spelling ("ss", never "ß").

/** one text in both languages, each written as its own text */
export interface Said {
  en: string;
  de: string;
}

/** the text in the page language (anything but German reads English) */
export const said = (s: Said, locale: string): string => (locale.slice(0, 2).toLowerCase() === 'de' ? s.de : s.en);

/** the countries with their own law, steps and addresses; the switch on the page offers exactly these */
export const GUIDE_COUNTRIES = ['ch', 'de', 'at'] as const;
export type GuideCountry = (typeof GUIDE_COUNTRIES)[number];

/** where a fact holds: one of the countries, Europe as a whole, or everywhere (a health fact, a rule of manners) */
export type GuideScope = GuideCountry | 'eu' | 'all';

export interface GuideSource {
  /** who says so, as shown in the source list: "StGB Art. 196 (Fedlex)" */
  name: string;
  /** the page or document itself (https) */
  url: string;
  /** the source's own date, as exact as it gives one: "2024-07-01", "2025-12", "2021"; null when the page carries none */
  date: string | null;
  /** the day somebody last read the source and found the claim in it: "2026-12-02"; null on a draft */
  checked: string | null;
}

export interface GuideFact {
  /** stable, unique within the guide */
  id: string;
  country: GuideScope;
  /** what the fact is about, where a list is read by topic (the law: "Minimum age") */
  topic?: Said;
  claim: Said;
  source: GuideSource;
  /** further sources the claim rests on */
  more?: GuideSource[];
  /** not checked against its source yet: shown with a "being checked" label, never as settled */
  draft?: boolean;
}

/** a quiz card: a statement to call true or false, or a scene to answer "would you?" */
export interface GuideQuizCard {
  id: string;
  kind: 'truth' | 'would';
  country: GuideScope;
  /** the front */
  prompt: Said;
  /** the right answer: for `truth`, whether the statement is true; for `would`, whether you should */
  answer: boolean;
  /** the back: the verdict in a few loud words, then why */
  verdict: Said;
  why: Said;
  source: GuideSource;
  more?: GuideSource[];
  draft?: boolean;
}

/** a card of the sorter: a thing you might notice, green or red, and why */
export interface GuideFlag {
  id: string;
  flag: 'green' | 'red';
  text: Said;
  why: Said;
  /** where the sign comes from; a few are plain manners and name none */
  source?: GuideSource;
  more?: GuideSource[];
  draft?: boolean;
}

/** a number worth remembering */
export interface GuideNumber extends GuideFact {
  /** the figure itself: "18", "48", "117" */
  value: string;
  /** what stands small beside it: "h", "years" */
  unit?: Said;
}

/** a rule of the house (manners, consent): Maxim's or the site's own word; a source only where the law backs it */
export interface GuideRule {
  id: string;
  title: Said;
  text: Said;
  source?: GuideSource;
  more?: GuideSource[];
}

export interface GuideMyth {
  id: string;
  country: GuideScope;
  myth: Said;
  fact: Said;
  source: GuideSource;
  more?: GuideSource[];
  draft?: boolean;
}

/** how a country treats sex work, for the Europe overview */
export interface GuideModel {
  id: string;
  name: Said;
  /** where it applies, as text: "Sweden, Norway, France …" */
  where?: Said;
  text: Said;
  source: GuideSource;
  more?: GuideSource[];
  draft?: boolean;
}

export type GuideResourceKind = 'emergency' | 'report' | 'counsel' | 'health' | 'victim';

export interface GuideResource {
  id: string;
  /** a country of the switch, or "eu": shown under every country */
  country: GuideCountry | 'eu';
  kind: GuideResourceKind;
  name: string;
  /** the name in German, where it is a word and not a proper name ("Polizei") */
  nameDe?: string;
  what: Said;
  /** as dialled: "+41840212212", "117" */
  phone?: string;
  /** as printed: "0840 212 212" */
  phoneText?: string;
  /** when the line or the door is open, only where the organisation itself says so */
  hours?: Said;
  address?: string;
  /** the organisation's own page */
  url: string;
  /** where the number and the hours were read, and when */
  source: GuideSource;
  draft?: boolean;
}

/** a section's heading: the small label, the giant word(s) and the line under them */
export interface GuideHead {
  label: Said;
  /** set in giant capitals, one entry per line; keep each under about 9 letters */
  title: { en: string[]; de: string[] };
  lead: Said;
}

/** the makers' own section (who runs this guide and why): free text blocks and links; optional */
export interface GuideAbout {
  head: GuideHead;
  blocks: { id: string; title: Said; text: Said; link?: { label: Said; url: string } }[];
}

export interface Guide {
  /** the browser tab */
  title: Said;
  description: Said;
  hero: {
    label: Said;
    /** the giant word(s), one per line */
    word: { en: string[]; de: string[] };
    /** the round stickers on the opening screen */
    stickers: Said[];
    /** the opening paragraph: read out word by word as you scroll */
    intro: Said;
  };
  /** the running tapes between sections */
  tapes: Said[];
  quiz: { head: GuideHead; cards: GuideQuizCard[]; scores: { all: Said; most: Said; few: Said } };
  numbers: { head: GuideHead; hotline: { country: GuideCountry; label: Said; note: Said; resource: string }[]; items: GuideNumber[] };
  law: { head: GuideHead; facts: GuideFact[] };
  /** `note`: the line under the sorter; `caveat`: what is not a warning sign */
  flags: { head: GuideHead; note: Said; caveat?: Said; cards: GuideFlag[] };
  rules: { head: GuideHead; items: GuideRule[] };
  safer: { head: GuideHead; facts: GuideFact[] };
  myths: { head: GuideHead; items: GuideMyth[] };
  /** what a fair, safe house looks like (the money, the papers, the door) */
  money: { head: GuideHead; facts: GuideFact[] };
  /** what to do when something is off: steps per country, in order */
  act: { head: GuideHead; steps: GuideFact[] };
  workers: { head: GuideHead; facts: GuideFact[] };
  europe: { head: GuideHead; models: GuideModel[] };
  /** who runs this guide (the directory's own section); a club leaves it out */
  about?: GuideAbout;
  resources: { head: GuideHead; items: GuideResource[] };
  /** the fine print under the sources */
  disclaimer: Said;
}

/** every source the guide cites, once each (by address), in the order of first use */
export function guideSources(g: Guide): GuideSource[] {
  const cited: { source?: GuideSource; more?: GuideSource[] }[] = [
    ...g.quiz.cards, ...g.numbers.items, ...g.law.facts, ...g.flags.cards, ...g.rules.items, ...g.safer.facts, ...g.myths.items,
    ...g.money.facts, ...g.act.steps, ...g.workers.facts, ...g.europe.models, ...g.resources.items,
  ];
  const all = cited.flatMap(x => [...(x.source ? [x.source] : []), ...(x.more ?? [])]);
  // unique sources, not citations: the same work cited for several facts (or reached at two addresses,
  // e.g. a law on RIS and on the city's site) counts once
  const seen = new Set<string>();
  return all.filter(s => (seen.has(sourceKey(s)) ? false : (seen.add(sourceKey(s)), true)));
}

/** what makes two sources the same work: the name without parentheticals or page references ("p. 64", "pp. 17–18") */
export const sourceKey = (s: GuideSource) => s.name.toLowerCase().replace(/\([^)]*\)/g, '').replace(/,?\s*\bpp?\.?\s*\d[\d–-]*/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** every fact-like entry with its place in the guide: for the tests and for anyone auditing the sources */
export function guideFacts(g: Guide): { at: string; claim: Said; country: GuideScope; source: GuideSource; draft: boolean }[] {
  const of = (at: string, f: GuideFact) => ({ at: `${at}/${f.id}`, claim: f.claim, country: f.country, source: f.source, draft: Boolean(f.draft) });
  return [
    ...g.quiz.cards.map(c => ({ at: `quiz/${c.id}`, claim: c.why, country: c.country, source: c.source, draft: Boolean(c.draft) })),
    ...g.numbers.items.map(f => of('numbers', f)),
    ...g.law.facts.map(f => of('law', f)),
    ...g.flags.cards.flatMap(f => (f.source ? [{ at: `flags/${f.id}`, claim: f.why, country: 'all' as const, source: f.source, draft: Boolean(f.draft) }] : [])),
    ...g.safer.facts.map(f => of('safer', f)),
    ...g.myths.items.map(m => ({ at: `myths/${m.id}`, claim: m.fact, country: m.country, source: m.source, draft: Boolean(m.draft) })),
    ...g.money.facts.map(f => of('money', f)),
    ...g.act.steps.map(f => of('act', f)),
    ...g.workers.facts.map(f => of('workers', f)),
    ...g.europe.models.map(m => ({ at: `europe/${m.id}`, claim: m.text, country: 'eu' as const, source: m.source, draft: Boolean(m.draft) })),
    ...g.resources.items.map(r => ({ at: `resources/${r.id}`, claim: r.what, country: r.country, source: r.source, draft: Boolean(r.draft) })),
  ];
}
