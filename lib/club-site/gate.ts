// The password of a club deployment (README "Club sites"): one shared password, CLUB_SITE_PASSWORD, a signed cookie
// keyed by CLUB_SITE_SECRET (lib/club-site/session.ts). Pure: proxy.ts asks it before routing.
//
//   always public    Next's own files, the icons and robots.txt (it disallows everything)
//   the login        /login (the page and its sign-in action's POST)
//   signed in        everything
//   signed out       pages → /login?next=<the page> (same-site paths only); /club-media, /club-map and /api, and any request
//                    that is not GET or HEAD → 401
//   the apps         with CLUB_ADMIN=on, /console, /me and /admin-media pass (their pages and routes check the
//                    account session); an account's signed cookie also counts as signed in for everything else
//   not configured   production without CLUB_SITE_PASSWORD and CLUB_SITE_SECRET → 503 everywhere but the always
//                    public files (fail closed); outside production a missing password leaves the site open
import { APP_PATH } from './admin/flag';
import { ALWAYS_PUBLIC } from './routes';

export type GateDecision = { kind: 'pass' } | { kind: 'login'; to: string } | { kind: 'deny' } | { kind: 'closed' };

export interface GateRequest {
  pathname: string;
  /** the query string with its `?`, or '' */
  search?: string;
  method?: string;
  /** the session cookie checks out */
  signedIn: boolean;
  passwordSet: boolean;
  secretSet: boolean;
  /** NODE_ENV === 'production' */
  production: boolean;
  /** CLUB_ADMIN=on: the apps (/console, /me, /admin-media) pass here and check their own account session */
  adminOn?: boolean;
}

export const LOGIN_PATH = '/login';

/** the login page's own path (with or without the trailing slash) */
export const isLoginPath = (pathname: string): boolean => pathname === LOGIN_PATH || pathname === `${LOGIN_PATH}/`;

/** request header proxy.ts sets on the login rewrite (always stripped from what the browser sent): the root layout
 *  renders the bare gate — the club's name and the password field only, no nav, footer, language or theme controls,
 *  no contact details — until the visitor is signed in (ship-tonight fix pack: the gate leaked the full chrome) */
export const BARE_HEADER = 'x-club-bare';

export function clubGate(r: GateRequest): GateDecision {
  const { pathname: p, search = '' } = r;
  const method = (r.method ?? 'GET').toUpperCase();
  if (ALWAYS_PUBLIC.test(p)) return { kind: 'pass' };
  if (r.adminOn && APP_PATH.test(p)) return r.production && !r.secretSet ? { kind: 'closed' } : { kind: 'pass' };
  if (!r.passwordSet) return r.production ? { kind: 'closed' } : { kind: 'pass' };
  if (r.production && !r.secretSet) return { kind: 'closed' };
  if (isLoginPath(p)) return { kind: 'pass' };
  if (r.signedIn) return { kind: 'pass' };
  if (/^\/(?:api|club-media|club-map)(?:\/|$)/.test(p) || (method !== 'GET' && method !== 'HEAD')) return { kind: 'deny' };
  return { kind: 'login', to: p === '/' ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(p + search)}` };
}

/** where the login sends the visitor: `next` when it is a path on this site (never `//host`, a backslash, the login itself), else home */
export function afterLogin(next: unknown): string {
  if (typeof next !== 'string' || next.length > 1000) return '/';
  if (!/^\/(?![/\\])/.test(next) || /[\\\s\0]/.test(next)) return '/';
  if (next.split(/[?#]/)[0]!.replace(/\/+$/, '') === LOGIN_PATH) return '/';
  return next;
}
