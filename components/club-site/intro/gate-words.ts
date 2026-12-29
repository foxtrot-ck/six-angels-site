// The words of the entry screen's gate (club-intro.tsx), in a module of their own: they are in the browser's code.
import { asWritten } from '@/lib/club-site/as-written';
import type { ClubLanguage } from '@/lib/club-site/config';

export const GATE: Record<ClubLanguage, { label: string; question: string; rule: string; invented: string; enter: string; leave: string; skip: string; language: string }> = asWritten({
  en: { label: 'Entry', question: 'Are you 18 or older?', rule: 'This site is for adults. Enter only if you are 18 or older.', invented: 'I understand that the profiles here are invented examples and the pictures are AI-generated.', enter: 'Enter', leave: 'Leave', skip: 'Skip', language: 'Language' },
  de: { label: 'Eingang', question: 'Bist du 18 oder älter?', rule: 'Diese Website ist für Erwachsene. Eintritt nur ab 18 Jahren.', invented: 'Ich habe verstanden: Die Profile hier sind erfundene Beispiele, die Bilder sind KI-generiert.', enter: 'Eintreten', leave: 'Gehen', skip: 'Überspringen', language: 'Sprache' },
  fr: { label: 'Entrée', question: 'As-tu 18 ans ou plus ?', rule: 'Ce site est réservé aux adultes. Entre seulement si tu as 18 ans ou plus.', invented: 'J’ai compris : les profils ici sont des exemples inventés et les images sont générées par IA.', enter: 'Entrer', leave: 'Partir', skip: 'Passer', language: 'Langue' },
  it: { label: 'Ingresso', question: 'Hai 18 anni o più?', rule: 'Questo sito è per adulti. Entra solo se hai almeno 18 anni.', invented: 'Ho capito: i profili qui sono esempi inventati e le immagini sono generate con IA.', enter: 'Entra', leave: 'Esci', skip: 'Salta', language: 'Lingua' },
});
