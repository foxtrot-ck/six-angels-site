// The club's web app manifest: its name, colours and own monogram (public/icons/app-club-<id>-*.png).
import type { MetadataRoute } from 'next';
import { requireClubConfig } from '@/lib/club-site/mode';
import { CLUB_ICONS } from '@/lib/club-site/routes';
import { activeTheme } from '@/themes';

export default function manifest(): MetadataRoute.Manifest {
  const club = requireClubConfig();
  const { manifest: colours } = activeTheme();
  const icons: MetadataRoute.Manifest['icons'] = CLUB_ICONS.includes(club.id)
    ? [
        { src: `/icons/app-club-${club.id}-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: `/icons/app-club-${club.id}-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: `/icons/app-club-${club.id}-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ]
    : undefined;
  const display = club.chrome === 'angels' || club.chrome === 'panels' ? 'standalone' : 'browser';
  return { name: club.name, short_name: club.name, start_url: '/', display, background_color: colours.background, theme_color: colours.background, ...(icons ? { icons } : {}) };
}
