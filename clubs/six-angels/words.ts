// 6 Angels' own words for its pages (components/club-site/angels), in German (the site's language), English, French and
// Italian (our translations, TODO(owner): have a native speaker review fr and it). Swiss conventions: CHF, 24-hour
// times, no ß. The facts are from 6angels.ch (home, /impressum/, /ambiente/, /kontakt/, read 2026-12-02; the site was
// not reachable from here on 2026-12-09, so nothing new was added): the eight locations, the main number, the "every
// 6th visit" bonus and its terms, that each woman is independent and sets her own prices, and the operator. The
// address of a flat is never on the site: it comes with the confirmation (the club's rule). Nothing about the club's
// women: the profiles shown are invented examples.

import config from './config';
import type { ProfileAttributeKey } from '@/lib/directory/profile-view';
import { HOUSES } from './houses';

export interface AngelsWords {
  nav: { tonight: string; club: string; houses: string; write: string; how: string; women: string; menu: string; close: string };
  hero: { kicker: string; title: string; lead: string; cta: string; club: string };
  towns: string[];
  tonight: { title: string; lead: string; nobody: string; example: string; ai: string; open: string };
  benefits: { title: string; lead: string; items: { icon: 'lock' | 'pin' | 'percent' | 'user'; title: string; text: string }[] };
  numbers: { figure: string; text: string }[];
  cta: { title: string; sub: string; label: string; call: string };
  /** the landing page (phone and desktop): hero, who is in today, the houses, the three steps, four reasons, closing */
  landing: {
    line: string;
    whoToday: string;
    write: string;
    whatsapp: string;
    todayTitle: string;
    todayLead: string;
    housesTitle: string;
    housesLead: string;
    howTitle: string;
    howMore: string;
    reasonsTitle: string;
    reasons: { icon: 'lock' | 'door' | 'user' | 'percent'; title: string; text: string }[];
    closingTitle: string;
    closingSub: string;
    placeholder: string;
    scroll: string;
  };
  /** "So läuft's" (/how-it-works): what the club page held */
  how: {
    title: string;
    lead: string;
    steps: { title: string; text: string }[];
    discretionTitle: string;
    discretion: string[];
    paymentTitle: string;
    paymentText: string;
    entry: string;
    included: string;
    housesLink: string;
    /** "One visit, two sides": the same moments as a guest and as her (components/club-site/angels/two-sides.tsx) */
    twoSides: {
      guestTab: string;
      herTab: string;
      guest: { title: string; text: string }[];
      her: { title: string; text: string }[];
      guarantees: { title: string; text: string }[];
      practicalTitle: string;
    };
  };
  club: {
    kicker: string;
    title: string;
    lead: string;
    aboutTitle: string;
    locationsTitle: string;
    bonusTitle: string;
    bonusFigure: string;
    /** the bonus as a card (components/club-site/angels/bonus-card.tsx); {n} is a number of visits */
    bonusCard: { count: string; done: string; open: string; visit: string; sixthVisit: string; on: string; tear: string; locked: string; used: string; after: string; mark: string; jump: string; reset: string; demo: string };
    bonusLead: string;
    bonus: { key: string; title: string; sub?: string }[];
    pricesTitle: string;
    /** the prices page without a price list: the club has none, each woman agrees her own (6angels.ch) */
    ownPrices: { title: string; text: string };
    contactTitle: string;
    /** the flats' hours while the club's record gives none: Matthew, 2026-12-24; the Girlshouse has its own (houses.ts) */
    hoursFlats: string;
    /** the same for the whole club, with the Girlshouse */
    hoursAll: string;
    howTitle: string;
    howLead: string;
    how: { title: string; text: string }[];
    faqTitle: string;
    faq: { key: string; category: string; colour: number; q: string; a: string[] }[];
    independent: string;
    flow: string;
    when: string;
  };
  profile: {
    back: string;
    example: string;
    exampleNote: string;
    ai: string;
    glance: string;
    age: string;
    languages: string;
    services: string;
    rates: string;
    ratesNote: string;
    when: string;
    more: string;
    faqTitle: string;
    about: string;
    boundaries: string;
    booking: string;
    bookingText: string;
    write: string;
    call: string;
    ctaTitle: string;
    ctaSub: string;
    nationality: string;
    whenQ: string;
    limitsQ: string;
    condom: string;
    condomShort: string;
    bookQ: string;
    realQ: string;
    /** her facts' names (height, hair …), by the profile attribute's key */
    attrs: Record<ProfileAttributeKey, string>;
  };
  houses: {
    stripTitle: string;
    stripLead: string;
    all: string;
    title: string;
    lead: string;
    count: (n: number) => string;
    none: string;
    kicker: (i: number, n: number) => string;
    girlshouse: string;
    toConfirm: string;
    inToday: string;
    here: string;
    nobody: string;
    soon: string;
    aboutTitle: string;
    aboutSoon: string;
    roomsTitle: string;
    arrivingTitle: string;
    arrivingLead: string;
    arriving: { key: string; title: string }[];
    addressTitle: string;
    addressText: string;
    hoursTitle: string;
    stepsTitle: string;
    nearby: string;
    chip: string;
    open: string;
    msg: string;
    /** "Haus Stäfa" */
    house: (town: string) => string;
    /** the first line of a message about a house */
    message: (town: string) => string;
    mapTitle: string;
    mapNote: string;
    /** the map-first houses page: tap a town pin, the house sheet (components/club-site/angels/houses-map.tsx) */
    mapTap: string;
    mapArea: string;
    mapReference: string;
    mapHonesty: (n: number) => string;
    mapUnassigned: string;
    gettingThere: string;
    transit: string;
    parking: string;
    photoNote: string;
    /** the house sheet's "more" button */
    more: string;
    clubHours: string;
    country: string;
    /** the houses page itself (houses-studio.tsx): `day` is a weekday, null for today */
    studio: {
      days: string;
      inOn: (n: number, day: string | null) => string;
      noneOn: (day: string | null) => string;
      /** under a town with nobody in on the day shown */
      nobody: string;
      hereOn: (name: string, day: string) => string;
      herPage: (name: string) => string;
      ownWords: (name: string) => string;
      next: string;
      mapData: string;
    };
  };
  footer: {
    where: string;
    reach: string;
    pages: string;
    legal: string;
    adults: string;
    language: string;
    imprint: string;
    /** the one notice that the profiles are invented (config exampleNoticeOnce) */
    sandbox: string;
    scheme: string;
    dark: string;
    light: string;
    system: string;
    more: string;
    settings: string;
  };
  /** the phone app (below 768px, components/club-site/angels/app-*.tsx): tabs, titles, filters, her sheet, the club
   *  tab and the messages preview */
  app: {
    tabs: { today: string; girls: string; houses: string; messages: string };
    sections: string;
    call: string;
    back: string;
    today: string;
    tomorrow: string;
    inTonight: string;
    nobodyToday: string;
    seeAll: string;
    open: string;
    filters: string;
    filterToday: string;
    filterAll: string;
    nobodyHere: string;
    more: string;
    less: string;
    facts: string;
    offers: string;
    pricesLink: string;
    where: string;
    route: string;
    closed: string;
    hoursTitle: string;
    contactTitle: string;
    /** a card's short roster line: in now, later today */
    now: (until: string) => string;
    later: (from: string, until: string) => string;
    messages: {
      title: string;
      preview: string;
      typing: string;
      placeholder: string;
      send: string;
      unread: (n: number) => string;
      quick: string[];
      reply: string;
      /** the empty pane beside the inbox, from 768px up */
      pick: string;
      opener: (name: string) => string;
      herFirst: string;
      herLine: (line: string) => string;
      clubFirst: string;
      clubAsk: string;
      clubAnswer: string;
    };
  };
  /** the line-up stage, her photo viewer and the menu's hints (angels-stage.tsx) */
  stage: { inToday: (n: number) => string; later: string; swipe: string; prev: string; next: string; photos: string; open: string; close: string; /** "{i}" and "{n}" are filled in on the page (a string, so it can go to a client component) */ photoOf: string; messageHer: (name: string) => string; houses: (n: number) => string };
  /** the directory's profile parts in this language (her page, the list and a house; lib/club-site/profile-labels.ts): the
   *  words they need that are not above already. "{name}", "{n}" and "{i}" are filled in on the page */
  parts: {
    gender: string;
    pronouns: string;
    alsoWorksAs: string;
    /** 'as-is' where a language level is a noun with its capital (German) */
    levelCase: 'lower' | 'as-is';
    keyFacts: string;
    availableNow: string;
    style: string;
    servicesIntro: string;
    showAllServices: string;
    servicesDescription: string;
    boundariesIntro: string;
    hardLimits: string;
    nav: { about: string; services: string; boundaries: string };
    sectionsOf: string;
    openPhoto: string;
    photoOfName: string;
    showAllPhotos: string;
    photosOf: string;
    viewerHelp: string;
    zoomIn: string;
    zoomOut: string;
    slideOf: string;
    showPhoto: string;
    noPhoto: string;
    previousPhotoOf: string;
    nextPhotoOf: string;
  };
}

const TOWNS = HOUSES.map(h => h.town);
const IMPRINT = `${config.operator!.name}, ${config.operator!.address}`;

