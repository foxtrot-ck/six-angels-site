// 6 Angels' home: rekki.com's home kit (components/club-site/angels/angels-home.tsx) with the club's words
// (clubs/six-angels/words.ts).
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import { AngelsHome } from '@/components/club-site/angels/angels-home';

export default function SixAngelsHome({ data }: ClubHomeProps) {
  return <AngelsHome data={data} />;
}
