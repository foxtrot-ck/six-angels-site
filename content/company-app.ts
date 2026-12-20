// f-ck.co's worker app page (/company/app, `/app` on f-ck.co): every word of it. components/company/app-page.tsx
// renders it. English: the source for content/company/<lang>/app.ts.
//
// Source: the approved design mock in docs/worker-app (mock.html, the dark screens, RECOMMENDATION.md). It is a
// DESIGN: the page says so at the top and on every phase, and never suggests anything can be downloaded. What exists
// today (docs/fckco-facts.md): the gateway behind most of v1, and an iPhone app on test devices that builds a profile,
// with Ronald, but cannot publish. It is not going to the Apple App Store (LICENSING.md): web first, iPhone through an
// EU alternative marketplace later. No Android app.
// Voice as in content/company.ts.
//
// TODO(owner): RECOMMENDATION.md "Open questions": clients messaging workers, marketplace review of a disguised app,
//   "Available now", view stats, a safety check-in timer, verification, message storage, tours.
import { APP_SCREENS, type NavLink, type Screen, type Status } from './company';
import { pageLinks } from './company/links';

const LINKS = pageLinks('en');

export interface AppTab {
  id: string;
  name: string;
  title: string;
  body: string;
  screen: Screen;
  /** when it lands: from RECOMMENDATION.md "Phasing" */
  phase: string;
}

export interface PhaseRow {
  phase: string;
  feature: string;
  backend: string;
  status: Status;
}

export interface CompanyAppContent {
  meta: { title: string; description: string };
  hero: { label: string; status: Status; title: string; sub: string; notice: string; screens: Screen[]; primary: NavLink; secondary: NavLink };
  tabs: { label: string; title: string; intro: string; items: AppTab[] };
  hide: { label: string; title: string; body: string; status: Status; note: string };
  never: { label: string; title: string; items: { title: string; body: string }[] };
  phasing: { label: string; title: string; intro: string; columns: [string, string, string]; rows: PhaseRow[]; footnote: string };
  openSource: { label: string; title: string; body: string; status: Status; note: string };
  closing: { title: string; sub: string; links: NavLink[] };
}

