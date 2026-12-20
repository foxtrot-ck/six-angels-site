// f-ck.co's straight talk (/company/straight-talk): the awkward questions about f-ck.co itself, answered. Every word of
// the page in English (the source for content/company/<lang>/straight-talk.ts); components/company/straight-talk.tsx
// renders it.
//
// Truth rule as in content/company.ts: every answer agrees with docs/fckco-facts.md. Where the honest answer is "not
// decided yet", the page says so, and a TODO(owner) sits beside it. Paragraphs are plain strings; `list` items render
// as a hairline list; an item with `status` gets the visible tag.
import type { NavLink, Status } from './company';
import { pageLinks } from './company/links';

const LINKS = pageLinks('en');

export interface TalkItem {
  text: string;
  status?: Status;
}

export interface TalkSection {
  id: string;
  title: string;
  /** one line in the index and under the number */
  short: string;
  paragraphs: string[];
  list?: { title?: string; items: TalkItem[] };
  after?: string[];
}

export interface StraightTalkContent {
  meta: { title: string; description: string };
  hero: { label: string; title: string; intro: string; back: NavLink };
  indexLabel: string;
  sections: TalkSection[];
  end: { title: string; body: string; links: NavLink[] };
}

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Straight talk · f-ck.co',
    description: 'Who owns f-ck.co, who pays for it, what it does with your data, what it cannot see, and what is not built yet.',
  },
  hero: {
    label: 'Straight talk',
    title: 'The awkward questions. Answered before you ask.',
    intro: 'Anything that touches sex work owes you straight answers: who owns it, who pays, what it knows about you, and what happens when it goes bust. Here are ours. Where the honest answer is “we haven’t decided”, that’s what it says. Still more than most platforms will tell you.',
    back: { href: LINKS.home, label: 'Back to f-ck.co' },
  },
  indexLabel: 'On this page',
  sections: [
    {
      id: 'who-owns-this',
      title: 'Who owns this?',
      short: 'Not yet who it should.',
      // TODO(owner): the entity (form, seat, founding date), who counts as a member, how votes work, and from when.
      paragraphs: [
        'Today the copyright sits with Matthew Herren, held for the non-profit until it exists and then handed over. That non-profit, with workers, clubs and the people who build the tools as its members, has not been founded yet.',
        'Who counts as a member, how the votes work and from when: not decided. We’d rather say that than draw you a pretty org chart of something that doesn’t exist.',
        'The plan has no outside investors and no exit. When the statutes exist, they get published in full before we ask anyone to trust them.',
      ],
    },
    {
      id: 'who-pays',
      title: 'Who pays for it?',
      short: 'Nobody yet. Here’s what’s decided anyway.',
      // TODO(owner): the membership model and any fee (dossier N7: clubs per seat, a listing fee, or nobody; nothing built).
      paragraphs: [
        'Right now nobody pays anything, because nobody can use it for real yet. How the running costs will be covered is not decided. The idea is that the members cover them, at cost.',
        'What is decided is what we won’t charge for. If that sounds like a shit business model, good. It isn’t meant to be one.',
      ],
      list: {
        items: [
          { text: 'No cut of anyone’s earnings. Not a percentage, not a “service fee”.' },
          { text: 'No paid placement. Nobody buys their way to the top of a list.' },
          { text: 'No selling or renting data. To anyone. For anything.' },
          { text: 'A membership model that covers the running costs.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: 'What do you do with my data?',
      short: 'As little as the job needs.',
      paragraphs: [
        'Your profile is a record you sign with your own key. The gateway keeps the full record and hands a directory only the public version, and only the directories you said yes to. Say no again and they’re told to delete you, at once.',
      ],
      list: {
        items: [
          { text: 'Every field has a setting: public, directory only, or private. The most personal ones start private.' },
          { text: 'Photos are re-encoded with their metadata stripped and stored under random names. Never yours.' },
          { text: 'You can download everything in one file whenever you like.' },
          { text: 'Delete means delete. Directories are told to purge, photos and messages go, and all we keep is a note that a profile once existed.' },
          { text: 'Reports need no account. We don’t store the reporter’s IP address or browser, and reports are deleted after 90 days.' },
          { text: 'No reviews of people. On purpose. A client’s opinion of your body is their problem, not your profile.' },
        ],
      },
      after: ['All of this is built and tested on test data. None of it has carried a real profile yet.'],
    },
    {
      id: 'what-we-cannot-see',
      title: 'What can’t you see?',
      short: 'Less than you’d think. And what we can.',
      paragraphs: [
        'Your key lives on your device. The gateway never signs anything on your behalf, so it can’t fake your consent even if somebody leans on us. Recovery files and passkeys are sealed so the gateway can’t open them. And when someone files a report, we don’t know who they are.',
        'Now the part most platforms skip. We can see everything you type into the gateway, because it has to store it to serve it. Messages are not end-to-end encrypted: they sit readable on the server and are deleted after 30 days. Don’t write anything in them you wouldn’t say with the club manager standing behind you.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: 'What happens if you disappear?',
      short: 'The honest version, which isn’t great yet.',
      // TODO(owner): what the statutes say about winding up: servers, data, code, who inherits the schema.
      paragraphs: [
        'Startups die all the fucking time, usually with your data left in a drawer somewhere. Here’s where we stand: you keep your key and a one-file export of your record, and the record follows a documented, versioned format.',
        'The licences are already chosen: the code is AGPL-3.0, the schema Apache-2.0, so anyone may pick it up and run it. But until the format and the code are actually published, nobody else could easily run what we run. That’s exactly why publishing comes first and not “one day”. What happens to the servers and the data if the non-profit winds up goes in the statutes, and the statutes don’t exist yet.',
      ],
    },
    {
      id: 'not-built-yet',
      title: 'What isn’t built yet?',
      short: 'A lot. Here’s the list.',
      paragraphs: ['Better you read it here than find out halfway through. Everything below is a plan, not a product.'],
      list: {
        items: [
          // licences chosen (LICENSING.md); the repository is private, so the release itself is coming
          { text: 'The open-source release. The licences are picked (code AGPL-3.0, schema Apache-2.0, docs CC BY 4.0); the code just isn’t out yet.', status: 'coming' },
          // TODO(owner): entity and statutes.
          { text: 'The non-profit itself, and its statutes.', status: 'coming' },
          { text: 'The membership model, and who pays the running costs.', status: 'coming' },
          { text: 'The iPhone app for real, and Android. The iPhone app runs on test devices and can’t publish yet. Not in the App Store: web first, iPhone through an EU marketplace later.', status: 'coming' },
          { text: 'Chat with clients, translated or otherwise.', status: 'coming' },
          { text: 'Reply suggestions from the writing assistant. The profile writer already runs on the phone, on test devices.', status: 'coming' },
          { text: 'The daily worker app. It’s a design so far; the web version comes first.', status: 'coming' },
          { text: 'Identity and age checks by the platform. Until they exist, nobody here gets called “verified”.', status: 'coming' },
          { text: 'A launch with real profiles. Today the directory runs on invented test workers.', status: 'coming' },
          // TODO(owner): a contact address.
          { text: 'A contact address. Yes, we see the irony.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: 'What will you never do?',
      short: 'The bits we’d put in writing.',
      // TODO(owner): confirm each line as a commitment and write it into the statutes.
      paragraphs: ['Some of these the software already makes impossible. The rest go in the statutes once there are statutes.'],
      list: {
        items: [
          { text: 'Take a cut of what anyone earns.' },
          { text: 'Sell placement, data, or you.' },
          { text: 'Sign anything in your name. The software won’t let us.' },
          { text: 'Show a profile on a site the worker hasn’t said yes to.' },
          { text: 'Put star ratings on people.' },
          { text: 'Call anyone verified when we haven’t verified them.' },
          { text: 'Pretend something is finished when it isn’t. See the list above.' },
          { text: 'Apologise for what this is. It’s sex work. It pays rent. It deserves decent software.' },
        ],
      },
    },
  ],
  end: {
    title: 'Missed a question?',
    body: 'Ask us. As soon as there’s an address to ask at.',
    links: [
      { href: LINKS.home, label: 'Back to f-ck.co' },
      { href: LINKS.directory, label: 'See the directory' },
    ],
  },
};
