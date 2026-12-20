// The club site's session cookie, signed with Web Crypto (proxy.ts checks it, the login action sets it):
// `<expiry ms>.<base64url HMAC-SHA256(expiry)>`, the key SHA-256 of "club-site-session:<club>:<secret>:<password>",
// so changing CLUB_SITE_SECRET or the password signs everyone out. Outside production the secret may be missing (the
// password alone keys it); production without it is closed (lib/club-site/gate.ts).
export const CLUB_SESSION_COOKIE = 'club_site_session';
export const CLUB_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const te = new TextEncoder();

function b64url(buf: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export interface SessionKeys { club: string; password: string | undefined; secret: string | undefined }

export function sessionKeys(env: Record<string, string | undefined> = process.env): SessionKeys {
  return { club: env.CLUB_SITE?.trim() ?? '', password: env.CLUB_SITE_PASSWORD || undefined, secret: env.CLUB_SITE_SECRET || undefined };
}

async function sign(data: string, keys: SessionKeys): Promise<string | null> {
  if (!keys.password) return null;
  const material = await crypto.subtle.digest('SHA-256', te.encode(`club-site-session:${keys.club}:${keys.secret ?? ''}:${keys.password}`));
  const key = await crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, te.encode(data)));
}

export async function makeSessionCookie(keys: SessionKeys, now = Date.now()): Promise<string | null> {
  const exp = String(now + CLUB_SESSION_MAX_AGE * 1000);
  const sig = await sign(exp, keys);
  return sig && `${exp}.${sig}`;
}

export async function verifySessionCookie(value: string | null | undefined, keys: SessionKeys, now = Date.now()): Promise<boolean> {
  if (!value || !keys.password) return false;
  const [exp, sig, extra] = value.split('.');
  if (!exp || !sig || extra !== undefined || !/^\d{1,15}$/.test(exp) || Number(exp) < now) return false;
  const want = await sign(exp, keys);
  return !!want && safeEqual(want, sig);
}

/** compares digests, so the time taken does not depend on how much of the password matched */
export async function checkPassword(input: string, keys: SessionKeys): Promise<boolean> {
  if (!keys.password) return false;
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', te.encode(input)), crypto.subtle.digest('SHA-256', te.encode(keys.password))]);
  return safeEqual(b64url(a), b64url(b));
}
