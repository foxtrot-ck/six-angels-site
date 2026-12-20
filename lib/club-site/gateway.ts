// This club site as one of the gateway's directories (CLUB_PROFILE_SOURCE=gateway): the profiles workers granted to
// it, through @f-ck/sitekit, the same client any site built on the gateway uses. Server-only.
//
//   GATEWAY_URL               the gateway's origin
//   DIRECTORY_ID              this site's id on the gateway
//   DIRECTORY_TOKEN           this site's bearer token (shown once on the gateway's /operator)
//   DIRECTORY_WEBHOOK_SECRET  the gateway's webhook secret for this site (app/api/directory/webhook)
//   FCKCO_REALM               live (default) or sandbox: a pitch only takes a sandbox gateway's answers
//
// Every signature is checked by the kit; the list is cached for five minutes under PROFILES_TAG and purged by the
// gateway's webhook.
import 'server-only';
import { createClientState, createGatewayClient, type DirectoryProfile, type GatewayClient, type RequestKind } from '@f-ck/sitekit';
import { realm } from '@/lib/realm';

export const PROFILES_TAG = 'gateway-profiles';

const MAX_AGE: Record<RequestKind, number> = { profiles: 300, 'shown-at': 300, profile: 60, clubs: 60, roster: 0, shifts: 0 };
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

/** the verified profiles granted to this site (empty when the gateway is not configured or unreachable) */
export async function grantedProfiles(): Promise<DirectoryProfile[]> {
  return (await gatewayClient()?.profiles()) ?? [];
}
