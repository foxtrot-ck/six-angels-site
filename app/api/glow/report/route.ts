// A visitor tells the operator that Glow failed or was wrong, with a message if they like (lib/club-site/glow-errors.ts).
// Behind the site's password like every page (proxy.ts).
import { readReport, tellOperator } from '@/lib/club-site/glow-errors';
import { isClubMode } from '@/lib/club-site/mode';

export const dynamic = 'force-dynamic';

/** reports this server passes on in ten minutes: the gateway takes 60 an hour from a site */
const MOST = 10;
const WINDOW_MS = 600_000;
let passed: number[] = [];

export async function POST(request: Request): Promise<Response> {
  if (!isClubMode()) return Response.json({ error: 'not_found' }, { status: 404 });
  const report = readReport(await request.json().catch(() => null));
  if (!report) return Response.json({ error: 'bad_request' }, { status: 400 });
  const now = Date.now();
  passed = passed.filter(t => now - t < WINDOW_MS);
  if (passed.length >= MOST) return Response.json({ error: 'busy' }, { status: 429 });
  passed.push(now);
  return (await tellOperator(report)) ? Response.json({ logged: true }, { status: 201 }) : Response.json({ error: 'unavailable' }, { status: 503 });
}
