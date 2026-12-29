// The central contact (config `contact.template: 'central'`): the club's number and the first message naming her (for
// the message button, components/club-site/message-button.tsx), and the directions link to the club. Pure.
//
// Demo-safe contacts (club-sites shared fix pack §3): placeholder data — a +41 00 … number, a 0000 address, a
// 47,8 map pin, an example.org mailbox — is never a functional link on any club site. The helpers below recognise
// it by value (not by a pitch flag alone, so a placeholder can never dial even if a config forgets the flag);
// surfaces render the demo tag instead of a tel:/wa.me/Maps link.
import type { ClubContact } from './config';
import { DEMO_HREF, isPlaceholderPhone, phoneDigits, telHref } from './phone-number';
import { clubStrings, fill } from './i18n';
import { nextDayText, type RosterLine } from './roster';

export * from './phone-number';

/** a map pin that is a placeholder, not a place: the audit's 47,8, or no coordinates at all */
export function isPlaceholderGeo(lat: number | undefined, lon: number | undefined): boolean {
  if (typeof lat !== 'number' || typeof lon !== 'number') return true;
  return (lat === 47 && lon === 8) || (lat === 0 && lon === 0);
}

/** placeholder words in an address or mailbox: 0000, "Placeholder …", example.org/.com */
export function isPlaceholderText(text: string | undefined | null): boolean {
  if (!text?.trim()) return true;
  return /\b0000\b|placeholder|example\.(org|com|net)\b/i.test(text);
}

/** "Hi, I'd like to see Mia today around …" in the page language, by where she stands on the roster */
export function contactMessage(name: string, line: RosterLine | null, locale: string): string {
  const t = clubStrings(locale);
  if (line?.kind === 'now' || line?.kind === 'later') return fill(t.waToday, { name });
  if (line?.kind === 'next') return fill(t.waDay, { name, day: nextDayText(line, locale, 'long') });
  return fill(t.waAny, { name });
}

/** `href` is the call fallback (tel:), `text` the first message the club's chat will be prefilled with;
 *  `demo` marks placeholder data: the button explains the demo and offers no call */
export interface CentralAction { kind: 'message'; href: string; number: string; text: string; demo: boolean }

/** the second action of the sticky bar: a message to the club (with a call as the fallback); null for templates not built yet */
export function centralAction(contact: ClubContact, name: string, line: RosterLine | null, locale: string): CentralAction | null {
  if (contact.template !== 'central' && contact.template !== 'mixed') return null;
  const demo = isPlaceholderPhone(contact.phone);
  return { kind: 'message', href: demo ? '#' : telHref(contact.phone), number: contact.phone, text: contactMessage(name, line, locale), demo };
}

/** a maps link that opens directions to the club: by coordinates when the record has real ones, else by a real
 *  address; null for placeholder pins/addresses, so no Maps link is rendered for demo data */
export function directionsHref(place: { lat?: number; lon?: number; address?: string }): string | null {
  const q = new URLSearchParams({ api: '1' });
  if (!isPlaceholderGeo(place.lat, place.lon)) q.set('destination', `${place.lat},${place.lon}`);
  else if (place.address?.trim() && !isPlaceholderText(place.address)) q.set('destination', place.address.trim());
  else return null;
  return `https://www.google.com/maps/dir/?${q.toString()}`;
}

/** a WhatsApp chat with the club's number, the first message prefilled; null when the club has no WhatsApp
 *  number, or only a placeholder one (a wa.me link to +41 00 … must never render) */
export function whatsappHref(number: string | undefined, text?: string): string | null {
  if (!number || isPlaceholderPhone(number)) return null;
  return `https://wa.me/${phoneDigits(number)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** how the club is reached from its pages; `phone` null: a demo (config `contact.template: 'demo'`) */
export interface ContactWays { phone: string | null; whatsapp?: string }

/** the club's central number, and its WhatsApp where it has one, or a demo's nothing; null for a template not built yet */
export function contactWays(c: ClubContact): ContactWays | null {
  if (c.template === 'demo') return { phone: null };
  return c.template === 'central' || c.template === 'mixed' ? { phone: c.phone, ...(c.whatsapp ? { whatsapp: c.whatsapp } : {}) } : null;
}

/** where "Call" and "Write" lead, for a ContactLink */
export const callHref = (ways: ContactWays): string => (ways.phone === null ? DEMO_HREF : telHref(ways.phone));
export const writeHref = (ways: ContactWays, text?: string): string | null => (ways.phone === null ? DEMO_HREF : whatsappHref(ways.whatsapp ?? ways.phone, text));
