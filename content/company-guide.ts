// f-ck.co's guide to sex work (/company/guide): every word of the page that is f-ck.co's own, in English (the source
// for content/company/<lang>/guide.ts, one `CompanyGuideCopy` per language). The facts, quiz cards, flags, laws,
// addresses and sources are NOT copied here: they come from the one neutral guide (lib/guide/data.ts), the same one
// Club Maxim's /straight-talk shows, and lib/guide/company.ts builds the page from both. To change a fact for both
// sites, change it there (and in docs/sex-work-guide-copy.md).
//
// Owner rules for this file:
//   - workers are "you", "the worker", "workers", singular "they"; clients are neutral too. tests/company-guide.test.ts
//     checks the whole built page, tests/company-copy.test.ts this file.
//   - the brand is written with the hyphen, always; no club's name, rules, prices or city as its own.
//   - no new facts, laws, figures or health claims here: `overrides` only re-word an entry of the neutral guide (its
//     claim and its source stay as they are), keeping the source's caveats ("proposals, not law", "not legal advice").
//   - voice: direct, plain, unembarrassed; jokes aim at stigma, platforms and bad laws, never at workers or clients.
import type { GuideResourceKind } from '@/lib/guide/types';
import { pageLinks } from './company/links';

const LINKS = pageLinks('en');

export type GuideScopeKey = 'ch' | 'de' | 'at' | 'eu' | 'all';

/** which part of the neutral guide a chapter shows */
export type ChapterSource = 'numbers' | 'law' | 'flags' | 'money' | 'rules' | 'safer' | 'myths' | 'act' | 'workers' | 'europe' | 'resources';

/** the paint of a chapter: the scheme's ground, the scheme inverted, or one of the two loud floods */
export type ChapterTone = 'ground' | 'ink' | 'hot' | 'acid';

export interface ChapterCopy {
  id: string;
  source: ChapterSource;
  tone: ChapterTone;
  /** the small label above the giant words, and the name in the index */
  label: string;
  /** the giant words, one entry per line; keep each short */
  title: string[];
  lead: string;
  /** the quiz of the chapter: ids of quiz cards of the neutral guide, or 'flags' for all twenty flags */
  quiz?: { title: string; intro: string; cards: string[] | 'flags' };
  /** a line under the chapter's content (the flags' rule of thumb) */
  note?: string;
  /** a boxed caveat (what is not a warning sign) */
  caveat?: string;
  /** the chapter shows a country switch: its entries hold for one country each */
  byCountry?: boolean;
}

export interface CompanyGuideCopy {
  /** the language of this file; the neutral guide's text is read in it (falling back to English) */
  lang: string;
  meta: { title: string; description: string };
  hero: {
    label: string;
    /** the giant words, one entry per line */
    word: string[];
    /** the visible sentence under the giant words (the h1 is the giant words plus this, for screen readers) */
    title: string;
    stickers: { ring: string; middle: string; pill: string; burst: string };
    intro: string;
    /** "{chapters} chapters · {questions} questions · {sources} sources · checked {date}" */
    facts: string;
    start: string;
    quizStart: string;
  };
  /** the running tape between parts, for the eye only */
  tape: string[];
  chapters: ChapterCopy[];
  words: {
    /** the locale dates and figures are written in ("en-GB", "de-CH", …) */
    locale: string;
    contents: string;
    chapter: string;
    country: string;
    countries: Record<GuideScopeKey, string>;
    kinds: Record<GuideResourceKind, string>;
    source: string;
    /** "checked {date}" */
    checked: string;
    /** "dated {date}" */
    dated: string;
    draft: string;
    myth: string;
    fact: string;
    call: string;
    website: string;
    copyLink: string;
    copied: string;
    copyFailed: string;
    /** the kinds of question, and their two answers */
    truth: { label: string; yes: string; no: string };
    would: { label: string; yes: string; no: string };
    flag: { label: string; green: string; red: string };
    question: string;
    right: string;
    wrong: string;
    /** "The answer: {answer}." */
    answerWas: string;
    /** "{right} of {done} right" */
    score: string;
    /** "{n} to go" */
    left: string;
    /** "{done}/{total}" in the index */
    progress: string;
    retry: string;
    previousQuestion: string;
    nextQuestion: string;
    reset: string;
    yourScore: string;
    scoreIntro: string;
    noScore: string;
    overall: string;
    scores: { all: string; most: string; few: string };
    sources: string;
    sourcesLead: string;
    hotline: string;
    hotlineNote: string;
    toTop: string;
    menu: string;
    flagsList: string;
  };
  /** f-ck.co's wording of a neutral-guide entry, by its id: field → text (the field's text in this language). The
   *  other languages reword every entry the page shows (the neutral guide has English and Maxim's German only); a
   *  resource's `name` and a number's `unit` can be set here too. */
  overrides: Record<string, Record<string, string>>;
  disclaimer: string;
  end: { title: string; body: string; links: { href: string; label: string }[] };
}

