// The site's web app manifest: the club's name, colours and own icon (public/icons/app-club-<id>-*.png), or the look a
// visitor chose for the home screen (?as=weather-de, lib/club-site/looks.ts). Public, before the password: browsers
// fetch it without cookies, which is why the look is in the address.
import type { MetadataRoute } from 'next';
import { requireClubConfig } from '@/lib/club-site/mode';
import { LOOK_PARAM, lookIcon, readLook } from '@/lib/club-site/looks';
import { CLUB_ICONS } from '@/lib/club-site/routes';
import { activeTheme } from '@/themes';

const icons = (path: (size: 192 | 512) => string): MetadataRoute.Manifest['icons'] => [
  { src: path(192), sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: path(512), sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: path(512), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

export function GET(request: Request): Response {
  const club = requireClubConfig();
  const { manifest: colours } = activeTheme();
  const look = readLook(new URL(request.url).searchParams.get(LOOK_PARAM));
  const name = look?.name ?? club.name;
  const start = look ? `/?${LOOK_PARAM}=${look.token}` : '/';
  const own = CLUB_ICONS.includes(club.id) ? { icons: icons(size => `/icons/app-club-${club.publicId ?? club.id}-${size}.png`) } : {};
  const manifest: MetadataRoute.Manifest = {
    id: start,
    name,
    short_name: name,
    start_url: start,
    scope: '/',
    display: club.chrome === 'angels' || club.chrome === 'panels' ? 'standalone' : 'browser',
    background_color: colours.background,
    theme_color: colours.background,
    ...(look ? { icons: icons(size => lookIcon(look.id, size)) } : own),
  };
  return Response.json(manifest, { headers: { 'Content-Type': 'application/manifest+json' } });
}
