// The twin's pictures (twin/draw.ts). Only the twin's proxy.ts leads here; on the real site the address is a 404 like any
// other the club's routes don't know, and this answers the same if it is ever reached.
import { drawingFor } from '@/twin/draw';
import { twinFlavour } from '@/twin/flavour';

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!twinFlavour()) return new Response('Not found', { status: 404 });
  const path = (await params).path.join('/').replace(/\.webp$/, '');
  return new Response(drawingFor(path), { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'private, max-age=3600', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } });
}