const de: AngelsWords = {
  nav: { tonight: 'Heute', club: 'Der Club', houses: 'Standorte', write: 'Nachricht', how: 'So läuft’s', women: 'Frauen', menu: 'Menü', close: 'Schliessen' },
  hero: {
    kicker: 'Täglich in privaten Wohnungen',
    title: 'Sex & Erotik in deiner Region',
    lead: 'Unabhängige Frauen empfangen dich diskret, in privaten Wohnungen rund um den Zürichsee, im Aargau und in Zürich. Zug ist in Vorbereitung und wird vom Club bestätigt, bevor es als Standort zählt.',
    cta: 'Nachricht schreiben',
    club: 'So funktioniert’s',
  },
  towns: TOWNS,
  tonight: { title: 'Heute da', lead: 'Wer heute empfängt. Jeder Name öffnet ihre Seite.', nobody: 'Heute ist noch niemand eingetragen.', example: 'Beispielprofil', ai: 'KI-generiert', open: 'Profil ansehen' },
  benefits: {
    title: 'Diskret. Privat. Direkt.',
    lead: 'Was 6 Angels ausmacht, so wie es auf der Website steht.',
    items: [
      { icon: 'lock', title: 'Private Wohnungen', text: 'Keine Bar, kein Empfang: Sie empfängt dich in einer privaten, diskreten Wohnung.' },
      { icon: 'pin', title: 'Standorte rund um den Zürichsee', text: 'Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG, Schlieren und Zürich-Seebach. Zug ist in Vorbereitung.' },
      { icon: 'percent', title: 'Jeder 6. Besuch 50 %', text: 'Für Stammgäste: der sechste Besuch innert zwölf Monaten zum halben Zeitpreis.' },
      { icon: 'user', title: 'Direkt mit ihr', text: 'Die Frauen arbeiten selbständig. Dienstleistungen und Preise vereinbarst du mit ihr.' },
    ],
  },
  numbers: [
    { figure: '7+1', text: 'Standorte am Zürichsee, im Aargau und in Zürich — Zug in Vorbereitung' },
    { figure: '50 %', text: 'auf den Zeitpreis bei jedem 6. Besuch' },
    { figure: '1', text: 'Hauptnummer für alle Frauen' },
  ],
  cta: { title: 'Schreib uns', sub: 'Eine Nummer für alle Frauen und alle Standorte.', label: 'Schreiben', call: 'Anrufen' },
  landing: {
    line: 'Acht private Wohnungen. Eine Nummer.',
    whoToday: 'Wer ist heute da',
    write: 'Schreiben',
    whatsapp: 'WhatsApp',
    todayTitle: 'Heute da',
    todayLead: 'Wer heute empfängt. Tippe auf eine Frau für ihre Seite.',
    housesTitle: 'Die Standorte',
    housesLead: 'Private Wohnungen rund um den Zürichsee, im Aargau und in Zürich. Zug ist in Vorbereitung; Zuordnungen bestätigt der Club, sie werden nie geraten.',
    howTitle: 'So läuft’s',
    howMore: 'Preise, Bonus und Ablauf',
    reasonsTitle: 'Warum 6 Angels',
    reasons: [
      { icon: 'lock', title: 'Private Wohnungen', text: 'Keine Bar, kein Empfang: Sie empfängt dich in einer privaten Wohnung.' },
      { icon: 'door', title: 'Diskret ankommen', text: 'Die Adresse steht nirgends im Netz. Du bekommst sie mit der Bestätigung.' },
      { icon: 'user', title: 'Unabhängige Frauen', text: 'Jede Frau arbeitet selbständig und bestimmt ihre Preise selbst.' },
      { icon: 'percent', title: 'Jeder 6. Besuch 50 %', text: 'Fünf Besuche innert zwölf Monaten, dann der sechste zum halben Zeitpreis. Ohne Extras, höchstens zwei Stunden.' },
    ],
    closingTitle: 'Schreib uns',
    closingSub: 'Eine Nummer für alle Frauen und alle Standorte. Sag uns, wen du sehen möchtest und wann.',
    placeholder: 'Platzhalterbild',
    scroll: 'Weiter',
  },
  how: {
    title: 'So läuft’s',
    lead: 'Ein Besuch, zwei Seiten: derselbe Ablauf als Gast — und als sie. Darunter das Praktische, mit Preisen und dem Bonus für jeden 6. Besuch.',
    steps: [
      { title: 'Schreiben', text: 'Per WhatsApp oder Anruf: Sag, wen du sehen möchtest und wann.' },
      { title: 'Bestätigung', text: 'Sie sagt zu. Mit der Bestätigung bekommst du die Adresse der Wohnung.' },
      { title: 'Besuch', text: 'Du kommst vorbei. Zeit, Dauer und Preis vereinbarst du direkt mit ihr.' },
    ],
    discretionTitle: 'Diskretion',
    discretion: [
      'Private Wohnungen, keine Bar, kein Empfang.',
      'Keine Adresse auf der Website: Du bekommst sie mit der Bestätigung.',
      'Eine Nummer für alle Standorte und alle Frauen.',
    ],
    paymentTitle: 'Bezahlen',
    paymentText: 'Die Frauen arbeiten selbständig: Du bezahlst sie direkt, so wie mit ihr vereinbart.',
    entry: 'Eintritt',
    included: 'Inklusive',
    housesLink: 'Zu den Standorten',
    twoSides: {
      guestTab: 'Als Gast',
      herTab: 'Als sie',
      guest: [
        { title: 'Einen Standort auf der Karte finden', text: 'Die Punkte zeigen die Orte, nicht die Wohnungen. So siehst du die Distanz, ohne dass eine Adresse öffentlich wird.' },
        { title: 'Sehen, wer da ist', text: 'Profile in deiner Sprache — Deutsch, Englisch, Französisch und Italienisch, in zwei Tippern.' },
        { title: 'Dem Club schreiben', text: 'Anfragen gehen an den Club, nicht an ihre private Nummer. Preise und Zeiten sind vorher klar.' },
        { title: 'Diskret ankommen', text: 'Die Adresse bekommst du in der Bestätigung, nachdem sie dem Besuch zugestimmt hat.' },
      ],
      her: [
        { title: 'Sie gibt diesen Text frei', text: 'Dies ist ein privates Pitch-Konzept. Bevor operativ etwas entsteht, gibt sie jedes Wort frei, ändert es oder lehnt es ab. Ein Entwurf wird nie ohne sie zu ihrem Profil.' },

        { title: 'Sie setzt die Grenzen', text: 'Leistungen, Sichtbarkeit pro Feld — und sie kann sich mit einem Tippen unsichtbar machen.' },
        { title: 'Anfragen kommen zum Club', text: 'Nie an ihre private Nummer. Sie bestimmt, was wo gezeigt wird.' },
        { title: 'Ihr Profil gehört ihr', text: 'Von ihr unterschrieben, pro Verzeichnis freigegeben, jederzeit widerrufbar — mit Löschung.' },
      ],
      guarantees: [
        { title: 'Ihre Worte', text: 'Sie gibt jedes Wort frei, bevor irgendetwas Verbindliches existiert.' },
        { title: 'Ihre Zustimmung', text: 'Unterschrieben, pro Verzeichnis, widerrufbar — mit Löschung.' },
        { title: 'Kein Abzug', text: 'Keine bezahlte Platzierung, kein Datenverkauf, keine Sternbewertungen.' },
      ],
      practicalTitle: 'Das Praktische',
    },
  },
  club: {
    kicker: '6 Angels',
    title: 'So funktioniert 6 Angels',
    lead: 'Private, diskrete Wohnungen rund um den Zürichsee, im Aargau und in Zürich; Zug in Vorbereitung. Die Frauen arbeiten selbständig; du vereinbarst alles direkt mit ihr.',
    aboutTitle: 'Der Club',
    locationsTitle: 'Die Standorte',
    bonusTitle: 'Jeder 6. Besuch 50 %',
    bonusFigure: '50 %',
    bonusCard: { count: '{n} von 5 Besuchen', done: 'Besuch {n}: gezählt', open: 'Besuch {n}: noch offen', visit: 'Besuch', sixthVisit: 'Der 6. Besuch', on: 'auf den Zeitpreis', tear: 'Abreissen und einlösen', locked: 'Noch {n} bis zum Bonus', used: 'Eingelöst', after: 'Eingelöst. Es zählt wieder von vorn.', mark: 'Besuch zählen', jump: 'Zum 6. Besuch', reset: 'Zurücksetzen', demo: 'Zum Ausprobieren: Hier wird nichts gebucht oder gemeldet, der Stand bleibt in diesem Browser.' },
    bonusLead: 'Die Bedingungen, wie sie auf 6angels.ch stehen:',
    bonus: [
      { key: 'price', title: '50 % auf den Zeitpreis', sub: 'Extras sind nicht inbegriffen.' },
      { key: 'window', title: 'Fünf Besuche innert 12 Monaten', sub: 'Die fünf Besuche davor müssen in den letzten zwölf Monaten liegen.' },
      { key: 'cap', title: 'Höchstens 2 Stunden', sub: 'So lang wie deine fünf Besuche davor im Durchschnitt, aber nie länger als zwei Stunden.' },
      { key: 'report', title: 'Innert 24 Stunden melden', sub: 'Jeden Besuch innert 24 Stunden per WhatsApp an die Hauptnummer melden; keine nachträgliche Erfassung.' },
      { key: 'before', title: 'Vor dem 6. Besuch melden', sub: 'Melde dich vorher über die Hauptnummer, damit der Club die Frau informieren kann.' },
      { key: 'combine', title: 'Nicht kombinierbar', sub: 'Gilt nicht zusammen mit anderen Rabatten.' },
    ],
    pricesTitle: 'Preise',
    ownPrices: { title: 'Jede Frau macht ihren Preis selbst', text: 'Eine Preisliste gibt es nicht. Preis, Dauer und Extras vereinbarst du vor dem Besuch direkt mit ihr; sie ist deine Vertragspartnerin.' },
    contactTitle: 'Kontakt',
    hoursFlats: 'Rund um die Uhr, an jedem Tag. Die Zeit vereinbarst du mit ihr.',
    hoursAll: 'Private Wohnungen: rund um die Uhr, an jedem Tag. Girlshouse Wohlen: täglich von 11 bis ca. 01 Uhr. Die Zeit vereinbarst du mit ihr.',
    howTitle: 'In vier Schritten',
    howLead: 'Von der Nachricht bis zum Besuch.',
    how: [
      { title: 'Schreiben', text: 'Schreib dem Club oder ruf an.' },
      { title: 'Ihre Seite', text: 'Jede Frau bestimmt ihre Preise selbst. In diesem Pitch-Konzept werden die Preise mit ihr vereinbart; Profilpreise folgen nach ihrer Freigabe.' },
      { title: 'Direkt vereinbaren', text: 'Zeit, Dauer und Preis vereinbarst du direkt mit ihr. Die Frauen arbeiten selbständig.' },
      { title: 'Jeder 6. Besuch', text: 'Melde jeden Besuch innert 24 Stunden; der sechste kostet die Hälfte des Zeitpreises.' },
    ],
    faqTitle: 'Häufige Fragen',
    faq: [
      { key: 'how', category: 'Ablauf', colour: 0, q: 'Wie komme ich zu einem Termin?', a: ['Schreib dem Club oder ruf an. Zeit, Dauer und Preis vereinbarst du direkt mit ihr.'] },
      { key: 'where', category: 'Ablauf', colour: 0, q: 'Wo finde ich die Wohnungen?', a: ['In Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG (Girlshouse), Schlieren und Zürich-Seebach; Zug ist in Vorbereitung und wird vom Club bestätigt. Die Adresse bekommst du mit der Bestätigung.'] },
      { key: 'price', category: 'Preise', colour: 1, q: 'Was kostet ein Besuch?', a: ['Jede Frau bestimmt ihre Preise selbst. In diesem Pitch-Konzept werden Preis, Zeit und Extras vor dem Besuch mit ihr vereinbart; Profilpreise folgen nach ihrer Freigabe. Du bezahlst sie direkt.'] },
      { key: 'bonus', category: 'Preise', colour: 1, q: 'Wie funktioniert der 6.-Besuch-Bonus?', a: ['Melde jeden Besuch innert 24 Stunden. Nach fünf Besuchen innert zwölf Monaten kostet der sechste die Hälfte des Zeitpreises, ohne Extras und höchstens zwei Stunden. Melde dich vor dem sechsten Besuch über die Hauptnummer.'] },
      { key: 'who', category: 'Der Club', colour: 2, q: 'Wer ist mein Vertragspartner?', a: ['Immer die Frau selbst. 6 Angels vermittelt die Wohnungen; die Frauen arbeiten selbständig.'] },
      { key: 'company', category: 'Der Club', colour: 2, q: 'Wer betreibt 6 Angels?', a: ['VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa. E-Mail: info@6angels.ch.'] },
    ],
    independent: 'Selbständig',
    flow: 'Ablauf',
    when: 'Wann',
  },
  profile: {
    back: 'Alle heute',
    example: 'Beispielprofil',
    exampleNote: 'Ein erfundenes Beispiel, um zu zeigen, wie ihre Seite bei 6 Angels aussehen könnte. Keine echte Person; die Bilder sind KI-generiert.',
    ai: 'KI-generiert',
    glance: 'Auf einen Blick',
    age: 'Alter',
    languages: 'Sprachen',
    services: 'Was sie anbietet',
    rates: 'Ihre Preise',
    ratesNote: 'Sie bestimmt ihre Preise selbst; du bezahlst sie direkt.',
    when: 'Wann',
    more: 'Mehr über sie',
    faqTitle: 'Gut zu wissen',
    about: 'Über sie',
    boundaries: 'Ihre Grenzen',
    booking: 'Termin',
    bookingText: 'Schreib dem Club. Zeit, Dauer und Preis vereinbarst du mit ihr.',
    write: 'Nachricht schreiben',
    call: 'Anrufen',
    ctaTitle: 'Treffen?',
    ctaSub: 'Eine Nachricht an die Hauptnummer genügt.',
    nationality: 'Nationalität',
    whenQ: 'Wann ist sie da?',
    limitsQ: 'Was sie nicht macht',
    condom: 'Immer mit Kondom.',
    condomShort: 'Immer mit Kondom',
    bookQ: 'Wie komme ich zu einem Termin?',
    realQ: 'Ist das eine echte Frau?',
    attrs: { height: 'Grösse', weight: 'Gewicht', measurements: 'Masse', bra: 'BH-Grösse', shoe_size: 'Schuhgrösse', hair_color: 'Haare', hair_length: 'Haarlänge', eye_color: 'Augen', body_type: 'Figur', tattoos: 'Tattoos', piercings: 'Piercings', pubic_hair: 'Intimbereich', smoker: 'Raucherin' },
  },
  houses: {
    stripTitle: 'Standorte rund um den Zürichsee, eine Nummer',
    stripLead: 'Jeder Standort ist eine private Wohnung. Der Punkt zeigt, wo heute jemand da ist.',
    all: 'Alle Standorte',
    title: 'Die Standorte',
    lead: 'Private Wohnungen rund um den Zürichsee, im Aargau und in Zürich; Zug in Vorbereitung. Du schreibst eine Nummer an; die Adresse bekommst du in der Bestätigung, nicht auf der Website.',
    count: n => (n === 1 ? '1 heute da' : `${n} heute da`),
    none: 'Heute niemand eingetragen',
    kicker: (i, n) => `Standort ${String(i).padStart(2, '0')} von ${String(n).padStart(2, '0')}`,
    girlshouse: 'Girlshouse',
    toConfirm: 'Dieser Standort wird gerade vorbereitet; Angaben folgen.',
    inToday: 'Heute da',
    here: 'Hier empfängt',
    nobody: 'Heute ist hier niemand eingetragen.',
    soon: 'Folgt bald',
    aboutTitle: 'Der Standort',
    aboutSoon: 'Eine kurze Beschreibung dieses Standorts folgt.',
    roomsTitle: 'Zimmer',
    arrivingTitle: 'Diskret ankommen',
    arrivingLead: 'Jeder Standort beantwortet dieselben fünf Fragen. Die Angaben folgen; bis dahin fragst du in der Nachricht.',
    arriving: [
      { key: 'train', title: 'Mit Zug und Bus' },
      { key: 'car', title: 'Mit dem Auto' },
      { key: 'taxi', title: 'Mit dem Taxi' },
      { key: 'door', title: 'Die Tür' },
      { key: 'leaving', title: 'Wieder gehen' },
    ],
    addressTitle: 'Die Adresse',
    addressText: 'Strasse und Tür stehen nicht auf der Website. Du bekommst sie in der Bestätigung, nachdem sie dem Besuch zugestimmt hat.',
    hoursTitle: 'Zeiten',
    stepsTitle: 'So kommst du hin',
    nearby: 'Weitere Standorte',
    chip: 'Empfängt am Standort',
    open: 'Standort ansehen',
    msg: 'Diesem Standort schreiben',
    house: town => `Standort ${town}`,
    message: town => `Hallo, zum Standort ${town}: …`,
    mapTitle: 'Karte der Standorte',
    mapNote: 'Ungefähre Lage der Orte, keine Adressen.',
    mapTap: 'Tippe auf einen Ort',
    mapArea: 'Ungefähre Lage — die Adresse kommt mit der Bestätigung.',
    mapReference: 'Zürich · Orientierung',
    mapHonesty: n => `${n} Profile sind noch keinem Standort zugeordnet. Die Zuordnung kommt vom Club — sie wird nie geraten.`,
    mapUnassigned: 'Wer hier empfängt, bestätigt der Club noch.',
    gettingThere: 'Anreise und Parkieren',
    transit: 'Öffentlicher Verkehr',
    parking: 'Parkieren',
    photoNote: 'Platzhalterbild, nicht die Wohnung',
    more: 'Mehr zum Standort',
    clubHours: 'Die Zeiten des Clubs',
    country: 'Schweiz',
    studio: {
      days: 'Tag',
      inOn: (n, day) => (day ? `${n} am ${day} da` : `${n} heute da`),
      noneOn: day => (day ? `Am ${day} niemand eingetragen` : 'Heute niemand eingetragen'),
      nobody: 'Niemand eingetragen',
      hereOn: (name, day) => `${name} ist am ${day} hier.`,
      herPage: name => `Zur Seite von ${name}`,
      ownWords: name => `${name}, in ihren eigenen Worten`,
      next: 'Weiter',
      mapData: 'Kartendaten: BFS, swisstopo',
    },
  },
  app: {
    tabs: { today: 'Heute', girls: 'Frauen', houses: 'Standorte', messages: 'Nachrichten' },
    sections: 'Bereiche',
    call: 'Anrufen',
    back: 'Zurück',
    today: 'Heute',
    tomorrow: 'Morgen',
    inTonight: 'Heute da',
    nobodyToday: 'Für heute ist noch niemand eingetragen.',
    seeAll: 'Alle Frauen',
    open: 'Profil ansehen',
    filters: 'Filter',
    filterToday: 'Heute da',
    filterAll: 'Alle',
    nobodyHere: 'Hier ist gerade niemand.',
    more: 'Mehr über sie',
    less: 'Weniger',
    facts: 'Auf einen Blick',
    offers: 'Was sie anbietet',
    pricesLink: 'Alle Preise',
    where: 'Wo',
    route: 'Route',
    closed: 'zu',
    hoursTitle: 'Öffnungszeiten',
    contactTitle: 'Kontakt',
    now: until => `Jetzt · bis ${until}`,
    later: (from, until) => `Heute ${from}–${until}`,
    messages: {
      title: 'Nachrichten',
      preview: 'Vorschau: Nachrichten werden noch nicht gesendet.',
      typing: 'schreibt',
      placeholder: 'Nachricht',
      send: 'Senden',
      unread: n => (n === 1 ? '1 ungelesen' : `${n} ungelesen`),
      quick: ['Heute Abend?', 'Wie komme ich hin?', 'Danke!'],
      reply: 'Danke, ich melde mich gleich bei dir.',
      pick: 'Wähle links ein Gespräch.',
      opener: name => `Hallo ${name}, bist du diese Woche da?`,
      herFirst: 'Hallo, schön, von dir zu hören!',
      herLine: line => `${line}. Wann würde es dir passen?`,
      clubFirst: 'Willkommen bei 6 Angels. Eine Nummer für alle Frauen und alle Standorte.',
      clubAsk: 'Wie läuft ein Besuch ab?',
      clubAnswer: 'Du schreibst uns, wen du sehen möchtest und wann. Die Adresse bekommst du mit der Bestätigung.',
    },
  },
  stage: {
    inToday: n => (n === 1 ? '1 heute da' : `${n} heute da`),
    later: 'Demnächst',
    swipe: 'Wischen',
    prev: 'Vorherige',
    next: 'Nächste',
    photos: 'Bilder',
    open: 'Gross ansehen',
    close: 'Schliessen',
    photoOf: 'Bild {i} von {n}',
    messageHer: name => `${name} schreiben`,
    houses: n => `${n} Standorte`,
  },
  parts: {
    gender: 'Geschlecht',
    pronouns: 'Pronomen',
    alsoWorksAs: 'Arbeitet auch als',
    levelCase: 'as-is',
    keyFacts: 'Das Wichtigste',
    availableNow: 'Jetzt da',
    style: 'Stil',
    servicesIntro: 'Was sie anbietet, hat sie selbst gewählt.',
    showAllServices: 'Alle {n} Angebote zeigen',
    servicesDescription: 'Was {name} anbietet, und wie.',
    boundariesIntro: 'Von ihr festgelegt. Nicht verhandelbar.',
    hardLimits: 'Was sie nicht macht',
    nav: { about: 'Über sie', services: 'Angebot', boundaries: 'Grenzen' },
    sectionsOf: 'Teile von {name}s Profil',
    openPhoto: 'Bild {i} von {n} öffnen',
    photoOfName: 'Bild {i} von {name}',
    showAllPhotos: 'Alle {n} Bilder zeigen',
    photosOf: 'Bilder von {name}',
    viewerHelp: 'Mit den Pfeiltasten zwischen den Bildern wechseln, Escape schliesst. Auf grossen Bildschirmen ein Bild wählen, um es zu vergrössern.',
    zoomIn: 'Vergrössern',
    zoomOut: 'Verkleinern',
    slideOf: '{i} von {n}',
    showPhoto: 'Bild {i} zeigen',
    noPhoto: 'Noch kein Bild',
    previousPhotoOf: 'Vorheriges Bild von {name}',
    nextPhotoOf: 'Nächstes Bild von {name}',
  },
  footer: {
    where: 'Standorte',
    reach: 'Kontakt',
    pages: 'Seiten',
    legal: 'Impressum & Datenschutz',
    adults: 'Nur für Erwachsene, 18+',
    language: 'Sprache',
    imprint: IMPRINT,
    sandbox: 'Privates Pitch-Konzept — keine Live-Profile. Die Frauen hier sind erfunden, ihre Bilder generiert. Pitch-Material kommt nie ins operative Verzeichnis.',

    scheme: 'Darstellung',
    dark: 'Dunkel',
    light: 'Hell',
    system: 'System',
    more: 'Mehr',
    settings: 'Einstellungen',
  },
};

