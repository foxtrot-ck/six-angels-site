// f-ck.co's company pages (/company and the four short pages behind it: why, how, build, status), in English: the
// source for the other languages (content/company/<lang>/company.ts, rewritten from this, not translated word for
// word; see content/company/locales.ts for the URLs). The components under components/company hold no copy of their
// own; they render this file (and content/company-straight-talk.ts, content/company-app.ts).
//
// Truth rule: every claim agrees with docs/fckco-facts.md (the REAL / PARTIAL / COMING dossier). Nothing is open
// source yet (the licences are chosen, see LICENSING.md, but the repository is private), the non-profit is not formed, nobody uses any of it for real yet, and chat with
// clients (translated or not) does not exist. Such things carry `status: 'coming'` and render with a visible tag.
// The daily worker app is a design mock (docs/worker-app): `status: 'preview'`, never anything to download.
// Statuses: 'live' = used for real; 'testing' = built and running on test data only; 'coming' = planned or not built.
// When unsure, use the weaker label. Nothing here is 'live' yet.
//
// Voice: confident, plain, funny. Says sex work, clubs, brothels, clients out loud. Jokes punch at platforms,
// middlemen, payment companies and hypocrisy, never at the workers, never leering, never an ad for sex.

import { appScreens, pageLinks } from './company/links';

/** 'preview' = a design mock: nothing to use or download */
export type Status = 'live' | 'testing' | 'coming' | 'preview';

export const STATUS_LABEL: Record<Status, string> = { live: 'Live', testing: 'In testing', coming: 'Coming', preview: 'Design preview' };

export interface NavLink {
  href: string;
  label: string;
}

export interface Tagged {
  status?: Status;
  /** a short line beside the tag: why it is not done */
  note?: string;
}

export interface Card extends Tagged {
  title: string;
  body: string;
  link?: NavLink;
}

/** one phone screenshot of the worker app mock (public/company/app, from docs/worker-app/dark and /light): `src` is
 *  the dark screen, `srcLight` the same screen in the light scheme */
export interface Screen {
  src: string;
  srcLight?: string;
  alt: string;
}

export interface StatusRow {
  item: string;
  status: Status;
  detail: string;
}

export type PageId = 'why' | 'how' | 'build' | 'status';

export interface PageIntro {
  meta: { title: string; description: string };
  label: string;
  title: string;
  sub: string;
  next: { title: string; link: NavLink };
}

export interface CompanyContent {
  meta: { title: string; description: string };
  wordmark: string;
  skipLink: string;
  scheme: { label: string; change: string; options: { system: string; light: string; dark: string } };
  /** `links` sit in the bar on a wide screen, `more` behind one menu; the phone menu lists both */
  nav: { label: string; links: NavLink[]; more: { label: string; links: NavLink[] }; directory: NavLink; menu: string };
  hero: {
    eyebrow: string;
    title: string;
    sub: string;
    primary: NavLink;
    secondary: NavLink;
    tertiary: NavLink;
  };
  /** the front page's way into the four short pages */
  chapters: { label: string; title: string; items: Card[] };
  /** the four short pages behind the front page: each opens with its intro and ends on a way to the next one */
  pages: Record<PageId, PageIntro>;
  mission: { label: string; title: string; body: string };
  manifesto: { label: string; title: string; lines: { text: string; status?: Status }[] };
  principles: { label: string; title: string; items: Card[] };
  build: { label: string; title: string; intro: string; items: Card[] };
  app: { label: string; title: string; body: string; status: Status; note: string; screens: Screen[]; link: NavLink };
  code: {
    label: string;
    title: string;
    body: string;
    file: string;
    caption: string;
    /** shown in mono, one entry per line; a line starting with // is a comment. Decorative, never executed */
    lines: string[];
  };
  ownership: { label: string; title: string; body: string; note: Card };
  openSource: { label: string; title: string; body: string; note: Card };
  status: { label: string; title: string; intro: string; columns: [string, string, string]; rows: StatusRow[] };
  closing: { title: string; sub: string; contact: { label: string; href: string | null }; straightTalk: NavLink };
  footer: { line: string; columns: { title: string; links: NavLink[] }[]; fine: string; legal: string };
}

