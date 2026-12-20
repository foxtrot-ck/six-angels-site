// 6 Angels' home (clubs/homes.tsx): the landing (angels-landing.tsx), one page for the phone, where it is the app's
// Today tab, and for the desktop.
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import { AngelsLanding } from './angels-landing';

export function AngelsHome({ data }: ClubHomeProps) {
  return <AngelsLanding data={data} />;
}
