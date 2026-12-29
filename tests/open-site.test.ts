// The pictures of a site open to everyone (CLUB_SITE_OPEN=on): /club-media checks the visitor itself, besides proxy.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('@/lib/club-site/mode', () => ({ isClubMode: () => true }));
vi.mock('@/lib/club-site/content', () => ({ getClubSite: async () => ({}) }));
vi.mock('@/lib/club-site/media', () => ({
  clubMedia: async (_site: unknown, name: string) => (name === 'v/shown.webp' ? { bytes: new Uint8Array([1]), contentType: 'image/webp' } : null),
  sizedMedia: async (_name: string, original: unknown) => original,
}));
import { GET } from '@/app/club-media/[...name]/route';

const status = async (name: string) => (await GET(new Request(`http://site/club-media/${name}`), { params: Promise.resolve({ name: name.split('/') }) })).status;

describe('/club-media without a session', () => {
  afterEach(() => vi.unstubAllEnvs());
  const env = (open: string, password: string) => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('CLUB_SITE_OPEN', open);
    vi.stubEnv('CLUB_SITE_PASSWORD', password);
  };

  it('serves an open site, but only the pictures it shows', async () => {
    env('on', '');
    expect(await status('v/shown.webp')).toBe(200);
    expect(await status('v/hidden.webp')).toBe(404);
  });

  it('stays closed without the setting, and with a password whatever the setting says', async () => {
    env('', '');
    expect(await status('v/shown.webp')).toBe(401);
    env('on', 'secret');
    expect(await status('v/shown.webp')).toBe(401);
  });
});
