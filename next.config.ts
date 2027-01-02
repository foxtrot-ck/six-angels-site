import type { NextConfig } from 'next';
import { PITCH_ORIGINS } from './lib/club-site/pitch-ticket';
import { clubPhoneProfile, themeName } from './themes';

// the club's theme (its config, or DIRECTORY_THEME): only its fonts are bundled and preloaded
const theme = themeName();
// her page on phones: an unknown or missing `phoneProfile` in the club's config is said here, once, as the build starts
clubPhoneProfile();

// the harmless twin of the site (twin/README.md; `npm run dev`): the same code with other facts, words and pictures.
// Off, nothing below differs from a site that never had one.
const twin = process.env.SITE_TWIN === 'on';
if (twin && (process.env.GATEWAY_URL || process.env.DIRECTORY_TOKEN || process.env.CLUB_DATABASE_URL)) throw new Error('SITE_TWIN=on with a gateway or a database: the twin shows only its own content (scripts/twin/run.mjs)');
const TWIN_MODULES = {
  '@/clubs/six-angels/example-women': './twin/example-women.ts',
  '@/clubs/six-angels/look-lists': './twin/look-lists.ts',
  '@/lib/club-site/as-written': './twin/as-written.ts',
  '@/components/club-site/evening/silhouettes': './twin/silhouettes.tsx',
  '@/components/club-site/angels/stand-in': './twin/silhouettes.tsx',
};

const nextConfig: NextConfig = {
  // written into the browser's code too, where the club's config is read
  env: { SITE_TWIN: twin ? 'on' : '' },
  reactStrictMode: true,
  poweredByHeader: false,
  // the club's content JSON is read from disk at run time (CLUB_CONTENT_SOURCE=folder)
  outputFileTracingIncludes: { '/**': ['./clubs/*/content/**/*.json'] },
  serverExternalPackages: ['pg', 'sharp'],
  turbopack: { resolveAlias: { '@directory/theme-fonts': `./themes/${theme}/fonts.ts`, ...(twin ? TWIN_MODULES : {}) } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // the origin only, also between our own pages: Vercel's counter reads where a visit came from (lib/club-site/visits.ts)
          { key: 'Referrer-Policy', value: 'strict-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          // only the club's pitch may show it in a frame (lib/club-site/pitch-ticket.ts); where a browser knows this it
          // counts instead of the line above
          { key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${PITCH_ORIGINS.join(' ')}` },
        ],
      },
    ];
  },
};

export default nextConfig;
