// GET /club-media/{p/<profile_id>|v}/<sha256>.<ext> — a private picture of a club deployment (lib/club-site/media.ts):
// only in club mode, only to a signed-in visitor (or an account of the club's apps, lib/club-site/admin) (proxy.ts already answers 401 without the cookie; checked again
// here) or to everyone where the site is open on purpose (CLUB_SITE_OPEN), only a name a page of this club shows right now (a profile left out for consent is not served), never
// through /_next/image, kept only in the visitor's own browser cache. Anything else is 404. `?w=` gives it at one of
// the set widths (lib/club-site/sizes.ts) as a WebP. Byte ranges are answered (206), as Safari asks for them to play
// a video (the turntable loops).
import { cookies } from 'next/headers';
import { getClubSite } from '@/lib/club-site/content';
import { siteOpen } from '@/lib/club-site/gate';
import { clubMedia, sizedMedia } from '@/lib/club-site/media';
import { isClubMode } from '@/lib/club-site/mode';
import { CLUB_SESSION_COOKIE, sessionKeys, verifySessionCookie } from '@/lib/club-site/session';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BASE = { 'X-Robots-Tag': 'noindex, nofollow, noimageindex', 'X-Content-Type-Options': 'nosniff' };
const notFound = () => new Response('Not found', { status: 404, headers: { ...BASE, 'Cache-Control': 'private, no-store' } });

export async function GET(req: Request, ctx: { params: Promise<{ name: string[] }> }) {
  if (!isClubMode()) return notFound();
  const keys = sessionKeys();
  const open = siteOpen() || (!keys.password && process.env.NODE_ENV !== 'production');
  const jar = await cookies();
  if (!open && !(await verifySessionCookie(jar.get(CLUB_SESSION_COOKIE)?.value, keys))) {
    return new Response('Not signed in', { status: 401, headers: { ...BASE, 'Cache-Control': 'private, no-store' } });
  }
  const name = (await ctx.params).name.join('/');
  const original = await clubMedia(await getClubSite(), name);
  if (!original) return notFound();
  const w = Number(new URL(req.url).searchParams.get('w'));
  const m = w ? await sizedMedia(name, original, w) : original;
  const headers = { ...BASE, 'Content-Type': m.contentType, 'Cache-Control': 'private, max-age=3600', 'Accept-Ranges': 'bytes' };
  const size = m.bytes.byteLength;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
    return new Response(m.bytes.slice(start, end + 1) as BodyInit, {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(m.bytes as BodyInit, { headers: { ...headers, 'Content-Length': String(size) } });
}
