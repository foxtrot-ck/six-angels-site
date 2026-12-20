// f-ck.co auf Deutsch (Schweizer Schreibweise: ss statt ß, «Guillemets»): die Startseite und /why, /how, /build,
// /status. Neu geschrieben aus content/company.ts, nicht Wort für Wort übersetzt; Fakten, Status und Tags genau wie im
// Englischen (Wahrheitsregel dort).
// Geschlechtsneutral: wer arbeitet, wird mit «du» angesprochen; sonst «Sexarbeitende», «wer hier arbeitet», «die
// Kundschaft». Kein Gendersternchen, keine generische weibliche oder männliche Form; wo es klemmt, wird umformuliert.
// Glossar: ./glossary.ts.
import type { CompanyContent, NavLink, PageId } from '@/content/company';
import { appScreens, pageLinks } from '../links';

const L = pageLinks('de');
const PAGE_HREF: Record<PageId, string> = { why: L.why, how: L.how, build: L.build, status: L.status };
const PAGES: NavLink[] = [
  { href: L.why, label: 'Warum' },
  { href: L.how, label: 'So läuft’s' },
  { href: L.build, label: 'Was wir bauen' },
  { href: L.status, label: 'Stand' },
];
const STRAIGHT_TALK: NavLink = { href: L.straightTalk, label: 'Klartext' };
const APP_PAGE: NavLink = { href: L.app, label: 'Die App' };
// die Docs gibt es nur auf Englisch
const DOCS_PAGE: NavLink = { href: L.docs, label: 'Docs (Englisch)' };
const GUIDE_PAGE: NavLink = { href: L.guide, label: 'Der Guide' };
const OPEN_BOOKS: NavLink = { href: L.open, label: 'Offene Bücher' };