/** the parts of a language's content the nav and footer need: the only copy sent to the browser
 *  (components/company/frame.tsx) */
export type CompanyChrome = Pick<CompanyContent, 'wordmark' | 'skipLink' | 'scheme' | 'nav' | 'footer'>;

const LINKS = pageLinks('en');
export const PAGE_HREF: Record<PageId, string> = { why: LINKS.why, how: LINKS.how, build: LINKS.build, status: LINKS.status };
const PAGES: NavLink[] = [
  { href: PAGE_HREF.why, label: 'Why' },
  { href: PAGE_HREF.how, label: 'How it works' },
  { href: PAGE_HREF.build, label: 'What we build' },
  { href: PAGE_HREF.status, label: 'Status' },
];
// the open books: content/company-open.ts
const OPEN_BOOKS: NavLink = { href: LINKS.open, label: 'Open books' };

const DIRECTORY_HREF = LINKS.directory;
const STRAIGHT_TALK: NavLink = { href: LINKS.straightTalk, label: 'Straight talk' };
// the guide (content/company-guide.ts): English only for now, linked from every language
export const GUIDE_PAGE: NavLink = { href: LINKS.guide, label: 'The guide' };
export const APP_PAGE: NavLink = { href: LINKS.app, label: 'The app' };
export const DOCS_PAGE: NavLink = { href: LINKS.docs, label: 'Docs' };

