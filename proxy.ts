// Every request of this club's site: the password gate (lib/club-site/gate.ts), then the club's routes
// (lib/club-site/routes.ts), which rewrite into the internal folder app/club-site/**. Everything else is 404.
// Never indexed: every answer carries X-Robots-Tag noindex, and HTML is private, no-store.
import { NextResponse, type NextRequest } from 'next/server';
import { APP_HEADER } from '@/lib/club-site/admin/flag';
import { clubGate, LOGIN_PATH, siteOpen } from '@/lib/club-site/gate';
import { LOOK_COOKIE, LOOK_HEADER, LOOK_MAX_AGE, LOOK_PARAM, readLook } from '@/lib/club-site/looks';
import { CLUB_NOT_FOUND, CLUB_CLIP, clubIconFile, clubRoute } from '@/lib/club-site/routes';
import { isSkin, SKIN_COOKIE, SKIN_HEADER, SKIN_MAX_AGE, SKIN_PARAM } from '@/lib/club-site/skin';
import { FROM_PITCH, sessionForTicket } from '@/lib/club-site/pitch-ticket';
import { CLUB_SESSION_COOKIE, CLUB_SESSION_MAX_AGE, sessionKeys, verifySessionCookie } from '@/lib/club-site/session';
import { realmRefusal } from '@/lib/realm';
import { twinRoute } from '@/twin/route';

const CLUB_HEADERS = { 'X-Robots-Tag': 'noindex, nofollow, noimageindex', 'Cache-Control': 'private, no-store' };

function withClubHeaders(response: NextResponse, cache = true): NextResponse {
  response.headers.set('X-Robots-Tag', CLUB_HEADERS['X-Robots-Tag']);
  if (cache) response.headers.set('Cache-Control', CLUB_HEADERS['Cache-Control']);
  return response;
}

async function clubSite(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const keys = sessionKeys();
  // from the club's pitch, already past its password there (lib/club-site/pitch-ticket.ts)
  if (pathname === FROM_PITCH) {
    const session = await sessionForTicket(request.nextUrl.searchParams.get('ticket'), keys);
    if (session) {
      const home = withClubHeaders(NextResponse.redirect(new URL('/', request.url)));
      home.cookies.set(CLUB_SESSION_COOKIE, session, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: CLUB_SESSION_MAX_AGE });
      return home;
    }
    return withClubHeaders(NextResponse.redirect(new URL(LOGIN_PATH, request.url)));
  }
  const gate = clubGate({
    pathname,
    search,
    method: request.method,
    signedIn: await verifySessionCookie(request.cookies.get(CLUB_SESSION_COOKIE)?.value, keys),
    passwordSet: !!keys.password,
    secretSet: !!keys.secret,
    open: siteOpen(),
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
  // the home-screen look (lib/club-site/looks.ts): the installed app's start address names it, the cookie keeps it
  requestHeaders.delete(LOOK_HEADER);
  const look = readLook(request.nextUrl.searchParams.get(LOOK_PARAM)) ?? readLook(request.cookies.get(LOOK_COOKIE)?.value);
  if (look) requestHeaders.set(LOOK_HEADER, look.token);
  // the site's look during the pitch (lib/club-site/skin.ts): the address picks it, the cookie keeps it
  requestHeaders.delete(SKIN_HEADER);
  const skin = [request.nextUrl.searchParams.get(SKIN_PARAM), request.cookies.get(SKIN_COOKIE)?.value].find(isSkin);
  if (skin) requestHeaders.set(SKIN_HEADER, skin);
  // the club's own home-screen icon and favicon in place of the directory's
  const icon = route.kind === 'pass' ? clubIconFile(process.env.CLUB_SITE?.trim(), pathname) : null;
  if (icon) {
    const to = request.nextUrl.clone();
    to.pathname = twinRoute(icon) ?? icon;
    to.search = '';
    return withClubHeaders(NextResponse.rewrite(to), false);
  }
  // the harmless twin (twin/README.md) has pictures of its own; the real site never has one here. Its try-out pages
  // (/fly-through/<slug>) are addresses the real site does not know
  const twin = twinRoute(pathname);
  if (twin && (route.kind !== 'notFound' || twin.startsWith('/club-site/'))) {
    const to = request.nextUrl.clone();
    to.pathname = twin;
    to.search = '';
    return withClubHeaders(NextResponse.rewrite(to, { request: { headers: requestHeaders } }), route.kind !== 'pass');
  }
  // a clip is asked for again each time the visitor comes back to it: the visitor's own browser may keep it for an hour
  if (route.kind === 'pass' && CLUB_CLIP.test(pathname)) {
    const clip = withClubHeaders(NextResponse.next({ request: { headers: requestHeaders } }), false);
    clip.headers.set('Cache-Control', 'private, max-age=3600');
    return clip;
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
  const response = await clubSite(request);
  // kept from the first request on, also when it is sent to the password page first
  const look = request.nextUrl.pathname === '/' ? readLook(request.nextUrl.searchParams.get(LOOK_PARAM)) : null;
  if (look) response.cookies.set(LOOK_COOKIE, look.token, { path: '/', sameSite: 'lax', secure: request.nextUrl.protocol === 'https:', maxAge: LOOK_MAX_AGE });
  const skin = request.nextUrl.searchParams.get(SKIN_PARAM);
  if (isSkin(skin)) response.cookies.set(SKIN_COOKIE, skin, { path: '/', sameSite: 'lax', secure: request.nextUrl.protocol === 'https:', maxAge: SKIN_MAX_AGE });
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|favicon.ico).*)'],
};
