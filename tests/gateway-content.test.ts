// CLUB_CONTENT_SOURCE=gateway: the club's texts, pictures and looks from the site's own private files at the sandbox
// (lib/club-site/gateway-content.ts), against a stand-in for the gateway's /api/v1/directory/files. The built-in
// content stays the fallback, so a pitch never goes blank.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createHash, createHmac } from 'node:crypto';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

/** what a page leaves for after its answer */
const later = vi.hoisted(() => [] as (() => Promise<void>)[]);
vi.mock('next/server', async original => ({ ...(await original<object>()), after: (f: () => Promise<void>) => { later.push(f); } }));

const CLUB = readdirSync(path.resolve(import.meta.dirname, '../clubs'), { withFileTypes: true }).find(d => d.isDirectory())!.name;
const CONTENT = path.resolve(import.meta.dirname, '../clubs', CLUB, 'content');
const builtIn = () => JSON.parse(readFileSync(path.join(CONTENT, 'club.json'), 'utf8')) as { record: { identity: { trading_name: string } }; photos?: { file: string; sha256: string; width: number; height: number }[] };
const shaOf = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const bytes = (v: unknown) => new Uint8Array(Buffer.from(JSON.stringify(v)));

/** what the stand-in keeps, and how it answers */
let kept: Map<string, Uint8Array>;
let status: number;
let calls: string[];
const headers = { 'X-Fckco-Realm': 'sandbox' };
const gateway: typeof fetch = async (input, init) => {
  const { pathname } = new URL(String(input));
  const name = decodeURIComponent(pathname.replace('/api/v1/directory/files', '').replace(/^\//, ''));
  const method = init?.method ?? 'GET';
  calls.push(`${method} ${name}`);
  if (new Headers(init?.headers).get('authorization') !== 'Bearer test-token') return Response.json({}, { status: 401, headers });
  if (status !== 200) return Response.json({ message: 'no' }, { status, headers });
  if (!name) {
    return Response.json({ directory_id: 'dir_test', files: [...kept].map(([n, b]) => ({ name: n, content_type: 'x', sha256: shaOf(b), size: b.length, updated_at: new Date(0).toISOString(), ...(n.endsWith('.json') ? { json: JSON.parse(Buffer.from(b).toString()) } : {}) })) }, { headers });
  }
  if (method === 'PUT') kept.set(name, new Uint8Array(init!.body as Uint8Array<ArrayBuffer>));
  else if (method === 'DELETE') kept.delete(name);
  else return kept.has(name) ? new Response(kept.get(name) as BodyInit, { headers: { ...headers, 'Content-Type': 'image/jpeg' } }) : Response.json({}, { status: 404, headers });
  return Response.json({}, { headers });
};

const load = async () => ({
  ...(await import('@/lib/club-site/content')), ...(await import('@/lib/club-site/settings')),
  ...(await import('@/lib/club-site/media')), ...(await import('@/lib/club-site/gateway-content')),
});

beforeEach(() => {
  vi.resetModules();
  [kept, status, calls] = [new Map(), 200, []];
  vi.stubGlobal('fetch', gateway);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  for (const [k, v] of Object.entries({ CLUB_SITE: CLUB, FCKCO_REALM: 'sandbox', CLUB_CONTENT_SOURCE: 'gateway', CLUB_PROFILE_SOURCE: '', GATEWAY_URL: 'https://gw.test', DIRECTORY_ID: 'dir_test', DIRECTORY_TOKEN: 'test-token' })) vi.stubEnv(k, v);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const renamed = (name: string) => {
  const club = builtIn();
  club.record.identity.trading_name = name;
  return club;
};

describe('what the site shows', () => {
  it("the sandbox's texts, with the site's own example women", async () => {
    kept.set('club.json', bytes(renamed('Kept Name')));
    const site = await (await load()).getClubSite();
    expect(site.name).toBe('Kept Name');
    expect(site.profiles.length).toBeGreaterThan(0);
  });

  it.each([
    ['keeps nothing', () => {}],
    ['does not answer', () => { status = 500; }],
    ['keeps texts that do not parse', () => { kept.set('club.json', bytes({ nonsense: true })); }],
  ])('the built-in content while the sandbox %s', async (_, arrange) => {
    arrange();
    expect((await (await load()).getClubSite()).name).toBe(builtIn().record.identity.trading_name);
  });

  it('what it read last while the sandbox does not answer', async () => {
    kept.set('club.json', bytes(renamed('Kept Name')));
    kept.set('settings.json', bytes({ disguise: true }));
    const site = await load();
    await site.getClubSite();
    status = 500;
    expect((await site.getClubSite()).name).toBe('Kept Name');
    expect(await site.getSettings()).toEqual({ disguise: true });
  });

  it('keeps no real club content in the repository: only the name', () => {
    const { record, ...rest } = builtIn() as unknown as { record: Record<string, unknown> };
    expect(rest).toEqual({});
    expect(Object.keys(record).sort()).toEqual(['club_id', 'hours', 'identity', 'language_of_truth', 'location', 'schema_version']);
    expect(record.location).toEqual({ country: 'CH' });
    expect(record.hours).toEqual({ timezone: 'Europe/Zurich' });
  });

  it('asks the sandbox for nothing with another source', async () => {
    vi.stubEnv('CLUB_CONTENT_SOURCE', 'folder');
    await (await load()).getClubSite();
    expect(calls).toEqual([]);
  });
});

describe('headlines and buttons', () => {
  const words = async () => { later.length = 0; return import('@/lib/club-site/wording'); };
  const afterwards = async () => { for (const f of later.splice(0)) await f(); };
  const puts = () => calls.filter(c => c.startsWith('PUT'));

  it('shows what the club made of them, in their language, and the designed ones for the rest', async () => {
    const { clubWords } = await words();
    const designed = await clubWords('de');
    // the site has no words of its own at the second to fourth: they change nothing
    kept.set('words.json', bytes({ 'landing.line': { de: 'Willkommen.', en: 'Welcome.' }, 'landing.write': { es: 'x' }, 'hero.title': { de: 'x' }, constructor: { de: 'x' } }));
    vi.resetModules();
    const { houses: { house, ...houses }, ...own } = await (await words()).clubWords('de-CH');
    expect(own.landing).toEqual({ ...designed.landing, line: 'Willkommen.' });
    expect(own.hero).toEqual(designed.hero);
    // the texts with a name in them are functions, and stay
    expect(house('Zug')).toBe(designed.houses.house('Zug'));
    expect(houses.title).toBe(designed.houses.title);
  });
  it("and on the women's page and a woman's own", async () => {
    kept.set('words.json', bytes({ 'women.title': { fr: 'Elles' }, 'her.week': { fr: 'Bientôt' }, 'herPhone.write': { fr: 'Écris' } }));
    const own = await words();
    expect([await own.womenTitle('fr'), (await own.herWords('fr')).week, (await own.herPhoneWords('fr')).write]).toEqual(['Elles', 'Bientôt', 'Écris']);
    expect((await own.herWords('fr')).write('Ana')).toContain('Ana');
  });
  it('the designed one where a changed text is empty, no text, or lost what the site fills in', async () => {
    const designed = JSON.stringify(await (await words()).clubWords('en'));
    kept.set('words.json', bytes({ 'club.bonusCard.count': { en: 'no number' }, 'landing.write': { en: ' ' }, 'landing.line': null, 'nav.how': { en: 3 } }));
    vi.resetModules();
    expect(JSON.stringify(await (await words()).clubWords('en'))).toEqual(designed);
  });
  it('never what may not be changed, whoever wrote it into the file', async () => {
    const { clubWords, herWords } = await words();
    const designed = [(await clubWords('en')).footer, (await herWords('en')).limits.condom];
    kept.set('words.json', bytes({ 'footer.adults': { en: 'x' }, 'footer.sandbox': { en: 'x' }, 'her.limits.condom': { en: 'x' } }));
    vi.resetModules();
    const own = await words();
    expect([(await own.clubWords('en')).footer, (await own.herWords('en')).limits.condom]).toEqual(designed);
  });
  it('sends the designed ones once, and not when they are there already', async () => {
    const { clubWords, herWords, designedWording } = await words();
    await clubWords('en');
    await herWords('de');
    await afterwards();
    expect(puts()).toEqual(['PUT wording.json']);
    expect(JSON.parse(Buffer.from(kept.get('wording.json')!).toString())).toEqual(designedWording());
    vi.resetModules();
    await (await words()).clubWords('en');
    await afterwards();
    expect(puts()).toHaveLength(1);
  });
  it('tries again a minute after it could not', async () => {
    const { clubWords } = await words();
    await clubWords('en');
    status = 500;
    await afterwards();
    status = 200;
    await clubWords('en');
    await afterwards();
    expect([puts().length, kept.has('wording.json')]).toEqual([1, false]);
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 61_000);
    await clubWords('en');
    await afterwards();
    expect([puts().length, kept.has('wording.json')]).toEqual([2, true]);
  });
  it.each([['CLUB_CONTENT_SOURCE', 'folder'], ['VERCEL_ENV', 'preview']])('sends nothing with %s=%s', async (k, v) => {
    vi.stubEnv(k, v);
    await (await words()).clubWords('en');
    await afterwards();
    expect(puts()).toEqual([]);
  });
  it('sends every word that is listed, in all four languages', async () => {
    const { designedWording, SOURCES } = await words();
    const all = designedWording(), keys = Object.keys(all);
    for (const { prefix, shown } of SOURCES) for (const s of shown) {
      const way = new RegExp(`^${(prefix + s).replaceAll('.', '\\.').replaceAll('*', '[^.]+')}$`);
      expect(keys.some(k => way.test(k)), prefix + s).toBe(true);
    }
    for (const [key, texts] of Object.entries(all)) expect(Object.keys(texts), key).toEqual(['de', 'en', 'fr', 'it']);
  });
  it('keeps back the age rule, what is invented or generated, and what a woman says for herself', async () => {
    const keys = Object.keys((await words()).designedWording());
    expect(keys.filter(k => /^footer|^profile|^parts|^app\.messages|limits|condom|herTerms|sandbox|adults|\.ai$|example|demo|\.key$|\.icon$/i.test(k))).toEqual(['herPhone.sections.limits']);
  });
});

describe('the looks and pictures', () => {
  const picture = async (color: string) => new Uint8Array(await sharp({ create: { width: 30, height: 20, channels: 3, background: color } }).jpeg().toBuffer());

  it('the looks kept at the sandbox lie over the design', async () => {
    kept.set('settings.json', bytes({ intro: false, chrome: 'bar' }));
    const site = await load();
    expect(await site.getSettings()).toEqual({ intro: false, chrome: 'bar' });
    expect((await site.effectiveConfig()).chrome).toBe('bar');
  });

  it('serves a picture only the sandbox has', async () => {
    const fresh = await picture('#336699');
    const name = `v/${shaOf(fresh)}.jpg`;
    kept.set(name, fresh);
    kept.set('club.json', bytes({ ...builtIn(), photos: [{ file: 'venue/new.jpg', sha256: shaOf(fresh), width: 30, height: 20 }] }));
    const site = await load();
    const shown = await site.getClubSite();
    expect(shown.venuePhotos[0]).toMatchObject({ width: 30, height: 20 });
    expect(Buffer.from((await site.clubMedia(shown, name))!.bytes).equals(Buffer.from(fresh))).toBe(true);
  });

  it('refuses a picture whose bytes are not the ones named', async () => {
    kept.set('club.json', bytes({ ...builtIn(), photos: [{ file: 'venue/x.jpg', sha256: 'a'.repeat(64), width: 30, height: 20 }] }));
    kept.set(`v/${'a'.repeat(64)}.jpg`, await picture('#000000'));
    const site = await load();
    expect(await site.clubMedia(await site.getClubSite(), `v/${'a'.repeat(64)}.jpg`)).toBeNull();
  });

  it("sends the club's first texts once, and never over texts it keeps", async () => {
    vi.stubEnv('CLUB_CONTENT_FIRST', JSON.stringify(renamed('First Name')));
    expect((await (await load()).getClubSite()).name).toBe('First Name');
    expect(calls.filter(c => c.startsWith('PUT'))).toEqual(['PUT club.json']);
    kept.set('club.json', bytes(renamed('Saved Since')));
    vi.resetModules();
    expect((await (await load()).getClubSite()).name).toBe('Saved Since');
    expect(calls.filter(c => c.startsWith('PUT'))).toHaveLength(1);
  });

  it.each(['{ broken "secret words"', '{"nonsense":true}'])('sends no first texts a page could not use', async text => {
    vi.stubEnv('CLUB_CONTENT_FIRST', text);
    expect((await (await load()).getClubSite()).name).toBe('6 Angels');
    expect(calls.some(c => c.startsWith('PUT'))).toBe(false);
    expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain('secret words');
  });

  it('writes nothing to the sandbox otherwise', async () => {
    await (await load()).getClubSite();
    expect(calls.every(c => c.startsWith('GET'))).toBe(true);
  });
});

describe("the gateway's webhook", () => {
  const hook = async (event: string) => {
    vi.stubEnv('DIRECTORY_WEBHOOK_SECRET', 'hook-secret');
    const revalidateTag = vi.fn();
    vi.doMock('next/cache', () => ({ revalidateTag }));
    const { POST } = await import('@/app/api/directory/webhook/route');
    const body = JSON.stringify({ event, directory_id: 'dir_test' });
    const t = Math.floor(Date.now() / 1000);
    const v1 = createHmac('sha256', 'hook-secret').update(`${t}.${body}`).digest('hex');
    const r = await POST(new Request('https://site.test', { method: 'POST', body, headers: { 'x-wsp-signature': `t=${t},v1=${v1}` } }));
    vi.doUnmock('next/cache');
    return [r.status, revalidateTag.mock.calls.map(c => c[0])];
  };
  it('drops the texts when the club saved, and the profiles for everything else', async () => {
    expect(await hook('site.content')).toEqual([200, ['gateway-content']]);
    expect((await hook('profile.updated'))[1]).not.toContain('gateway-content');
    expect(await hook('test')).toEqual([200, []]);
  });
});
