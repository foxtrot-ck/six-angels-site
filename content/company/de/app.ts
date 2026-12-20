// Die Arbeits-App (/company/de/app): ein Entwurf, nichts zum Herunterladen. Neu geschrieben aus
// content/company-app.ts; Wahrheitsregel und Geschlechtsneutralität wie in ./company.ts.
import type { CompanyAppContent } from '@/content/company-app';
import { pageLinks } from '../links';
import { SCREENS } from './company';

const L = pageLinks('de');

export const APP: CompanyAppContent = {
  meta: {
    title: 'Die App · f-ck.co',
    description: 'Die Arbeits-App, die f-ck.co entwirft: wo du gezeigt wirst, was auf deine Antwort wartet, wann du arbeitest, und ein Knopf, der alles versteckt. Ein Entwurf, kein Download.',
  },

  hero: {
    label: 'Die Arbeits-App',
    status: 'preview',
    title: 'Dein ganzer Job, in einer Hand.',
    sub: 'Eine App fürs Handy für die drei Dinge, die du zwischen zwei Terminen wissen musst: wo du gezeigt wirst, was auf deine Antwort wartet und wann du arbeitest. Kein Feed. Kein Algorithmus. Kein Mittelsmensch, der entscheidet, was du siehst.',
    notice: 'Das ist ein Entwurf, keine App, die du bekommen kannst. Nichts zum Herunterladen, kein Store-Eintrag, keine Beta. Wer dir eine anbietet, erzählt Scheisse.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.schedule],
    primary: { href: '#tabs', label: 'Durchklicken' },
    secondary: { href: '#phasing', label: 'Was wann gebaut wird' },
  },

  tabs: {
    label: 'Vier Tabs und eine Panikblume',
    title: 'Vier Tabs und eine Panikblume.',
    intro: 'Einstellungen und Sicherheit liegen hinter einem Zahnrad, nicht in einem Tab. Ein Tab namens «Sicherheit» würde allen, die dir über die Schulter schauen, sofort verraten, was diese App ist.',
    items: [
      {
        id: 'today',
        name: 'Heute',
        title: 'Jede Benachrichtigung landet hier.',
        body: 'Zuerst die Schicht heute Abend. Dann alles, was auf dich wartet: ein Club, der dich zeigen will, eine Schicht zum Bestätigen, ein Eintrag, der bald ausläuft. Ein Tipp zum Annehmen, ein Tipp für «Ich kann nicht».',
        screen: SCREENS.today,
        phase: 'v1 · Web',
      },
      {
        id: 'messages',
        name: 'Nachrichten',
        title: 'Schreiben dürfen nur die, mit denen du arbeitest.',
        body: 'Verläufe mit deinen Clubs und dem Verzeichnis. Die Kundschaft kann dir nicht schreiben, nicht in v1. Und unten steht, was die meisten Apps verstecken: Nachrichten bleiben 30 Tage und sind nicht Ende-zu-Ende-verschlüsselt.',
        screen: SCREENS.messages,
        phase: 'v1 · Web',
      },
      {
        id: 'chat',
        name: 'Chat',
        title: 'Zeiten werden per Knopf abgemacht, nicht im Text.',
        body: 'Eine neue Schichtzeit kommt als Karte mit «Bestätigen» und «Alte Zeit behalten», damit niemand behaupten kann, du hättest irgendwo im Verlauf «neun» gesagt. Schnellantworten erledigen das Langweilige. Das Deutsch eines Clubs übersetzen kommt später, in der nativen App, mit deiner Zustimmung pro Verlauf.',
        screen: SCREENS.chat,
        phase: 'v1 · Web, Übersetzung v2',
      },
      {
        id: 'schedule',
        name: 'Plan',
        title: 'Jeder Betrieb, eine Woche.',
        body: 'Schichten in allen Clubs in einer Liste, freie Zeit, die neue Anfragen blockt, und deine üblichen Zeiten. «Jetzt verfügbar» schaltet sich nach zwei Stunden selbst aus, weil niemand ewig als frei angepriesen werden sollte. Dieser Schalter wartet auf einen Entscheid der Eigentümerschaft.',
        screen: SCREENS.schedule,
        phase: 'v1 · Web, «Jetzt verfügbar» v2',
      },
      {
        id: 'profile',
        name: 'Profil',
        title: 'Dein Profil, so wie die Kundschaft es sieht.',
        body: 'Ein Schalter «Ansehen als»: öffentlich, verifizierter Besuch, nur ich. Änderungen sammeln sich und gehen zusammen raus, mit einer Unterschrift: Unterschreiben & veröffentlichen. Niemand sonst kann dich veröffentlichen.',
        screen: SCREENS.profile,
        phase: 'v1 · Web',
      },
      {
        id: 'where-shown',
        name: 'Wo ich gezeigt werde',
        title: 'Jeder Schalter ist deine Unterschrift.',
        body: 'Jeder Ort, der dich zeigt, jeweils mit dem Enddatum, das du unterschrieben hast. Schalter umlegen, und diese Seite muss dich sofort runternehmen. Ganz unten: wischen, um mich überall zu verstecken.',
        screen: SCREENS.whereShown,
        phase: 'v1 · Web',
      },
    ],
  },

  hide: {
    label: 'Die Blume',
    title: 'Ein Tipp, und es ist ein Blumenladen.',
    body: 'Die Blume neben der Tab-Leiste versteckt die ganze App hinter einem harmlosen Bildschirm, sofort. Die Club-Websites haben das schon: Ein Tipp, und die Seite wird zu einem erfundenen Blumenladen. In die App kommt das mit v1. Weil das Problem manchmal einfach die Person ist, die hinter dir steht.',
    status: 'coming',
    note: 'Auf den Club-Websites gebaut; kommt in die App',
  },

  never: {
    label: 'Was sie nie tun wird',
    title: 'Vier Dinge, die diese App nie tut. Nie.',
    items: [
      { title: 'Keine Buchungen.', body: 'Schichten machst du mit den Betrieben ab. Die Kundschaft bucht dich nicht über eine App, die sich als dein Management aufspielt.' },
      { title: 'Keine Zahlungen.', body: 'Keine Anzahlungen, keine Kasse, kein Wallet. Zahlungsanbieter hassen diese Branche sowieso; wir geben ihnen nicht auch noch die Schlüssel.' },
      { title: 'Keine Provision.', body: 'Nicht auf deine Schichten, nicht auf deine Preise, auf gar nichts. Preise kommen nur von dem, was du eingetippt hast.' },
      { title: 'Keine Bewertungen.', body: 'Niemand gibt dir drei Sterne. Du bist kein Uber.' },
    ],
  },

  phasing: {
    label: 'Reihenfolge',
    title: 'Was gebaut wird, und in welcher Reihenfolge.',
    intro: 'Zuerst das Web, weil das rausgeht, ohne Apple zu fragen. Dann eine native iPhone-App. Dann die Dinge, die juristischen Rat oder einen Entscheid der Eigentümerschaft brauchen, bevor irgendwer eine Zeile schreibt.',
    columns: ['Wann', 'Was', 'Was dahintersteckt'],
    rows: [
      { phase: 'v1 · Web', feature: 'Heute und «Wartet auf dich»', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Nachrichten mit Betrieben: stummschalten, melden, nur lesen nach dem Austritt', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Plan: Schichten in allen Betrieben, bestätigen, verschieben, absagen, wöchentlich wiederholen', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Wo ich gezeigt werde: freigeben, verlängern, gehen, Enddaten, Anfragen von Clubs', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Profil: ansehen als, bearbeiten, unterschreiben & veröffentlichen, übliche Zeiten', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Sicherheit: Benachrichtigungen ohne Inhalt, Ruhezeiten, Notfall-Code, überall abmelden, Export, Löschen', backend: 'Backend gebaut, im Test', status: 'testing' },
      { phase: 'v1 · Web', feature: 'Der Blumen-Knopf in der App', backend: 'Auf den Club-Websites gebaut; zu übernehmen', status: 'coming' },
      { phase: 'v1 · Web', feature: 'Mit einem Wisch überall verstecken', backend: 'Neu', status: 'coming' },
      { phase: 'v1 · Web', feature: 'Freie Zeit, die Anfragen blockt; Schnellantworten', backend: 'Neu', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Sperre mit Face ID, verschwommen im App-Wechsler, Widgets ohne Namen', backend: 'Neu, nativ', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Übersetzung von Nachrichten, mit Zustimmung pro Verlauf', backend: 'Neu; Profilübersetzung gibt es schon', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '«Jetzt verfügbar», das sich nach zwei Stunden selbst ausschaltet', backend: 'Neu; Entscheid der Eigentümerschaft', status: 'coming' },
      { phase: 'Später', feature: 'Antwortvorschläge in deinem Stil, eine Kalenderhilfe; schlägt vor, schickt nie', backend: 'Teilweise in der iPhone-App (Ronald)', status: 'coming' },
      { phase: 'Später', feature: 'Touren, ein Sicherheits-Check-in mit Timer, ein Einnahmen-Tagebuch auf dem Handy, Nachrichten von der Kundschaft, Android', backend: 'Entscheide der Eigentümerschaft und rechtliche Fragen', status: 'coming' },
    ],
    footnote: 'Die iPhone-App, die es heute gibt, baut ein Profil auf dem Gerät, mit Ronald, kann aber noch nicht veröffentlichen. Vor all diesen Tabs braucht sie ein unterschriebenes Speichern.',
  },

  openSource: {
    label: 'Open Source',
    title: 'Veröffentlicht wie der Rest.',
    body: 'Die App steht unter AGPL-3.0 wie die übrige Software, also kann jede Person prüfen, was sie verschickt, was sie speichert und was diese Blume wirklich tut. «Vertrau uns» ist kein Sicherheitskonzept. Und in den App Store kommt sie auch nicht: zuerst das Web, das iPhone später über einen EU-Marktplatz, wo niemand in Cupertino ein Veto hat oder mitkassiert.',
    status: 'coming',
    note: 'AGPL-3.0; Code noch nicht öffentlich',
  },

  closing: {
    title: 'Mitreden, bevor sie fertig ist?',
    sub: 'Du arbeitest darin und hast eine Meinung dazu, was dein Handy für dich tun sollte? Her damit. Kontaktadresse: kommt.',
    links: [
      { href: L.home, label: 'Zurück zu f-ck.co' },
      { href: L.straightTalk, label: 'Zum Klartext' },
    ],
  },
};
