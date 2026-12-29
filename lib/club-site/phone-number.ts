// A club's number as text and as a link. Apart from contact.ts, so that a client component takes no dictionary with it. Pure.

/** where a demo's "Write" and "Call" lead: components/club-site/contact-link.tsx opens the demo notice for it */
export const DEMO_HREF = '#demo';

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

/** a tel: link, or null when the number is placeholder data (render the demo tag instead) */
export const demoSafeTelHref = (number: string | undefined | null): string | null => (isPlaceholderPhone(number) ? null : telHref(number!));

export const telHref = (number: string) => `tel:+${phoneDigits(number)}`;

/** "+41 00 000 00 00"-style display of an E.164 number (groups of the national part; good enough for CH / DE) */
export function phoneText(number: string): string {
  const d = phoneDigits(number);
  const cc = d.slice(0, 2);
  const rest = d.slice(cc.length);
  return `+${cc} ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5, 7)} ${rest.slice(7)}`.trim().replace(/\s+/g, ' ');
}
