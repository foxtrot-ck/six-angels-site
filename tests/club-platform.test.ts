// What every club site says about the platform (lib/club-site/platform.ts): the footer's "Powered by f-ck.co", the
// words around f-ck.co's guide at /guide, and where its links lead from a club site.
import { describe, expect, it } from 'vitest';
import { pageLinks } from '@/content/company/links';
import { GUIDES } from '@/content/company/pages';
import { clubRoute } from '@/lib/club-site/routes';
import { PLATFORM_URL, platformHref, platformLocale, platformWords } from '@/lib/club-site/platform';
import { buildCompanyGuide } from '@/lib/guide/company';

describe('the platform on a club site', () => {
  it('serves f-ck.co’s guide at /guide on every club site', () => {
    expect(clubRoute('/guide')).toEqual({ kind: 'rewrite', to: '/club-site/guide' });
    expect(clubRoute('/guide/')).toEqual({ kind: 'rewrite', to: '/club-site/guide' });
    expect(clubRoute('/guide/x').kind).toBe('notFound');
    expect(clubRoute('/company/guide').kind).toBe('notFound');
  });

  it('has the footer line and the guide’s words in the club languages, naming f-ck.co', () => {
    for (const locale of ['en', 'de', 'fr', 'it', 'de-CH']) {
      const w = platformWords(locale);
      expect(w.poweredBy.length).toBeGreaterThan(3);
      expect(w.guide).toContain('f-ck.co');
      expect(w.guideByline).toContain('f-ck.co');
      expect(w.guideShort).toMatch(/^Guid[ea]$/);
      expect(w.guideByline).toContain('{club}');
      expect(w.guideSource).toContain('f-ck.co');
    }
    expect(platformWords('de').poweredBy).not.toBe(platformWords('en').poweredBy);
    expect(platformWords('pt')).toBe(platformWords('en'));
  });

  it('reads the guide in the page language, English where f-ck.co has none', () => {
    expect(platformLocale('de-CH')).toBe('de');
    expect(platformLocale('it')).toBe('it');
    expect(platformLocale('pt')).toBe('en');
    for (const l of ['en', 'de', 'fr', 'it'] as const) expect(buildCompanyGuide(GUIDES[l]).chapters.length).toBeGreaterThan(5);
  });

  it('leads f-ck.co’s own links to its site, at f-ck.app while f-ck.co is switched off', () => {
    expect(PLATFORM_URL).toBe('https://f-ck.app');
    expect(platformHref('/company')).toBe(PLATFORM_URL);
    expect(platformHref('/company/de/straight-talk')).toBe(`${PLATFORM_URL}/de/straight-talk`);
    expect(platformHref(pageLinks('en').guide)).toBe(`${PLATFORM_URL}/guide`);
    expect(platformHref(pageLinks('fr').guide)).toBe(`${PLATFORM_URL}/fr/guide`);
    expect(platformHref('https://example.org/x')).toBe('https://example.org/x');
    for (const l of ['en', 'de', 'fr', 'it'] as const) for (const link of buildCompanyGuide(GUIDES[l]).copy.end.links) expect(platformHref(link.href)).toMatch(/^https:\/\/f-ck\.app(\/|$)/);
  });
});
