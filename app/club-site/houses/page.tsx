// /venues of a club deployment (the folder keeps its old name): the studio map, the one listing of the club's venues
// (6 Angels, clubs/six-angels/houses.ts). Only clubs with the angels chrome have them; elsewhere the
// route answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AngelsHouses } from '@/components/club-site/angels/angels-houses';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubWords } from '@/lib/club-site/wording';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: (await clubWords(await clubLocale())).houses.title } : {};
}

export default async function HousesPage() {
  clubOnly();
  const data = await clubPageData();
  if (data.site.config.chrome !== 'angels') notFound();
  return (
    <PageTransition>
      <AngelsHouses data={data} />
    </PageTransition>
  );
}
