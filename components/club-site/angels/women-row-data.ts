// What the women page (fly-through.tsx) and the row (women-row.tsx) show of each woman, as plain data. Everything about her is from her own
// profile; what she has not filled in is left out. The figure: her own cut-out (media role "cutout"), else, for an
// invented woman only, a generated one (clubs/six-angels/looks.ts). A real woman without a cut-out stands there with
// her own first photo, never with somebody else's picture.
import { womenFigures, type WomanFigure } from '@/clubs/six-angels/looks';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { appGirls } from './app-data';

export interface RowWoman {
  id: string;
  href: string;
  name: string;
  age?: string;
  headline?: string;
  /** where from, the languages, her height: one short line each */
  facts: string[];
  /** her roster line, short ("In today") */
  when: string | null;
  today: boolean;
  house?: { id: string; town: string };
  figure?: WomanFigure;
  photo?: { url: string; alt: string; aiLabel?: string };
  example?: boolean;
}

export function rowWomen(data: ClubPageData, girls: ClubPageData['girls']): RowWoman[] {
  const app = new Map(appGirls(data, girls).map(a => [a.id, a]));
  const figures = womenFigures(data.girls.map(g => g.profile), data.locale);
  return girls.map(({ profile }) => {
    const { view } = profile;
    const a = app.get(profile.profileId);
    const photo = view.media?.items.find(m => m.kind === 'photo' && !m.blurred);
    return {
      id: profile.profileId,
      href: `/women/${profile.slug}`,
      name: profile.name,
      age: view.identity.age ?? undefined,
      headline: view.identity.headline ?? undefined,
      facts: [view.identity.nationality?.name, view.languages?.map(l => l.name).join(', '), view.attributes?.find(x => x.key === 'height')?.text].filter((x): x is string => !!x),
      when: a?.when ?? null,
      today: !!a?.today,
      house: a?.house,
      figure: figures.get(profile.profileId),
      photo: photo ? { url: photo.url, alt: photo.alt, aiLabel: photo.aiLabel } : undefined,
      example: Boolean(profile.example),
    };
  });
}
