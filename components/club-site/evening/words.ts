// The evening page's own words (evening-page.tsx), in the club's four languages. Her words come from her profile; these
// are only the page's labels. Swiss conventions, no ß. TODO(owner): have a native speaker review fr and it.

import { asWritten } from '@/lib/club-site/as-written';

export interface EveningWords {
  back: string;
  house: (town: string) => string;
  write: (name: string) => string;
  call: string;
  offers: { title: string; lead: string; show: string; hide: string };
  photos: { open: string; all: string; close: string; prev: string; next: string; gallery: (name: string) => string };
  limits: { title: string; condom: string; not: (what: string) => string };
  ownWords: (name: string) => string;
  houseText: string;
  week: string;
  houseLink: string;
  reach: (name: string) => string;
  others: string;
  figure: string;
  control: (name: string) => string;
  questions: { title: string; body: (name: string) => string }[];
  endLine: (name: string, when: string | null) => string;
  looks: { coat: string; dress: string; robe: string; ski: string; everyday: string; own: string };
  /** a look that only has a number */
  numberedLook: (n: number) => string;
  /** a short film among her photos */
  clip: string;
  factLooks: string;
  /** the stage (her-stage-page.tsx): its tabs and small controls */
  stage: { nav: string; photos: string; about: string; visit: string; more: string; next: string; backTo: (name: string) => string; moving: string; still: string; today: string };
}

const en: EveningWords = {
  back: '← All the women',
  house: town => `${town} venue`,
  write: name => `Write to ${name}`,
  call: 'Call',
  offers: { title: 'What she offers', lead: 'Her whole list, as she set it. Everything is agreed with her before the visit.', show: 'All {n} she offers', hide: 'Fewer' },
  photos: { open: 'open the gallery', all: 'All {n} photos', close: 'Close', prev: 'Previous photo', next: 'Next photo', gallery: name => `Photos of ${name}` },
  limits: { title: 'Her boundaries · set by her, not up for negotiation', condom: 'Always with a condom', not: what => `Not: ${what}` },
  ownWords: name => `${name}, in her own words`,
  houseText: 'She receives in a private flat. The address comes with her confirmation, never online.',
  week: 'Her next days',
  houseLink: 'The venue →',
  reach: name => `Reach ${name}`,
  others: 'Also here',
  figure: 'Placeholder figure',
  control: name => `This page is written and controlled by ${name}. She sets her offers, boundaries and hours, and can pause or remove it at any time. Photos are shown only with her consent.`,
  questions: [
    { title: 'How do I arrange a visit?', body: name => `Write or call the club's one number. Say that you would like to see ${name}, and when. She says yes or no.` },
    { title: 'When do I get the address?', body: () => 'With her confirmation. The address of the flat is nowhere online.' },
    { title: 'What does it cost?', body: () => 'She sets her own prices. Time, length and price are agreed with her directly, before anything starts. Extras are agreed up front too.' },
    { title: 'Is there something for coming back?', body: () => 'Every 6th visit is half the time price: five visits within twelve months, then the sixth at 50%. Extras not included, two hours at most.' },
  ],
  endLine: (name, when) => (when ? `${name}: ${when}. Write or call to arrange a visit.` : `Write or call to arrange a visit with ${name}.`),
  looks: { coat: 'Coat', dress: 'Evening dress', robe: 'Silk robe', ski: 'Ski outfit', everyday: 'Everyday', own: 'Her picture' },
  numberedLook: n => `Look ${n}`,
  clip: 'clip',
  factLooks: 'Looks',
  stage: { nav: 'Her pages', photos: 'Photos', about: 'About', visit: 'Visit', more: 'More women', next: 'Next', backTo: name => `Back to ${name}`, moving: 'Moving', still: 'Still', today: 'Also in today' },
};

