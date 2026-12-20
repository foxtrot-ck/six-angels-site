// Klartext (/company/de/straight-talk): die unangenehmen Fragen zu f-ck.co selbst, beantwortet. Neu geschrieben aus
// content/company-straight-talk.ts; Wahrheitsregel und Geschlechtsneutralität wie in ./company.ts.
import type { StraightTalkContent } from '@/content/company-straight-talk';
import { pageLinks } from '../links';

const L = pageLinks('de');

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Klartext · f-ck.co',
    description: 'Wem f-ck.co gehört, wer es bezahlt, was es mit deinen Daten macht, was es nicht sehen kann und was noch nicht gebaut ist.',
  },
  hero: {
    label: 'Klartext',
    title: 'Die unangenehmen Fragen. Beantwortet, bevor du fragst.',
    intro: 'Alles, was mit Sexarbeit zu tun hat, schuldet dir klare Antworten: Wem gehört es, wer zahlt, was weiss es über dich, und was passiert, wenn es pleitegeht. Hier sind unsere. Wo die ehrliche Antwort «noch nicht entschieden» lautet, steht genau das. Immer noch mehr, als dir die meisten Plattformen sagen.',
    back: { href: L.home, label: 'Zurück zu f-ck.co' },
  },
  indexLabel: 'Auf dieser Seite',
  sections: [
    {
      id: 'who-owns-this',
      title: 'Wem gehört das?',
      short: 'Noch nicht denen, denen es gehören soll.',
      // TODO(owner): Rechtsträger (Form, Sitz, Gründung), wer Mitglied ist, wie abgestimmt wird, ab wann.
      paragraphs: [
        'Heute liegt das Urheberrecht bei Matthew Herren, treuhänderisch für die Non-Profit, bis es sie gibt, und dann wird es übertragen. Diese Non-Profit, mit Sexarbeitenden, Clubs und den Leuten, die die Werkzeuge bauen, als Mitgliedern, ist noch nicht gegründet.',
        'Wer Mitglied ist, wie abgestimmt wird und ab wann: nicht entschieden. Das sagen wir lieber, als dir ein hübsches Organigramm von etwas zu malen, das es nicht gibt.',
        'Der Plan hat keine Investoren von aussen und keinen Exit. Wenn es Statuten gibt, werden sie vollständig veröffentlicht, bevor wir irgendwen bitten, ihnen zu trauen.',
      ],
    },
    {
      id: 'who-pays',
      title: 'Wer bezahlt das?',
      short: 'Noch niemand. Was trotzdem schon feststeht.',
      // TODO(owner): Mitgliedermodell und allfällige Gebühren (nichts entschieden, nichts gebaut).
      paragraphs: [
        'Im Moment zahlt niemand etwas, weil es noch niemand wirklich nutzen kann. Wie die Betriebskosten gedeckt werden, ist nicht entschieden. Die Idee: Die Mitglieder tragen sie, zum Selbstkostenpreis.',
        'Entschieden ist, wofür wir kein Geld nehmen. Klingt nach einem Scheissgeschäftsmodell? Gut. Es soll auch keins sein.',
      ],
      list: {
        items: [
          { text: 'Keine Provision auf irgendwessen Verdienst. Kein Prozentsatz, keine «Servicegebühr».' },
          { text: 'Keine bezahlte Platzierung. Niemand kauft sich an die Spitze einer Liste.' },
          { text: 'Kein Verkauf, keine Vermietung von Daten. An niemanden. Für nichts.' },
          { text: 'Ein Mitgliedermodell, das die Betriebskosten deckt.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: 'Was macht ihr mit meinen Daten?',
      short: 'So wenig, wie die Arbeit braucht.',
      paragraphs: [
        'Dein Profil ist ein Datensatz, den du mit deinem eigenen Schlüssel unterschreibst. Das Gateway hat den ganzen Datensatz und gibt einem Verzeichnis nur die öffentliche Fassung, und nur den Verzeichnissen, zu denen du ja gesagt hast. Sag wieder nein, und sie bekommen die Anweisung, dich zu löschen, sofort.',
      ],
      list: {
        items: [
          { text: 'Jedes Feld hat eine Einstellung: öffentlich, nur fürs Verzeichnis oder privat. Die persönlichsten starten privat.' },
          { text: 'Fotos werden neu kodiert, ohne Metadaten, und unter zufälligen Namen gespeichert. Nie unter deinem.' },
          { text: 'Du kannst alles in einer Datei herunterladen, wann immer du willst.' },
          { text: 'Löschen heisst löschen. Verzeichnisse müssen alles entfernen, Fotos und Nachrichten verschwinden, und wir behalten nur eine Notiz, dass es mal ein Profil gab.' },
          { text: 'Melden geht ohne Konto. Wir speichern weder IP-Adresse noch Browser der meldenden Person, und Meldungen werden nach 90 Tagen gelöscht.' },
          { text: 'Keine Bewertungen von Menschen. Mit Absicht. Was die Kundschaft von deinem Körper hält, ist ihr Problem, nicht dein Profil.' },
        ],
      },
      after: ['Das alles ist gebaut und mit Testdaten geprüft. Ein echtes Profil hat es noch nie getragen.'],
    },
    {
      id: 'what-we-cannot-see',
      title: 'Was könnt ihr nicht sehen?',
      short: 'Weniger, als du denkst. Und was wir sehen.',
      paragraphs: [
        'Dein Schlüssel lebt auf deinem Gerät. Das Gateway unterschreibt nie etwas für dich, also kann es deine Zustimmung nicht fälschen, auch wenn uns jemand Druck macht. Wiederherstellungsdateien und Passkeys sind so versiegelt, dass das Gateway sie nicht öffnen kann. Und wenn jemand etwas meldet, wissen wir nicht, wer.',
        'Jetzt der Teil, den die meisten Plattformen auslassen. Wir sehen alles, was du ins Gateway tippst, weil es das speichern muss, um es auszuliefern. Nachrichten sind nicht Ende-zu-Ende-verschlüsselt: Sie liegen lesbar auf dem Server und werden nach 30 Tagen gelöscht. Schreib darin nichts, was du nicht auch sagen würdest, wenn die Clubleitung hinter dir steht.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: 'Was passiert, wenn ihr verschwindet?',
      short: 'Die ehrliche Version, und die ist noch nicht toll.',
      // TODO(owner): was die Statuten zur Auflösung sagen: Server, Daten, Code, wer das Schema erbt.
      paragraphs: [
        'Startups gehen ständig verdammt nochmal ein, meistens mit deinen Daten in irgendeiner Schublade. So stehen wir da: Du behältst deinen Schlüssel und einen Export deines Datensatzes in einer Datei, und der Datensatz folgt einem dokumentierten, versionierten Format.',
        'Die Lizenzen sind schon gewählt: Der Code steht unter AGPL-3.0, das Schema unter Apache-2.0, also darf es übernehmen und betreiben, wer will. Aber solange Format und Code nicht wirklich veröffentlicht sind, könnte niemand sonst so einfach betreiben, was wir betreiben. Genau darum kommt das Veröffentlichen zuerst und nicht «irgendwann». Was mit Servern und Daten passiert, wenn die Non-Profit aufgelöst wird, gehört in die Statuten, und die gibt es noch nicht.',
      ],
    },
    {
      id: 'not-built-yet',
      title: 'Was ist noch nicht gebaut?',
      short: 'Einiges. Hier ist die Liste.',
      paragraphs: ['Lieber liest du es hier, als es mittendrin herauszufinden. Alles unten ist ein Plan, kein Produkt.'],
      list: {
        items: [
          { text: 'Die Open-Source-Veröffentlichung. Die Lizenzen stehen fest (Code AGPL-3.0, Schema Apache-2.0, Docs CC BY 4.0); der Code ist nur noch nicht draussen.', status: 'coming' },
          // TODO(owner): Rechtsträger und Statuten.
          { text: 'Die Non-Profit selbst, und ihre Statuten.', status: 'coming' },
          { text: 'Das Mitgliedermodell, und wer die Betriebskosten zahlt.', status: 'coming' },
          { text: 'Die iPhone-App im Ernst, und Android. Die iPhone-App läuft auf Testgeräten und kann noch nicht veröffentlichen. Nicht im App Store: zuerst das Web, das iPhone später über einen EU-Marktplatz.', status: 'coming' },
          { text: 'Chat mit der Kundschaft, übersetzt oder nicht.', status: 'coming' },
          { text: 'Antwortvorschläge von der Schreibhilfe. Der Profiltexter läuft schon auf dem Handy, auf Testgeräten.', status: 'coming' },
          { text: 'Die Arbeits-App für jeden Tag. Bisher ein Entwurf; die Web-Version kommt zuerst.', status: 'coming' },
          { text: 'Identitäts- und Alterschecks durch die Plattform. Solange es die nicht gibt, heisst hier niemand «verifiziert».', status: 'coming' },
          { text: 'Ein Start mit echten Profilen. Heute läuft das Verzeichnis mit erfundenen Testprofilen.', status: 'coming' },
          // TODO(owner): eine Kontaktadresse.
          { text: 'Eine Kontaktadresse. Ja, die Ironie ist uns aufgefallen.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: 'Was werdet ihr nie tun?',
      short: 'Das, was wir schriftlich geben würden.',
      // TODO(owner): jede Zeile als Verpflichtung bestätigen und in die Statuten schreiben.
      paragraphs: ['Manches davon macht die Software schon unmöglich. Der Rest kommt in die Statuten, sobald es Statuten gibt.'],
      list: {
        items: [
          { text: 'Mitschneiden an dem, was irgendwer verdient.' },
          { text: 'Platzierung verkaufen, Daten verkaufen, dich verkaufen.' },
          { text: 'In deinem Namen unterschreiben. Die Software lässt uns nicht.' },
          { text: 'Ein Profil auf einer Seite zeigen, zu der die Person nicht ja gesagt hat.' },
          { text: 'Menschen mit Sternen bewerten.' },
          { text: 'Jemanden «verifiziert» nennen, den wir nicht verifiziert haben.' },
          { text: 'So tun, als wäre etwas fertig, wenn es das nicht ist. Siehe Liste oben.' },
          { text: 'Uns dafür entschuldigen, was das hier ist. Es ist Sexarbeit. Sie zahlt die Miete. Sie verdient anständige Software.' },
        ],
      },
    },
  ],
  end: {
    title: 'Frage vergessen?',
    body: 'Frag uns. Sobald es eine Adresse gibt, an die man fragen kann.',
    links: [
      { href: L.home, label: 'Zurück zu f-ck.co' },
      { href: L.directory, label: 'Zum Verzeichnis' },
    ],
  },
};
