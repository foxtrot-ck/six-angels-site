import type { NextConfig } from 'next';
import { clubPhoneProfile, themeName } from './themes';

// the club's theme (its config, or DIRECTORY_THEME): only its fonts are bundled and preloaded
const theme = themeName();
// her page on phones: an unknown or missing `phoneProfile` in the club's config is said here, once, as the build starts
clubPhoneProfile();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // the club's content JSON is read from disk at run time (CLUB_CONTENT_SOURCE=folder)
  outputFileTracingIncludes: { '/**': ['./clubs/*/content/**/*.json'] },
  serverExternalPackages: ['pg', 'sharp'],
  turbopack: { resolveAlias: { '@directory/theme-fonts': `./themes/${theme}/fonts.ts` } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // the origin only, also between our own pages: Vercel's counter reads where a visit came from (lib/club-site/visits.ts)
          { key: 'Referrer-Policy', value: 'strict-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

export default nextConfig;