const de: EveningWords = {
  back: '← Alle Frauen',
  house: town => `Standort ${town}`,
  write: name => `${name} schreiben`,
  call: 'Anrufen',
  offers: { title: 'Was sie anbietet', lead: 'Ihre ganze Liste, so wie sie sie gesetzt hat. Alles wird vor dem Besuch mit ihr abgesprochen.', show: 'Alle {n} Angebote', hide: 'Weniger' },
  photos: { open: 'Galerie öffnen', all: 'Alle {n} Fotos', close: 'Schliessen', prev: 'Vorheriges Foto', next: 'Nächstes Foto', gallery: name => `Fotos von ${name}` },
  limits: { title: 'Ihre Grenzen · von ihr gesetzt, nicht verhandelbar', condom: 'Immer mit Kondom', not: what => `Nicht: ${what}` },
  ownWords: name => `${name}, in ihren eigenen Worten`,
  houseText: 'Sie empfängt in einer privaten Wohnung. Die Adresse kommt mit ihrer Bestätigung, nie online.',
  week: 'Ihre nächsten Tage',
  houseLink: 'Zum Standort →',
  reach: name => `${name} erreichen`,
  others: 'Auch hier',
  figure: 'Platzhalter-Figur',
  control: name => `Diese Seite schreibt und verwaltet ${name} selbst. Sie bestimmt Angebot, Grenzen und Zeiten und kann die Seite jederzeit pausieren oder löschen. Fotos nur mit ihrer Zustimmung.`,
  questions: [
    { title: 'Wie vereinbare ich einen Besuch?', body: name => `Schreib oder ruf die eine Nummer des Clubs an. Sag, dass du ${name} sehen möchtest, und wann. Sie sagt ja oder nein.` },
    { title: 'Wann bekomme ich die Adresse?', body: () => 'Mit ihrer Bestätigung. Die Adresse der Wohnung steht nirgends online.' },
    { title: 'Was kostet es?', body: () => 'Sie bestimmt ihre Preise selbst. Zeit, Dauer und Preis werden direkt mit ihr abgemacht, bevor etwas beginnt. Extras ebenfalls vorher.' },
    { title: 'Gibt es etwas fürs Wiederkommen?', body: () => 'Jeder 6. Besuch zum halben Zeitpreis: fünf Besuche innert zwölf Monaten, dann der sechste zu 50 %. Ohne Extras, höchstens zwei Stunden.' },
  ],
  endLine: (name, when) => (when ? `${name}: ${when}. Schreib oder ruf an, um einen Besuch abzumachen.` : `Schreib oder ruf an, um einen Besuch mit ${name} abzumachen.`),
  looks: { coat: 'Mantel', dress: 'Abendkleid', robe: 'Seidenmantel', ski: 'Skianzug', everyday: 'Alltag', own: 'Ihr Bild' },
  numberedLook: n => `Look ${n}`,
  clip: 'Clip',
  factLooks: 'Aussehen',
  stage: { nav: 'Ihre Seiten', photos: 'Fotos', about: 'Über sie', visit: 'Besuch', more: 'Weitere Frauen', next: 'Weiter', backTo: name => `Zurück zu ${name}`, moving: 'Bewegt', still: 'Ruhig', today: 'Heute auch da' },
};

const fr: EveningWords = {
  back: '← Toutes les femmes',
  house: town => `Lieu : ${town}`,
  write: name => `Écrire à ${name}`,
  call: 'Appeler',
  offers: { title: 'Ce qu’elle propose', lead: 'Toute sa liste, telle qu’elle l’a fixée. Tout est convenu avec elle avant la visite.', show: 'Ses {n} propositions', hide: 'Moins' },
  photos: { open: 'ouvrir la galerie', all: 'Les {n} photos', close: 'Fermer', prev: 'Photo précédente', next: 'Photo suivante', gallery: name => `Photos de ${name}` },
  limits: { title: 'Ses limites · fixées par elle, non négociables', condom: 'Toujours avec préservatif', not: what => `Pas : ${what}` },
  ownWords: name => `${name}, avec ses mots`,
  houseText: 'Elle reçoit dans un appartement privé. L’adresse vient avec sa confirmation, jamais en ligne.',
  week: 'Ses prochains jours',
  houseLink: 'Le lieu →',
  reach: name => `Joindre ${name}`,
  others: 'Aussi ici',
  figure: 'Silhouette provisoire',
  control: name => `Cette page est écrite et gérée par ${name}. Elle fixe ses propositions, ses limites et ses horaires, et peut la suspendre ou la supprimer à tout moment. Photos uniquement avec son accord.`,
  questions: [
    { title: 'Comment organiser une visite ?', body: name => `Écris ou appelle le numéro unique du club. Dis que tu aimerais voir ${name}, et quand. Elle dit oui ou non.` },
    { title: 'Quand ai-je l’adresse ?', body: () => 'Avec sa confirmation. L’adresse de l’appartement n’est nulle part en ligne.' },
    { title: 'Combien ça coûte ?', body: () => 'Elle fixe ses propres prix. Durée et prix se conviennent directement avec elle, avant tout. Les extras aussi.' },
    { title: 'Un avantage pour revenir ?', body: () => 'Chaque 6e visite à moitié prix : cinq visites en douze mois, puis la sixième à 50 %. Sans extras, deux heures au plus.' },
  ],
  endLine: (name, when) => (when ? `${name} : ${when}. Écris ou appelle pour convenir d’une visite.` : `Écris ou appelle pour convenir d’une visite avec ${name}.`),
  looks: { coat: 'Manteau', dress: 'Robe du soir', robe: 'Peignoir de soie', ski: 'Tenue de ski', everyday: 'Au quotidien', own: 'Son image' },
  numberedLook: n => `Tenue ${n}`,
  clip: 'clip',
  factLooks: 'Apparence',
  stage: { nav: 'Ses pages', photos: 'Photos', about: 'À propos', visit: 'Visite', more: 'Autres femmes', next: 'Suite', backTo: name => `Retour à ${name}`, moving: 'Animé', still: 'Fixe', today: 'Aussi là aujourd’hui' },
};

