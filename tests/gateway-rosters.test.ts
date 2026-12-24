// Who is in today, read from the gateway (lib/club-site/gateway.ts gatewayHouseRosters): the same number on every view,
// whether or not every request gets through.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { housesOfPage } from '@/clubs/six-angels/houses';

const HOUSES = Array.from({ length: 8 }, (_, i) => `house-${i}`);
const at = (time: string) => new Date(`2026-12-24T${time}Z`);

/** a gateway with one woman per house; `refuses` says which paths get a 429; `asked` keeps every address */
let refuses: (path: string) => boolean;
let asked: string[];

const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'x-fckco-realm': 'live' } });

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('GATEWAY_URL', 'https://gateway.test');
  vi.stubEnv('DIRECTORY_ID', 'dir_test');
  vi.stubEnv('DIRECTORY_TOKEN', 'token');
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  refuses = () => false;
  asked = [];
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input);
    asked.push(url.pathname + url.search);
    if (refuses(url.pathname + url.search)) return answer({ error: 'rate_limited' }, 429);
    if (url.pathname.endsWith('/directory/houses')) return answer({ org_id: 'o', name: null, houses: HOUSES.map(club_id => ({ club_id, name: null, city: null, district: null, region: null })) });
    const club_id = url.pathname.split('/').at(-2)!;
    return answer({ club_id, shifts: [{ id: club_id, profile_id: `w-${club_id}`, club_id, starts_at: '2026-12-24T00:00:00Z', ends_at: '2026-12-25T00:00:00Z' }] });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const load = async () => {
  const { gatewayHouseRosters } = await import('@/lib/club-site/gateway');
  return async (now: Date) => (await gatewayHouseRosters(8, now))?.rosters.flatMap(r => r.shifts).length ?? 0;
};

describe('who is in today', () => {
  it('is asked under the same addresses all hour, so that the cache answers', async () => {
    const inToday = await load();
    for (const t of ['10:00:00.001', '10:17:03.250', '10:59:59.999']) expect(await inToday(at(t))).toBe(8);
    expect(new Set(asked).size).toBe(1 + HOUSES.length);
    // never from later than now, and eight whole days at any minute of the hour
    const q = new URL(asked.find(a => a.includes('/roster'))!, 'https://gateway.test').searchParams;
    expect(q.get('from')).toBe('2026-12-24T10:00:00.000Z');
    expect(q.get('to')).toBe('2027-01-01T11:00:00.000Z');
  });

  it('stays the same while some houses, all houses or the list of houses are refused', async () => {
    const inToday = await load();
    expect(await inToday(at('10:58:00'))).toBe(8);
    for (const refused of [/house-[0-4]\/roster/, /roster/, /directory\/houses/, /./]) {
      refuses = path => refused.test(path);
      expect(await inToday(at('11:02:00'))).toBe(8);
    }
    expect(vi.mocked(console.warn).mock.calls.flat()).toContain('[club-site] the gateway answered 429 to /api/v1/clubs/house-0/roster');
  });

  it('asks a server that has read nothing yet for the hour before, which the shared cache may hold', async () => {
    const inToday = await load();
    refuses = path => path.includes('from=2026-12-24T11');
    expect(await inToday(at('11:02:00'))).toBe(8);
  });

  it('names a house that could not be read, which is not an empty one', async () => {
    const { gatewayHouseRosters } = await import('@/lib/club-site/gateway');
    refuses = path => /house-3\/roster/.test(path);
    const read = await gatewayHouseRosters(8, at('10:00:00'));
    expect(read!.unread).toEqual(['house-3']);
    expect(read!.rosters).toHaveLength(7);
  });

  it('does not live on an old answer for ever', async () => {
    const inToday = await load();
    expect(await inToday(at('08:00:00'))).toBe(8);
    refuses = () => true;
    expect(await inToday(at('09:59:00'))).toBe(8);
    expect(await inToday(at('10:01:00'))).toBe(0);
  });
});

describe('the town of a woman from the gateway', () => {
  const page = (placedByRosters: boolean) =>
    ({ site: { config: { exampleProfiles: true }, shifts: [], placedByRosters }, girls: [{ profile: { profileId: 'a', slug: 'a', view: {} } }], now: at('10:00:00') }) as never;
  it('is never made up when the rosters cannot be read', () => {
    expect(housesOfPage(page(true)).size).toBe(0);
    // the site's own invented examples keep theirs, so every page can be tried
    expect(housesOfPage(page(false)).size).toBe(1);
  });
});
