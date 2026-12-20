// Offene Bücher (/company/de/open): jede Zahl, die die Organisation hat. Neu geschrieben aus content/company-open.ts;
// Wahrheitsregel dort (eine Zahl nur, wenn der Owner sie gegeben hat), Neutralität wie in ./company.ts. Beträge stehen
// wie im Englischen.
import type { OpenContent } from '@/content/company-open';
import { pageLinks } from '../links';

const L = pageLinks('de');

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Offene Bücher · f-ck.co',
      description: 'Jede Zahl, die f-ck.co hat: Einnahmen, Löhne, Investoren, Kosten. Fast alle sind null, und alle sind öffentlich.',
    },
    label: 'Offene Bücher',
    title: 'Unsere Bücher sind offen. Leer sind sie auch.',
    sub: 'Die meisten Firmen legen ihre Zahlen offen, sobald sie gut aussehen. Unsere stehen alle auf null, also ist jetzt der perfekte Moment, damit anzufangen. Was wir einnehmen, ausgeben oder uns selbst zahlen, kommt auf diese Seite.',
    next: { title: 'Lauter Nullen überzeugen dich nicht? Dann stell die unangenehmen Fragen.', link: { href: L.straightTalk, label: 'Zum Klartext' } },
  },

  ledger: {
    label: 'Das Kassenbuch',
    title: 'Jede Zahl, die wir haben.',
    intro: 'Stand Dezember 2026. Ist schnell gelesen.',
    columns: ['Was', 'Wie viel', 'Die Geschichte dazu'],
    rows: [
      { item: 'Einnahmen', amount: 'CHF 0', note: 'Noch gibt es nichts zu kaufen, also wurde auch nichts verkauft.' },
      { item: 'Unser Anteil an irgendwessen Verdienst', amount: 'CHF 0', note: 'Das ist kein Zwischenstand. Das ist eine Regel, und die bleibt bei null.' },
      { item: 'Investoren', amount: '0', note: 'Niemandem gehört ein Stück, also wartet auch niemand auf einen Exit.' },
      // TODO(owner): bestätigen, dass noch niemand für die Arbeit daran bezahlt wird.
      { item: 'Ausbezahlte Löhne', amount: 'CHF 0', note: 'Noch wird niemand für die Arbeit daran bezahlt. Sobald sich das ändert, steht die Zahl zuerst hier.' },
      { item: 'Leute, die es wirklich nutzen', amount: '0', note: 'Nur Testdaten. Die Details stehen auf der Seite «Stand».' },
      // TODO(owner): die echten Monatskosten (Hosting, Domains, Tools) und wer sie zahlt.
      { item: 'Betriebskosten', status: 'coming', note: 'Hosting, Domains und Tools, vorerst privat bezahlt. Der Monatsbetrag kommt hierher.' },
      { item: 'Geld auf der Bank', amount: 'Keine Bank', note: 'Es gibt noch keine juristische Person, also auch kein Konto, auf dem Geld liegen könnte.' },
    ],
    credit: 'Idee mit Respekt geklaut bei Buffer und Cal.com, die ihre Bücher zuerst geöffnet haben.',
  },

  later: {
    label: 'Sobald es Geld gibt',
    title: 'Was hier landet, sobald es existiert.',
    intro: 'Davon läuft noch nichts, weil es nichts zu zählen gibt. Das sind die Versprechen; nagel uns darauf fest.',
    items: [
      {
        title: 'Jeder Franken rein.',
        body: 'Mitgliederbeiträge, Fördergelder, Spenden: wie viel und aus welcher Art Quelle. Summen nach Art, nie eine Liste, wer gezahlt hat.',
        status: 'coming',
      },
      {
        title: 'Jeder Franken raus.',
        body: 'Hosting, Rechtsberatung, Löhne, alles, Monat für Monat. Kaufen wir einen Pingpongtisch, siehst du den Pingpongtisch.',
        status: 'coming',
      },
      {
        // TODO(owner): die Lohnformel selbst. Nichts ist entschieden.
        title: 'Lohn nach Formel.',
        body: 'Eine öffentliche Formel bestimmt, was jede Rolle verdient, und die Ergebnisse werden veröffentlicht. Keine Sonderdeals. Namen stehen nur da, wenn die Person ihren dort haben will: Wer Software für Sexarbeit baut, soll dafür nicht mit der eigenen Privatsphäre bezahlen.',
        status: 'coming',
        note: 'Formel nicht entschieden',
      },
      {
        title: 'Die Statuten und die Abstimmungen.',
        body: 'Wer eine Stimme hat, worüber abgestimmt wurde und wie es ausging. Wortwörtlich, keine Pressemitteilung.',
        status: 'coming',
        note: 'Wartet auf die Non-Profit',
      },
    ],
  },

  line: {
    label: 'Die Grenze',
    title: 'Offen über uns. Dicht über dich.',
    body: 'Transparenz gilt für die Organisation, nicht für die Leute, die sie nutzen. Nichts über Sexarbeitende oder Betriebe kommt je auf diese Seite: keine Namen, keine Verdienste, keine Zahlen, die so klein sind, dass man damit auf jemanden zeigen könnte. Wir waschen unsere schmutzige Wäsche öffentlich. Deine nicht.',
  },
};
