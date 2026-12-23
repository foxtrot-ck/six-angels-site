// Each club's guide to sex work (clubs/<id>/guide.ts, shown at /straight-talk), by club id. A club without one has
// no such page (404). The neutral guide the directory shows is lib/guide/data.ts.
import type { Guide } from '@/lib/guide/types';

export const CLUB_GUIDES: Readonly<Record<string, Guide>> = {
};

/** the address of a club's guide, where it has one */
export const guideHref = (clubId: string): string | undefined => (CLUB_GUIDES[clubId] ? '/straight-talk' : undefined);
