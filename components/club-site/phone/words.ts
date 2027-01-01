// The phone profile's own labels (components/club-site/phone), in the club's four languages. Her words come from her
// profile and the page's shared words from evening/words.ts; these are only what the two phone layouts add. Swiss
// conventions, no ß. TODO(owner): have a native speaker review fr and it.

import { asWritten } from '@/lib/club-site/as-written';
import type { PhoneChoice } from '@/lib/club-site/phone-layout';
import type { EdgeLabels } from './edge-switch';

export interface PhoneWords {
  /** the five content blocks, in order */
  sections: { about: string; offers: string; limits: string; visit: string; house: string };
  herPage: string;
  openPage: string;
  closePage: string;
  grab: string;
  sectionsNav: string;
  looks: string;
  prevLook: string;
  nextLook: string;
  tabs: { nav: string; profile: string; write: string };
  /** the pitch's switch between the phone layouts, in the menu (layout-switch.tsx) */
  layouts: { label: string; names: Record<PhoneChoice, string> };
  /** the slow zoom's switch, in the menu (zoom-switch.tsx) */
  zoom: { label: string; on: string; off: string };
  /** the six shapes of the sheet's top edge, in the menu (edge-switch.tsx) */
  edge: EdgeLabels;
  see: (name: string) => string;
  cost: { title: string; sub: string; note: string };
  write: string;
  album: (n: number) => string;
  offersNote: string;
  limitsNote: string;
  /** true of every visit, said under her own limits */
  always: string[];
  /** one short line under each practical question, in the order of the questions (evening/words.ts) */
  questionShort: string[];
  back: string;
  rosterTitle: string;
}

const en: PhoneWords = {
  sections: { about: 'About', offers: 'Offers', limits: 'Limits', visit: 'Visit', house: 'Venue' },
  herPage: 'Her page',
  openPage: 'Open her page',
  closePage: 'Close her page',
  grab: 'Open or close her page',
  sectionsNav: 'Sections',
  looks: 'Her looks',
  prevLook: 'Previous look',
  nextLook: 'Next look',
  tabs: { nav: 'Her page', profile: 'Profile', write: 'Write' },
  layouts: { label: 'Profile', names: { sheet: 'Sheet', flat: 'Flat', raised: 'Raised' } },
  zoom: { label: 'Slow zoom', on: 'On', off: 'Off' },
  edge: { label: 'Sheet top', names: { round: 'Round', arch: 'Arch', tab: 'Tab', curtain: 'Curtain', square: 'Square', morph: 'Morph' } },
  see: name => `See ${name}`,
  cost: { title: 'Her prices', sub: 'Agreed before the visit', note: 'She sets them herself. Time, length and price are agreed with her before anything starts.' },
  write: 'Write',
  album: n => `Photos · ${n}`,
  offersNote: 'Everything is agreed with her before the visit.',
  limitsNote: 'Set by her, not up for negotiation.',
  always: ['She says yes or no to every visit', 'Extras are agreed up front'],
  questionShort: ['Write or call. She confirms.', 'Sent with her confirmation.', 'Her prices, agreed beforehand.', 'Sixth visit at half price.'],
  back: 'Back to all the women',
  rosterTitle: 'In today',
};

const de: PhoneWords = {
  sections: { about: 'Über sie', offers: 'Angebot', limits: 'Grenzen', visit: 'Besuch', house: 'Standort' },
  herPage: 'Ihre Seite',
  openPage: 'Ihre Seite öffnen',
  closePage: 'Ihre Seite schliessen',
  grab: 'Ihre Seite öffnen oder schliessen',
  sectionsNav: 'Abschnitte',
  looks: 'Ihre Looks',
  prevLook: 'Vorheriger Look',
  nextLook: 'Nächster Look',
  tabs: { nav: 'Ihre Seite', profile: 'Profil', write: 'Schreiben' },
  layouts: { label: 'Profil', names: { sheet: 'Sheet', flat: 'Flach', raised: 'Erhöht' } },
  zoom: { label: 'Langsamer Zoom', on: 'An', off: 'Aus' },
  edge: { label: 'Blattkante', names: { round: 'Rund', arch: 'Bogen', tab: 'Reiter', curtain: 'Vorhang', square: 'Eckig', morph: 'Wandel' } },
  see: name => `${name} treffen`,
  cost: { title: 'Ihre Preise', sub: 'Vor dem Besuch abgemacht', note: 'Sie bestimmt sie selbst. Zeit, Dauer und Preis werden mit ihr abgemacht, bevor etwas beginnt.' },
  write: 'Schreiben',
  album: n => `Fotos · ${n}`,
  offersNote: 'Alles wird vor dem Besuch mit ihr abgesprochen.',
  limitsNote: 'Von ihr gesetzt, nicht verhandelbar.',
  always: ['Sie sagt zu jedem Besuch ja oder nein', 'Extras werden vorher abgemacht'],
  questionShort: ['Schreiben oder anrufen. Sie bestätigt.', 'Kommt mit ihrer Bestätigung.', 'Ihre Preise, vorher abgemacht.', 'Sechster Besuch zum halben Preis.'],
  back: 'Zurück zu allen Frauen',
  rosterTitle: 'Heute da',
};

