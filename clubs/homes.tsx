// Each club's own home page (clubs/<id>/Home.tsx), by club id. A club without one gets the placeholder home
// (components/club-site/placeholder-home.tsx).
import type { ComponentType } from 'react';
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import SixAngelsHome from './six-angels/Home';

export const CLUB_HOMES: Readonly<Record<string, ComponentType<ClubHomeProps>>> = {
  'six-angels': SixAngelsHome,
};
