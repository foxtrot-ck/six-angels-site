// This club site as one of the gateway's directories (CLUB_PROFILE_SOURCE=gateway): the profiles workers granted to
// it, through @f-ck/lubekit, the same client any site built on the gateway uses. Server-only.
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
import { createClientState, createGatewayClient, type ClubRoster, type DirectoryHouses, type DirectoryProfile, type GatewayClient, type RequestKind } from '@f-ck/lubekit';
import { createGuestChat } from '@f-ck/lubekit/guest-chat';
import { realm } from '@/lib/realm';

export const PROFILES_TAG = 'gateway-profiles';

// rosters: as long as the gateway's own public cache (60 s), so a page of eight houses is not eight calls per view
const MAX_AGE: Record<RequestKind, number> = { profiles: 300, 'shown-at': 300, profile: 60, clubs: 60, roster: 60, shifts: 0, houses: 300 };
const state = createClientState();

/** the kit reads a refused roster or list of houses as "none" and says nothing: say which one, and the status */
const saysRefusals: typeof fetch = async (input, init) => {
  const response = await fetch(input, init);
  if (!response.ok) {
    const { pathname } = new URL(input instanceof Request ? input.url : input);
    if (/\/(roster|directory\/houses)$/.test(pathname)) console.warn(`[club-site] the gateway answered ${response.status} to ${pathname}`);
  }
  return response;
};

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
    fetch: saysRefusals,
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

const HOUR = 3_600_000;
/** how long the last good answer stands in for one that cannot be read */
const KEEP_MS = 2 * HOUR;
type Kept<T> = { at: number; value: T };
let keptHouses: Kept<DirectoryHouses> | undefined;
const keptRosters = new Map<string, Kept<ClubRoster>>();
const stillGood = <T>(kept: Kept<T> | undefined, at: number): T | null => (kept && at - kept.at < KEEP_MS ? kept.value : null);

/**
 * Who is at which of this site's houses (docs/HOUSES.md in the gateway repository): the houses its directory may roster
 * at and each one's roster for the next `days`. null when the gateway is not configured, does not answer, or names no
 * house: the site then places nobody by house.
 *
 * The rosters are asked from the start of the hour, not from this moment: the address is the cache's key, and one with
 * the milliseconds in it is never asked twice (every page view was then a call per house, and a house whose call failed
 * lost its women for that view). Whoever reads the shifts drops the ones that have ended. A house that cannot be read
 * keeps its last good answer: this server's own, else the hour before's, which the shared cache may still hold.
 */
export async function gatewayHouseRosters(days = 8, now = new Date()) {
  const client = gatewayClient();
  if (!client) return null;
  const at = now.getTime();
  const read = await client.houses();
  if (read) keptHouses = { at, value: read };
  const houses = read ?? stillGood(keptHouses, at);
  if (!houses?.houses.length) return null;

  const hour = Math.floor(at / HOUR) * HOUR;
  const ask = (clubId: string, start: number) => {
    const from = new Date(start);
    // an hour more than the days, so that the last one is whole at any minute
    return client.clubRoster(clubId, { from, to: new Date(start + days * 24 * HOUR + HOUR) }, from);
  };
  const rosters = await Promise.all(
    houses.houses.map(async ({ club_id }) => {
      const roster = await ask(club_id, hour);
      if (roster) {
        keptRosters.set(club_id, { at, value: roster });
        return roster;
      }
      const instead = stillGood(keptRosters.get(club_id), at) ?? (await ask(club_id, hour - HOUR));
      if (!instead) console.warn(`[club-site] no roster for the house ${club_id}: its women are not shown as in today`);
      return instead;
    }),
  );
  // `unread`: the houses whose roster could not be had, which is not the same as nobody being there
  return { houses: houses.houses, rosters: rosters.filter((r): r is ClubRoster => !!r), unread: houses.houses.filter((_, i) => !rosters[i]).map(h => h.club_id) };
}
