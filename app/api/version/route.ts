// Which version of the site is live (lib/club-site/version.ts). Public, before the password: the id is in every page.
import { siteVersion } from '@/lib/club-site/version';

export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json({ version: siteVersion() }, { headers: { 'Cache-Control': 'private, no-store' } });
}