const it: EveningWords = {
  back: '← Tutte le donne',
  house: town => `Sede di ${town}`,
  write: name => `Scrivi a ${name}`,
  call: 'Chiama',
  offers: { title: 'Cosa offre', lead: 'Tutta la sua lista, come l’ha impostata lei. Tutto si concorda con lei prima della visita.', show: 'Tutte le {n} offerte', hide: 'Meno' },
  photos: { open: 'apri la galleria', all: 'Tutte le {n} foto', close: 'Chiudi', prev: 'Foto precedente', next: 'Foto successiva', gallery: name => `Foto di ${name}` },
  limits: { title: 'I suoi limiti · decisi da lei, non negoziabili', condom: 'Sempre con il preservativo', not: what => `No: ${what}` },
  ownWords: name => `${name}, con le sue parole`,
  houseText: 'Riceve in un appartamento privato. L’indirizzo arriva con la sua conferma, mai online.',
  week: 'I suoi prossimi giorni',
  houseLink: 'La sede →',
  reach: name => `Contatta ${name}`,
  others: 'Anche qui',
  figure: 'Figura provvisoria',
  control: name => `Questa pagina è scritta e gestita da ${name}. Decide offerte, limiti e orari e può sospenderla o eliminarla in ogni momento. Foto solo con il suo consenso.`,
  questions: [
    { title: 'Come organizzo una visita?', body: name => `Scrivi o chiama l’unico numero del club. Di’ che vorresti vedere ${name}, e quando. Lei dice sì o no.` },
    { title: 'Quando ricevo l’indirizzo?', body: () => 'Con la sua conferma. L’indirizzo dell’appartamento non è da nessuna parte online.' },
    { title: 'Quanto costa?', body: () => 'Decide lei i suoi prezzi. Tempo, durata e prezzo si concordano direttamente con lei, prima di iniziare. Anche gli extra.' },
    { title: 'C’è qualcosa per chi torna?', body: () => 'Ogni 6ª visita a metà prezzo: cinque visite in dodici mesi, poi la sesta al 50%. Extra esclusi, al massimo due ore.' },
  ],
  endLine: (name, when) => (when ? `${name}: ${when}. Scrivi o chiama per concordare una visita.` : `Scrivi o chiama per concordare una visita con ${name}.`),
  looks: { coat: 'Cappotto', dress: 'Abito da sera', robe: 'Vestaglia di seta', ski: 'Tenuta da sci', everyday: 'Tutti i giorni', own: 'La sua immagine' },
  numberedLook: n => `Look ${n}`,
  clip: 'clip',
  factLooks: 'Aspetto',
  stage: { nav: 'Le sue pagine', photos: 'Foto', about: 'Su di lei', visit: 'Visita', more: 'Altre donne', next: 'Avanti', backTo: name => `Torna a ${name}`, moving: 'In movimento', still: 'Fermo', today: 'Oggi anche qui' },
};

export const ALL: Record<string, EveningWords> = asWritten({ en, de, fr, it }, 'evening');
export const eveningWords = (locale: string): EveningWords => ALL[locale.slice(0, 2).toLowerCase()] ?? de;
