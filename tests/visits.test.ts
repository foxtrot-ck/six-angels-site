// Counting visits (lib/club-site/visits.ts): what a page is counted as, and which visits count.
import { countedUrl } from '@f-ck/lubekit/visits';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { countedPage, countsVisit } from '../lib/club-site/visits';

afterEach(() => vi.unstubAllEnvs());

describe('counting visits', () => {
  it('never names a woman, a venue or a chat, and a name maps to itself', () => {
    for (const [path, name] of [['/', '/'], ['/women', '/women'], ['/women/vera', '/women/profile'], ['/women/vera/', '/women/profile'], ['/venues/langstrasse', '/venues/venue'], ['/messages/vera', '/messages/chat']] as const) {
      expect(countedPage(path), path).toBe(name);
      expect(countedPage(name), name).toBe(name);
    }
    expect(countedUrl('https://site.example/women/vera?look=x#top', countedPage)).toBe('https://site.example/women/profile');
  });

  it('leaves out the password page, the apps and every page not listed', () => {
    for (const path of ['/login', '/console', '/console/women/vera', '/me/x', '/girls/vera', '/for-the-house', '/prototype', '/women/vera/photos', '/xx']) expect(countedPage(path), path).toBeNull();
  });

  it('counts only visits from Switzerland, only when switched on', () => {
    const from = (country?: string) => new Headers(country ? { 'x-vercel-ip-country': country } : {});
    expect(countsVisit(from('CH'))).toBe(false);
    vi.stubEnv('CLUB_ANALYTICS', 'on');
    expect(countsVisit(from('CH'))).toBe(true);
    for (const other of ['DE', 'AT', undefined]) expect(countsVisit(from(other)), other).toBe(false);
  });
});
