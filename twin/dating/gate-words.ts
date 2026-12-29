// The dating flavour's welcome screen (twin/README.md), in place of components/club-site/intro/gate-words.ts. Complete, not laid over
// the site's: these words are in the browser's code, and the site's own must not come with them.
import type { ClubLanguage } from '@/lib/club-site/config';

type Words = Record<'label' | 'question' | 'rule' | 'invented' | 'enter' | 'leave' | 'skip' | 'language', string>;

export const GATE: Record<ClubLanguage, Words> = {
  en: { label: 'Welcome', question: 'Ready to meet someone?', rule: 'Ufer is a small dating app around Lake Zurich. Everything in this preview is invented, so nobody can stand you up.', invented: 'I understand that the profile here is invented and its photos are AI-generated.', enter: 'Come in', leave: 'Leave', skip: 'Skip', language: 'Language' },
  de: { label: 'Willkommen', question: 'Lust, jemanden kennenzulernen?', rule: 'Ufer ist eine kleine Dating-App rund um den Zürichsee. In dieser Vorschau ist alles erfunden, also versetzt dich auch niemand.', invented: 'Ich habe verstanden: Das Profil hier ist erfunden, seine Fotos sind KI-generiert.', enter: 'Hereinkommen', leave: 'Gehen', skip: 'Überspringen', language: 'Sprache' },
  fr: { label: 'Bienvenue', question: 'Envie de rencontrer quelqu’un ?', rule: 'Ufer est une petite app de rencontre autour du lac de Zurich. Dans cet aperçu, tout est inventé : personne ne peut te poser un lapin.', invented: 'J’ai compris : le profil ici est inventé et ses photos sont générées par IA.', enter: 'Entrer', leave: 'Partir', skip: 'Passer', language: 'Langue' },
  it: { label: 'Benvenuto', question: 'Ti va di conoscere qualcuno?', rule: 'Ufer è una piccola app di incontri intorno al lago di Zurigo. In questa anteprima è tutto inventato, quindi nessuno può darti buca.', invented: 'Ho capito: il profilo qui è inventato e le sue foto sono generate con IA.', enter: 'Entra', leave: 'Esci', skip: 'Salta', language: 'Lingua' },
};
