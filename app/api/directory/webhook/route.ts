// The gateway's webhook (grant.created | grant.revoked | profile.updated | profile.unpublished | key.rotated | site.content |
// test):
// the kit checks the signature and this site's id, then what the event is about is dropped from the cache: the club's
// texts, pictures and looks for site.content, nothing for test, else every profile, so a withdrawn one is gone from this
// club's site with the next request.
import { revalidateTag } from 'next/cache';
import { readWebhook } from '@f-ck/sitekit';
import { directoryId, PROFILES_TAG, webhookSecret } from '@/lib/club-site/gateway';
import { CONTENT_TAG } from '@/lib/club-site/gateway-content';

export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const result = await readWebhook(request, { secret: webhookSecret(), directoryId: directoryId() });
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  const { event } = result.event;
  // a site keeps the content it has while the sandbox does not answer, so it is dropped for nothing but its own event
  if (event !== 'test') revalidateTag(event === 'site.content' ? CONTENT_TAG : PROFILES_TAG, { expire: 0 });
  return Response.json({ ok: true, purged: event !== 'test' });
}
