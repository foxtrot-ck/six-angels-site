// The club's own apps (docs/maxim-admin-spec.md, as cut down by docs/maxim-admin-spec-critique.md): the operator
// console (/console) and her app (/me). Off unless CLUB_ADMIN=on, so every other club deployment is untouched. Edge-
// and config-safe: proxy.ts, the gate and the routes ask here. Pure apart from reading the environment.
export const clubAdminOn = (env: Record<string, string | undefined> = process.env): boolean => env.CLUB_ADMIN?.trim() === 'on';

/** the two apps and their private media: outside the shared site password, checked by the account session instead */
export const APP_PATH = /^\/(?:console|me|admin-media)(?:\/|$)/;

/** which app a path belongs to (the root layout drops the public chrome for both) */
export function appOf(pathname: string): 'console' | 'me' | null {
  if (pathname === '/console' || pathname.startsWith('/console/')) return 'console';
  if (pathname === '/me' || pathname.startsWith('/me/')) return 'me';
  return null;
}

/** the request header proxy.ts sets on a rewrite into an app (and strips from every other request) */
export const APP_HEADER = 'x-club-app';