export const COMPANY_GUIDE_EN: CompanyGuideCopy = {
  lang: 'en',
  meta: {
    title: 'The guide to sex work · f-ck.co',
    description:
      'Sex work, explained without blushing: the law in Switzerland, Germany and Austria, green and red flags, consent, safer sex, myths, what to do when something is off, and who to call. Every fact sourced, with a quiz in every chapter.',
  },
  hero: {
    label: 'The guide · by f-ck.co',
    word: ['The', 'guide'],
    title: 'Sex work, explained without blushing.',
    stickers: { ring: 'No shame · no sermon · no bullshit · ', middle: '18+', pill: 'Every fact sourced', burst: '?!' },
    intro:
      'In Switzerland, Germany and Austria sex work is legal. It is work. And most of what you were told about it at school, in church or on the internet is wrong. This guide is for the people who do it, the people who pay for it and the people who are simply curious. Quiz yourself as you go: your answers stay in this browser and go nowhere else.',
    facts: '{chapters} chapters · {questions} questions · {sources} sources · checked {date}',
    start: 'Start reading',
    quizStart: 'Straight to the first quiz',
  },
  tape: ['Legal', 'Regulated', 'Widely misunderstood', 'Ask first', 'No means no', 'Every fact sourced'],
  chapters: [
    {
      id: 'numbers',
      source: 'numbers',
      tone: 'ink',
      label: 'The numbers',
      title: ['Big', 'numbers'],
      lead: 'Six numbers, and what each one does and does not measure. Anyone who quotes you a bigger one is guessing.',
      quiz: { title: 'Count with us', intro: 'Two questions. Nobody’s watching.', cards: ['quiz-06', 'quiz-07'] },
    },
    {
      id: 'law',
      source: 'law',
      tone: 'ground',
      byCountry: true,
      label: 'The law, side by side',
      title: ['The', 'law'],
      lead: 'Three countries, one idea: sex work between adults is legal, and the state regulates it. The details differ more than you would think. As of 2 December 2026. Not legal advice.',
      quiz: { title: 'Read the small print', intro: 'Three statements. True or false?', cards: ['quiz-01', 'quiz-03', 'quiz-04'] },
    },
    {
      id: 'flags',
      source: 'flags',
      tone: 'hot',
      label: 'Green flag, red flag',
      title: ['Green', 'or red?'],
      lead: 'Twenty things you might notice. Call each one before you read why.',
      quiz: { title: 'Sort them', intro: 'Green flag or red flag? Twenty calls.', cards: 'flags' },
      note: 'One red flag is a reason to look twice. Two are a reason to leave. Then read “If something feels wrong”.',
      caveat:
        'A foreign accent is not a warning sign. Nor is a low price on a slow Tuesday, nor a worker who would rather be doing something else for a living (ask around your office). Most sex workers in all three countries are migrants. Poverty is not trafficking. Coercion is. The flags are about control: who holds the papers, the money, the phone and the door.',
    },
    {
      id: 'fair',
      source: 'money',
      tone: 'ground',
      label: 'A fair place',
      title: ['A fair', 'place'],
      lead: 'The law in all three countries draws the same line. On one side: an adult who decides whether, with whom, what and for how much. On the other: somebody else deciding for them. Everything below is a way of seeing which side of that line you are standing on.',
      quiz: { title: 'Who decides?', intro: 'One question, and it is the important one.', cards: ['quiz-08'] },
    },
    {
      id: 'rules',
      source: 'rules',
      tone: 'acid',
      label: 'Consent, manners, privacy',
      title: ['Grown-up', 'rules'],
      lead: 'Not all of it is law. All of it is how a grown-up behaves.',
      quiz: { title: 'Would you?', intro: 'Two scenes. Answer honestly; the browser won’t tell.', cards: ['quiz-10', 'quiz-12'] },
    },
    {
      id: 'safer',
      source: 'safer',
      tone: 'ink',
      label: 'Safer sex',
      title: ['Safer', 'sex'],
      lead: 'The unsexy part. Read it anyway.',
      quiz: { title: 'Health check', intro: 'Three questions. One of them has a clock running.', cards: ['quiz-11', 'quiz-02', 'quiz-05'] },
    },
    {
      id: 'myths',
      source: 'myths',
      tone: 'ground',
      label: 'Myths',
      title: ['Myth', 'busting'],
      lead: 'Things people say with great confidence, usually right before they vote on something.',
    },
    {
      id: 'act',
      source: 'act',
      tone: 'hot',
      byCountry: true,
      label: 'If something feels wrong',
      title: ['Smells', 'off?'],
      lead: 'You are not the police and not anybody’s saviour. You are a witness with a phone.',
      quiz: { title: 'The door scene', intro: 'One scene. Would you stay?', cards: ['quiz-09'] },
    },
    {
      id: 'workers',
      source: 'workers',
      tone: 'ground',
      byCountry: true,
      label: 'If you do the work',
      title: ['If you', 'work'],
      lead: 'The short version. The line that matters most is the last one in each block: go and ask the people whose job it is. They are free, confidential and on your side.',
    },
    {
      id: 'europe',
      source: 'europe',
      tone: 'ink',
      label: 'Europe',
      title: ['Three', 'models'],
      lead: 'Cross a border and the same evening is a different thing in law. Three approaches, and one argument.',
    },
    {
      id: 'help',
      source: 'resources',
      tone: 'acid',
      byCountry: true,
      label: 'Help and addresses',
      title: ['Who to', 'call'],
      lead: 'Free, confidential, and none of them will lecture you. Most speak more languages than you do.',
    },
  ],
  words: {
    locale: 'en-GB',
    contents: 'Chapters',
    chapter: 'Chapter',
    country: 'Show the law of',
    countries: { ch: 'Switzerland', de: 'Germany', at: 'Austria', eu: 'Europe', all: 'Everywhere' },
    kinds: { emergency: 'Emergency', report: 'Report a suspicion', counsel: 'Counselling', health: 'Health', victim: 'Support' },
    source: 'Source',
    checked: 'checked {date}',
    dated: 'dated {date}',
    draft: 'Being checked',
    myth: 'Myth',
    fact: 'Fact',
    call: 'Call',
    website: 'Website',
    copyLink: 'Copy link to this chapter',
    copied: 'Link copied',
    copyFailed: 'Could not copy. The link is in the address bar.',
    truth: { label: 'True or false?', yes: 'True', no: 'False' },
    would: { label: 'Would you?', yes: 'Yes', no: 'No' },
    flag: { label: 'Green or red?', green: 'Green flag', red: 'Red flag' },
    question: 'Question',
    right: 'Right!',
    wrong: 'Nope.',
    answerWas: 'The answer: {answer}.',
    score: '{right} of {done} right',
    left: '{n} to go',
    progress: '{done}/{total}',
    retry: 'Try this chapter again',
    previousQuestion: 'Previous question',
    nextQuestion: 'Next question',
    reset: 'Start the quizzes over',
    yourScore: 'Your score',
    scoreIntro: 'Chapter by chapter. Kept in this browser only, never sent anywhere.',
    noScore: 'No answers yet. The quizzes are in the chapters above.',
    overall: 'Overall',
    scores: {
      all: 'Flawless. You could teach this, and frankly some parliaments should book you.',
      most: 'Solid. Read the explanations on the ones you missed.',
      few: 'Good thing you came here first.',
    },
    sources: 'Sources',
    sourcesLead: 'Every source the guide cites, with its own date where it gives one and the day somebody last read the claim in it.',
    hotline: 'Switzerland: report a suspicion of human trafficking. Anonymous.',
    hotlineNote: 'Monday to Friday, 10:00 to 18:00. In an emergency: 117.',
    toTop: 'Back to the top',
    menu: 'Chapters',
    flagsList: 'All twenty, explained',
  },
  overrides: {
    // ---- quiz cards
    'quiz-01': { prompt: 'In Germany, the sex worker pays the fine if a client has sex with them without a condom.' },
    'quiz-03': { why: 'Since 2021 the Federal Supreme Court treats cheating a sex worker out of the fee as fraud.' },
    'quiz-04': { prompt: 'At 17 you can legally do sex work in Switzerland if your parents agree.' },
    'quiz-05': { prompt: 'In Austria, sex workers have to see the public health doctor every six weeks.' },
    'quiz-08': {
      prompt: 'In Germany, a brothel owner may tell the workers which services they have to offer.',
      why: 'Instructions on whether, how or how much sex a worker provides are inadmissible, by law since 2002. In Switzerland dictating someone’s work is a crime with up to ten years.',
    },
    'quiz-09': {
      prompt: 'The worker opens the door. Someone you did not book takes your money, answers your questions on the worker’s behalf and says they will “be next door”. The worker does not look at you. Would you stay?',
      why: 'Somebody else taking the money and speaking for the worker are two of the classic indicators. Leave politely, do not confront anyone, and report what you saw. In Germany, staying could make you a criminal; reporting keeps you out of it.',
    },
    'quiz-10': {
      prompt: 'The worker says no to something. You offer double. Okay?',
      why: 'A no is not an opening bid. The worker sets the menu; in Germany not even their boss may change it. Order something else or say thank you.',
    },
    'quiz-11': {
      why: 'Emergency medication (PEP) can prevent HIV, but only if you start within hours: ideally within 2, and after 48 it is too late. Hospital emergency department or a Checkpoint. And tell the worker, so they can go too.',
    },
    'quiz-12': {
      prompt: 'You recognise a sex worker at your gym. You know their working name. Say hello with it?',
      why: 'You nod like a stranger or not at all, and you tell nobody. The work is legal; being outed can still cost someone a flat or a job. Discretion is the one service that is always included, and it runs both ways.',
    },
    // ---- the numbers
    'big-03': {
      claim: 'Every 6 weeks: that is how often sex workers in Austria must see the public health doctor. Germany asks for a counselling talk once a year. Zurich asks for nothing: checks are voluntary. Three neighbours, three philosophies.',
    },
    'big-04': { claim: 'Up to EUR 50,000: the fine in Germany for a client who has sex without a condom. The client, not the worker. The most expensive “just this once” in Europe.' },
    // ---- the law
    'law-operators-ch': { claim: '“Promotion of prostitution”: pushing someone into it, supervising them, dictating place, time or services, keeping them in it: up to 10 years. Trafficking: prison.' },
    'law-advertising-de': { claim: 'Allowed, but never for sex without a condom or with pregnant people, and never where it endangers minors.' },
    'law-operators-de': { claim: 'Exploiting prostitutes by keeping them dependent: up to 3 years. Pimping: up to 5 years. Forced prostitution and trafficking: up to 10 years. No instructions about what sex a worker provides.' },
    'law-clients-at': {
      claim: 'Paying anyone under 18: up to 3 years. Knowingly using the services of a trafficking victim: up to 2 years (new, since 1 November 2026). Sex against a person’s will by exploiting their predicament: up to 2 years. Vienna: fine up to EUR 500 for approaching workers outside permitted areas.',
    },
    // ---- green and red flags
    'flag-g01': {
      text: 'The worker sets the price and the menu.',
      why: 'They decide. Which clients, which services, which hours. In Germany an operator who gives instructions about the sex itself is breaking the law; in Switzerland dictating place, time and extent is “promotion of prostitution”.',
    },
    'flag-g02': {
      text: 'You pay the worker directly.',
      why: 'The money is clear. Prices are stated before anything starts. The worker is paid directly or knows exactly what the house keeps. Room rents are not extortionate (Zurich forbids prices “in obvious disproportion”).',
    },
    'flag-r01': { why: 'Somebody else takes the money, or the worker sees little or none of it.' },
    'flag-g03': { text: 'Your request got turned down without a blink.', why: 'The worker can say no, to a client, to a practice, in the middle of it, and nobody argues.' },
    'flag-r02': { text: 'Someone else holds the worker’s passport.', why: 'Somebody else holds their passport or ID.' },
    'flag-r03': { text: 'Someone else answers for the worker.', why: 'The worker is watched. Someone next door, in the car, on the phone; someone answers for them or steps in when you talk to them.' },
    'flag-g05': {
      why: 'The money is clear. Prices are stated before anything starts. The worker is paid directly or knows exactly what the house keeps. Room rents are not extortionate (Zurich forbids prices “in obvious disproportion”).',
    },
    'flag-g06': { text: 'The worker has their own phone, and uses it.', why: 'Help is near. An alarm button or staff within earshot, a door they can open themselves, a phone that is theirs.' },
    'flag-r05': { text: 'The worker does not know which city they are in.', why: 'They do not know where they are: not the address, sometimes not the city.' },
    'flag-r06': { text: 'The worker is not allowed to say no.', why: 'They cannot say no, or have to offer things they plainly do not want to do.' },
    'flag-g07': { why: 'The papers are in order. The business has its permit; the worker has their own ID and, where required, their registration or health card, in their own hands.' },
    'flag-r07': { text: 'The worker looks younger than 18.', why: 'They look under 18. If you are not sure, you leave. That one is on you, legally.' },
    'flag-r08': { text: 'The worker lives in the room, and the door locks from outside.', why: 'They cannot move freely, are always accompanied, sleep where they work.' },
    'flag-r09': { text: 'The worker says they owe “the agency” for the trip.', why: 'They owe money for the journey, the room, the “agency”, and the debt never shrinks.' },
    'flag-g09': { text: 'The worker tells you when they are on holiday.', why: 'They can leave. For the day, for a holiday, for good. No debt holds them there.' },
    'flag-g10': { text: 'You got sent to the shower first.', why: 'Somebody who sets the terms in their own room is running their own evening. Also: you needed it.' },
    'flag-r10': { why: 'They are frightened: of someone, of the police, of what happens to their family. Bruises, exhaustion, answers that sound rehearsed.' },
    // ---- consent, manners, privacy
    'consent-01': {
      title: 'You are paying for their time and for what they agreed to. Not for them.',
      text: 'The law says so, almost in those words: in Austria nobody can sue for a sexual act; in Germany no one may instruct a worker on it.',
    },
    'consent-04': { text: 'Offering more money for something the worker declined is not flattering. It is pressure.' },
    'etq-02': { text: 'Their next hour is not yours.' },
    'etq-05': { text: 'What was on someone else’s menu is not on theirs.' },
    'etq-06': { title: 'They are working.', text: 'Do not try to rescue them, date them or find them on Instagram.' },
    'etq-07': { text: 'Whether they said yes or no.' },
    'etq-08': { text: 'Reviews that describe a worker’s body like a used car tell everyone a lot, mostly about you.' },
    'priv-01': { text: 'Not of them, not of the room, not “just for me”.' },
    'priv-02': { title: 'Their working name is their name.' },
    'priv-03': { text: 'who they are, who else was there, what anyone said.' },
    'priv-04': { text: 'A professional never tells. If they did, they would be out of business by Friday.' },
    'priv-05': { title: 'Outing a sex worker can cost them their flat, their other job, custody of their children.' },
    'safe-07': { title: 'Tell the worker if something is wrong with you.', text: 'A sore, a discharge, a diagnosis. They will thank you and send you home. That is the correct outcome.' },
    // ---- safer sex
    'safe-01': { claim: 'Condoms. Every time, also for oral if the worker says so. In Germany it is the law and the fine is yours. Everywhere else it is just the only sane arrangement.' },
    // ---- myths
    'myth-02': {
      fact: 'That was the law once. Germany made the fee a valid claim in 2002. Austria’s Supreme Court followed in 2012. Switzerland’s Federal Supreme Court ruled in 2021 that a client who cheats a sex worker out of the fee commits fraud. The bill is a bill.',
    },
    'myth-05': { myth: '“Trafficking victims are foreigners smuggled across a border.”' },
    'myth-06': { myth: '“The health card means they’re safe.”' },
    'myth-07': {
      fact: 'In Germany it is the client’s problem by statute: sex with a victim of forced prostitution means 3 months to 5 years, and up to 3 years even if the client only recklessly ignored the signs. Austria made knowingly using a trafficking victim’s services a crime on 1 November 2026. In Switzerland exploiting a person’s predicament is punishable. In Germany a client who reports it first goes free. That is the law holding the door open.',
    },
    // ---- a fair place
    'good-01': {
      claim: 'The worker decides. Which clients, which services, which hours. In Germany an operator who gives instructions about the sex itself is breaking the law; in Switzerland dictating place, time and extent is “promotion of prostitution”.',
    },
    'good-02': { claim: 'The worker can say no, to a client, to a practice, in the middle of it, and nobody argues.' },
    'good-03': {
      claim: 'The money is clear. Prices are stated before anything starts. The worker is paid directly or knows exactly what the house keeps. Room rents are not extortionate (Zurich forbids prices “in obvious disproportion”).',
    },
    'good-04': { claim: 'The papers are in order. The business has its permit; the worker has their own ID and, where required, their registration or health card, in their own hands.' },
    'good-06': { claim: 'Help is near. An alarm button or staff within earshot, a door the worker can open themselves, a phone that is theirs.' },
    'good-08': { claim: 'The worker can leave. For the day, for a holiday, for good. No debt holds them there.' },
    // ---- if something feels wrong
    'sw-02': { claim: 'Do not play the hero. No confronting whoever is next door, no “rescue”. It can make things worse for the worker the minute you are gone.' },
    'sw-03': {
      claim: 'Do not decide over the worker’s head. If you can speak to them alone, give them a number (below) rather than a speech. The specialist organisations all say the same: act with them, not for them.',
    },
    'sw-de-3': { claim: 'Finds the specialist centre nearest to you or to the worker.' },
  },
  disclaimer:
    'This is information, not legal or medical advice. Laws differ by country, canton, Land and city, and they change; every claim links to the source it was read in, with the day it was checked. Spot a mistake? Check the source, then tell us once the contact route is open: it is coming.',
  end: {
    title: 'Now you know more than most people who vote on this.',
    body: 'f-ck.co is building tools for sex work where the worker holds the keys. A guide that tells the truth without blushing is part of the same job.',
    links: [
      { href: LINKS.home, label: 'What f-ck.co is' },
      { href: LINKS.straightTalk, label: 'Straight talk about f-ck.co' },
    ],
  },
};
