// Apart from profile-adapter.ts, whose tables a client component has no use for. Pure.

/** her typographic monogram (the pitch image treatment, and the fallback wherever a profile has no photo): the
 *  initials of her stage name's first two words, a parenthesised qualifier left out ("Sklavin Lana (Anfängerin)" → "SL") */
export function monogramOf(name: string): string {
  const words = name.replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map(w => w.replace(/[^\p{L}\p{N}]/gu, '').charAt(0)).filter(Boolean);
  return (letters.join('') || name.trim().charAt(0) || '?').toUpperCase();
}
