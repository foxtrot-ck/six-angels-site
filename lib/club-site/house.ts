// A club's house info for the Becane club page (components/club-site/becane/becane-club.tsx): what its record does
// not hold yet (how a visit works, the rooms, discretion, a FAQ, the way there), written per club in
// clubs/<id>/house.ts and registered in clubs/houses.ts. Pure data, en and de.

export interface Words {
  en: string;
  de: string;
}

export interface HouseInfo {
  /** the small line over the name */
  line: Words;
  nearestStop: Words;
  station: Words;
  parking: Words;
  payment: Words;
  languages: Words;
  /** after the entry price: what it buys */
  entryNote: Words;
  /** the WhatsApp message the black bar prefills */
  message: Words;
  hoursNote: Words;
  arrival: { title: Words; text: Words }[];
  rooms: { title: Words; text: Words }[];
  amenities: Words[];
  discretion: Words[];
  access: Words;
  faq: { q: Words; a: Words }[];
  /** the club page's story (components/club-site/club-story.tsx): one big line per chapter of a night there */
  story?: Record<'door' | 'bar' | 'choosing' | 'rooms' | 'dark' | 'out' | 'tonight' | 'find', Words>;
}

/** the words in the page language */
export const say = (w: Words, locale: string) => (locale.startsWith('de') ? w.de : w.en);