/** the worker app mock's screens, shared by the teaser here and content/company-app.ts */
export const APP_SCREENS = appScreens({
  today: 'Today screen of the worker app mock: tonight’s shift at Test Club, 21:00 to 02:00, confirmed, with Message club and I can’t come buttons, then requests waiting for an answer.',
  profile: 'Profile screen: the worker’s profile as clients see it, shown at 2 places, 2 unpublished changes with a Sign and publish button, then photos, bio and services.',
  whereShown: 'Where I’m shown sheet: Test Club and The Directory switched on with end dates, Velvet Room paused, Club Nord asking to show the profile, and Slide to hide me everywhere.',
  messages: 'Messages screen: threads with Test Club, Velvet Room, The Directory and Blue Bar, with a note that only places the worker works with can write and messages are not end-to-end encrypted.',
  chat: 'Chat with Test Club: a new shift time proposed as a card with Confirm and Keep 20:00 buttons, quick replies, and a German message shown with its translation.',
  schedule: 'Schedule screen: a week strip, an Available now switch that turns itself off after 2 hours, this week’s shifts with their states, and the usual hours.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · Infrastructure for sex work, owned by the people doing it',
    description:
      'f-ck.co builds the software sex workers, clubs and brothels run on. Not for sale, no cut, and being set up to belong to the people who use it.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Skip to content',
  scheme: { label: 'Colour scheme', change: 'Switch to', options: { system: 'Same as this device', light: 'Light', dark: 'Dark' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'More', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: DIRECTORY_HREF, label: 'Directory' },
    menu: 'Menu',
  },

  hero: {
    // "in formation": the non-profit does not exist yet (dossier: nothing found).
    // TODO(owner): legal entity, its form and its seat.
    eyebrow: 'A technology non-profit for sex work · in formation',
    title: 'Somebody had to drag the world’s oldest industry into the modern age.',
    sub: 'The oldest profession runs on the worst software. So we’re building better: tools for sex workers, clubs and brothels that take no cut, can’t be sold, and are being set up to belong to the people who use them. Yes, the name is a joke. The software isn’t.',
    primary: { href: PAGE_HREF.why, label: 'Why we bother' },
    secondary: { href: DIRECTORY_HREF, label: 'See the directory' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Straight talk: the awkward questions, answered' },
  },

  manifesto: {
    label: 'The short version',
    title: 'Eight lines. Then you can go.',
    lines: [
      { text: 'Sex work is work. Its software should work too.' },
      { text: 'Your profile is yours. We only hold the copy you signed.' },
      { text: 'No cut. Not 20%. Not 2%. Not “a small service fee”.' },
      { text: 'Withdraw your consent and you’re gone. Now, not “within 14 working days”.' },
      { text: 'No star ratings on people. Nobody here is a hotel.' },
      { text: 'Nobody to sell the company to, so nobody to sell you to.' },
      // the licence is chosen (AGPL-3.0-or-later, LICENSING.md); the repository is still private, so the release is coming
      { text: 'Don’t trust us. Read the code. AGPL, the day it goes public.', status: 'coming' },
      { text: 'We don’t blush. The payment processors do enough of that for everyone.' },
    ],
  },

  chapters: {
    label: 'The longer version',
    title: 'Four short pages. We skip the foreplay.',
    items: [
      {
        title: 'Why',
        body: 'Because renting your own face from a platform is a shit deal. What’s wrong with every site so far, and who should own the next one.',
        link: { href: PAGE_HREF.why, label: 'Why we exist' },
      },
      {
        title: 'How it works',
        body: 'Four rules, one signed record, zero small print. The mechanics, with receipts.',
        link: { href: PAGE_HREF.how, label: 'How it works' },
      },
      {
        title: 'What we build',
        body: 'Profiles, a gateway, a directory, club sites and an app. Plumbing, mostly. Unsexy on purpose.',
        link: { href: PAGE_HREF.build, label: 'What we build' },
      },
      {
        title: 'Status',
        body: 'What’s real and what’s still a slide. Spoiler: nothing has real users yet, and we say so before you ask.',
        link: { href: PAGE_HREF.status, label: 'The honest list' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'Why · f-ck.co',
        description: 'Every platform in sex work is somebody else’s business. Why f-ck.co is building the one that belongs to the people in it.',
      },
      label: 'Why',
      title: 'The oldest profession. The oldest tricks.',
      sub: 'Every platform in this business runs the same play: you do the work, they own the shop. Here’s the deal as it stands, and the one we’re building instead.',
      next: { title: 'Nice speech. How does it actually work?', link: { href: PAGE_HREF.how, label: 'How it works' } },
    },
    how: {
      meta: {
        title: 'How it works · f-ck.co',
        description: 'Four rules, a profile the worker signs with their own key, and code anyone can read. How f-ck.co works.',
      },
      label: 'How it works',
      title: 'Trust is nice. Signatures are better.',
      sub: 'Four rules, one signed record, and code anyone can read. No part of this asks you to take our word for it. That’s the point.',
      next: { title: 'Fine. So what have you actually built?', link: { href: PAGE_HREF.build, label: 'What we build' } },
    },
    build: {
      meta: {
        title: 'What we build · f-ck.co',
        description: 'The profile record, the gateway, the directory, club sites and the app: what f-ck.co builds, and how far each piece has got.',
      },
      label: 'What we build',
      title: 'Plumbing. Unsexy on purpose.',
      sub: 'The glamour is somebody else’s department. Ours is records, signatures and things that don’t fall over at 2 a.m. Nothing below has real users yet; the tags say exactly how far each piece has got.',
      next: { title: 'And how much of that is real?', link: { href: PAGE_HREF.status, label: 'See the status' } },
    },
    status: {
      meta: {
        title: 'Status · f-ck.co',
        description: 'What’s built, what’s in testing and what’s only a plan at f-ck.co. Nothing is live with real users yet.',
      },
      label: 'Status',
      title: 'What’s real, and what’s still a slide.',
      sub: 'Most companies hide this page. Ours is in the menu. Nothing here is live with real users yet: it either runs on test data or isn’t built.',
      next: { title: 'Still got questions? Good. So did everyone.', link: { href: STRAIGHT_TALK.href, label: 'Read the straight talk' } },
    },
  },

  mission: {
    label: 'The problem',
    title: 'You’re renting your own face.',
    body: 'Every platform in sex work so far has been somebody else’s business. It owns your profile, your photos, your reviews and your clients. It puts the price up when it feels like it and switches you off the day a payment company gets the vapours. Someone who takes a share of your earnings and decides where you get to work has had a name for centuries. Now it has terms of service. We’re building the other thing: shared infrastructure, run at cost, where you hold your own record and take it with you when you leave.',
  },

  principles: {
    label: 'The rules',
    title: 'Four rules. No small print.',
    items: [
      {
        title: 'Owned by the people in it.',
        body: 'Workers, venues and the people who build the tools hold it together. No outside investors, no exit, nobody to sell you to. Venture capital has a word for a plan like this. The word is “no”.',
        // TODO(owner): the legal structure (form, members, votes). Nothing exists yet.
        status: 'coming',
        note: 'Legal structure being set up',
      },
      {
        title: 'Everything in the open.',
        body: 'The code, the profile format and the rules we run by get published, so anyone can check them, run them or build something better. This industry is famous for discretion. Our code doesn’t get any.',
        // licences chosen (LICENSING.md); nothing is published yet, the schema docs went up first at /docs
        status: 'coming',
        note: 'Licences chosen; first release coming',
      },
      {
        title: 'Your profile is yours. Technically, not sentimentally.',
        body: 'A profile is a record you sign with your own key. You decide which clubs and sites may show it, and for how long. Withdraw, and it’s off their page. No ticket, no retention offer, no “we’re sorry to see you go”.',
        status: 'testing',
        note: 'Built, running on test data',
      },
      {
        title: 'No cut.',
        body: 'We don’t take a share of anyone’s earnings, we don’t sell placement and we don’t sell data. Members cover the running costs, at cost. We’re here to fuck with the business model, not with you. Profit is somebody else’s kink.',
        // TODO(owner): the membership model, who pays what (dossier N7: nothing decided, nothing built).
        status: 'coming',
        note: 'Membership model not decided',
      },
    ],
  },

  build: {
    label: 'The pieces',
    title: 'Seven parts. Not one of them a marketplace.',
    intro: 'No bookings, no payments, no feed. Just the parts every platform kept for itself, handed back.',
    items: [
      {
        title: 'The profile record',
        body: 'One portable profile, signed with your own key: the European Independent Worker Profile, Master Record v2.5. A name only a standards committee could love. Every field is public, directory-only or private, and the most personal ones start private.',
        status: 'testing',
        note: 'Versioned schema in use; docs published first',
        link: { href: DOCS_PAGE.href, label: 'Read the schema docs' },
      },
      {
        title: 'The gateway',
        body: 'Where you build your profile and say yes or no, venue by venue. No password, no e-mail address: a key on your own device. It never signs anything for you, which would rather defeat the point of consent.',
        status: 'testing',
        note: 'Tested end to end on test data',
      },
      {
        title: 'The directory',
        body: 'A public directory that shows only what workers agreed to show. No bookings, no payments, no reviews. It’s online, full of invented test profiles, and politely asks search engines to look away.',
        status: 'testing',
        note: 'Online with test profiles only',
      },
      {
        title: 'Club sites',
        body: 'A club’s or brothel’s own website, built from the profiles its workers chose to share with it. Withdraw, and you’re off the site too. For once the house doesn’t always win.',
        status: 'testing',
        note: 'One pitch site, behind a password',
      },
      {
        title: 'The app',
        body: 'An iPhone app already builds a profile on the device, but it can’t publish yet. It isn’t going through the App Store, where sex is scarier than slot machines: web first, iPhone through an EU marketplace later. The daily app is a design for now. No Android yet.',
        status: 'testing',
        note: 'iPhone build on test devices; daily app is a design',
        link: { href: APP_PAGE.href, label: 'See the app' },
      },
      {
        title: 'Messaging',
        body: 'Messages between a club and the people who work there: text only, phone numbers and links refused, gone after 30 days. Chat with clients waits until blocking, reporting and rate limits are solid, because we’ve met the internet. Translated chat doesn’t exist yet either.',
        status: 'testing',
        note: 'Club-to-worker only; clients: coming',
      },
      {
        title: 'A writing assistant on the phone',
        body: 'Ronald is a small writing helper that runs on the phone itself. It already drafts and polishes your profile in the iPhone app. Translation into German or French goes to the cloud only after you’ve seen exactly what gets sent. Reply suggestions in your own style are next. Ronald suggests. Ronald never sends.',
        status: 'testing',
        note: 'In the iPhone app on test devices',
      },
    ],
  },

  app: {
    label: 'The app',
    title: 'The app you’ll actually open between clients.',
    body: 'Three questions, one glance: where am I shown, what’s waiting on me, when am I working. Four tabs and a flower that hides the whole thing. No feed, no algorithm, no fucking “engagement”.',
    status: 'preview',
    note: 'A design mock. Nothing to download yet.',
    screens: [APP_SCREENS.whereShown, APP_SCREENS.today, APP_SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'See the app' },
  },

  code: {
    label: 'The record',
    title: 'Consent you can check, not just believe.',
    body: 'Every save is signed with the worker’s own key. Every yes to a club or a site is its own signed statement, with an end date. A directory that can’t check the signature doesn’t get to show the profile. “Trust me, it’s fine” is not a data format.',
    file: 'test-worker.example.jsonc',
    caption: 'Shape taken from the v2.5 schema and the gateway’s signing code. Every value is invented; there is no such person.',
    lines: [
      '// your record, as directories get it',
      '// signed: wsp/public-projection/v1',
      '{',
      '  "schema_version": "2.5",',
      '  "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '  "identity": { "public": { "working_name": "Test Worker" } },',
      '  "visibility": {',
      '    "/identity/public/attributes/measurements": "private",',
      '    "/location/districts": "private"',
      '  }',
      '}',
      '',
      '// consent: one signed grant per directory',
      '{',
      '  "statement": {',
      '    "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '    "directory_id": "test-club",',
      '    "allowed": true,',
      '    "until": "2027-03-01"',
      '  },',
      '  "signature_meta": {',
      '    "algorithm": "Ed25519",',
      '    "canonicalization": "RFC-8785-JCS",',
      '    "purpose": "wsp/grant/v1",',
      '    "signedAt": "2026-12-01T21:04:00Z",',
      '    "signature": "kZ3x…fake…Q9w"',
      '  }',
      '}',
    ],
  },

  ownership: {
    label: 'Ownership',
    title: 'Nobody to sell you to.',
    body: 'A company can be bought, and the next owner doesn’t have to give a shit about you, about sex workers, or about anything but the exit. So we’re not building one of those. A non-profit owned by its members can’t be flipped behind their backs: the people who depend on it decide what happens to it. That’s the whole trick, and it isn’t one.',
    // TODO(owner): entity and statutes. Publish them here once they exist.
    note: {
      title: 'The legal entity is being set up.',
      body: 'It doesn’t exist yet. When the statutes do, they go here, word for word.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Open source',
    title: 'Read it. Run it. Go fork yourself.',
    body: 'Trust in this business is earned by showing your work, not with a stock photo of a handshake. The software is AGPL-3.0: run it, change it, charge for it if you like, but run a changed version and you publish the changes. Nobody gets to build a closed platform on the workers’ backs. The profile schema is Apache-2.0, so any site can adopt it without asking. The docs are CC BY 4.0. The name isn’t licensed: fork all you want, just call yours something else.',
    // licences: LICENSING.md. The schema docs go up first at /docs.
    // TODO(owner): a contributor agreement before outside contributions, the trademark, assigning the copyright to the non-profit.
    note: {
      title: 'Licences chosen. First public release: coming.',
      body: 'The repository is still private, so nothing is public yet. The schema docs go up first. Until then this paragraph is a promise, and you should treat it like one.',
      status: 'coming',
    },
  },

  status: {
    label: 'The list',
    title: 'Every piece, unretouched.',
    intro: '“Live” would mean real people use it. You’ll notice the column never says so. You’d find out anyway, so here it is.',
    columns: ['What', 'Status', 'Where it stands'],
    rows: [
      { item: 'Profile record (Master Record v2.5)', status: 'testing', detail: 'Schema versions 2.2 to 2.5 with migrations; used by the gateway and the directory.' },
      { item: 'Signed profiles and signed consent', status: 'testing', detail: 'Ed25519 over canonical JSON; directories re-check every signature.' },
      { item: 'Withdraw consent, listings that lapse', status: 'testing', detail: 'Withdrawal takes the profile down at once; a club listing ends after at most 90 days unless the worker signs again.' },
      { item: 'Emergency suspend code', status: 'testing', detail: 'Typed from any device, it takes the profile offline everywhere.' },
      { item: 'Reports without an account', status: 'testing', detail: 'No IP address or browser stored; reports deleted after 90 days.' },
      { item: 'Public directory', status: 'testing', detail: 'Online with 18 invented test profiles. English only. No reviews, no bookings.' },
      { item: 'Club sites', status: 'testing', detail: 'Built from one codebase; one pitch site exists, password-protected.' },
      { item: 'Club-to-worker messages', status: 'testing', detail: 'Text only, contact details refused, deleted after 30 days. Not end-to-end encrypted.' },
      { item: 'iPhone app', status: 'testing', detail: 'Builds a profile on the device. Cannot publish yet. Not going to the App Store: an EU marketplace and the web instead.' },
      { item: 'Android app', status: 'coming', detail: 'Not started.' },
      { item: 'Chat with clients, translated or not', status: 'coming', detail: 'Not built. Waits for blocking, reporting and rate limits.' },
      { item: 'On-device writing assistant (Ronald)', status: 'testing', detail: 'In the iPhone app: profile writing on the phone, cloud translate only after consent. Reply suggestions: coming.' },
      { item: 'The daily worker app', status: 'preview', detail: 'Designed, not built: Today, Messages, Schedule, Profile and a hide button. Web first, then iPhone.' },
      { item: 'Identity and age checks by the platform', status: 'coming', detail: 'Not built. So we call nobody “verified”.' },
      { item: 'Open-source release', status: 'coming', detail: 'Licences chosen: code AGPL-3.0, schema Apache-2.0, docs CC BY 4.0. The repository is still private; the schema docs go first.' },
      { item: 'Non-profit entity and statutes', status: 'coming', detail: 'Being set up.' },
      { item: 'Membership: who pays for running costs', status: 'coming', detail: 'Not decided.' },
    ],
  },

  closing: {
    title: 'Built for sex work, by people who can say it out loud.',
    sub: 'Work in it? Run a club or a brothel? Write code and want it to matter for once? Get in touch.',
    // TODO(owner): contact address. The dossier names none (only example.org placeholders), so the button is inert.
    contact: { label: 'Contact: coming', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Read the straight talk' },
  },

  footer: {
    line: 'A technology non-profit in formation.',
    columns: [
      { title: 'Company', links: [...PAGES, OPEN_BOOKS] },
      { title: 'More', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: DIRECTORY_HREF, label: 'Directory' }] },
    ],
    fine: 'No investors. No cut. No bullshit about either.',
    // copyright held by Matthew Herren until the non-profit exists (LICENSING.md); the year is the first year of the work
    legal: '© 2026 Matthew Herren, held until the non-profit exists. Code AGPL-3.0 · Schema Apache-2.0 · Docs CC BY 4.0',
  },
};
