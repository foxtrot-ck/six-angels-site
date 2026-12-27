// /prices of a club deployment: the prices as the club's record gives them, the bonus for every 6th visit and its
// terms, and how to pay (6 Angels, components/club-site/angels/app-prices.tsx). Only clubs with the angels club page
// have it; elsewhere the route answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppPrices } from '@/components/club-site/angels/app-prices';
import { PageTransition } from '@/components/site/page-transition';
import { clubWords } from '@/lib/club-site/wording';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() && clubSiteConfig()?.clubPage === 'angels' ? { title: (await clubWords(await clubLocale())).club.pricesTitle } : {};
}

export default async function PricesPage() {
  clubOnly();
  if (clubSiteConfig()?.clubPage !== 'angels') notFound();
  const data = await clubPageData();
  return (
    <PageTransition>
      <AppPrices data={data} />
    </PageTransition>
  );
}