const en: AngelsWords = {
  nav: { tonight: 'Today', club: 'The club', houses: 'Venues', write: 'Message', how: 'How it works', women: 'Women', menu: 'Menu', close: 'Close' },
  hero: {
    kicker: 'Every day, in private flats',
    title: 'Sex & erotica near you',
    lead: 'Independent women receive you discreetly, in private flats around Lake Zurich, in Aargau and in Zurich. Zug is in preparation and is confirmed by the club before it is counted as a venue.',
    cta: 'Write a message',
    club: 'How it works',
  },
  towns: TOWNS,
  tonight: { title: 'In today', lead: 'Who receives today. Each name opens her page.', nobody: 'Nobody is listed for today yet.', example: 'Example profile', ai: 'AI-generated', open: 'See her page' },
  benefits: {
    title: 'Discreet. Private. Direct.',
    lead: 'What 6 Angels is, as its own site puts it.',
    items: [
      { icon: 'lock', title: 'Private flats', text: 'No bar, no reception: she receives you in a private, discreet flat.' },
      { icon: 'pin', title: 'Venues around Lake Zurich', text: 'Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG, Schlieren and Zurich-Seebach. Zug is in preparation.' },
      { icon: 'percent', title: 'Every 6th visit 50% off', text: 'For regulars: the sixth visit within twelve months at half the time price.' },
      { icon: 'user', title: 'Directly with her', text: 'The women work independently. You agree services and prices with her.' },
    ],
  },
  numbers: [
    { figure: '7+1', text: 'venues around Lake Zurich, in Aargau and in Zurich — Zug in preparation' },
    { figure: '50%', text: 'off the time price on every 6th visit' },
    { figure: '1', text: 'main number for every woman' },
  ],
  cta: { title: 'Write to us', sub: 'One number for every woman and every location.', label: 'Write', call: 'Call' },
  landing: {
    line: 'Eight private flats. One number.',
    whoToday: 'Who’s in today',
    write: 'Write',
    whatsapp: 'WhatsApp',
    todayTitle: 'In today',
    todayLead: 'Who receives today. Tap a woman to open her page.',
    housesTitle: 'The venues',
    housesLead: 'Private flats around Lake Zurich, in Aargau and in Zurich. Zug is in preparation; assignments are confirmed by the club, never guessed.',
    howTitle: 'How it works',
    howMore: 'Prices, bonus and how a visit works',
    reasonsTitle: 'Why 6 Angels',
    reasons: [
      { icon: 'lock', title: 'Private flats', text: 'No bar, no reception: she receives you in a private flat.' },
      { icon: 'door', title: 'A discreet arrival', text: 'The address is nowhere online. You get it with the confirmation.' },
      { icon: 'user', title: 'Independent women', text: 'Every woman works for herself and sets her own prices.' },
      { icon: 'percent', title: 'Every 6th visit 50% off', text: 'Five visits within twelve months, then the sixth at half the time price. Extras not included, two hours at most.' },
    ],
    closingTitle: 'Write to us',
    closingSub: 'One number for every woman and every venue. Tell us who you would like to see, and when.',
    placeholder: 'Placeholder photo',
    scroll: 'More',
  },
  how: {
    title: 'How it works',
    lead: 'One visit, two sides: the same moments as a guest — and as her. Below, the practical part, with prices and the bonus on every 6th visit.',
    steps: [
      { title: 'Write', text: 'By WhatsApp or a call: say who you would like to see, and when.' },
      { title: 'Confirmation', text: 'She says yes. With the confirmation you get the address of the flat.' },
      { title: 'Visit', text: 'You come by. You agree time, length and price directly with her.' },
    ],
    discretionTitle: 'Discretion',
    discretion: [
      'Private flats: no bar, no reception.',
      'No address on the website: you get it with the confirmation.',
      'One number for every venue and every woman.',
    ],
    paymentTitle: 'Paying',
    paymentText: 'The women work independently: you pay her directly, as agreed with her.',
    entry: 'Entry',
    included: 'Included',
    housesLink: 'See the venues',
    twoSides: {
      guestTab: 'As a guest',
      herTab: 'As her',
      guest: [
        { title: 'Find a venue on the map', text: 'The pins show the towns, never the flats. You can judge the distance without any address becoming public.' },
        { title: 'See who is in', text: 'Profiles in your language — German, English, French and Italian, in two taps.' },
        { title: 'Message the club', text: 'Enquiries go to the club, not her private number. Prices and times are clear upfront.' },
        { title: 'Arrive discreetly', text: 'You get the address in the confirmation, after she has agreed to the visit.' },
      ],
      her: [
        { title: 'She will approve this text', text: 'This is a private pitch concept. Before anything operational exists, every word is hers to approve, change, or refuse. A draft never becomes her profile without her.' },

        { title: 'She sets the boundaries', text: 'Services, visibility per field — and she can hide herself in one tap.' },
        { title: 'Enquiries come to the club', text: 'Never her private number. She controls what is shown, and where.' },
        { title: 'Her profile is portable', text: 'Signed by her, granted per directory, withdrawable at any time — with purge.' },
      ],
      guarantees: [
        { title: 'Her words', text: 'She approves every word before anything operational exists.' },
        { title: 'Her consent', text: 'Signed, per directory, withdrawable — with purge.' },
        { title: 'No cut', text: 'No paid placement, no data sale, no star ratings.' },
      ],
      practicalTitle: 'The practical part',
    },
  },
  club: {
    kicker: '6 Angels',
    title: 'How 6 Angels works',
    lead: 'Private, discreet flats around Lake Zurich, in Aargau and in Zurich; Zug in preparation. The women work independently; you agree everything with her directly.',
    aboutTitle: 'The club',
    locationsTitle: 'The venues',
    bonusTitle: 'Every 6th visit 50% off',
    bonusFigure: '50%',
    bonusCard: { count: '{n} of 5 visits', done: 'Visit {n}: counted', open: 'Visit {n}: still open', visit: 'Visit', sixthVisit: 'The 6th visit', on: 'off the time price', tear: 'Tear off to use it', locked: '{n} to go until the bonus', used: 'Used', after: 'Used. The count starts again.', mark: 'Count a visit', jump: 'Jump to the 6th', reset: 'Start over', demo: 'Just to try: nothing is booked or reported here, and the count stays in this browser.' },
    bonusLead: 'The terms, as 6angels.ch states them:',
    bonus: [
      { key: 'price', title: '50% off the time price', sub: 'Extras are not included.' },
      { key: 'window', title: 'Five visits within 12 months', sub: 'The five visits before it must fall within the last twelve months.' },
      { key: 'cap', title: 'Two hours at most', sub: 'As long as your five visits before it on average, but never more than two hours.' },
      { key: 'report', title: 'Report within 24 hours', sub: 'Report each visit within 24 hours by WhatsApp to the main number; visits cannot be added later.' },
      { key: 'before', title: 'Get in touch before the 6th', sub: 'Contact the main number beforehand, so the club can let her know.' },
      { key: 'combine', title: 'Not combinable', sub: 'Does not apply together with other discounts.' },
    ],
    pricesTitle: 'Prices',
    ownPrices: { title: 'Each woman sets her own price', text: 'There is no price list. You agree the price, the length and any extras with her before the visit; your agreement is with her.' },
    contactTitle: 'Contact',
    hoursFlats: 'Around the clock, every day. You agree the time with her.',
    hoursAll: 'Private flats: around the clock, every day. The Girlshouse in Wohlen: daily from 11:00 to about 01:00. You agree the time with her.',
    howTitle: 'In four steps',
    howLead: 'From the first message to the visit.',
    how: [
      { title: 'Write', text: 'Message the club, or call.' },
      { title: 'Her page', text: 'Each woman sets her own prices. In this pitch concept, prices are agreed with her; profile prices follow after worker approval.' },
      { title: 'Agree directly', text: 'You agree time, duration and price directly with her. The women work independently.' },
      { title: 'Every 6th visit', text: 'Report every visit within 24 hours; the sixth costs half the time price.' },
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      { key: 'how', category: 'How it works', colour: 0, q: 'How do I book a visit?', a: ['Message the club, or call. You agree the time, length and price with her directly.'] },
      { key: 'where', category: 'How it works', colour: 0, q: 'Where are the flats?', a: ['In Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG (the Girlshouse), Schlieren and Zurich-Seebach; Zug is in preparation and is confirmed by the club. You get the address with the confirmation.'] },
      { key: 'price', category: 'Prices', colour: 1, q: 'What does a visit cost?', a: ['Each woman sets her own prices. In this pitch concept, price, time and extras are agreed with her before the visit; profile prices follow after worker approval. You pay her directly.'] },
      { key: 'bonus', category: 'Prices', colour: 1, q: 'How does the 6th-visit bonus work?', a: ['Report each visit within 24 hours. After five visits within twelve months, the sixth costs half the time price, without extras and for two hours at most. Contact the main number before the sixth visit.'] },
      { key: 'who', category: 'The club', colour: 2, q: 'Who is my contracting party?', a: ['Always the woman herself. 6 Angels lists the flats; the women work independently.'] },
      { key: 'company', category: 'The club', colour: 2, q: 'Who runs 6 Angels?', a: ['VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa. Email: info@6angels.ch.'] },
    ],
    independent: 'Independent',
    flow: 'How it works',
    when: 'When',
  },
  profile: {
    back: 'Everyone today',
    example: 'Example profile',
    exampleNote: 'An invented example, to show how her page at 6 Angels could look. Not a real person; the pictures are AI-generated.',
    ai: 'AI-generated',
    glance: 'At a glance',
    age: 'Age',
    languages: 'Languages',
    services: 'What she offers',
    rates: 'Her prices',
    ratesNote: 'She sets her own prices; you pay her directly.',
    when: 'When',
    more: 'More about her',
    faqTitle: 'Good to know',
    about: 'About her',
    boundaries: 'Her boundaries',
    booking: 'Booking',
    bookingText: 'Message the club. You agree the time, length and price with her.',
    write: 'Write a message',
    call: 'Call',
    ctaTitle: 'Meet her?',
    ctaSub: 'One message to the main number is enough.',
    nationality: 'Nationality',
    whenQ: 'When is she in?',
    limitsQ: 'What she does not do',
    condom: 'Always with a condom.',
    condomShort: 'Always with a condom',
    bookQ: 'How do I book her?',
    realQ: 'Is she a real woman?',
    attrs: { height: 'Height', weight: 'Weight', measurements: 'Measurements', bra: 'Bra size', shoe_size: 'Shoe size', hair_color: 'Hair', hair_length: 'Hair length', eye_color: 'Eyes', body_type: 'Body type', tattoos: 'Tattoos', piercings: 'Piercings', pubic_hair: 'Pubic hair', smoker: 'Smoker' },
  },
  houses: {
    stripTitle: 'Venues around Lake Zurich, one number',
    stripLead: 'Each venue is a private flat. The dot shows where somebody is in today.',
    all: 'All venues',
    title: 'The venues',
    lead: 'Private flats around Lake Zurich, in Aargau and in Zurich; Zug in preparation. You write to one number; you get the address in the confirmation, not on the website.',
    count: n => `${n} in today`,
    none: 'Nobody listed today',
    kicker: (i, n) => `Venue ${String(i).padStart(2, '0')} of ${String(n).padStart(2, '0')}`,
    girlshouse: 'Girlshouse',
    toConfirm: 'This venue is being prepared; details follow.',
    inToday: 'In today',
    here: 'Receives here',
    nobody: 'Nobody is listed here today.',
    soon: 'Coming soon',
    aboutTitle: 'The venue',
    aboutSoon: 'A short description of this venue follows.',
    roomsTitle: 'Rooms',
    arrivingTitle: 'Arriving discreetly',
    arrivingLead: 'Every venue answers the same five questions. The details follow; until then, ask in the message.',
    arriving: [
      { key: 'train', title: 'By train and bus' },
      { key: 'car', title: 'By car' },
      { key: 'taxi', title: 'By taxi' },
      { key: 'door', title: 'The door' },
      { key: 'leaving', title: 'Leaving' },
    ],
    addressTitle: 'The address',
    addressText: 'The street and the door are not on the website. You get them in the confirmation, after she has agreed to the visit.',
    hoursTitle: 'Hours',
    stepsTitle: 'How you get there',
    nearby: 'Other venues',
    chip: 'Receives at',
    open: 'See the venue',
    msg: 'Write to this venue',
    house: town => `${town} venue`,
    message: town => `Hi, about the ${town} venue: …`,
    mapTitle: 'Map of the venues',
    mapNote: 'Approximate places, no addresses.',
    mapTap: 'Tap a town',
    mapArea: 'Approximate area — the address comes with the confirmation.',
    mapReference: 'Zurich · reference',
    mapHonesty: n => `${n} profiles are not assigned to a venue yet. Assignments come from the club — never guessed.`,
    mapUnassigned: 'Who receives here is still to be confirmed by the club.',
    gettingThere: 'Getting there and parking',
    transit: 'Public transport',
    parking: 'Parking',
    photoNote: 'Placeholder photo, not the flat',
    more: 'More about the venue',
    clubHours: 'The club’s hours',
    country: 'Switzerland',
    studio: {
      days: 'Day',
      inOn: (n, day) => (day ? `${n} in on ${day}` : `${n} in today`),
      noneOn: day => (day ? `Nobody listed on ${day}` : 'Nobody listed today'),
      nobody: 'Nobody listed',
      hereOn: (name, day) => `${name} is here on ${day}.`,
      herPage: name => `See ${name}’s page`,
      ownWords: name => `${name}, in her own words`,
      next: 'Next',
      mapData: 'Map data: BFS, swisstopo',
    },
  },
  app: {
    tabs: { today: 'Today', girls: 'Women', houses: 'Venues', messages: 'Messages' },
    sections: 'Sections',
    call: 'Call',
    back: 'Back',
    today: 'Today',
    tomorrow: 'Tomorrow',
    inTonight: 'In today',
    nobodyToday: 'Nobody is on the roster for today yet.',
    seeAll: 'All women',
    open: 'See her profile',
    filters: 'Filters',
    filterToday: 'In today',
    filterAll: 'All',
    nobodyHere: 'Nobody here right now.',
    more: 'More about her',
    less: 'Less',
    facts: 'At a glance',
    offers: 'What she offers',
    pricesLink: 'All prices',
    where: 'Where',
    route: 'Directions',
    closed: 'closed',
    hoursTitle: 'Opening hours',
    contactTitle: 'Contact',
    now: until => `Now · until ${until}`,
    later: (from, until) => `Today ${from}–${until}`,
    messages: {
      title: 'Messages',
      preview: 'Preview: messages are not sent yet.',
      typing: 'typing',
      placeholder: 'Message',
      send: 'Send',
      unread: n => (n === 1 ? '1 unread' : `${n} unread`),
      quick: ['Tonight?', 'How do I get there?', 'Thanks!'],
      reply: 'Thanks, I will get back to you in a moment.',
      pick: 'Pick a conversation on the left.',
      opener: name => `Hi ${name}, are you in this week?`,
      herFirst: 'Hi, lovely to hear from you!',
      herLine: line => `${line}. What time would suit you?`,
      clubFirst: 'Welcome to 6 Angels. One number for all the women and all the venues.',
      clubAsk: 'How does a visit work?',
      clubAnswer: 'You tell us who you would like to see and when. You get the address with the confirmation.',
    },
  },
  stage: {
    inToday: n => `${n} in today`,
    later: 'Coming up',
    swipe: 'Swipe',
    prev: 'Previous',
    next: 'Next',
    photos: 'Photos',
    open: 'View large',
    close: 'Close',
    photoOf: 'Photo {i} of {n}',
    messageHer: name => `Message ${name}`,
    houses: n => `${n} venues`,
  },
  parts: {
    gender: 'Gender',
    pronouns: 'Pronouns',
    alsoWorksAs: 'Also works as',
    levelCase: 'lower',
    keyFacts: 'Key facts',
    availableNow: 'In now',
    style: 'Style',
    servicesIntro: 'Her own choice of what she offers.',
    showAllServices: 'Show all {n}',
    servicesDescription: 'What {name} offers, and how.',
    boundariesIntro: 'Set by her. Not up for negotiation.',
    hardLimits: 'What she does not do',
    nav: { about: 'About her', services: 'Offers', boundaries: 'Boundaries' },
    sectionsOf: "Sections of {name}'s page",
    openPhoto: 'Open photo {i} of {n}',
    photoOfName: 'Photo {i} of {name}',
    showAllPhotos: 'Show all {n} photos',
    photosOf: 'Photos of {name}',
    viewerHelp: 'Arrow keys move between photos, Escape closes. On large screens, select a photo to zoom in.',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    slideOf: '{i} of {n}',
    showPhoto: 'Show photo {i}',
    noPhoto: 'No photo yet',
    previousPhotoOf: 'Previous photo of {name}',
    nextPhotoOf: 'Next photo of {name}',
  },
  footer: {
    where: 'Locations',
    reach: 'Contact',
    pages: 'Pages',
    legal: 'Imprint & privacy',
    adults: 'Adults only, 18+',
    language: 'Language',
    imprint: IMPRINT,
    sandbox: 'Private pitch concept — not live profiles. The women here are invented and their pictures generated. Pitch material never enters the operational directory.',

    scheme: 'Appearance',
    dark: 'Dark',
    light: 'Light',
    system: 'System',
    more: 'More',
    settings: 'Settings',
  },
};

