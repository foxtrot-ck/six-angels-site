// GET /club-map/<path> of a club deployment: the map's style, tiles, fonts and sprites, fetched from OpenFreeMap by
// this server (lib/club-site/map-tiles.ts says which paths, and why). Behind the site password like every page
// (proxy.ts, lib/club-site/routes.ts); 404 outside club mode. Nothing of the visitor is passed on: no cookies, no
// address, no referrer.
import { MAP_UPSTREAM, mapCacheSeconds, mapUpstream, rewriteMapJson } from '@/lib/club-site/map-tiles';
import { isClubMode } from '@/lib/club-site/mode';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const notFound = () => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

function originOf(request: Request): string {
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host;
  const proto = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
  return `${proto}://${host}`;
}

export async function GET(request: Request, ctx: { params: Promise<{ path: string[] }> }): Promise<Response> {
  if (!isClubMode()) return notFound();
  const path = (await ctx.params).path.map(decodeURIComponent).join('/');
  // the page says once when its map could not draw (houses-real-map.tsx): what failed, nothing about the visitor
  if (path === 'report') {
    const why = (new URL(request.url).searchParams.get('why') ?? '').replace(/[^\x20-\x7e]/g, ' ').slice(0, 160);
    console.warn(`[club-map] the map did not draw: ${why || 'no reason given'}`);
    return new Response(null, { status: 204 });
  }
  const upstream = mapUpstream(path);
  if (!upstream) return notFound();
  let answer: Response;
  try {
    answer = await fetch(upstream, { headers: { 'User-Agent': 'fckco-club-site/1 (map proxy)' }, signal: AbortSignal.timeout(8000), redirect: 'error', cache: 'no-store' });
  } catch (e) {
    console.warn(`[club-map] ${path}: ${e instanceof Error ? e.name : 'no answer'} from the map provider`);
    return new Response('The map is not reachable.', { status: 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  // a tile that does not exist is an empty answer, as upstream gives it
  if (answer.status === 204) return new Response(null, { status: 204 });
  if (!answer.ok && answer.status !== 404) console.warn(`[club-map] ${path}: ${answer.status} from the map provider`);
  if (!answer.ok) return new Response('The map is not reachable.', { status: answer.status === 404 ? 404 : 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const type = answer.headers.get('content-type') ?? 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Cache-Control': `private, max-age=${mapCacheSeconds(path)}`, 'X-Robots-Tag': 'noindex' };
  if (/json/.test(type) || path.startsWith('styles/') || path === 'planet') {
    const text = await answer.text();
    return new Response(text.includes(MAP_UPSTREAM) ? rewriteMapJson(text, originOf(request)) : text, { headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });
  }
  return new Response(await answer.arrayBuffer(), { headers });
}
