// The border between the sandbox and live (README "The sandbox border").
//
// A deployment is in exactly one realm, set by FCKCO_REALM for the build and at run time:
//
//   live      (the default; also when the variable is unset) real records only. Pitch content is never read, and a
//             profile without the woman's own signed consent is never shown, whatever other switches say.
//   sandbox   pitches and everything made for them: a sandbox gateway and directory with a database of their own, and
//             the clubs' sites in pitch dress that read from it (or, before that, from clubs/<id>/pitch-roster.ts).
//
// The two never meet, and that is held where the data is, not by convention:
//   the database   says which realm it belongs to (gateway_realm, one row); a deployment of the other realm refuses to
//                  use it (gateway/db/client.ts), whatever connection string it was given
//   the gateway    names its realm on every answer (REALM_HEADER); a directory or club site of the other realm does
//                  not use the answer (lib/directory/gateway.ts)
//   the keys       each gateway signs with its own
//
// Anything else in FCKCO_REALM is an error everywhere (a typo must not fall back to either side).
// Pure and edge-safe: proxy.ts, the content reader, the visibility policy, the gateway and scripts/check-realm.mjs
// all ask here.
export type Realm = 'live' | 'sandbox';

type Env = Record<string, string | undefined>;

export const REALM_VARIABLE = 'FCKCO_REALM';

export function realm(env: Env = process.env): Realm {
  const v = env[REALM_VARIABLE]?.trim() ?? '';
  if (v === '' || v === 'live') return 'live';
  if (v === 'sandbox') return 'sandbox';
  throw new Error(`${REALM_VARIABLE}="${v}" is neither "live" nor "sandbox"`);
}

export const isSandbox = (env: Env = process.env): boolean => realm(env) === 'sandbox';

/** the header every gateway answer carries, naming its realm */
export const REALM_HEADER = 'X-Fckco-Realm';

/**
 * Whether a gateway's answer may be used here: its realm must be this deployment's. An answer without the header
 * comes from a gateway from before the border, which is a live one: a sandbox never takes it.
 */
export function sameRealm(headers: { get(name: string): string | null }, env: Env = process.env): boolean {
  return (headers.get(REALM_HEADER)?.trim() || 'live') === realm(env);
}

/** the kinds of deployment proxy.ts tells apart */
export type DeploymentMode = 'club' | 'company' | 'personal' | 'directory';

/**
 * Why this deployment may not answer at all, or null: a realm that is not spelled right answers nowhere. Every kind
 * of deployment may be in either realm; what keeps them apart is the database marker and the gateway's header above.
 */
export function realmRefusal(_mode: DeploymentMode, env: Env = process.env): string | null {
  try {
    realm(env);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
