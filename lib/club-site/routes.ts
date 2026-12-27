// Which URL of a club deployment shows what (README "Club sites"). Pure: proxy.ts asks it for every request in club
// mode. The club's pages live in app/club-site/** and are reached only through these rewrites; every other route of
// the app (the directory, /p, /clubs, the studio, the club console under /club/**, the operator, the gateway API,
// the preview …) answers 404 here, and so does a direct /club-site/… address.
//
//   /                 → /club-site                the club's own home (clubs/<id>/Home.tsx)
//   /women            → /club-site/girls          who's in today, then everyone (the app folder keeps its old name; 6 Angels: a flight)
//   /women-row        → /club-site/women-row      the women side by side, the women page before the flight (6 Angels; linked from nowhere)
//   /women/<slug>     → /club-site/girls/<slug>   her page
//   /girls, /girls/<slug>                          permanent redirect to /women… (the dignity rename, fix pack §8)
//   /for-the-house    → /club-site/for-the-house  the owner layer of a pitch preview (pitch mode only; else 404)
//   /today            → /club-site/today          who is in today (the panel chrome's Today tab; else 404)
//   /venues           → /club-site/houses         the club's venues (6 Angels: clubs/<id>/houses.ts; the folder keeps its old name)
//   /venues/<id>      → /club-site/houses/<id>    one venue
//   /houses, /houses/<id>                          permanent redirect to /venues… (most of them are flats, not houses)
//   /club             → /club-site/club           the club page (it replaces the console's /club; 6 Angels: a redirect to /how-it-works)
//   /how-it-works     → /club-site/how-it-works   6 Angels' "So läuft's": prices, the 6th-visit bonus, how a visit works
//   /glow             → /club-site/glow           say what you are looking for, Glow suggests (6 Angels; a try-out, linked from nowhere)
//   /messages         → /club-site/messages       the messages preview (6 Angels; a mock, nothing is sent)
//   /messages/<id>    → /club-site/messages/<id>  one conversation of it (her slug, or "club")
//   /manifesto        → /club-site/manifesto      the club's manifesto (clubs/<id>/manifesto.ts)
//   /straight-talk    → /club-site/straight-talk  the club's guide to sex work (clubs/<id>/guide.ts)
//   /guide            → /club-site/guide          f-ck.co's guide to sex work, in the club's theme (every club)
//   /legal            → /club-site/legal          imprint, privacy, the report link
//   /login            → /club-site/login          the password page (CLUB_SITE_PASSWORD)
//   /prototype        → /club-site/prototype      her page as an evening, a scroll prototype (6 Angels; invented examples, linked from nowhere)
//   /fly-through                                   permanent redirect to /women, which it became
//   /club-media/…, /robots.txt, the icons, Next's own files: as they are
//   /club-map/…        the real map's style and tiles, fetched by this server (app/club-map, signed in only): as they are
//   /disguise/flowers/…  the flower shop's photos (components/club-site/disguise), signed in only: as they are
//   /club-balloons/…     the balloons' models (components/club-site/balloons), signed in only: as they are
//   /api/version       which version of the site is live (app/api/version), before the password: as it is
//   /api/glow          a visitor's question to Glow (app/api/glow), signed in only: as it is
//   /api/glow/report   a visitor says that Glow failed (app/api/glow/report), signed in only: as it is
//   /api/guest-chat    visitors write to the club (app/api/guest-chat), signed in only: as it is
//   with CLUB_ADMIN=on (lib/club-site/admin/flag.ts), the club's two apps, outside the site password:
//   /console/…        → /club-site/console/…      the operator console (owner and managers)
//   /me/…             → /club-site/me/…           her app (the woman's own profile)
//   /admin-media/…    as it is (app/admin-media: pictures for the apps, checked by the account session)
export const CLUB_SITE_PREFIX = '/club-site';

export type ClubRoute = { kind: 'rewrite'; to: string } | { kind: 'redirect'; to: string } | { kind: 'pass' } | { kind: 'notFound'; api: boolean };

/** Next's own files (not the image optimizer: it never sees a club photo), the icons, and which version is live
 *  (app/api/version): as they are, before the password */
export const ALWAYS_PUBLIC = /^\/(?:_next\/(?!image)|__nextjs|_vercel\/insights\/)|^\/(?:robots\.txt|favicon\.ico|icon\.svg|apple-icon\.png|manifest\.webmanifest|api\/version)$|^\/icons\/app-[\w-]+\.png$/;

/** the flower-shop disguise's own photos (public/disguise/flowers) */
const DISGUISE_PHOTO = /^\/disguise\/flowers\/[a-z0-9-]+\.(?:png|jpg|webp)$/;

/** the balloons' models (public/club-balloons, built by scripts/make-balloons.mjs) */
const BALLOON_MODEL = /^\/club-balloons\/[a-z0-9-]+\.glb$/;

/** the clubs' campaign pictures (public/club-art/<club>, clubs/art.ts, and one folder deep: 6 Angels' AI example photos
 * in examples/), and the ground its houses page is drawn on: behind the password like every page */
