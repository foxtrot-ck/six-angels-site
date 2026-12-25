// The installed app stays on the newest version (lib/club-site/version.ts, components/club-site/install/fresh-app.tsx).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../app/api/version/route';
import { ALWAYS_PUBLIC, clubRoute } from '../lib/club-site/routes';
import { isOutdated } from '../lib/club-site/version';

afterEach(() => vi.unstubAllEnvs());

describe('version', () => {
  it('says which deployment is live, is never kept, and is readable before the password', async () => {
    vi.stubEnv('VERCEL_DEPLOYMENT_ID', 'dpl_new');
    const answer = GET();
    expect(await answer.json()).toEqual({ version: 'dpl_new' });
    expect(answer.headers.get('Cache-Control')).toContain('no-store');
    expect(ALWAYS_PUBLIC.test('/api/version')).toBe(true);
    expect(ALWAYS_PUBLIC.test('/api/versions')).toBe(false);
    expect(clubRoute('/api/version')).toEqual({ kind: 'pass' });
  });

  it('loads again for a newer version, once each', () => {
    expect(isOutdated('dpl_old', 'dpl_new', null)).toBe(true);
    expect(isOutdated('dpl_old', 'dpl_newer', 'dpl_new')).toBe(true);
    expect(isOutdated('dpl_old', 'dpl_new', 'dpl_new')).toBe(false);
    expect(isOutdated('dpl_new', 'dpl_new', null)).toBe(false);
  });

  it('stays put when the server did not say', () => {
    for (const nothing of [null, undefined, '', 3]) expect(isOutdated('dpl_old', nothing, null)).toBe(false);
  });
});