export const COMPANY_APP: CompanyAppContent = {
  meta: {
    title: 'The app · f-ck.co',
    description: 'The worker app f-ck.co is designing: where you are shown, what is waiting for your answer, when you work, and a button that hides it all. A design preview, not a download.',
  },

  hero: {
    label: 'The worker app',
    status: 'preview',
    title: 'Your whole job, in one hand.',
    sub: 'A phone app for the three things a sex worker needs to know between clients: where you’re shown, what’s waiting for your answer, and when you’re working. No feed. No algorithm. No middleman deciding what you see.',
    notice: 'This is a design, not an app you can get. Nothing to download, no store listing, no beta. Anyone offering you one is full of shit.',
    screens: [APP_SCREENS.whereShown, APP_SCREENS.today, APP_SCREENS.schedule],
    primary: { href: '#tabs', label: 'Walk through it' },
    secondary: { href: '#phasing', label: 'What gets built when' },
  },

  tabs: {
    label: 'Four tabs and a panic flower',
    title: 'Four tabs and a panic flower.',
    intro: 'Settings and safety sit behind a gear, not in a tab. A tab called “Safety” would tell anyone looking over your shoulder exactly what this app is.',
    items: [
      {
        id: 'today',
        name: 'Today',
        title: 'Every notification opens here.',
        body: 'Tonight’s shift first. Then everything waiting on you: a club asking to show you, a shift to confirm, a listing about to end. One tap to accept, one tap for “I can’t come”.',
        screen: APP_SCREENS.today,
        phase: 'v1 · web',
      },
      {
        id: 'messages',
        name: 'Messages',
        title: 'Only people you work with can write.',
        body: 'Threads with your clubs and the directory. Clients can’t message you, not in v1. And the footer says what most apps bury: messages are kept 30 days and aren’t end-to-end encrypted.',
        screen: APP_SCREENS.messages,
        phase: 'v1 · web',
      },
      {
        id: 'chat',
        name: 'Chat',
        title: 'Times are agreed with buttons, not in text.',
        body: 'A new shift time arrives as a card with Confirm and Keep old time, so nobody can claim you “said nine” somewhere in a thread. Quick replies handle the boring stuff. Translating a club’s German comes later, in the native app, with your consent per thread.',
        screen: APP_SCREENS.chat,
        phase: 'v1 · web, translation v2',
      },
      {
        id: 'schedule',
        name: 'Schedule',
        title: 'Every venue, one week.',
        body: 'Shifts at every club in one list, time off that blocks new proposals, and your usual hours. “Available now” switches itself off after two hours, because nobody should be advertised as free forever. That switch waits on an owner decision.',
        screen: APP_SCREENS.schedule,
        phase: 'v1 · web, Available now v2',
      },
      {
        id: 'profile',
        name: 'Profile',
        title: 'Your profile, as clients see it.',
        body: 'A “view as” switch: public, verified visitor, only me. Edits pile up and go out together under one signature: Sign & publish. Nobody else can publish you.',
        screen: APP_SCREENS.profile,
        phase: 'v1 · web',
      },
      {
        id: 'where-shown',
        name: 'Where I’m shown',
        title: 'Every switch is your signature.',
        body: 'Every place showing you, each with the end date you signed. Flip a switch and that site has to take you down at once. At the bottom: slide to hide me everywhere.',
        screen: APP_SCREENS.whereShown,
        phase: 'v1 · web',
      },
    ],
  },

  hide: {
    label: 'The flower',
    title: 'One tap and it’s a flower shop.',
    body: 'The flower next to the tab bar hides the whole app behind a neutral screen, instantly. The club sites already have it: one tap turns the page into an invented florist. Moving it into the app is part of v1. Because some days the problem is whoever’s standing behind you.',
    status: 'coming',
    note: 'Built on the club sites; to port into the app',
  },

  never: {
    label: 'What it will never do',
    title: 'Four things this app won’t do. Ever.',
    items: [
      { title: 'No booking.', body: 'You agree shifts with venues. Clients don’t book you through an app that pretends to be your manager.' },
      { title: 'No payment.', body: 'No deposits, no checkout, no wallet. Payment companies hate this business anyway; we’re not giving them the keys.' },
      { title: 'No cut.', body: 'Not of your shifts, not of your rates, not of anything. Rates come only from what you typed.' },
      { title: 'No ratings.', body: 'Nobody gets to give you three stars. You’re not an Uber.' },
    ],
  },

  phasing: {
    label: 'Phasing',
    title: 'What gets built, in what order.',
    intro: 'Web first, because it ships without asking Apple. Then a native iPhone app. Then the things that need a lawyer or an owner decision before anyone writes a line.',
    columns: ['When', 'What', 'Behind it'],
    rows: [
      { phase: 'v1 · web', feature: 'Today and “Waiting for you”', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'Messages with venues: mute, report, read-only after leaving', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'Schedule: shifts at every venue, confirm, move, cancel, repeat weekly', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'Where I’m shown: grant, extend, leave, end dates, club requests', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'Profile: view as, edit, sign & publish, usual hours', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'Safety: content-free notifications, quiet hours, emergency code, sign out everywhere, export, delete', backend: 'Backend built, in testing', status: 'testing' },
      { phase: 'v1 · web', feature: 'The flower button inside the app', backend: 'Built on club sites; to port', status: 'coming' },
      { phase: 'v1 · web', feature: 'Hide me everywhere with one slide', backend: 'New', status: 'coming' },
      { phase: 'v1 · web', feature: 'Time off that blocks proposals; quick replies', backend: 'New', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Face ID lock, blur in the app switcher, widgets that show no names', backend: 'New, native', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Message translation, with consent per thread', backend: 'New; profile translation already exists', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '“Available now” that switches itself off after two hours', backend: 'New; owner decision', status: 'coming' },
      { phase: 'Later', feature: 'Reply suggestions in your own style, a calendar helper; suggests, never sends', backend: 'Partly in the iPhone app (Ronald)', status: 'coming' },
      { phase: 'Later', feature: 'Tours, a safety check-in timer, an earnings diary on the phone, client messages, Android', backend: 'Owner and legal decisions', status: 'coming' },
    ],
    footnote: 'The iPhone app that exists today builds a profile on the device, with Ronald, but can’t publish yet. It needs a signed save before any of these tabs.',
  },

  openSource: {
    label: 'Open source',
    title: 'Published like the rest of it.',
    body: 'The app is AGPL-3.0 like the rest of the software, so anyone can check what it sends, what it stores and what that flower really does. Trust us is not a security model. It won’t be in the App Store either: web first, iPhone through an EU marketplace later, where nobody in Cupertino gets a veto or a cut.',
    // licence chosen (LICENSING.md); the repository is still private, so the release is coming
    status: 'coming',
    note: 'AGPL-3.0; code not public yet',
  },

  closing: {
    title: 'Want to shape it before it ships?',
    sub: 'If you work in it and have opinions about what your phone should do for you, we want them. Contact address: coming.',
    links: [
      { href: LINKS.home, label: 'Back to f-ck.co' },
      { href: LINKS.straightTalk, label: 'Read the straight talk' },
    ],
  },
};
