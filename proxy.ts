// Every request of this club's site: the password gate (lib/club-site/gate.ts), then the club's routes
// (lib/club-site/routes.ts), which rewrite into the internal folder app/club-site/**. Everything else is 404.
// Never indexed: every answer carries X-Robots-Tag noindex, and HTML is private, no-store.
import { NextResponse, type NextRequest } from 'next/server';
import { APP_HEADER } from '@/lib/club-site/admin/flag';
import { BARE_HEADER, clubGate, isLoginPath } from '@/lib/club-site/gate';
import { CLUB_NOT_FOUND, clubIconFile, clubRoute } from '@/lib/club-site/routes';
import { CLUB_SESSION_COOKIE, sessionKeys, verifySessionCookie } from '@/lib/club-site/session';
import { realmRefusal } from '@/lib/realm';

const CLUB_HEADERS = { 'X-Robots-Tag': 'noindex, nofollow, noimageindex', 'Cache-Control': 'private, no-store' };

function withClubHeaders(response: NextResponse, cache = true): NextResponse {
  response.headers.set('X-Robots-Tag', CLUB_HEADERS['X-Robots-Tag']);
  if (cache) response.headers.set('Cache-Control', CLUB_HEADERS['Cache-Control']);
  return response;
}

async function clubSite(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const keys = sessionKeys();
  const gate = clubGate({
    pathname,
    search,
    method: request.method,
    signedIn: await verifySessionCookie(request.cookies.get(CLUB_SESSION_COOKIE)?.value, keys),
    passwordSet: !!keys.password,
    secretSet: !!keys.secret,
    production: process.env.NODE_ENV === 'production',
    adminOn: false,
  });
  if (gate.kind === 'closed') return withClubHeaders(new NextResponse('This site is not configured yet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  if (gate.kind === 'deny') return withClubHeaders(NextResponse.json({ error: 'not_signed_in' }, { status: 401 }));
  if (gate.kind === 'login') return withClubHeaders(NextResponse.redirect(new URL(gate.to, request.url)));

  const route = clubRoute(pathname);
  // nobody outside may claim to be one of the club's apps (the root layout reads this header)
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(APP_HEADER);
  // the bare gate: only this proxy says a request is for the login, so the root layout can drop every chrome
  // (nav, footer, language, theme, contacts) pre-auth; the browser's own value never counts
  requestHeaders.delete(BARE_HEADER);
  if (isLoginPath(pathname)) requestHeaders.set(BARE_HEADER, '1');
  // the club's own home-screen icon and favicon in place of the directory's
  const icon = route.kind === 'pass' ? clubIconFile(process.env.CLUB_SITE?.trim(), pathname) : null;
  if (icon) {
    const to = request.nextUrl.clone();
    to.pathname = icon;
    to.search = '';
    return withClubHeaders(NextResponse.rewrite(to), false);
  }
  // Next's own files keep their caching; the media routes set their own (private)
  if (route.kind === 'pass') return withClubHeaders(NextResponse.next({ request: { headers: requestHeaders } }), !pathname.startsWith('/_next/') && !pathname.startsWith('/club-media/'));
  // the old /girls addresses: a permanent redirect to /women (lib/club-site/routes.ts)
  if (route.kind === 'redirect') {
    const to = request.nextUrl.clone();
    to.pathname = route.to;
    return withClubHeaders(NextResponse.redirect(to, 308));
  }
  if (route.kind === 'notFound' && route.api) return withClubHeaders(NextResponse.json({ error: 'not_found' }, { status: 404 }));
  const to = request.nextUrl.clone();
  to.pathname = route.kind === 'rewrite' ? route.to : CLUB_NOT_FOUND;
  return withClubHeaders(NextResponse.rewrite(to, { request: { headers: requestHeaders } }));
}

const WEBHOOK = '/api/directory/webhook';

export async function proxy(request: NextRequest): Promise<NextResponse> {
  // the sandbox border (lib/realm.ts): a realm that is not spelled right answers nowhere
  if (realmRefusal('club')) return withClubHeaders(new NextResponse('This site is not configured yet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  // the gateway's purge webhook signs its own requests (HMAC); it never needs the site's password
  if (request.nextUrl.pathname === WEBHOOK) return withClubHeaders(NextResponse.next());
  return clubSite(request);
}

export const config = {
  matcher: ['/((?!_next/static|favicon.ico).*)'],
};
