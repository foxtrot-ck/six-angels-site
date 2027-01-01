import type { NextConfig } from 'next';
import { PITCH_ORIGIN } from './lib/club-site/pitch-ticket';
import { clubPhoneProfile, themeName } from './themes';
import { twinFlavour, type TwinFlavour } from './twin/flavour';

// the club's theme (its config, or DIRECTORY_THEME): only its fonts are bundled and preloaded
const theme = themeName();
// her page on phones: an unknown or missing `phoneProfile` in the club's config is said here, once, as the build starts
clubPhoneProfile();

// the harmless twin of the site (twin/README.md; `npm run dev`): the same code with other facts, words and pictures, in one
// of two flavours. Off, nothing below differs from a site that never had one.
const twin = twinFlavour();
// a misspelt flavour must never become the real site
if (process.env.SITE_TWIN && !twin) throw new Error(`SITE_TWIN="${process.env.SITE_TWIN}" is no twin: "on", "dating" or empty (twin/README.md)`);
if (twin && (process.env.GATEWAY_URL || process.env.DIRECTORY_TOKEN || process.env.CLUB_DATABASE_URL)) throw new Error('SITE_TWIN with a gateway or a database: the twin shows only its own content (scripts/twin/run.mjs)');
const SHAPES_MODULES = {
  '@/clubs/six-angels/example-women': './twin/example-women.ts',
  '@/clubs/six-angels/look-lists': './twin/look-lists.ts',
  '@/lib/club-site/as-written': './twin/as-written.ts',
  '@/components/club-site/evening/silhouettes': './twin/silhouettes.tsx',
  '@/components/club-site/angels/stand-in': './twin/silhouettes.tsx',
};
const TWIN_MODULES: Record<TwinFlavour, Record<string, string>> = {
  shapes: SHAPES_MODULES,
  dating: {
    ...SHAPES_MODULES,
    '@/clubs/six-angels/example-women': './twin/dating/example-women.ts',
    '@/clubs/six-angels/look-lists': './twin/dating/look-lists.ts',
    '@/clubs/six-angels/names': './twin/dating/names.ts',
    '@/lib/club-site/as-written': './twin/dating/as-written.ts',
    // what reaches the browser's code, whole, so that nothing of the site's own comes with it
    '@/lib/club-site/message-words': './twin/dating/message-words.ts',
    '@/lib/directory/profile-labels': './twin/dating/profile-labels.ts',
    '@/components/club-site/intro/gate-words': './twin/dating/gate-words.ts',
    '@/components/club-site/disguise/flower-shop': './twin/dating/nothing.tsx',
    '@/components/club-site/kit/kit-tryout': './twin/dating/nothing.tsx',
    '@f-ck/lubekit/guest-open': './twin/dating/guest-open.ts',
    '@f-ck/lubekit/guest-bubble': './twin/dating/guest-bubble.ts',
    '@/components/club-site/angels/club-logo': './twin/dating/club-logo.tsx',
    '@/components/club-site/evening/silhouettes': './twin/dating/silhouettes.tsx',
    '@/components/club-site/angels/stand-in': './twin/dating/silhouettes.tsx',
  },
};

const nextConfig: NextConfig = {
  // written into the browser's code too, where the club's config is read
  env: { SITE_TWIN: twin ? process.env.SITE_TWIN! : '' },
  reactStrictMode: true,
  poweredByHeader: false,
  // the club's content JSON is read from disk at run time (CLUB_CONTENT_SOURCE=folder)
  outputFileTracingIncludes: { '/**': ['./clubs/*/content/**/*.json', ...(twin === 'dating' ? ['./twin/dating/content/**/*.json'] : [])] },
  serverExternalPackages: ['pg', 'sharp'],
  turbopack: { resolveAlias: { '@directory/theme-fonts': `./themes/${theme}/fonts.ts`, ...(twin ? TWIN_MODULES[twin] : {}) } },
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
          { key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${PITCH_ORIGIN}` },
        ],
      },
    ];
  },
};

export default nextConfig;
