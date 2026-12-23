// The PIN of the installed app (components/club-site/lock), as pure rules. It keeps a curious person out of the app on
// an unlocked phone; it is not encryption: the page is only covered, four digits can be tried out by someone with the
// right tools, and the same site opens without it in the browser. What is kept is a salted hash, never the PIN.
//
// It lives in the app's own storage. An iPhone gives a home-screen app a storage of its own, empty at first, which is
// why the PIN is chosen in the app and not in the browser before installing.
export const PIN_LENGTH = 4;
/** localStorage: the PIN's hash; NO_PIN when the visitor wants none */
export const PIN_KEY = 'club-pin';
export const NO_PIN = 'none';
/** localStorage: wrong tries in a row and until when to wait */
export const PIN_TRIES_KEY = 'club-pin-tries';
/** sessionStorage: when the unlocked app was last on screen */
export const PIN_SEEN_KEY = 'club-pin-seen';
/** a call, a map or a page load does not ask again */
export const PIN_GRACE_MS = 30_000;

const ROUNDS = 150_000;
const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const unhex = (text: string) => Uint8Array.from(text.match(/../g) ?? [], b => parseInt(b, 16));

async function derive(pin: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, key, 256)));
}

export async function hashPin(pin: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${hex(salt)}.${await derive(pin, salt)}`;
}

export async function checkPin(pin: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split('.');
  return Boolean(salt && hash) && (await derive(pin, unhex(salt!))) === hash;
}

/** a PIN is set (not "none", not nothing) */
export const hasPin = (stored: string | null): stored is string => stored !== null && stored !== NO_PIN;

/** the unlocked app was on screen a moment ago */
export function seenLately(seen: string | null, now: number): boolean {
  const away = now - Number(seen ?? NaN);
  return away >= 0 && away < PIN_GRACE_MS;
}

/** how long to wait after this many wrong tries in a row: none up to four, then 30 s, doubling, at most 15 minutes */
export const pinWait = (wrong: number): number => (wrong < 5 ? 0 : Math.min(30_000 * 2 ** (wrong - 5), 15 * 60_000));
