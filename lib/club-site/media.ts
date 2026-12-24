// The club site's private pictures (README "Club sites"): real people's photos, so never in git, never in public/,
// never through /_next/image or a public bucket. Served only by app/club-media to a signed-in visitor, from one of:
//
//   a local folder   with the folder content source (contentSource(), lib/club-site/content.ts): CLUB_MEDIA_DIR,
//                    else the content folder itself (the exported profile folders as they are, photos/… beside
//                    profile.json); every file's sha-256 is checked on read
//   the sandbox      with the gateway content source: a picture the content folder does not have, from this site's private
//                    files there (gateway-content.ts); its sha-256 is checked too
//
//   Postgres         with the database content source (the default in production): lib/club-site/db.ts, one row
//                    per picture, filled by scripts/club-upload.mjs:
//
//   CREATE TABLE IF NOT EXISTS club_media (club_id text NOT NULL, name text NOT NULL, content_type text NOT NULL,
//     width integer, height integer, bytes bytea NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(),
//     PRIMARY KEY (club_id, name))
//
// The name is the one the adapter gives (`p/<profile_id>/<sha256>.<ext>`, `v/<sha256>.<ext>`). A missing table, row
// or database is "no picture". The database URL is never logged. Server-only.
import 'server-only';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { contentDir, contentSource, inside, type ClubSite } from './content';
import { clubDatabaseUrl, clubPool, isMissingTable } from './db';
import { keptPicture } from './gateway-content';
import { MEDIA_WIDTHS } from './sizes';

export interface ClubMediaBytes { bytes: Uint8Array; contentType: string }

export const MEDIA_NAME = /^(?:p\/[a-z0-9-]{6,64}|v)\/[a-f0-9]{64}\.(?:jpg|png|webp|avif|webm|mov|mp4)$/;
const MAX_BYTES = 20 * 1024 * 1024;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', webm: 'video/webm', mov: 'video/quicktime', mp4: 'video/mp4' };
export const contentTypeOf = (name: string) => TYPES[name.slice(name.lastIndexOf('.') + 1)] ?? 'application/octet-stream';

/** the local folder, with the folder content source and under the gateway one */
export function mediaFolder(site: ClubSite): string | null {
  if (contentSource() === 'database') return null;
  const dir = process.env.CLUB_MEDIA_DIR?.trim();
  return dir ? path.resolve(dir) : contentDir(site.config);
}

async function fromFolder(root: string, site: ClubSite, name: string): Promise<ClubMediaBytes | null> {
  const entry = site.mediaFiles.get(name);
  const file = entry && inside(root, entry.file);
  if (!entry || !file) return null;
  try {
    const bytes = await readFile(file);
    if (bytes.length > MAX_BYTES || createHash('sha256').update(bytes).digest('hex') !== entry.sha256) return null;
    return { bytes: new Uint8Array(bytes), contentType: contentTypeOf(name) };
  } catch {
    return null;
  }
}

async function fromDatabase(url: string, clubId: string, name: string): Promise<ClubMediaBytes | null> {
  try {
    const r = await (await clubPool(url)).query<{ content_type: string; bytes: Buffer }>('SELECT content_type, bytes FROM club_media WHERE club_id = $1 AND name = $2', [clubId, name]);
    const row = r.rows[0];
    if (!row || !/^(?:image\/(?:webp|avif|jpeg|png)|video\/(?:webm|quicktime|mp4))$/.test(row.content_type)) return null;
    return { bytes: new Uint8Array(row.bytes), contentType: row.content_type };
  } catch (e) {
    if (!isMissingTable(e)) console.warn('[club-media] read failed:', (e as Error)?.message?.split('\n')[0]);
    return null;
  }
}

/** one picture a page of this club may show, or null */
export async function clubMedia(site: ClubSite, name: string): Promise<ClubMediaBytes | null> {
  if (!MEDIA_NAME.test(name) || !site.mediaNames.has(name)) return null;
  const folder = mediaFolder(site);
  if (folder) {
    const own = await fromFolder(folder, site, name);
    if (own || contentSource() === 'folder') return own;
    const bytes = await keptPicture(name);
    return bytes && { bytes, contentType: contentTypeOf(name) };
  }
  const url = clubDatabaseUrl();
  return url ? fromDatabase(url, site.config.id, name) : null;
}

/* ------------------------------------------------------------------ sizes ------------------------------------------------------------------ */

// A picture at a set width (`/club-media/<name>?w=1024`), as becaneparis.com serves its photos (256 … 2048 wide, the
// browser picks through srcset): a WebP, never larger than the original, transparency kept (the stage figures).
// Made on request and kept in memory, most recently used first, up to MEMO_BYTES.
const MEMO_BYTES = 96 * 1024 * 1024;
const memo = new Map<string, ClubMediaBytes>();
let memoBytes = 0;
/** what the memory counts and what it holds, in bytes (for the tests) */
export const sizedMemo = () => ({ counted: memoBytes, held: [...memo.values()].reduce((n, v) => n + v.bytes.byteLength, 0) });

/** the picture at width `w` (one of MEDIA_WIDTHS), or the original when it is already that narrow */
export async function sizedMedia(name: string, original: ClubMediaBytes, w: number): Promise<ClubMediaBytes> {
  if (!(MEDIA_WIDTHS as readonly number[]).includes(w) || !original.contentType.startsWith('image/')) return original;
  const key = `${name}@${w}`;
  const hit = memo.get(key);
  if (hit) {
    memo.delete(key);
    memo.set(key, hit);
    return hit;
  }
  const sharp = (await import('sharp')).default;
  const image = sharp(original.bytes, { failOn: 'none' });
  const meta = await image.metadata();
  if (!meta.width) return original;
  // at or under its own width: the same size, re-encoded (a PNG cut-out is several times lighter as WebP); never heavier
  const bytes = new Uint8Array(await image.resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 }).toBuffer());
  if (meta.width <= w && bytes.byteLength >= original.bytes.byteLength) return original;
  const out = { bytes, contentType: 'image/webp' };
  // two requests for one size can both make it: the second takes the first's place
  memoBytes += bytes.byteLength - (memo.get(key)?.bytes.byteLength ?? 0);
  memo.set(key, out);
  for (const [k, v] of memo) {
    if (memoBytes <= MEMO_BYTES) break;
    memo.delete(k);
    memoBytes -= v.bytes.byteLength;
  }
  return out;
}