export const SCREENS = appScreens({
  today: 'Heute-Ansicht der App (Entwurf, englische Oberfläche): die Schicht heute Abend im Test Club, 21:00 bis 02:00, bestätigt, mit den Knöpfen «Message club» und «I can’t come», darunter Anfragen, die auf eine Antwort warten.',
  profile: 'Profil-Ansicht: das Profil so, wie die Kundschaft es sieht, an 2 Orten sichtbar, 2 unveröffentlichte Änderungen mit einem Knopf «Sign and publish», darunter Fotos, Text und Angebot.',
  whereShown: 'Blatt «Where I’m shown»: Test Club und The Directory eingeschaltet, mit Enddatum, Velvet Room pausiert, Club Nord fragt an, das Profil zu zeigen, und ganz unten «Slide to hide me everywhere».',
  messages: 'Nachrichten-Ansicht: Verläufe mit Test Club, Velvet Room, The Directory und Blue Bar, dazu der Hinweis, dass nur Orte schreiben können, an denen man arbeitet, und dass Nachrichten nicht Ende-zu-Ende-verschlüsselt sind.',
  chat: 'Chat mit dem Test Club: eine neue Schichtzeit als Karte mit den Knöpfen «Confirm» und «Keep 20:00», Schnellantworten und eine deutsche Nachricht mit Übersetzung.',
  schedule: 'Plan-Ansicht: eine Wochenleiste, ein Schalter «Available now», der sich nach 2 Stunden selbst ausschaltet, die Schichten dieser Woche mit ihrem Stand und die üblichen Zeiten.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · Infrastruktur für Sexarbeit, die denen gehört, die sie machen',
    description:
      'f-ck.co baut die Software, auf der Sexarbeitende, Clubs und Bordelle laufen. Unverkäuflich, ohne Provision, und so aufgestellt, dass sie den Leuten gehört, die sie nutzen.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Zum Inhalt springen',
  scheme: { label: 'Farbschema', change: 'Wechseln zu', options: { system: 'Wie dieses Gerät', light: 'Hell', dark: 'Dunkel' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'Mehr', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: L.directory, label: 'Verzeichnis' },
    menu: 'Menü',
  },

  hero: {
    // «im Aufbau»: den Verein gibt es noch nicht.
    eyebrow: 'Eine Tech-Non-Profit für Sexarbeit · im Aufbau',
    title: 'Ältestes Gewerbe der Welt. Software von vorgestern. Wurde Zeit.',
    sub: 'Das älteste Gewerbe läuft auf der miesesten Software. Also bauen wir bessere: Werkzeuge für Sexarbeitende, Clubs und Bordelle, die keine Provision nehmen, nicht verkauft werden können und so aufgestellt werden, dass sie den Leuten gehören, die sie nutzen. Ja, der Name ist ein Witz. Die Software nicht.',
    primary: { href: PAGE_HREF.why, label: 'Warum wir uns das antun' },
    secondary: { href: L.directory, label: 'Zum Verzeichnis' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Klartext: die unangenehmen Fragen, beantwortet' },
  },

  manifesto: {
    label: 'Die Kurzfassung',
    title: 'Acht Sätze. Dann darfst du gehen.',
    lines: [
      { text: 'Sexarbeit ist Arbeit. Ihre Software soll auch arbeiten.' },
      { text: 'Dein Profil gehört dir. Wir haben nur die Kopie, die du unterschrieben hast.' },
      { text: 'Keine Provision. Nicht 20 %. Nicht 2 %. Nicht «eine kleine Servicegebühr».' },
      { text: 'Zustimmung zurückziehen, und du bist weg. Sofort, nicht «innert 14 Arbeitstagen».' },
      { text: 'Keine Sterne für Menschen. Hier ist niemand ein Hotel.' },
      { text: 'Niemand, an den man die Firma verkaufen kann. Also niemand, an den man dich verkauft.' },
      // Lizenz gewählt (AGPL-3.0-or-later, LICENSING.md); das Repository ist noch privat, die Veröffentlichung kommt
      { text: 'Glaub uns kein Wort. Lies den Code. AGPL, sobald er öffentlich ist.', status: 'coming' },
      { text: 'Wir werden nicht rot. Das erledigen die Zahlungsanbieter schon für alle.' },
    ],
  },

  chapters: {
    label: 'Die lange Fassung',
    title: 'Vier kurze Seiten. Wir lassen das Vorspiel weg.',
    items: [
      {
        title: 'Warum',
        body: 'Weil es ein Scheissdeal ist, das eigene Gesicht von einer Plattform zu mieten. Was bei allen bisherigen Seiten falsch läuft, und wem die nächste gehören sollte.',
        link: { href: PAGE_HREF.why, label: 'Warum es uns gibt' },
      },
      {
        title: 'So läuft’s',
        body: 'Vier Regeln, ein unterschriebener Datensatz, null Kleingedrucktes. Die Mechanik, mit Belegen.',
        link: { href: PAGE_HREF.how, label: 'So läuft’s' },
      },
      {
        title: 'Was wir bauen',
        body: 'Profile, ein Gateway, ein Verzeichnis, Club-Websites und eine App. Vor allem Rohre und Leitungen. Absichtlich unsexy.',
        link: { href: PAGE_HREF.build, label: 'Was wir bauen' },
      },
      {
        title: 'Stand',
        body: 'Was echt ist und was noch eine Folie. Spoiler: Noch nichts hat echte Nutzende, und wir sagen es, bevor du fragst.',
        link: { href: PAGE_HREF.status, label: 'Die ehrliche Liste' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'Warum · f-ck.co',
        description: 'Jede Plattform in der Sexarbeit ist das Geschäft von jemand anderem. Warum f-ck.co die baut, die den Leuten darin gehört.',
      },
      label: 'Warum',
      title: 'Ältestes Gewerbe. Älteste Maschen.',
      sub: 'Jede Plattform in dieser Branche spielt dasselbe Spiel: Du machst die Arbeit, ihnen gehört der Laden. Hier der Deal, wie er heute ist, und der, den wir stattdessen bauen.',
      next: { title: 'Schöne Rede. Und wie funktioniert das konkret?', link: { href: PAGE_HREF.how, label: 'So läuft’s' } },
    },
    how: {
      meta: {
        title: 'So läuft’s · f-ck.co',
        description: 'Vier Regeln, ein Profil, das mit dem eigenen Schlüssel unterschrieben wird, und Code, den alle lesen können. So funktioniert f-ck.co.',
      },
      label: 'So läuft’s',
      title: 'Vertrauen ist gut. Signaturen sind besser.',
      sub: 'Vier Regeln, ein unterschriebener Datensatz und Code, den alle lesen können. Nichts davon verlangt, dass du uns einfach glaubst. Genau darum geht’s.',
      next: { title: 'Na gut. Und was habt ihr wirklich gebaut?', link: { href: PAGE_HREF.build, label: 'Was wir bauen' } },
    },
    build: {
      meta: {
        title: 'Was wir bauen · f-ck.co',
        description: 'Der Profil-Datensatz, das Gateway, das Verzeichnis, Club-Websites und die App: was f-ck.co baut und wie weit jedes Teil ist.',
      },
      label: 'Was wir bauen',
      title: 'Rohre und Leitungen. Absichtlich unsexy.',
      sub: 'Für den Glamour sind andere zuständig. Wir machen Datensätze, Signaturen und Dinge, die um zwei Uhr nachts nicht umfallen. Nichts hier hat schon echte Nutzende; die Tags sagen genau, wie weit jedes Teil ist.',
      next: { title: 'Und wie viel davon ist echt?', link: { href: PAGE_HREF.status, label: 'Zum Stand' } },
    },
    status: {
      meta: {
        title: 'Stand · f-ck.co',
        description: 'Was bei f-ck.co gebaut ist, was im Test läuft und was nur ein Plan ist. Noch nichts ist mit echten Leuten live.',
      },
      label: 'Stand',
      title: 'Was echt ist, und was noch eine Folie.',
      sub: 'Die meisten Firmen verstecken diese Seite. Unsere steht im Menü. Noch nichts hier ist mit echten Leuten live: Es läuft auf Testdaten oder ist nicht gebaut.',
      next: { title: 'Noch Fragen? Gut so. Hatten alle.', link: { href: STRAIGHT_TALK.href, label: 'Zum Klartext' } },
    },
  },

  mission: {
    label: 'Das Problem',
    title: 'Du mietest dein eigenes Gesicht.',
    body: 'Bisher war jede Plattform in der Sexarbeit das Geschäft von jemand anderem. Ihr gehören dein Profil, deine Fotos, deine Bewertungen und deine Kundschaft. Sie erhöht die Preise, wann es ihr passt, und schaltet dich ab, sobald ein Zahlungsanbieter kalte Füsse kriegt. Wer an deinem Verdienst mitschneidet und bestimmt, wo du arbeiten darfst, hatte jahrhundertelang einen Namen. Heute heisst das AGB. Wir bauen das Gegenteil: gemeinsame Infrastruktur, zum Selbstkostenpreis, bei der dein Datensatz dir gehört und mitkommt, wenn du gehst.',
  },

  principles: {
    label: 'Die Regeln',
    title: 'Vier Regeln. Kein Kleingedrucktes.',
    items: [
      {
        title: 'Gehört denen, die drin sind.',
        body: 'Sexarbeitende, Betriebe und die Leute, die die Werkzeuge bauen, halten es zusammen. Keine Investoren von aussen, kein Exit, niemand, an den man dich verkaufen kann. Risikokapital hat für so einen Plan ein Wort. Es lautet «nein».',
        // TODO(owner): Rechtsform, Mitglieder, Stimmrechte. Gibt es noch nicht.
        status: 'coming',
        note: 'Rechtsform im Aufbau',
      },
      {
        title: 'Alles offen.',
        body: 'Der Code, das Profilformat und unsere Regeln werden veröffentlicht, damit alle sie prüfen, betreiben oder etwas Besseres daraus bauen können. Diese Branche ist berühmt für Diskretion. Unser Code kriegt keine.',
        status: 'coming',
        note: 'Lizenzen gewählt; erste Veröffentlichung kommt',
      },
      {
        title: 'Dein Profil gehört dir. Technisch, nicht nur gefühlt.',
        body: 'Ein Profil ist ein Datensatz, den du mit deinem eigenen Schlüssel unterschreibst. Du entscheidest, welche Clubs und Seiten es zeigen dürfen, und wie lange. Zurückziehen, und es ist von ihrer Seite weg. Kein Ticket, kein Rückhalteangebot, kein «Schade, dass du gehst».',
        status: 'testing',
        note: 'Gebaut, läuft auf Testdaten',
      },
      {
        title: 'Keine Provision.',
        body: 'Wir nehmen keinen Anteil an irgendwessen Verdienst, verkaufen keine Platzierung und keine Daten. Die Mitglieder tragen die Betriebskosten, zum Selbstkostenpreis. Wir scheissen aufs Geschäftsmodell, nicht auf dich. Profit ist der Fetisch von anderen.',
        // TODO(owner): Mitgliedermodell, wer was zahlt (nichts entschieden, nichts gebaut).
        status: 'coming',
        note: 'Mitgliedermodell nicht entschieden',
      },
    ],
  },

  build: {
    label: 'Die Teile',
    title: 'Sieben Teile. Kein einziger Marktplatz.',
    intro: 'Keine Buchungen, keine Zahlungen, kein Feed. Nur die Teile, die jede Plattform für sich behalten hat, zurückgegeben.',
    items: [
      {
        title: 'Der Profil-Datensatz',
        body: 'Ein Profil, das überallhin mitkommt, mit deinem eigenen Schlüssel unterschrieben: das European Independent Worker Profile, Master Record v2.5. Ein Name, den nur ein Normenausschuss lieben kann. Jedes Feld ist öffentlich, nur fürs Verzeichnis oder privat, und die persönlichsten starten privat.',
        status: 'testing',
        note: 'Versioniertes Schema im Einsatz; Docs zuerst veröffentlicht',
        link: { href: L.docs, label: 'Schema-Docs lesen (Englisch)' },
      },
      {
        title: 'Das Gateway',
        body: 'Hier baust du dein Profil und sagst ja oder nein, Betrieb für Betrieb. Kein Passwort, keine E-Mail-Adresse: ein Schlüssel auf deinem eigenen Gerät. Es unterschreibt nie etwas für dich, sonst wäre die ganze Sache mit der Zustimmung ja für den Arsch.',
        status: 'testing',
        note: 'Durchgetestet mit Testdaten',
      },
      {
        title: 'Das Verzeichnis',
        body: 'Ein öffentliches Verzeichnis, das nur zeigt, was Sexarbeitende freigegeben haben. Keine Buchungen, keine Zahlungen, keine Bewertungen. Es ist online, voller erfundener Testprofile, und bittet Suchmaschinen höflich, wegzuschauen.',
        status: 'testing',
        note: 'Online, nur mit Testprofilen',
      },
      {
        title: 'Club-Websites',
        body: 'Die eigene Website eines Clubs oder Bordells, gebaut aus den Profilen, die die Leute dort mit ihm teilen wollten. Zurückziehen, und du bist auch von der Website weg. Ausnahmsweise gewinnt mal nicht die Bank.',
        status: 'testing',
        note: 'Eine Pitch-Website, hinter einem Passwort',
      },
      {
        title: 'Die App',
        body: 'Eine iPhone-App baut schon ein Profil auf dem Gerät, kann aber noch nicht veröffentlichen. Sie kommt nicht in den App Store, wo Sex mehr Angst macht als Spielautomaten: zuerst im Web, das iPhone später über einen EU-Marktplatz. Die Arbeits-App für jeden Tag ist vorerst ein Entwurf. Noch kein Android.',
        status: 'testing',
        note: 'iPhone-Build auf Testgeräten; Arbeits-App ist ein Entwurf',
        link: { href: APP_PAGE.href, label: 'Zur App' },
      },
      {
        title: 'Nachrichten',
        body: 'Nachrichten zwischen einem Club und den Leuten, die dort arbeiten: nur Text, Telefonnummern und Links werden abgelehnt, nach 30 Tagen gelöscht. Chat mit der Kundschaft wartet, bis Blockieren, Melden und Limits sitzen, denn wir kennen das Internet. Übersetzten Chat gibt’s auch noch nicht.',
        status: 'testing',
        note: 'Nur Club und Sexarbeitende; Kundschaft: kommt',
      },
      {
        title: 'Eine Schreibhilfe auf dem Handy',
        body: 'Ronald ist eine kleine Schreibhilfe, die direkt auf dem Handy läuft. In der iPhone-App entwirft und poliert Ronald schon dein Profil. Übersetzungen ins Deutsche oder Französische gehen erst in die Cloud, wenn du genau gesehen hast, was rausgeht. Antwortvorschläge in deinem Stil kommen als Nächstes. Ronald schlägt vor. Ronald schickt nie.',
        status: 'testing',
        note: 'In der iPhone-App auf Testgeräten',
      },
    ],
  },

  app: {
    label: 'Die App',
    title: 'Die App, die du zwischen zwei Terminen wirklich öffnest.',
    body: 'Drei Fragen, ein Blick: Wo werde ich gezeigt, was wartet auf mich, wann arbeite ich. Vier Tabs und eine Blume, die das Ganze versteckt. Kein Feed, kein Algorithmus, kein verdammtes «Engagement».',
    status: 'preview',
    note: 'Ein Entwurf. Noch nichts zum Herunterladen.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'Zur App' },
  },

  code: {
    label: 'Der Datensatz',
    title: 'Zustimmung, die man prüfen kann, statt sie zu glauben.',
    body: 'Jedes Speichern wird mit dem eigenen Schlüssel der Person unterschrieben, die arbeitet. Jedes Ja zu einem Club oder einer Seite ist eine eigene unterschriebene Erklärung, mit Enddatum. Ein Verzeichnis, das die Signatur nicht prüfen kann, darf das Profil nicht zeigen. «Vertrau mir, passt schon» ist kein Datenformat.',
    file: 'test-worker.example.jsonc',
    caption: 'Aufbau aus dem v2.5-Schema und dem Signatur-Code des Gateways. Alle Werte sind erfunden; diese Person gibt es nicht.',
    // der Code bleibt, wie er ist (Englisch, wie im Schema)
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
    label: 'Eigentum',
    title: 'Niemand, an den man dich verkaufen kann.',
    body: 'Eine Firma kann man kaufen, und der nächsten Eigentümerschaft kann scheissegal sein, was aus dir wird, aus Sexarbeitenden oder aus allem ausser dem Exit. Also bauen wir keine. Eine Non-Profit, die ihren Mitgliedern gehört, kann man nicht hinter ihrem Rücken verscherbeln: Wer davon abhängt, entscheidet, was damit passiert. Das ist der ganze Trick, und es ist keiner.',
    // TODO(owner): Rechtsträger und Statuten. Hier veröffentlichen, sobald es sie gibt.
    note: {
      title: 'Der Rechtsträger ist im Aufbau.',
      body: 'Es gibt ihn noch nicht. Sobald es Statuten gibt, stehen sie hier, Wort für Wort.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Open Source',
    title: 'Lesen. Laufen lassen. Forken, bis der Arzt kommt.',
    body: 'Vertrauen verdient man in dieser Branche, indem man zeigt, was man tut, nicht mit einem Stockfoto von einem Händedruck. Die Software steht unter AGPL-3.0: betreiben, ändern, Geld dafür verlangen, alles erlaubt, aber wer eine geänderte Version betreibt, veröffentlicht die Änderungen. Niemand baut auf dem Rücken der Sexarbeitenden eine geschlossene Plattform. Das Profilschema steht unter Apache-2.0, damit jede Seite es ohne Nachfrage übernehmen kann. Die Docs stehen unter CC BY 4.0. Der Name ist nicht lizenziert: Forke, so viel du willst, aber nenn deins anders.',
    // TODO(owner): Contributor Agreement, Marke, Übertragung des Urheberrechts an die Non-Profit.
    note: {
      title: 'Lizenzen gewählt. Erste öffentliche Version: kommt.',
      body: 'Das Repository ist noch privat, also ist noch nichts öffentlich. Die Schema-Docs kommen zuerst. Bis dahin ist dieser Absatz ein Versprechen, und so solltest du ihn auch behandeln.',
      status: 'coming',
    },
  },

  status: {
    label: 'Die Liste',
    title: 'Jedes Teil, unretuschiert.',
    intro: '«Live» hiesse: Echte Leute nutzen es. Du wirst merken, dass das in der Spalte nie steht. Du würdest es sowieso rausfinden, also bitte.',
    columns: ['Was', 'Stand', 'Wo es steht'],
    rows: [
      { item: 'Profil-Datensatz (Master Record v2.5)', status: 'testing', detail: 'Schema-Versionen 2.2 bis 2.5 mit Migrationen; vom Gateway und vom Verzeichnis genutzt.' },
      { item: 'Unterschriebene Profile und unterschriebene Zustimmung', status: 'testing', detail: 'Ed25519 über kanonisches JSON; Verzeichnisse prüfen jede Signatur nach.' },
      { item: 'Zustimmung zurückziehen, Einträge, die ablaufen', status: 'testing', detail: 'Zurückziehen nimmt das Profil sofort runter; ein Club-Eintrag endet nach höchstens 90 Tagen, ausser es wird neu unterschrieben.' },
      { item: 'Notfall-Code zum Sperren', status: 'testing', detail: 'Von jedem Gerät aus eingetippt, nimmt er das Profil überall offline.' },
      { item: 'Meldungen ohne Konto', status: 'testing', detail: 'Keine IP-Adresse, kein Browser gespeichert; Meldungen nach 90 Tagen gelöscht.' },
      { item: 'Öffentliches Verzeichnis', status: 'testing', detail: 'Online mit 18 erfundenen Testprofilen. Nur auf Englisch. Keine Bewertungen, keine Buchungen.' },
      { item: 'Club-Websites', status: 'testing', detail: 'Aus einer Codebasis gebaut; eine Pitch-Website gibt es, mit Passwort.' },
      { item: 'Nachrichten zwischen Club und Sexarbeitenden', status: 'testing', detail: 'Nur Text, Kontaktdaten abgelehnt, nach 30 Tagen gelöscht. Nicht Ende-zu-Ende-verschlüsselt.' },
      { item: 'iPhone-App', status: 'testing', detail: 'Baut ein Profil auf dem Gerät. Kann noch nicht veröffentlichen. Kommt nicht in den App Store: stattdessen ein EU-Marktplatz und das Web.' },
      { item: 'Android-App', status: 'coming', detail: 'Nicht angefangen.' },
      { item: 'Chat mit der Kundschaft, übersetzt oder nicht', status: 'coming', detail: 'Nicht gebaut. Wartet auf Blockieren, Melden und Limits.' },
      { item: 'Schreibhilfe auf dem Gerät (Ronald)', status: 'testing', detail: 'In der iPhone-App: Profiltexte auf dem Handy, Übersetzung in der Cloud nur nach Zustimmung. Antwortvorschläge: kommen.' },
      { item: 'Die Arbeits-App für jeden Tag', status: 'preview', detail: 'Entworfen, nicht gebaut: Heute, Nachrichten, Plan, Profil und ein Versteck-Knopf. Zuerst im Web, dann iPhone.' },
      { item: 'Identitäts- und Alterschecks durch die Plattform', status: 'coming', detail: 'Nicht gebaut. Darum nennen wir niemanden «verifiziert».' },
      { item: 'Open-Source-Veröffentlichung', status: 'coming', detail: 'Lizenzen gewählt: Code AGPL-3.0, Schema Apache-2.0, Docs CC BY 4.0. Das Repository ist noch privat; die Schema-Docs kommen zuerst.' },
      { item: 'Non-Profit-Rechtsträger und Statuten', status: 'coming', detail: 'Im Aufbau.' },
      { item: 'Mitgliedschaft: wer die Betriebskosten zahlt', status: 'coming', detail: 'Nicht entschieden.' },
    ],
  },

  closing: {
    title: 'Gebaut für Sexarbeit, von Leuten, die das Wort aussprechen können.',
    sub: 'Du arbeitest darin? Führst einen Club oder ein Bordell? Schreibst Code und willst, dass er ausnahmsweise mal etwas bedeutet? Melde dich.',
    // TODO(owner): Kontaktadresse. Gibt es noch keine, darum ist der Knopf ohne Ziel.
    contact: { label: 'Kontakt: kommt', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Zum Klartext' },
  },

  footer: {
    line: 'Eine Tech-Non-Profit im Aufbau.',
    columns: [
      { title: 'Firma', links: [...PAGES, OPEN_BOOKS] },
      { title: 'Mehr', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: L.directory, label: 'Verzeichnis' }] },
    ],
    fine: 'Keine Investoren. Keine Provision. Kein Bullshit über beides.',
    legal: '© 2026 Matthew Herren, treuhänderisch, bis es die Non-Profit gibt. Code AGPL-3.0 · Schema Apache-2.0 · Docs CC BY 4.0',
  },
};