const CLUB_ART = /^\/club-art\/[a-z0-9-]+\/(?:(?:[a-z0-9-]+\/)?[a-z0-9-]+\.webp|houses-ground\.svg)$/;

/** an invented woman's short clips: turning (public/club-art/<club>/spins, components/club-site/evening/spin.tsx) and ordinary ones
 * (public/club-art/<club>/<her name>, photo-media.tsx): behind the password too */
export const CLUB_CLIP = /^\/club-art\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+(?:\.av1)?\.mp4$/;

/** the real map's worker script (public/club-map-worker, lib/club-site/map-tiles.ts MAP_WORKER): behind the password like every page */
const MAP_WORKER_FILE = /^\/club-map-worker\/maplibre-gl-worker-[0-9.]+\.mjs$/;

/** the visitors' chat with the club (app/api/guest-chat): behind the password like every page */
const GUEST_CHAT = '/api/guest-chat';

/** a visitor's question to Glow (app/api/glow): behind the password like every page */
const GLOW = '/api/glow';
const GLOW_REPORT = '/api/glow/report';

const SLUG = /^\/women\/([a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)\/?$/;
const OLD_SLUG = /^\/girls\/([a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)\/?$/;
const VENUE = /^\/venues\/([a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?)\/?$/;
const OLD_VENUE = /^\/houses\/([a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?)\/?$/;
const THREAD = /^\/messages\/([a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)\/?$/;
const PAGES: Record<string, string> = { '/': '', '/women': '/girls', '/women-row': '/women-row', '/for-the-house': '/for-the-house', '/today': '/today', '/club': '/club', '/venues': '/houses', '/how-it-works': '/how-it-works', '/prices': '/prices', '/glow': '/glow', '/messages': '/messages', '/legal': '/legal', '/manifesto': '/manifesto', '/straight-talk': '/straight-talk', '/guide': '/guide', '/login': '/login', '/prototype': '/prototype' };

/** an address inside one of the apps: path segments of letters, digits, `-` and `_` (an invite token is base64url) */
const APP = /^\/(console|me)((?:\/[A-Za-z0-9_-]{1,64}){0,4})\/?$/;

export function clubRoute(pathname: string, adminOn = false): ClubRoute {
  if (ALWAYS_PUBLIC.test(pathname) || /^\/club-media\/[^?#]+$/.test(pathname) || /^\/club-map\/[^?#]+$/.test(pathname) || DISGUISE_PHOTO.test(pathname) || BALLOON_MODEL.test(pathname) || CLUB_ART.test(pathname) || CLUB_CLIP.test(pathname) || MAP_WORKER_FILE.test(pathname)) return { kind: 'pass' };
  if (pathname === GUEST_CHAT || pathname === GLOW || pathname === GLOW_REPORT) return { kind: 'pass' };
  if (adminOn) {
    if (/^\/admin-media\/[^?#]+$/.test(pathname)) return { kind: 'pass' };
    const app = APP.exec(pathname);
    if (app) return { kind: 'rewrite', to: `${CLUB_SITE_PREFIX}/${app[1]}${app[2] ?? ''}` };
  }
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (clean === '/girls' || clean === '/fly-through') return { kind: 'redirect', to: '/women' };
  const oldSlug = OLD_SLUG.exec(pathname);
  if (oldSlug) return { kind: 'redirect', to: `/women/${oldSlug[1]}` };
  if (clean === '/houses') return { kind: 'redirect', to: '/venues' };
  const oldVenue = OLD_VENUE.exec(pathname);
  if (oldVenue) return { kind: 'redirect', to: `/venues/${oldVenue[1]}` };
  const page = PAGES[clean];
  if (page !== undefined) return { kind: 'rewrite', to: CLUB_SITE_PREFIX + page };
  const slug = SLUG.exec(pathname);
  if (slug) return { kind: 'rewrite', to: `${CLUB_SITE_PREFIX}/girls/${slug[1]}` };
  const venue = VENUE.exec(pathname);
  if (venue) return { kind: 'rewrite', to: `${CLUB_SITE_PREFIX}/houses/${venue[1]}` };
  const thread = THREAD.exec(pathname);
  if (thread) return { kind: 'rewrite', to: `${CLUB_SITE_PREFIX}/messages/${thread[1]}` };
  return { kind: 'notFound', api: /^\/api(?:\/|$)/.test(pathname) };
}

/** clubs with a home-screen icon of their own (public/icons/app-club-<id>-{180,192,512}.png: a plain monogram that
 *  names nothing), in place of the directory's "D." */
export const CLUB_ICONS: readonly string[] = ['maxim', 'six-angels'];

/** the club's own file for the root icons (/apple-icon.png, /icon.svg), or null: they are the directory's otherwise */
export function clubIconFile(club: string | undefined, pathname: string): string | null {
  if (!club || !CLUB_ICONS.includes(club)) return null;
  if (pathname === '/apple-icon.png') return `/icons/app-club-${club}-180.png`;
  if (pathname === '/icon.svg') return `/icons/app-club-${club}-192.png`;
  return null;
}

/** where a 404 page is rendered from: an address inside the club area that no route answers */
export const CLUB_NOT_FOUND = `${CLUB_SITE_PREFIX}/__not-found`;
