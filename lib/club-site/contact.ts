// The central contact (config `contact.template: 'central'`): the club's number and the first message naming her (for
// the message button, components/club-site/message-button.tsx), and the directions link to the club. Pure.
//
// Demo-safe contacts (club-sites shared fix pack §3): placeholder data — a +41 00 … number, a 0000 address, a
// 47,8 map pin, an example.org mailbox — is never a functional link on any club site. The helpers below recognise
// it by value (not by a pitch flag alone, so a placeholder can never dial even if a config forgets the flag);
// surfaces render the demo tag instead of a tel:/wa.me/Maps link.
import type { ClubContact } from './config';
import { clubStrings, fill } from './i18n';
import { nextDayText, type RosterLine } from './roster';

/** "+41 44 123 45 67" → "41441234567" */
export const phoneDigits = (phone: string) => phone.replace(/[^\d]/g, '');

/**
 * a number nobody can be reached on: too short, or a country code followed by zeros / a repeated placeholder
 * digit (+41 00 000 00 00, +41 000 000 000 …). A real Swiss number has a non-zero area part, so this never
 * matches one.
 */
export function isPlaceholderPhone(number: string | undefined | null): boolean {
  if (!number) return true;
  const d = phoneDigits(number);
  if (d.length < 9) return true;
  const national = d.startsWith('41') ? d.slice(2) : d;
  return /^0+$/.test(national) || /^(\d)\1+$/.test(national);
}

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

/** a tel: link, or null when the number is placeholder data (render the demo tag instead) */
export const demoSafeTelHref = (number: string | undefined | null): string | null => (isPlaceholderPhone(number) ? null : telHref(number!));

/** "Hi, I'd like to see Mia today around …" in the page language, by where she stands on the roster */
export function contactMessage(name: string, line: RosterLine | null, locale: string): string {
  const t = clubStrings(locale);
  if (line?.kind === 'now' || line?.kind === 'later') return fill(t.waToday, { name });
  if (line?.kind === 'next') return fill(t.waDay, { name, day: nextDayText(line, locale, 'long') });
  return fill(t.waAny, { name });
}

export const telHref = (number: string) => `tel:+${phoneDigits(number)}`;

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

/** "+41 00 000 00 00"-style display of an E.164 number (groups of the national part; good enough for CH / DE) */
export function phoneText(number: string): string {
  const d = phoneDigits(number);
  const cc = d.slice(0, 2);
  const rest = d.slice(cc.length);
  return `+${cc} ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5, 7)} ${rest.slice(7)}`.trim().replace(/\s+/g, ' ');
}

/** a WhatsApp chat with the club's number, the first message prefilled; null when the club has no WhatsApp
 *  number, or only a placeholder one (a wa.me link to +41 00 … must never render) */
export function whatsappHref(number: string | undefined, text?: string): string | null {
  if (!number || isPlaceholderPhone(number)) return null;
  return `https://wa.me/${phoneDigits(number)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** the same chat as an address of the WhatsApp app itself (install/app-links.tsx); null for any other link */
export function whatsappAppHref(href: string): string | null {
  const url = URL.canParse(href) ? new URL(href) : null;
  if (url?.protocol !== 'https:' || url.hostname !== 'wa.me') return null;
  const phone = url.pathname.slice(1);
  const text = url.searchParams.get('text');
  return /^\d+$/.test(phone) ? `whatsapp://send?phone=${phone}${text ? `&text=${encodeURIComponent(text)}` : ''}` : null;
}
