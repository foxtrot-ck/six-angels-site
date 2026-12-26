// The twin's words (twin/README.md): takes the place of lib/club-site/as-written.ts. The site's own dictionaries stay the
// source, so a new word appears here by itself; what belongs to the club's trade is said neutrally, as if the site belonged
// to a few drawing studios. RULES are applied in order, longer phrases first. tests/twin.test.ts fails when a word of
// NOT_NEUTRAL is left in any language, and says where: add a rule here then.
type Rule = readonly [RegExp, string];

/** what the twin never shows */
export const NOT_NEUTRAL =
  /\bsex|sexe|s[eé]rotik|\berot|érot|\bwom[ae]n|\bfrau(?:en)?\b|\bfemmes?\b|\bdonn[ae]\b|\bgirls?|condom|kondom|préservatif|preservativo|pubi|\bintim|\bbra\b|\bBH\b|soutien|reggiseno|wohnung|appartement|appartament|discre|diskre|\badult|erwachsen|\b18\b|escort|VUK|6 ?angels|76 542 87 33|765428733/i;

const RULES: readonly Rule[] = [
  // whose site it is
  [/6 Angels/g, '6 Shapes'],
  [/6angels\.ch/g, 'example.com'],
  // whole lines
  [/Sex & (?:erotica near you|Erotik in deiner Region)/g, 'Drawing & paper near you'],
  [/Sexe & érotisme près de chez toi/g, 'Dessin & papier près de chez toi'],
  [/Sesso ed erotismo vicino a te/g, 'Disegno e carta vicino a te'],
  [/ (?:to sex work|zur Sexarbeit|du travail du sexe|al lavoro sessuale)(?=,)/g, ''],
  [/Everyone here is an adult[^.]*\./g, 'It only knows the drawn figures on this site.'],
  [/Hier sind alle erwachsen[^.]*\./g, 'Glow kennt nur die gezeichneten Figuren dieser Seite.'],
  [/Ici, tout le monde est adulte[^.]*\./g, 'Glow ne connaît que les figures dessinées de ce site.'],
  [/Qui sono tutti adulti[^.]*\./g, 'Glow conosce solo le figure disegnate di questo sito.'],
  [/Are you 18 or older\?/g, 'Would you like to come in?'],
  [/This site is for adults\. Enter only if you are 18 or older\./g, 'Everything in here is drawn and invented.'],
  [/Bist du 18 oder älter\?/g, 'Möchtest du hereinkommen?'],
  [/Diese Website ist für Erwachsene\. Eintritt nur ab 18 Jahren\./g, 'Alles hier drin ist gezeichnet und erfunden.'],
  [/As-tu 18 ans ou plus ?\?/g, 'Veux-tu entrer ?'],
  [/Ce site est réservé aux adultes\. Entre seulement si tu as 18 ans ou plus\./g, 'Tout ici est dessiné et inventé.'],
  [/Hai 18 anni o più\?/g, 'Vuoi entrare?'],
  [/Questo sito è per adulti\. Entra solo se hai almeno 18 anni\./g, 'Qui tutto è disegnato e inventato.'],
  [/Adults only(?:, 18\+| \(18\+\))/g, 'Open to everybody'],
  [/Nur für Erwachsene(?:, 18\+| \(18\+\))/g, 'Offen für alle'],
  [/Réservé aux adultes(?:, 18\+| \(18\+\))/g, 'Ouvert à tous'],
  [/Solo per adulti(?:, 18\+| \(18\+\))/g, 'Aperto a tutti'],
  // who runs it
  [/VUK Solutions GmbH, Seestrasse 179, 8712 Stäfa/g, 'Example Operator GmbH, Musterstrasse 1, 3600 Thun'],
  // her facts
  [/Always with a condom/g, 'Always with a pencil'],
  [/Immer mit Kondom/g, 'Immer mit Bleistift'],
  [/Toujours avec préservatif/g, 'Toujours avec un crayon'],
  [/Sempre con il preservativo/g, 'Sempre con il pennello'],
  [/Bra size|BH-Grösse|Taille de soutien-gorge|Taglia reggiseno/g, 'A3 / A4'],
  [/Pubic hair|Intimbereich|Zone intime|Zona intima/g, '90°'],
  // her looks, one under the other
  [/Evening dress/g, 'Second layer'], [/Abendkleid/g, 'Zweite Schicht'], [/Robe du soir/g, 'Deuxième couche'], [/Abito da sera/g, 'Secondo strato'],
  [/Silk robe/g, 'Third layer'], [/Seidenmantel/g, 'Dritte Schicht'], [/Peignoir de soie/g, 'Troisième couche'], [/Vestaglia di seta/g, 'Terzo strato'],
  // who receives: drawn figures. In German, French and Italian the word has the same gender, so the sentences hold
  [/\bwomen\b/g, 'figures'], [/\bWomen\b/g, 'Figures'], [/\bwoman\b/g, 'figure'], [/\bWoman\b/g, 'Figure'],
  [/\bFrauen\b/g, 'Figuren'], [/\bFrau\b/g, 'Figur'],
  [/\bfemme(s?)\b/g, 'figure$1'], [/\bFemme(s?)\b/g, 'Figure$1'],
  [/\bdonne\b/g, 'figure'], [/\bDonne\b/g, 'Figure'], [/\bdonna\b/g, 'figura'], [/\bDonna\b/g, 'Figura'],
  // where: studios
  [/Girlshouse/g, 'Townhouse'],
  [/\bflat(s?)\b/g, 'studio$1'],
  [/\bWohnung(en)?\b/g, 'Werkstatt$1'], [/Werkstatten/g, 'Werkstätten'],
  [/\bappartement(s?)\b/g, 'atelier$1'], [/\bAppartement(s?)\b/g, 'Atelier$1'],
  [/\bappartament[oi]\b/g, 'atelier'], [/\bAppartament[oi]\b/g, 'Atelier'],
  // how
  [/\bdiscreetly\b/g, 'quietly'], [/\bdiscreet\b/g, 'quiet'], [/\bDiscreet\b/g, 'Quiet'], [/\bDiscretion\b/g, 'Quiet'],
  [/\bdiskret/g, 'ruhig'], [/\bDiskretion\b/g, 'Ruhe'], [/\bDiskret\b/g, 'Ruhig'],
  [/en toute discrétion/g, 'dans le calme'], [/\b(D|d)iscrétion\b/g, 'calme'], [/\bdiscret(s?)\b/g, 'calme$1'], [/\bDiscret\b/g, 'Calme'],
  [/\bdiscrètement\b/g, 'calmement'],
  [/con discrezione/g, 'con calma'], [/\bDiscrezione\b/g, 'Calma'], [/\bdiscret([oi])\b/g, 'tranquill$1'], [/\bDiscreto\b/g, 'Tranquillo'],
];

function neutral(text: string): string {
  let out = text;
  for (const [from, to] of RULES) out = out.replace(from, to);
  return out;
}

const seen = new WeakMap<object, unknown>();

/** the same words, said neutrally: texts, lists and records of them, and functions that return one */
export function asWritten<T>(words: T): T {
  if (typeof words === 'string') return neutral(words) as T;
  if (typeof words === 'function') return ((...args: unknown[]) => asWritten((words as unknown as (...a: unknown[]) => unknown)(...args))) as T;
  if (!words || typeof words !== 'object' || words instanceof Date) return words;
  const known = seen.get(words);
  if (known) return known as T;
  const out = Array.isArray(words) ? words.map(w => asWritten(w)) : Object.fromEntries(Object.entries(words).map(([k, v]) => [k, asWritten(v)]));
  seen.set(words, out);
  return out as T;
}
