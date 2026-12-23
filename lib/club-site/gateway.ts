// This club site as one of the gateway's directories (CLUB_PROFILE_SOURCE=gateway): the profiles workers granted to
// it, through @f-ck/sitekit, the same client any site built on the gateway uses. Server-only.
//
//   GATEWAY_URL               the gateway's origin
//   DIRECTORY_ID              this site's id on the gateway
//   DIRECTORY_TOKEN           this site's bearer token (shown once on the gateway's /operator)
//   DIRECTORY_WEBHOOK_SECRET  the gateway's webhook secret for this site (app/api/directory/webhook)
//   FCKCO_REALM               live (default) or sandbox: a pitch only takes a sandbox gateway's answers
//
// Every signature is checked by the kit. On every page view it also asks the gateway who may be shown right now, and
// shows nobody without a yes; only the texts are cached (five minutes, PROFILES_TAG), dropped early by the webhook. The
// photos' addresses are this site's own links on the gateway, checked on every request: never copy or proxy them.
import 'server-only';
import { createClientState, createGatewayClient, type DirectoryProfile, type GatewayClient, type RequestKind } from '@f-ck/sitekit';
import { createGuestChat } from '@f-ck/sitekit/guest-chat';
import { realm } from '@/lib/realm';

export const PROFILES_TAG = 'gateway-profiles';

// rosters: as long as the gateway's own public cache (60 s), so a page of eight houses is not eight calls per view
const MAX_AGE: Record<RequestKind, number> = { profiles: 300, 'shown-at': 300, profile: 60, clubs: 60, roster: 60, shifts: 0, houses: 300 };
const state = createClientState();

export const directoryId = (): string => process.env.DIRECTORY_ID?.trim() ?? '';
export const webhookSecret = (): string | null => process.env.DIRECTORY_WEBHOOK_SECRET || null;

export function gatewayClient(): GatewayClient | null {
  const url = process.env.GATEWAY_URL?.trim();
  const token = process.env.DIRECTORY_TOKEN?.trim();
  if (!url || !token || !directoryId()) return null;
  return createGatewayClient({
    gatewayUrl: url,
    directoryId: directoryId(),
    token,
    state,
    realm: realm(),
    warn: m => console.warn(`[club-site] ${m}`),
    requestInit: kind => (MAX_AGE[kind] ? { next: { tags: [PROFILES_TAG], revalidate: MAX_AGE[kind] } } : { cache: 'no-store' }),
  });
}

let chat: ReturnType<typeof createGuestChat> | undefined;

/** the visitors' chat with the club (app/api/guest-chat); null when the gateway is not configured */
export function guestChat(): ReturnType<typeof createGuestChat> | null {
  const gatewayUrl = process.env.GATEWAY_URL?.trim();
  const token = process.env.DIRECTORY_TOKEN?.trim();
  if (!gatewayUrl || !token || !directoryId()) return null;
  return (chat ??= createGuestChat({ gatewayUrl, directoryId: directoryId(), token, realm: realm() }));
}

/** the verified profiles granted to this site (empty when the gateway is not configured or unreachable) */
export async function grantedProfiles(): Promise<DirectoryProfile[]> {
  return (await gatewayClient()?.profiles()) ?? [];
}

/**
 * Who is at which of this site's houses (docs/HOUSES.md in the gateway repository): the houses its directory may roster
 * at and each one's roster for the next `days`. null when the gateway is not configured, does not answer, or names no
 * house: the site then places nobody by house.
 */
export async function gatewayHouseRosters(days = 8, now = new Date()) {
  const client = gatewayClient();
  const houses = await client?.houses();
  if (!client || !houses?.houses.length) return null;
  const range = { from: now, to: new Date(now.getTime() + days * 86_400_000) };
  const rosters = await Promise.all(houses.houses.map(h => client.clubRoster(h.club_id, range, now)));
  return { houses: houses.houses, rosters: rosters.filter((r): r is NonNullable<typeof r> => !!r) };
}