const fr: AngelsWords = {
  nav: { tonight: 'Aujourd’hui', club: 'Le club', houses: 'Lieux', write: 'Message', how: 'Comment ça marche', women: 'Femmes', menu: 'Menu', close: 'Fermer' },
  hero: {
    kicker: 'Tous les jours, dans des appartements privés',
    title: 'Sexe & érotisme près de chez toi',
    lead: 'Des femmes indépendantes te reçoivent en toute discrétion, dans des appartements privés autour du lac de Zurich, en Argovie et à Zurich. Zoug est en préparation et sera confirmé par le club avant de compter comme lieu.',
    cta: 'Écrire un message',
    club: 'Comment ça marche',
  },
  towns: TOWNS,
  tonight: { title: 'Là aujourd’hui', lead: 'Qui reçoit aujourd’hui. Chaque nom ouvre sa page.', nobody: 'Personne n’est encore inscrite pour aujourd’hui.', example: 'Profil d’exemple', ai: 'Générée par IA', open: 'Voir son profil' },
  benefits: {
    title: 'Discret. Privé. Direct.',
    lead: 'Ce qui fait 6 Angels, tel que le site le dit.',
    items: [
      { icon: 'lock', title: 'Appartements privés', text: 'Pas de bar, pas d’accueil : elle te reçoit dans un appartement privé et discret.' },
      { icon: 'pin', title: 'Lieux autour du lac de Zurich', text: 'Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG, Schlieren et Zurich-Seebach. Zoug est en préparation.' },
      { icon: 'percent', title: 'Chaque 6e visite à −50 %', text: 'Pour les habitués : la sixième visite en douze mois à moitié prix sur le temps.' },
      { icon: 'user', title: 'Directement avec elle', text: 'Les femmes sont indépendantes. Prestations et prix se règlent avec elle.' },
    ],
  },
  numbers: [
    { figure: '7+1', text: 'lieux autour du lac de Zurich, en Argovie et à Zurich — Zoug en préparation' },
    { figure: '50 %', text: 'sur le prix du temps à chaque 6e visite' },
    { figure: '1', text: 'numéro principal pour toutes les femmes' },
  ],
  cta: { title: 'Écris-nous', sub: 'Un seul numéro pour toutes les femmes et tous les lieux.', label: 'Écrire', call: 'Appeler' },
  landing: {
    line: 'Huit appartements privés. Un seul numéro.',
    whoToday: 'Qui est là aujourd’hui',
    write: 'Écrire',
    whatsapp: 'WhatsApp',
    todayTitle: 'Là aujourd’hui',
    todayLead: 'Qui reçoit aujourd’hui. Touche une femme pour ouvrir sa page.',
    housesTitle: 'Les lieux',
    housesLead: 'Appartements privés autour du lac de Zurich, en Argovie et à Zurich. Zoug est en préparation ; les attributions sont confirmées par le club, jamais devinées.',
    howTitle: 'Comment ça marche',
    howMore: 'Prix, bonus et déroulement',
    reasonsTitle: 'Pourquoi 6 Angels',
    reasons: [
      { icon: 'lock', title: 'Appartements privés', text: 'Pas de bar, pas d’accueil : elle te reçoit dans un appartement privé.' },
      { icon: 'door', title: 'Arriver discrètement', text: 'L’adresse n’est nulle part en ligne. Tu la reçois avec la confirmation.' },
      { icon: 'user', title: 'Des femmes indépendantes', text: 'Chaque femme travaille à son compte et fixe elle-même ses prix.' },
      { icon: 'percent', title: 'Chaque 6e visite à −50 %', text: 'Cinq visites en douze mois, puis la sixième à moitié prix sur le temps. Hors extras, deux heures au plus.' },
    ],
    closingTitle: 'Écris-nous',
    closingSub: 'Un seul numéro pour toutes les femmes et tous les lieux. Dis-nous qui tu aimerais voir, et quand.',
    placeholder: 'Photo provisoire',
    scroll: 'Suite',
  },
  how: {
    title: 'Comment ça marche',
    lead: 'Une visite, deux côtés : les mêmes moments comme invité — et comme elle. Ci-dessous, le côté pratique, avec les prix et le bonus de la 6e visite.',
    steps: [
      { title: 'Écrire', text: 'Par WhatsApp ou par téléphone : dis qui tu aimerais voir, et quand.' },
      { title: 'Confirmation', text: 'Elle accepte. Avec la confirmation, tu reçois l’adresse de l’appartement.' },
      { title: 'Visite', text: 'Tu passes. L’heure, la durée et le prix se règlent directement avec elle.' },
    ],
    discretionTitle: 'Discrétion',
    discretion: [
      'Des appartements privés : pas de bar, pas d’accueil.',
      'Aucune adresse sur le site : tu la reçois avec la confirmation.',
      'Un seul numéro pour tous les lieux et toutes les femmes.',
    ],
    paymentTitle: 'Payer',
    paymentText: 'Les femmes sont indépendantes : tu la paies directement, comme convenu avec elle.',
    entry: 'Entrée',
    included: 'Inclus',
    housesLink: 'Voir les lieux',
    twoSides: {
      guestTab: 'Comme invité',
      herTab: 'Comme elle',
      guest: [
        { title: 'Trouver un lieu sur la carte', text: 'Les points montrent les localités, jamais les appartements. Tu juges la distance sans qu’aucune adresse devienne publique.' },
        { title: 'Voir qui est là', text: 'Des profils dans ta langue — allemand, anglais, français et italien, en deux touches.' },
        { title: 'Écrire au club', text: 'Les demandes vont au club, pas à son numéro privé. Prix et horaires sont clairs d’avance.' },
        { title: 'Arriver en discrétion', text: 'Tu reçois l’adresse avec la confirmation, une fois qu’elle a accepté la visite.' },
      ],
      her: [
        { title: 'Elle approuvera ce texte', text: 'Ceci est un concept pitch privé. Avant que quoi que ce soit d’opérationnel existe, chaque mot est à elle d’approuver, de changer ou de refuser. Un brouillon ne devient jamais son profil sans elle.' },

        { title: 'Elle fixe les limites', text: 'Prestations, visibilité par champ — et elle peut se rendre invisible en une touche.' },
        { title: 'Les demandes arrivent au club', text: 'Jamais à son numéro privé. Elle décide ce qui est montré, et où.' },
        { title: 'Son profil lui appartient', text: 'Signé par elle, accordé par annuaire, révocable à tout moment — avec suppression.' },
      ],
      guarantees: [
        { title: 'Ses mots', text: 'Elle approuve chaque mot avant que quoi que ce soit d’opérationnel existe.' },
        { title: 'Son consentement', text: 'Signé, par annuaire, révocable — avec suppression.' },
        { title: 'Aucune commission', text: 'Aucun placement payé, aucune vente de données, aucune note en étoiles.' },
      ],
      practicalTitle: 'Le côté pratique',
    },
  },
  club: {
    kicker: '6 Angels',
    title: 'Comment fonctionne 6 Angels',
    lead: 'Des appartements privés et discrets autour du lac de Zurich, en Argovie et à Zurich ; Zoug en préparation. Les femmes sont indépendantes ; tu conviens de tout directement avec elle.',
    aboutTitle: 'Le club',
    locationsTitle: 'Les lieux',
    bonusTitle: 'Chaque 6e visite à −50 %',
    bonusFigure: '50 %',
    bonusCard: { count: '{n} visites sur 5', done: 'Visite {n} : comptée', open: 'Visite {n} : à venir', visit: 'Visite', sixthVisit: 'La 6e visite', on: 'sur le prix du temps', tear: 'Détacher pour l’utiliser', locked: 'Encore {n} avant le bonus', used: 'Utilisé', after: 'Utilisé. Le compte repart de zéro.', mark: 'Compter une visite', jump: 'Aller à la 6e', reset: 'Recommencer', demo: 'Pour essayer : rien n’est réservé ni annoncé ici, le compte reste dans ce navigateur.' },
    bonusLead: 'Les conditions, telles que 6angels.ch les indique :',
    bonus: [
      { key: 'price', title: '50 % sur le prix du temps', sub: 'Les extras ne sont pas compris.' },
      { key: 'window', title: 'Cinq visites en 12 mois', sub: 'Les cinq visites précédentes doivent dater des douze derniers mois.' },
      { key: 'cap', title: 'Deux heures au plus', sub: 'Aussi longue que tes cinq visites précédentes en moyenne, mais jamais plus de deux heures.' },
      { key: 'report', title: 'Annoncer dans les 24 heures', sub: 'Annonce chaque visite dans les 24 heures par WhatsApp au numéro principal ; pas d’enregistrement après coup.' },
      { key: 'before', title: 'Prévenir avant la 6e visite', sub: 'Contacte d’abord le numéro principal, pour que le club puisse prévenir la femme.' },
      { key: 'combine', title: 'Non cumulable', sub: 'Ne s’ajoute pas à d’autres rabais.' },
    ],
    pricesTitle: 'Prix',
    ownPrices: { title: 'Chaque femme fixe son prix', text: 'Il n’y a pas de liste de prix. Le prix, la durée et les extras se règlent directement avec elle avant la visite ; c’est avec elle que tu conclus.' },
    contactTitle: 'Contact',
    hoursFlats: 'Jour et nuit, tous les jours. L’heure se règle avec elle.',
    hoursAll: 'Appartements privés : jour et nuit, tous les jours. La Girlshouse de Wohlen : tous les jours de 11 h à 1 h environ. L’heure se règle avec elle.',
    howTitle: 'En quatre étapes',
    howLead: 'Du message à la visite.',
    how: [
      { title: 'Écrire', text: 'Écris au club ou appelle.' },
      { title: 'Sa page', text: 'Chaque femme fixe ses prix. Dans ce concept pitch, les prix sont convenus avec elle ; les prix de profil suivront après son approbation.' },
      { title: 'Convenir directement', text: 'L’heure, la durée et le prix se règlent directement avec elle. Les femmes sont indépendantes.' },
      { title: 'Chaque 6e visite', text: 'Annonce chaque visite dans les 24 heures ; la sixième coûte la moitié du prix du temps.' },
    ],
    faqTitle: 'Questions fréquentes',
    faq: [
      { key: 'how', category: 'Déroulement', colour: 0, q: 'Comment obtenir un rendez-vous ?', a: ['Écris au club ou appelle. L’heure, la durée et le prix se règlent directement avec elle.'] },
      { key: 'where', category: 'Déroulement', colour: 0, q: 'Où sont les appartements ?', a: ['À Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG (la Girlshouse), Schlieren et Zurich-Seebach ; Zoug est en préparation et sera confirmé par le club. Tu reçois l’adresse avec la confirmation.'] },
      { key: 'price', category: 'Prix', colour: 1, q: 'Combien coûte une visite ?', a: ['Chaque femme fixe ses prix. Dans ce concept pitch, prix, durée et extras sont convenus avec elle avant la visite ; les prix de profil suivront après son approbation. Tu la paies directement.'] },
      { key: 'bonus', category: 'Prix', colour: 1, q: 'Comment marche le bonus de la 6e visite ?', a: ['Annonce chaque visite dans les 24 heures. Après cinq visites en douze mois, la sixième coûte la moitié du prix du temps, hors extras et deux heures au plus. Contacte le numéro principal avant la sixième visite.'] },
      { key: 'who', category: 'Le club', colour: 2, q: 'Avec qui est-ce que je conclus ?', a: ['Toujours avec la femme elle-même. 6 Angels met les appartements à disposition ; les femmes sont indépendantes.'] },
      { key: 'company', category: 'Le club', colour: 2, q: 'Qui exploite 6 Angels ?', a: ['VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa. E-mail : info@6angels.ch.'] },
    ],
    independent: 'Indépendante',
    flow: 'Déroulement',
    when: 'Quand',
  },
  profile: {
    back: 'Toutes aujourd’hui',
    example: 'Profil d’exemple',
    exampleNote: 'Un exemple inventé, pour montrer à quoi sa page chez 6 Angels pourrait ressembler. Ce n’est pas une vraie personne ; les images sont générées par IA.',
    ai: 'Générée par IA',
    glance: 'En bref',
    age: 'Âge',
    languages: 'Langues',
    services: 'Ce qu’elle propose',
    rates: 'Ses prix',
    ratesNote: 'Elle fixe ses prix elle-même ; tu la paies directement.',
    when: 'Quand',
    more: 'En savoir plus',
    faqTitle: 'Bon à savoir',
    about: 'À propos d’elle',
    boundaries: 'Ses limites',
    booking: 'Rendez-vous',
    bookingText: 'Écris au club. L’heure, la durée et le prix se règlent avec elle.',
    write: 'Écrire un message',
    call: 'Appeler',
    ctaTitle: 'La rencontrer ?',
    ctaSub: 'Un message au numéro principal suffit.',
    nationality: 'Nationalité',
    whenQ: 'Quand est-elle là ?',
    limitsQ: 'Ce qu’elle ne fait pas',
    condom: 'Toujours avec préservatif.',
    condomShort: 'Toujours avec préservatif',
    bookQ: 'Comment obtenir un rendez-vous ?',
    realQ: 'Est-ce une vraie femme ?',
    attrs: { height: 'Taille', weight: 'Poids', measurements: 'Mensurations', bra: 'Taille de soutien-gorge', shoe_size: 'Pointure', hair_color: 'Cheveux', hair_length: 'Longueur des cheveux', eye_color: 'Yeux', body_type: 'Silhouette', tattoos: 'Tatouages', piercings: 'Piercings', pubic_hair: 'Zone intime', smoker: 'Fumeuse' },
  },
  houses: {
    stripTitle: 'Lieux autour du lac de Zurich, un numéro',
    stripLead: 'Chaque lieu est un appartement privé. Le point montre où quelqu’un est là aujourd’hui.',
    all: 'Tous les lieux',
    title: 'Les lieux',
    lead: 'Appartements privés autour du lac de Zurich, en Argovie et à Zurich ; Zoug en préparation. Tu écris à un seul numéro ; l’adresse arrive avec la confirmation, pas sur le site.',
    count: n => (n === 1 ? '1 là aujourd’hui' : `${n} là aujourd’hui`),
    none: 'Personne d’inscrit aujourd’hui',
    kicker: (i, n) => `Lieu ${String(i).padStart(2, '0')} sur ${String(n).padStart(2, '0')}`,
    girlshouse: 'Girlshouse',
    toConfirm: 'Ce lieu est en préparation ; les détails suivront.',
    inToday: 'Là aujourd’hui',
    here: 'Reçoit ici',
    nobody: 'Personne n’est inscrite ici aujourd’hui.',
    soon: 'Bientôt',
    aboutTitle: 'Le lieu',
    aboutSoon: 'Une courte description de ce lieu suivra.',
    roomsTitle: 'Chambres',
    arrivingTitle: 'Arriver discrètement',
    arrivingLead: 'Chaque lieu répond aux mêmes cinq questions. Les détails suivront ; d’ici là, demande dans ton message.',
    arriving: [
      { key: 'train', title: 'En train et en bus' },
      { key: 'car', title: 'En voiture' },
      { key: 'taxi', title: 'En taxi' },
      { key: 'door', title: 'La porte' },
      { key: 'leaving', title: 'Repartir' },
    ],
    addressTitle: 'L’adresse',
    addressText: 'La rue et la porte ne sont pas sur le site. Tu les reçois avec la confirmation, une fois qu’elle a accepté la visite.',
    hoursTitle: 'Horaires',
    stepsTitle: 'Pour y aller',
    nearby: 'Autres lieux',
    chip: 'Reçoit à',
    open: 'Voir le lieu',
    msg: 'Écrire à ce lieu',
    house: town => `Lieu : ${town}`,
    message: town => `Bonjour, à propos du lieu ${town} : …`,
    mapTitle: 'Carte des lieux',
    mapNote: 'Lieux approximatifs, sans adresses.',
    mapTap: 'Touche un lieu',
    mapArea: 'Lieu approximatif — l’adresse arrive avec la confirmation.',
    mapReference: 'Zurich · repère',
    mapHonesty: n => `${n} profils ne sont pas encore attribués à un lieu. L’attribution vient du club — jamais devinée.`,
    mapUnassigned: 'Qui reçoit ici reste à confirmer par le club.',
    gettingThere: 'Venir et se garer',
    transit: 'Transports publics',
    parking: 'Stationnement',
    photoNote: 'Photo provisoire, pas l’appartement',
    more: 'Plus sur le lieu',
    clubHours: 'Les horaires du club',
    country: 'Suisse',
    studio: {
      days: 'Jour',
      inOn: (n, day) => `${n} ${n === 1 ? 'présente' : 'présentes'} ${day ?? 'aujourd’hui'}`,
      noneOn: day => (day ? `Personne ${day}` : 'Personne aujourd’hui'),
      nobody: 'Personne',
      hereOn: (name, day) => `${name} est ici ${day}.`,
      herPage: name => `La page de ${name}`,
      ownWords: name => `${name}, avec ses mots`,
      next: 'Suivante',
      mapData: 'Données cartographiques : OFS, swisstopo',
    },
  },
  app: {
    tabs: { today: 'Aujourd’hui', girls: 'Femmes', houses: 'Lieux', messages: 'Messages' },
    sections: 'Rubriques',
    call: 'Appeler',
    back: 'Retour',
    today: 'Aujourd’hui',
    tomorrow: 'Demain',
    inTonight: 'Là aujourd’hui',
    nobodyToday: 'Personne n’est encore inscrite pour aujourd’hui.',
    seeAll: 'Toutes les femmes',
    open: 'Voir son profil',
    filters: 'Filtres',
    filterToday: 'Là aujourd’hui',
    filterAll: 'Toutes',
    nobodyHere: 'Personne pour l’instant.',
    more: 'En savoir plus',
    less: 'Moins',
    facts: 'En bref',
    offers: 'Ce qu’elle propose',
    pricesLink: 'Tous les prix',
    where: 'Où',
    route: 'Itinéraire',
    closed: 'fermé',
    hoursTitle: 'Horaires',
    contactTitle: 'Contact',
    now: until => `Maintenant · jusqu’à ${until}`,
    later: (from, until) => `Aujourd’hui ${from}–${until}`,
    messages: {
      title: 'Messages',
      preview: 'Aperçu : les messages ne sont pas encore envoyés.',
      typing: 'écrit',
      placeholder: 'Message',
      send: 'Envoyer',
      unread: n => (n === 1 ? '1 non lu' : `${n} non lus`),
      quick: ['Ce soir ?', 'Comment venir ?', 'Merci !'],
      reply: 'Merci, je te réponds tout de suite.',
      pick: 'Choisis une conversation à gauche.',
      opener: name => `Bonjour ${name}, tu es là cette semaine ?`,
      herFirst: 'Coucou, ça me fait plaisir d’avoir de tes nouvelles !',
      herLine: line => `${line}. Quelle heure t’arrangerait ?`,
      clubFirst: 'Bienvenue chez 6 Angels. Un seul numéro pour toutes les femmes et tous les lieux.',
      clubAsk: 'Comment se passe une visite ?',
      clubAnswer: 'Tu nous écris qui tu aimerais voir et quand. Tu reçois l’adresse avec la confirmation.',
    },
  },
  stage: {
    inToday: n => (n === 1 ? '1 là aujourd’hui' : `${n} là aujourd’hui`),
    later: 'Bientôt là',
    swipe: 'Glisser',
    prev: 'Précédente',
    next: 'Suivante',
    photos: 'Photos',
    open: 'Agrandir',
    close: 'Fermer',
    photoOf: 'Photo {i} sur {n}',
    messageHer: name => `Écrire à ${name}`,
    houses: n => `${n} lieux`,
  },
  parts: {
    gender: 'Genre',
    pronouns: 'Pronoms',
    alsoWorksAs: 'Travaille aussi comme',
    levelCase: 'lower',
    keyFacts: 'L’essentiel',
    availableNow: 'Là maintenant',
    style: 'Style',
    servicesIntro: 'Ce qu’elle propose, c’est elle qui l’a choisi.',
    showAllServices: 'Voir les {n}',
    servicesDescription: 'Ce que {name} propose, et comment.',
    boundariesIntro: 'Fixées par elle. Non négociables.',
    hardLimits: 'Ce qu’elle ne fait pas',
    nav: { about: 'À propos', services: 'Ce qu’elle propose', boundaries: 'Limites' },
    sectionsOf: 'Parties de la page de {name}',
    openPhoto: 'Ouvrir la photo {i} sur {n}',
    photoOfName: 'Photo {i} de {name}',
    showAllPhotos: 'Voir les {n} photos',
    photosOf: 'Photos de {name}',
    viewerHelp: 'Les flèches passent d’une photo à l’autre, Échap ferme. Sur grand écran, choisis une photo pour l’agrandir.',
    zoomIn: 'Agrandir',
    zoomOut: 'Réduire',
    slideOf: '{i} sur {n}',
    showPhoto: 'Voir la photo {i}',
    noPhoto: 'Pas encore de photo',
    previousPhotoOf: 'Photo précédente de {name}',
    nextPhotoOf: 'Photo suivante de {name}',
  },
  footer: {
    where: 'Lieux',
    reach: 'Contact',
    pages: 'Pages',
    legal: 'Mentions légales & confidentialité',
    adults: 'Réservé aux adultes, 18+',
    language: 'Langue',
    imprint: IMPRINT,
    sandbox: 'Concept pitch privé — pas de profils en ligne. Les femmes présentées ici sont inventées et leurs images générées. Le matériel pitch n’entre jamais dans l’annuaire opérationnel.',

    scheme: 'Apparence',
    dark: 'Sombre',
    light: 'Clair',
    system: 'Système',
    more: 'Plus',
    settings: 'Réglages',
  },
};

