// /houses/<id>: one house (6 Angels): who is in today, what is known about the flat, how arriving works.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { houseById } from '@/clubs/six-angels/houses';
import { AngelsHouse } from '@/components/club-site/angels/angels-houses';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubWords } from '@/lib/club-site/wording';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ town: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { town } = await params;
  const house = houseById(town);
  if (!isClubMode()) return {};
  const { houses } = await clubWords(await clubLocale());
  return { title: house ? houses.house(house.town) : houses.title };
}

export default async function HousePage({ params }: Props) {
  clubOnly();
  const { town } = await params;
  const house = houseById(town);
  const data = await clubPageData();
  if (!house || data.site.config.chrome !== 'angels') notFound();
  return (
    <PageTransition>
      <AngelsHouse data={data} house={house} />
    </PageTransition>
  );
}
