// The club site's database (README "Club sites"): where a deployed club reads its content (club_content) and its
// private pictures (club_media), both filled by scripts/club-upload.mjs. The URL comes from CLUB_DATABASE_URL, else
// CLUB_MEDIA_DATABASE_URL, else DATABASE_URL, and is never logged. Never used under test. Server-only.
import 'server-only';
import type { Pool } from 'pg';

export function clubDatabaseUrl(): string | null {
  const url = process.env.CLUB_DATABASE_URL || process.env.CLUB_MEDIA_DATABASE_URL || process.env.DATABASE_URL;
  if (!url || process.env.NODE_ENV === 'test' || process.env.VITEST) return null;
  return url;
}

type G = { __clubSitePool?: Promise<Pool> };
const g = globalThis as unknown as G;

export function clubPool(url: string): Promise<Pool> {
  // the promise is kept, not the pool: two first calls at once share it
  g.__clubSitePool ??= import('pg').then(({ Pool }) => {
    const pool = new Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000 });
    // an idle client's error (the database closing it) must not crash the process
    pool.on('error', () => {});
    return pool;
  });
  return g.__clubSitePool;
}

/** undefined_table: the upload script has not run yet */
export const isMissingTable = (e: unknown) => (e as { code?: string })?.code === '42P01';
