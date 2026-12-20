// Club mode (README "Club sites"): CLUB_SITE=<club id> turns this deployment into one club's public site. Unset, the
// app is the directory exactly as before. Read at build time (theme, layout) and at run time (proxy, pages): set it
// for both. Edge- and config-safe: imports only the config registry.
import { CLUB_CONFIGS } from '../../clubs/registry';
import type { ClubSiteConfig } from './config';

let warned = false;

/** the club id from CLUB_SITE, or null in the directory deployment; an unknown id throws (a typo must not serve the directory) */
export function clubSiteId(value: string | undefined = process.env.CLUB_SITE): string | null {
  const v = (value ?? '').trim();
  if (!v) return null;
  if (!Object.hasOwn(CLUB_CONFIGS, v)) {
    if (!warned) {
      warned = true;
      console.error(`CLUB_SITE="${v}" is not a registered club (${Object.keys(CLUB_CONFIGS).join(', ')}).`);
    }
    throw new Error(`CLUB_SITE="${v}" is not a registered club`);
  }
  return v;
}

export const isClubMode = (value?: string): boolean => clubSiteId(value) !== null;

/** the active club's config, or null in the directory deployment */
export function clubSiteConfig(value?: string): ClubSiteConfig | null {
  const id = clubSiteId(value);
  return id ? CLUB_CONFIGS[id]! : null;
}

/** the active club's config; throws outside club mode (club pages check isClubMode first) */
export function requireClubConfig(): ClubSiteConfig {
  const c = clubSiteConfig();
  if (!c) throw new Error('not in club mode');
  return c;
}
