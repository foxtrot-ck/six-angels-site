// Where a club deployment reads its content from (README "Club sites"): the local content folder, the
// database, or the sandbox (gateway-content.ts).
// Split from content.ts so the settings store can use it without importing the content reader.
import path from 'node:path';
import type { ClubSiteConfig } from './config';

export function contentDir(config: ClubSiteConfig): string {
  const dir = process.env.CLUB_CONTENT_DIR?.trim();
  return dir ? path.resolve(dir) : path.join(process.cwd(), config.contentFolder ?? `clubs/${config.id}/content`);
}

export type ContentSource = 'folder' | 'database' | 'gateway';

/** where this deployment reads its content (and its pictures) from */
export function contentSource(): ContentSource {
  const s = process.env.CLUB_CONTENT_SOURCE?.trim();
  if (s === 'folder' || s === 'database' || s === 'gateway') return s;
  return process.env.NODE_ENV === 'production' ? 'database' : 'folder';
}
