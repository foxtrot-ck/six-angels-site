// The gateway's webhook (grant.created | grant.revoked | profile.updated | profile.unpublished | key.rotated | test):
// the kit checks the signature and this site's id, then everything cached from the gateway is dropped, so a withdrawn
// profile is gone from this club's site with the next request.
import { revalidateTag } from 'next/cache';
import { readWebhook } from '@f-ck/sitekit';
import { directoryId, PROFILES_TAG, webhookSecret } from '@/lib/club-site/gateway';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const result = await readWebhook(request, { secret: webhookSecret(), directoryId: directoryId() });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  revalidateTag(PROFILES_TAG, { expire: 0 });
  return Response.json({ ok: true, purged: result.event.event !== 'test' });
}