const fr: PhoneWords = {
  sections: { about: 'À propos', offers: 'Offres', limits: 'Limites', visit: 'Visite', house: 'Lieu' },
  herPage: 'Sa page',
  openPage: 'Ouvrir sa page',
  closePage: 'Fermer sa page',
  grab: 'Ouvrir ou fermer sa page',
  sectionsNav: 'Rubriques',
  looks: 'Ses tenues',
  prevLook: 'Tenue précédente',
  nextLook: 'Tenue suivante',
  tabs: { nav: 'Sa page', profile: 'Profil', write: 'Écrire' },
  layouts: { label: 'Profil', names: { sheet: 'Feuille', flat: 'À plat', raised: 'En relief' } },
  zoom: { label: 'Zoom lent', on: 'Activé', off: 'Désactivé' },
  edge: { label: 'Bord du volet', names: { round: 'Rond', arch: 'Arc', tab: 'Onglet', curtain: 'Rideau', square: 'Droit', morph: 'Mobile' } },
  see: name => `Voir ${name}`,
  cost: { title: 'Ses prix', sub: 'Convenus avant la visite', note: 'Elle les fixe elle-même. L’heure, la durée et le prix sont convenus avec elle avant que quoi que ce soit ne commence.' },
  write: 'Écrire',
  album: n => `Photos · ${n}`,
  offersNote: 'Tout est convenu avec elle avant la visite.',
  limitsNote: 'Fixées par elle, non négociables.',
  always: ['Elle dit oui ou non à chaque visite', 'Les extras sont convenus à l’avance'],
  questionShort: ['Écrire ou appeler. Elle confirme.', 'Envoyée avec sa confirmation.', 'Ses prix, convenus à l’avance.', 'Sixième visite à moitié prix.'],
  back: 'Retour à toutes les femmes',
  rosterTitle: 'Là aujourd’hui',
};

const it: PhoneWords = {
  sections: { about: 'Su di lei', offers: 'Offerte', limits: 'Limiti', visit: 'Visita', house: 'Sede' },
  herPage: 'La sua pagina',
  openPage: 'Apri la sua pagina',
  closePage: 'Chiudi la sua pagina',
  grab: 'Apri o chiudi la sua pagina',
  sectionsNav: 'Sezioni',
  looks: 'I suoi look',
  prevLook: 'Look precedente',
  nextLook: 'Look successivo',
  tabs: { nav: 'La sua pagina', profile: 'Profilo', write: 'Scrivi' },
  layouts: { label: 'Profilo', names: { sheet: 'Foglio', flat: 'Piatta', raised: 'In rilievo' } },
  zoom: { label: 'Zoom lento', on: 'Attivo', off: 'Disattivato' },
  edge: { label: 'Bordo', names: { round: 'Tondo', arch: 'Arco', tab: 'Scheda', curtain: 'Tenda', square: 'Dritto', morph: 'Mobile' } },
  see: name => `Incontra ${name}`,
  cost: { title: 'I suoi prezzi', sub: 'Concordati prima della visita', note: 'Li stabilisce lei. Orario, durata e prezzo si concordano con lei prima che inizi qualsiasi cosa.' },
  write: 'Scrivi',
  album: n => `Foto · ${n}`,
  offersNote: 'Tutto si concorda con lei prima della visita.',
  limitsNote: 'Stabiliti da lei, non negoziabili.',
  always: ['Dice sì o no a ogni visita', 'Gli extra si concordano prima'],
  questionShort: ['Scrivi o chiama. Lei conferma.', 'Arriva con la sua conferma.', 'I suoi prezzi, concordati prima.', 'Sesta visita a metà prezzo.'],
  back: 'Torna a tutte le donne',
  rosterTitle: 'Oggi qui',
};

export const ALL: Record<string, PhoneWords> = asWritten({ en, de, fr, it }, 'phone');
export const phoneWords = (locale: string): PhoneWords => ALL[locale.slice(0, 2).toLowerCase()] ?? de;
