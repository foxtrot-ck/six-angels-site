// Pitch settings (README "Club sites"): the looks of a running club site, switched without a deploy.
// They lie over the club's config (clubs/<id>/config.ts): a setting left out keeps the config's value. Stored with the
// club's content: in the database as one club_content row (kind "settings", key "pitch"; scripts/club-upload.mjs never
// touches it, --prune removes profiles only), with the folder source as settings.json in the content folder, with the gateway
// source as settings.json among the site's files at the sandbox (gateway-content.ts), where the club changes them in its
// console (Site, Edit). This site only reads them.
// Read per request (cached per request), so a change shows on the next page load for every visitor.
import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { ClubSiteConfig } from './config';
import { contentDir, contentSource } from './source';
import { clubDatabaseUrl, clubPool, isMissingTable } from './db';
import { keptJson } from './gateway-content';
import { requireClubConfig } from './mode';
import { PitchSettings, applySettings, type AppliedConfig } from './settings-schema';

export { PitchSettings, applySettings, SETTING_CHOICES, type AppliedConfig } from './settings-schema';

const file = (config: ClubSiteConfig) => path.join(contentDir(config), 'settings.json');

async function readRaw(config: ClubSiteConfig): Promise<unknown> {
  if (contentSource() === 'gateway') return (await keptJson('settings.json')) ?? {};
  if (contentSource() === 'folder') {
    const f = file(config);
    return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as unknown) : {};
  }
  const url = clubDatabaseUrl();
  if (!url) return {};
  try {
    const r = await (await clubPool(url)).query<{ data: unknown }>("SELECT data FROM club_content WHERE club_id = $1 AND kind = 'settings' AND key = 'pitch'", [config.id]);
    return r.rows[0]?.data ?? {};
  } catch (e) {
    if (isMissingTable(e)) return {};
    throw e;
  }
}

/** the last settings read, per club: a failed read keeps the look the site had, not its default */
const lastGood = new Map<string, PitchSettings>();

/** the stored settings (invalid or missing: none) */
export const getSettings = cache(async (): Promise<PitchSettings> => {
  const config = requireClubConfig();
  let raw: unknown;
  try {
    raw = await readRaw(config);
  } catch (e) {
    console.warn('[club-site] settings read failed:', (e as Error)?.message?.split('\n')[0]);
    return lastGood.get(config.id) ?? {};
  }
  const parsed = PitchSettings.safeParse(raw);
  const settings = parsed.success ? parsed.data : {};
  lastGood.set(config.id, settings);
  return settings;
});

/** the active club's config with the stored settings over it */
export const effectiveConfig = cache(async (): Promise<AppliedConfig> => applySettings(requireClubConfig(), await getSettings()));
