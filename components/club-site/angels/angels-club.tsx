// 6 Angels' "So läuft's" page (/how-it-works; it was the club page, /club now redirects here): on every screen size the
// app's screen (app-how.tsx; from 768px up a narrow reading column). The facts come from the club's record and its
// words (clubs/six-angels/words.ts).
import type { ClubPageData } from '@/lib/club-site/page-data';
import { AppHow } from './app-how';

export function AngelsClub({ data }: { data: ClubPageData }) {
  return <AppHow data={data} />;
}