const it: AngelsWords = {
  nav: { tonight: 'Oggi', club: 'Il club', houses: 'Sedi', write: 'Messaggio', how: 'Come funziona', women: 'Donne', menu: 'Menu', close: 'Chiudi' },
  hero: {
    kicker: 'Ogni giorno, in appartamenti privati',
    title: 'Sesso ed erotismo vicino a te',
    lead: 'Donne indipendenti ti ricevono con discrezione, in appartamenti privati intorno al lago di Zurigo, in Argovia e a Zurigo. Zugo è in preparazione e sarà confermato dal club prima di contare come sede.',
    cta: 'Scrivi un messaggio',
    club: 'Come funziona',
  },
  towns: TOWNS,
  tonight: { title: 'Oggi qui', lead: 'Chi riceve oggi. Ogni nome apre la sua pagina.', nobody: 'Per oggi non c’è ancora nessuna in calendario.', example: 'Profilo di esempio', ai: 'Generata con IA', open: 'Vedi il profilo' },
  benefits: {
    title: 'Discreto. Privato. Diretto.',
    lead: 'Cos’è 6 Angels, come lo dice il suo sito.',
    items: [
      { icon: 'lock', title: 'Appartamenti privati', text: 'Niente bar, niente reception: ti riceve in un appartamento privato e discreto.' },
      { icon: 'pin', title: 'Sedi intorno al lago di Zurigo', text: 'Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG, Schlieren e Zurigo-Seebach. Zugo è in preparazione.' },
      { icon: 'percent', title: 'Ogni 6ª visita −50%', text: 'Per i clienti abituali: la sesta visita in dodici mesi a metà del prezzo a tempo.' },
      { icon: 'user', title: 'Direttamente con lei', text: 'Le donne lavorano in modo indipendente. Servizi e prezzi li concordi con lei.' },
    ],
  },
  numbers: [
    { figure: '7+1', text: 'sedi intorno al lago di Zurigo, in Argovia e a Zurigo — Zugo in preparazione' },
    { figure: '50%', text: 'sul prezzo a tempo a ogni 6ª visita' },
    { figure: '1', text: 'numero principale per tutte le donne' },
  ],
  cta: { title: 'Scrivici', sub: 'Un solo numero per tutte le donne e tutti i luoghi.', label: 'Scrivi', call: 'Chiama' },
  landing: {
    line: 'Otto appartamenti privati. Un solo numero.',
    whoToday: 'Chi c’è oggi',
    write: 'Scrivi',
    whatsapp: 'WhatsApp',
    todayTitle: 'Oggi qui',
    todayLead: 'Chi riceve oggi. Tocca una donna per aprire la sua pagina.',
    housesTitle: 'Le sedi',
    housesLead: 'Appartamenti privati intorno al lago di Zurigo, in Argovia e a Zurigo. Zugo è in preparazione; le assegnazioni sono confermate dal club, mai indovinate.',
    howTitle: 'Come funziona',
    howMore: 'Prezzi, bonus e come si svolge',
    reasonsTitle: 'Perché 6 Angels',
    reasons: [
      { icon: 'lock', title: 'Appartamenti privati', text: 'Niente bar, niente reception: ti riceve in un appartamento privato.' },
      { icon: 'door', title: 'Arrivare con discrezione', text: 'L’indirizzo non è da nessuna parte in rete. Lo ricevi con la conferma.' },
      { icon: 'user', title: 'Donne indipendenti', text: 'Ogni donna lavora per conto suo e fissa da sé i suoi prezzi.' },
      { icon: 'percent', title: 'Ogni 6ª visita −50%', text: 'Cinque visite in dodici mesi, poi la sesta a metà del prezzo a tempo. Extra esclusi, al massimo due ore.' },
    ],
    closingTitle: 'Scrivici',
    closingSub: 'Un solo numero per tutte le donne e tutte le sedi. Dicci chi vorresti vedere, e quando.',
    placeholder: 'Foto provvisoria',
    scroll: 'Avanti',
  },
  how: {
    title: 'Come funziona',
    lead: 'Una visita, due lati: gli stessi momenti come ospite — e come lei. Sotto, la parte pratica, con i prezzi e il bonus della 6ª visita.',
    steps: [
      { title: 'Scrivi', text: 'Via WhatsApp o con una chiamata: di’ chi vorresti vedere e quando.' },
      { title: 'Conferma', text: 'Lei accetta. Con la conferma ricevi l’indirizzo dell’appartamento.' },
      { title: 'Visita', text: 'Passi da lei. Ora, durata e prezzo li concordi direttamente con lei.' },
    ],
    discretionTitle: 'Discrezione',
    discretion: [
      'Appartamenti privati: niente bar, niente reception.',
      'Nessun indirizzo sul sito: lo ricevi con la conferma.',
      'Un solo numero per tutte le sedi e tutte le donne.',
    ],
    paymentTitle: 'Pagare',
    paymentText: 'Le donne lavorano in modo indipendente: paghi lei direttamente, come concordato.',
    entry: 'Ingresso',
    included: 'Incluso',
    housesLink: 'Vai alle sedi',
    twoSides: {
      guestTab: 'Come ospite',
      herTab: 'Come lei',
      guest: [
        { title: 'Trova una sede sulla mappa', text: 'I punti mostrano i luoghi, mai gli appartamenti. Valuti la distanza senza che nessun indirizzo diventi pubblico.' },
        { title: 'Vedi chi c’è', text: 'Profili nella tua lingua — tedesco, inglese, francese e italiano, in due tocchi.' },
        { title: 'Scrivi al club', text: 'Le richieste vanno al club, non al suo numero privato. Prezzi e orari sono chiari in anticipo.' },
        { title: 'Arriva con discrezione', text: 'Ricevi l’indirizzo con la conferma, dopo che lei ha accettato la visita.' },
      ],
      her: [
        { title: 'Approverà questo testo', text: 'Questo è un concept pitch privato. Prima che esista qualsiasi cosa di operativo, ogni parola è sua da approvare, cambiare o rifiutare. Una bozza non diventa mai il suo profilo senza di lei.' },

        { title: 'Lei fissa i limiti', text: 'Servizi, visibilità per campo — e può rendersi invisibile con un tocco.' },
        { title: 'Le richieste arrivano al club', text: 'Mai al suo numero privato. Decide lei cosa viene mostrato, e dove.' },
        { title: 'Il suo profilo è suo', text: 'Firmato da lei, concesso per elenco, revocabile in qualsiasi momento — con cancellazione.' },
      ],
      guarantees: [
        { title: 'Le sue parole', text: 'Approva ogni parola prima che esista qualsiasi cosa di operativo.' },
        { title: 'Il suo consenso', text: 'Firmato, per elenco, revocabile — con cancellazione.' },
        { title: 'Nessuna trattenuta', text: 'Nessun posizionamento a pagamento, nessuna vendita di dati, nessuna valutazione a stelle.' },
      ],
      practicalTitle: 'La parte pratica',
    },
  },
  club: {
    kicker: '6 Angels',
    title: 'Come funziona 6 Angels',
    lead: 'Appartamenti privati e discreti intorno al lago di Zurigo, in Argovia e a Zurigo; Zugo in preparazione. Le donne lavorano in modo indipendente; concordi tutto direttamente con lei.',
    aboutTitle: 'Il club',
    locationsTitle: 'Le sedi',
    bonusTitle: 'Ogni 6ª visita −50%',
    bonusFigure: '50%',
    bonusCard: { count: '{n} visite su 5', done: 'Visita {n}: contata', open: 'Visita {n}: ancora aperta', visit: 'Visita', sixthVisit: 'La 6ª visita', on: 'sul prezzo a tempo', tear: 'Strappa per usarlo', locked: 'Ancora {n} al bonus', used: 'Usato', after: 'Usato. Il conto riparte da zero.', mark: 'Conta una visita', jump: 'Vai alla 6ª', reset: 'Ricomincia', demo: 'Solo per provare: qui non si prenota né si segnala nulla, il conto resta in questo browser.' },
    bonusLead: 'Le condizioni, come le indica 6angels.ch:',
    bonus: [
      { key: 'price', title: '50% sul prezzo a tempo', sub: 'Gli extra non sono compresi.' },
      { key: 'window', title: 'Cinque visite in 12 mesi', sub: 'Le cinque visite precedenti devono rientrare negli ultimi dodici mesi.' },
      { key: 'cap', title: 'Al massimo 2 ore', sub: 'Lunga quanto la media delle cinque visite precedenti, ma mai più di due ore.' },
      { key: 'report', title: 'Segnalare entro 24 ore', sub: 'Segnala ogni visita entro 24 ore via WhatsApp al numero principale; non si registra a posteriori.' },
      { key: 'before', title: 'Avvisare prima della 6ª visita', sub: 'Contatta prima il numero principale, così il club può avvisare la donna.' },
      { key: 'combine', title: 'Non cumulabile', sub: 'Non vale insieme ad altri sconti.' },
    ],
    pricesTitle: 'Prezzi',
    ownPrices: { title: 'Ogni donna fissa il suo prezzo', text: 'Non c’è un listino. Prezzo, durata ed extra li concordi direttamente con lei prima della visita; l’accordo è con lei.' },
    contactTitle: 'Contatto',
    hoursFlats: 'A tutte le ore, ogni giorno. L’ora la concordi con lei.',
    hoursAll: 'Appartamenti privati: a tutte le ore, ogni giorno. La Girlshouse di Wohlen: ogni giorno dalle 11 all’1 circa. L’ora la concordi con lei.',
    howTitle: 'In quattro passi',
    howLead: 'Dal messaggio alla visita.',
    how: [
      { title: 'Scrivi', text: 'Scrivi al club o chiama.' },
      { title: 'La sua pagina', text: 'Ogni donna fissa i suoi prezzi. In questo concept pitch, i prezzi sono concordati con lei; i prezzi di profilo seguiranno dopo la sua approvazione.' },
      { title: 'Accordarsi direttamente', text: 'Ora, durata e prezzo li concordi direttamente con lei. Le donne lavorano in modo indipendente.' },
      { title: 'Ogni 6ª visita', text: 'Segnala ogni visita entro 24 ore; la sesta costa metà del prezzo a tempo.' },
    ],
    faqTitle: 'Domande frequenti',
    faq: [
      { key: 'how', category: 'Come funziona', colour: 0, q: 'Come prendo un appuntamento?', a: ['Scrivi al club o chiama. Ora, durata e prezzo li concordi direttamente con lei.'] },
      { key: 'where', category: 'Come funziona', colour: 0, q: 'Dove sono gli appartamenti?', a: ['A Stäfa, Wädenswil, Wilen bei Wollerau, Schindellegi, Wohlen AG (la Girlshouse), Schlieren e Zurigo-Seebach; Zugo è in preparazione e sarà confermato dal club. L’indirizzo lo ricevi con la conferma.'] },
      { key: 'price', category: 'Prezzi', colour: 1, q: 'Quanto costa una visita?', a: ['Ogni donna fissa i suoi prezzi. In questo concept pitch, prezzo, tempo ed extra sono concordati con lei prima della visita; i prezzi di profilo seguiranno dopo la sua approvazione. Paghi lei direttamente.'] },
      { key: 'bonus', category: 'Prezzi', colour: 1, q: 'Come funziona il bonus della 6ª visita?', a: ['Segnala ogni visita entro 24 ore. Dopo cinque visite in dodici mesi la sesta costa metà del prezzo a tempo, extra esclusi e al massimo due ore. Contatta il numero principale prima della sesta visita.'] },
      { key: 'who', category: 'Il club', colour: 2, q: 'Con chi faccio l’accordo?', a: ['Sempre con la donna stessa. 6 Angels mette a disposizione gli appartamenti; le donne lavorano in modo indipendente.'] },
      { key: 'company', category: 'Il club', colour: 2, q: 'Chi gestisce 6 Angels?', a: ['VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa. E-mail: info@6angels.ch.'] },
    ],
    independent: 'Indipendente',
    flow: 'Come funziona',
    when: 'Quando',
  },
  profile: {
    back: 'Tutte oggi',
    example: 'Profilo di esempio',
    exampleNote: 'Un esempio inventato, per mostrare come potrebbe essere la sua pagina da 6 Angels. Non è una persona reale; le immagini sono generate con IA.',
    ai: 'Generata con IA',
    glance: 'In breve',
    age: 'Età',
    languages: 'Lingue',
    services: 'Cosa offre',
    rates: 'I suoi prezzi',
    ratesNote: 'Fissa lei i suoi prezzi; paghi lei direttamente.',
    when: 'Quando',
    more: 'Di più su di lei',
    faqTitle: 'Buono a sapersi',
    about: 'Su di lei',
    boundaries: 'I suoi limiti',
    booking: 'Appuntamento',
    bookingText: 'Scrivi al club. Ora, durata e prezzo li concordi con lei.',
    write: 'Scrivi un messaggio',
    call: 'Chiama',
    ctaTitle: 'Incontrarla?',
    ctaSub: 'Basta un messaggio al numero principale.',
    nationality: 'Nazionalità',
    whenQ: 'Quando è qui?',
    limitsQ: 'Cosa non fa',
    condom: 'Sempre con il preservativo.',
    condomShort: 'Sempre con il preservativo',
    bookQ: 'Come prendo un appuntamento?',
    realQ: 'È una donna vera?',
    attrs: { height: 'Altezza', weight: 'Peso', measurements: 'Misure', bra: 'Taglia reggiseno', shoe_size: 'Numero di scarpe', hair_color: 'Capelli', hair_length: 'Lunghezza capelli', eye_color: 'Occhi', body_type: 'Corporatura', tattoos: 'Tatuaggi', piercings: 'Piercing', pubic_hair: 'Zona intima', smoker: 'Fumatrice' },
  },
  houses: {
    stripTitle: 'Sedi intorno al lago di Zurigo, un numero',
    stripLead: 'Ogni sede è un appartamento privato. Il punto mostra dove oggi c’è qualcuna.',
    all: 'Tutte le sedi',
    title: 'Le sedi',
    lead: 'Appartamenti privati intorno al lago di Zurigo, in Argovia e a Zurigo; Zugo in preparazione. Scrivi a un solo numero; l’indirizzo arriva con la conferma, non sul sito.',
    count: n => `${n} oggi qui`,
    none: 'Oggi nessuna in calendario',
    kicker: (i, n) => `Sede ${String(i).padStart(2, '0')} di ${String(n).padStart(2, '0')}`,
    girlshouse: 'Girlshouse',
    toConfirm: 'Questa sede è in preparazione; i dettagli seguiranno.',
    inToday: 'Oggi qui',
    here: 'Riceve qui',
    nobody: 'Oggi qui non c’è nessuna in calendario.',
    soon: 'Presto',
    aboutTitle: 'La sede',
    aboutSoon: 'Seguirà una breve descrizione di questa sede.',
    roomsTitle: 'Camere',
    arrivingTitle: 'Arrivare con discrezione',
    arrivingLead: 'Ogni sede risponde alle stesse cinque domande. I dettagli seguiranno; nel frattempo chiedi nel messaggio.',
    arriving: [
      { key: 'train', title: 'In treno e bus' },
      { key: 'car', title: 'In auto' },
      { key: 'taxi', title: 'In taxi' },
      { key: 'door', title: 'La porta' },
      { key: 'leaving', title: 'Andare via' },
    ],
    addressTitle: 'L’indirizzo',
    addressText: 'Via e porta non sono sul sito. Le ricevi con la conferma, dopo che lei ha accettato la visita.',
    hoursTitle: 'Orari',
    stepsTitle: 'Come arrivarci',
    nearby: 'Altre sedi',
    chip: 'Riceve nella sede',
    open: 'Vedi la sede',
    msg: 'Scrivi a questa sede',
    house: town => `Sede di ${town}`,
    message: town => `Ciao, per la sede di ${town}: …`,
    mapTitle: 'Mappa delle sedi',
    mapNote: 'Luoghi approssimativi, nessun indirizzo.',
    mapTap: 'Tocca un luogo',
    mapArea: 'Luogo approssimativo — l’indirizzo arriva con la conferma.',
    mapReference: 'Zurigo · riferimento',
    mapHonesty: n => `${n} profili non sono ancora assegnati a una sede. L’assegnazione viene dal club — mai indovinata.`,
    mapUnassigned: 'Chi riceve qui deve ancora essere confermato dal club.',
    gettingThere: 'Arrivo e parcheggio',
    transit: 'Trasporti pubblici',
    parking: 'Parcheggio',
    photoNote: 'Foto provvisoria, non l’appartamento',
    more: 'Di più sulla sede',
    clubHours: 'Gli orari del club',
    country: 'Svizzera',
    studio: {
      days: 'Giorno',
      inOn: (n, day) => `${n} ${n === 1 ? 'presente' : 'presenti'} ${day ?? 'oggi'}`,
      noneOn: day => `Nessuna ${day ?? 'oggi'}`,
      nobody: 'Nessuna',
      hereOn: (name, day) => `${name} è qui ${day}.`,
      herPage: name => `La pagina di ${name}`,
      ownWords: name => `${name}, con le sue parole`,
      next: 'Avanti',
      mapData: 'Dati cartografici: UST, swisstopo',
    },
  },
  app: {
    tabs: { today: 'Oggi', girls: 'Donne', houses: 'Sedi', messages: 'Messaggi' },
    sections: 'Sezioni',
    call: 'Chiama',
    back: 'Indietro',
    today: 'Oggi',
    tomorrow: 'Domani',
    inTonight: 'Oggi qui',
    nobodyToday: 'Per oggi non c’è ancora nessuna in calendario.',
    seeAll: 'Tutte le donne',
    open: 'Vedi il profilo',
    filters: 'Filtri',
    filterToday: 'Oggi qui',
    filterAll: 'Tutte',
    nobodyHere: 'Al momento non c’è nessuna.',
    more: 'Di più su di lei',
    less: 'Meno',
    facts: 'In breve',
    offers: 'Cosa offre',
    pricesLink: 'Tutti i prezzi',
    where: 'Dove',
    route: 'Percorso',
    closed: 'chiuso',
    hoursTitle: 'Orari',
    contactTitle: 'Contatto',
    now: until => `Ora · fino alle ${until}`,
    later: (from, until) => `Oggi ${from}–${until}`,
    messages: {
      title: 'Messaggi',
      preview: 'Anteprima: i messaggi non vengono ancora inviati.',
      typing: 'sta scrivendo',
      placeholder: 'Messaggio',
      send: 'Invia',
      unread: n => (n === 1 ? '1 non letto' : `${n} non letti`),
      quick: ['Stasera?', 'Come ci arrivo?', 'Grazie!'],
      reply: 'Grazie, ti rispondo tra un attimo.',
      pick: 'Scegli una conversazione a sinistra.',
      opener: name => `Ciao ${name}, sei qui questa settimana?`,
      herFirst: 'Ciao, che bello sentirti!',
      herLine: line => `${line}. A che ora ti andrebbe bene?`,
      clubFirst: 'Benvenuto da 6 Angels. Un solo numero per tutte le donne e tutte le sedi.',
      clubAsk: 'Come si svolge una visita?',
      clubAnswer: 'Ci scrivi chi vorresti vedere e quando. L’indirizzo lo ricevi con la conferma.',
    },
  },
  stage: {
    inToday: n => `${n} oggi qui`,
    later: 'Prossimamente',
    swipe: 'Scorri',
    prev: 'Precedente',
    next: 'Successiva',
    photos: 'Foto',
    open: 'Ingrandisci',
    close: 'Chiudi',
    photoOf: 'Foto {i} di {n}',
    messageHer: name => `Scrivi a ${name}`,
    houses: n => `${n} sedi`,
  },
  parts: {
    gender: 'Genere',
    pronouns: 'Pronomi',
    alsoWorksAs: 'Lavora anche come',
    levelCase: 'lower',
    keyFacts: 'In breve',
    availableNow: 'Qui ora',
    style: 'Stile',
    servicesIntro: 'Quello che offre l’ha scelto lei.',
    showAllServices: 'Mostra tutti ({n})',
    servicesDescription: 'Cosa offre {name}, e come.',
    boundariesIntro: 'Decisi da lei. Non negoziabili.',
    hardLimits: 'Cosa non fa',
    nav: { about: 'Su di lei', services: 'Cosa offre', boundaries: 'Limiti' },
    sectionsOf: 'Parti della pagina di {name}',
    openPhoto: 'Apri la foto {i} di {n}',
    photoOfName: 'Foto {i} di {name}',
    showAllPhotos: 'Mostra tutte le {n} foto',
    photosOf: 'Foto di {name}',
    viewerHelp: 'Le frecce passano da una foto all’altra, Esc chiude. Su schermi grandi, scegli una foto per ingrandirla.',
    zoomIn: 'Ingrandisci',
    zoomOut: 'Riduci',
    slideOf: '{i} di {n}',
    showPhoto: 'Mostra la foto {i}',
    noPhoto: 'Ancora nessuna foto',
    previousPhotoOf: 'Foto precedente di {name}',
    nextPhotoOf: 'Foto successiva di {name}',
  },
  footer: {
    where: 'Luoghi',
    reach: 'Contatto',
    pages: 'Pagine',
    legal: 'Note legali & privacy',
    adults: 'Solo per adulti, 18+',
    language: 'Lingua',
    imprint: IMPRINT,
    sandbox: 'Concept pitch privato — nessun profilo online. Le donne qui sono inventate e le loro immagini generate. Il materiale pitch non entra mai nell’annuario operativo.',

    scheme: 'Aspetto',
    dark: 'Scuro',
    light: 'Chiaro',
    system: 'Sistema',
    more: 'Altro',
    settings: 'Impostazioni',
  },
};

export const ANGELS_WORDS = { de, en, fr, it } as const;
/** the club's words in the page language (German, English, French, Italian; English for anything else) */
export const angelsWords = (locale: string): AngelsWords => ANGELS_WORDS[(['de', 'fr', 'it'] as const).find(l => locale.toLowerCase().startsWith(l)) ?? 'en'];
