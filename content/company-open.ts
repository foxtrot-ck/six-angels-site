// f-ck.co's open books (/company/open, f-ck.co/open): every number the organisation has, published. The idea is
// Buffer's open salaries and Cal.com's /open page. Stage 1 (now): there is no entity, no income and nobody is paid,
// so the page publishes the true zeros. Stage 2 (once the non-profit exists): money in, money out, pay by formula.
//
// Truth rule: a figure goes here only when the owner has given it. Anything not known is `status: 'coming'`, never
// a guess. Nothing about any worker or venue is ever published here, not even small counts.
// English: the source for content/company/<lang>/open.ts.
import type { Card, PageIntro, Status } from './company';
import { pageLinks } from './company/links';

const LINKS = pageLinks('en');

export interface LedgerRow {
  item: string;
  /** the figure, as shown; leave out when it is not known yet and set `status` instead */
  amount?: string;
  status?: Status;
  note: string;
}

export interface OpenContent {
  page: PageIntro;
  ledger: { label: string; title: string; intro: string; columns: [string, string, string]; rows: LedgerRow[]; credit: string };
  later: { label: string; title: string; intro: string; items: Card[] };
  line: { label: string; title: string; body: string };
}

export const OPEN_PAGE = { href: LINKS.open, label: 'Open books' };

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Open books · f-ck.co',
      description: 'Every number f-ck.co has: revenue, salaries, investors, costs. They are nearly all zero, and they are all public.',
    },
    label: 'Open books',
    title: 'Our books are open. They’re also empty.',
    sub: 'Most companies publish their numbers once the numbers look good. Ours are all zero, which makes this the perfect time to start. Whatever we take in, spend or pay ourselves goes on this page.',
    next: { title: 'Zeros not convincing enough? Ask the awkward questions.', link: { href: LINKS.straightTalk, label: 'Read the straight talk' } },
  },

  ledger: {
    label: 'The ledger',
    title: 'Every number we have.',
    intro: 'As of December 2026. It’s a short read.',
    columns: ['What', 'How much', 'The story'],
    rows: [
      { item: 'Revenue', amount: 'CHF 0', note: 'Nothing is for sale yet, so nothing has been sold.' },
      { item: 'Our cut of anyone’s earnings', amount: 'CHF 0', note: 'This one isn’t a status. It’s a rule, and it stays at zero.' },
      { item: 'Investors', amount: '0', note: 'Nobody owns a piece, so nobody is waiting for an exit.' },
      // TODO(owner): confirm nobody is paid for work on this yet.
      { item: 'Salaries paid', amount: 'CHF 0', note: 'Nobody is paid to work on this yet. When somebody is, the figure goes here first.' },
      { item: 'People using it for real', amount: '0', note: 'Test data only. The status page has the details.' },
      // TODO(owner): the real monthly costs (hosting, domains, tools) and who pays them.
      { item: 'Running costs', status: 'coming', note: 'Hosting, domains and tools, paid privately for now. The monthly figure goes here.' },
      { item: 'Money in the bank', amount: 'No bank', note: 'There’s no legal entity yet, so there’s no account to keep money in.' },
    ],
    credit: 'Idea stolen, with respect, from Buffer and Cal.com, who opened their books first.',
  },

  later: {
    label: 'Once there’s money',
    title: 'What lands here the day it exists.',
    intro: 'None of this is running yet, because there is nothing to count. These are the promises; hold us to them.',
    items: [
      {
        title: 'Every franc in.',
        body: 'Membership fees, grants, donations: how much, and from what kind of source. Totals by kind, never a list of who paid.',
        status: 'coming',
      },
      {
        title: 'Every franc out.',
        body: 'Hosting, lawyers, salaries, the lot, month by month. If we buy a ping-pong table, you’ll see the ping-pong table.',
        status: 'coming',
      },
      {
        // TODO(owner): the pay formula itself. Nothing is decided.
        title: 'Pay by formula.',
        body: 'One public formula decides what each role pays, and the results get published. No side deals. Names appear only if the person wants theirs there: building software for sex work shouldn’t cost anyone their privacy.',
        status: 'coming',
        note: 'Formula not decided',
      },
      {
        title: 'The statutes and the votes.',
        body: 'Who holds a vote, what was put to one, and how it went. Word for word, not a press release.',
        status: 'coming',
        note: 'Waits for the non-profit',
      },
    ],
  },

  line: {
    label: 'The line',
    title: 'Open about us. Closed about you.',
    body: 'Transparency is for the organisation, not for the people who use it. Nothing about any worker or venue ever goes on this page: no names, no earnings, no counts small enough to point at someone. We air our own laundry, not yours.',
  },
};
