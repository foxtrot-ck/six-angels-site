// The club's texts, pictures and looks from the sandbox (CLUB_CONTENT_SOURCE=gateway): this site's own private files at
// the gateway (its README, "A site's own files"), read with this site's token. The club edits them in its console there
// (Site, Edit), which only its owners and managers can open.
//
//   club.json        the club's record and texts, as in the content folder (content-schema.ts ClubFile)
//   settings.json    the looks
//   words.json       the headlines and buttons the club changed; wording.json, which this site sends, holds the designed
//                    ones (wording.ts)
//   v/<sha256>.jpg   a picture club.json names
//
// The women's profiles are not among them: they come from the gateway (gateway.ts), else the built-in examples. What
// the sandbox does not have, or while it has not answered yet, comes from the content folder (content.ts), so a pitch
// never goes blank. The texts are cached for a minute; the gateway's webhook drops them when the club saves (CONTENT_TAG). Server-only.
import 'server-only';
import { createHash } from 'node:crypto';
import { cache } from 'react';
import { createSiteFiles, type SiteFile, type SiteFiles } from '@f-ck/lubekit/site-files';
import { realm } from '@/lib/realm';
import { ClubFile } from './content-schema';
import { directoryId } from './gateway';

export const CONTENT_TAG = 'gateway-content';

const TEXTS = 'club.json';
const uncachedFiles = () => siteFiles(false);

function siteFiles(cached = true): SiteFiles | null {
  const gatewayUrl = process.env.GATEWAY_URL?.trim();
  const token = process.env.DIRECTORY_TOKEN?.trim();
  if (!gatewayUrl || !token || !directoryId()) return null;
  return createSiteFiles({
    gatewayUrl, token, directoryId: directoryId(), realm: realm(),
    warn: m => console.warn(`[club-site] ${m}`),
    // a picture's name is the hash of its bytes: one that was read never changes
    requestInit: kind => (!cached ? { cache: 'no-store' } : kind === 'list' ? { next: { tags: [CONTENT_TAG], revalidate: 60 } } : { cache: 'force-cache' }),
  });
}

/** the last answer: a sandbox that does not answer leaves the site as it was */
let last: SiteFile[] | null = null;
const keptFiles = cache(async (): Promise<SiteFile[]> => {
  const files = siteFiles();
  const kept = await files?.list();
  last = (kept && files ? await withFirstTexts(files, kept) : kept) ?? last;
  return last ?? [];
});

/**
 * The club's first texts, given once in CLUB_CONTENT_FIRST (club.json as text; real club content is never in git): sent
 * to the sandbox while it keeps none, so the club's console can open them. What the club saved there is never replaced.
 */
async function withFirstTexts(files: SiteFiles, kept: SiteFile[]): Promise<SiteFile[]> {
  const text = process.env.CLUB_CONTENT_FIRST?.trim();
  if (!text || kept.some(f => f.name === TEXTS)) return kept;
  try {
    const parsed = ClubFile.safeParse(JSON.parse(text));
    if (!parsed.success) throw new Error(problems(parsed.error));
    // the list may be a minute old: ask again, so texts saved since are not replaced
    const now = await uncachedFiles()?.list();
    if (!now || now.some(f => f.name === TEXTS)) return now ?? kept;
    await files.put(TEXTS, new TextEncoder().encode(text));
    return (await uncachedFiles()?.list()) ?? kept;
  } catch (e) {
    // a JSON error quotes the text it stopped at: only its kind is logged
    console.warn('[club-site] CLUB_CONTENT_FIRST not sent:', e instanceof SyntaxError ? 'not JSON' : (e as Error).message);
    return kept;
  }
}

/** the content of one text kept at the sandbox; undefined when there is none */
export async function keptJson(name: 'club.json' | 'settings.json' | 'words.json'): Promise<unknown> {
  return (await keptFiles()).find(f => f.name === name)?.json;
}

/** what this server has sent already, and when it may be sent again: never, or a minute after a failure */
const sent = new Map<string, number>();

/** keeps a text at the sandbox unless it is the one there; asked on every page, sent once */
export async function sendJson(name: 'wording.json', json: unknown): Promise<void> {
  const bytes = new TextEncoder().encode(JSON.stringify(json)), sha = shaOf(bytes);
  if (!last || Date.now() < (sent.get(sha) ?? 0)) return;
  sent.set(sha, Infinity);
  if (last.find(f => f.name === name)?.sha256 === sha) return;
  try {
    await siteFiles()?.put(name, bytes);
  } catch (e) {
    sent.set(sha, Date.now() + 60_000);
    console.warn(`[club-site] ${name} was not sent:`, (e as Error).message);
  }
}

/** the club's texts from the sandbox, or undefined when there are none a page could use */
export async function keptClub(): Promise<unknown> {
  const json = await keptJson('club.json');
  if (json === undefined) return undefined;
  const parsed = ClubFile.safeParse(json);
  if (parsed.success) return json;
  console.warn('[club-site] club.json at the sandbox left out:', problems(parsed.error));
  return undefined;
}

const shaOf = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const problems = (e: { issues: { path: PropertyKey[]; message: string }[] }) => e.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`).join('; ');

/** a picture kept at the sandbox, only with the bytes its name promises */
export async function keptPicture(name: string): Promise<Uint8Array | null> {
  const file = await siteFiles()?.read(name);
  return file && name.includes(shaOf(file.bytes)) ? file.bytes : null;
}
