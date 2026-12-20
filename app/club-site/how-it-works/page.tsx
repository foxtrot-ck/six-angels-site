// /how-it-works of a club deployment ("So läuft's"): a visit from both sides, how it works in three
// steps, discretion, the hours and the questions (6 Angels; the prices are /prices, components/club-site/angels/angels-club.tsx;
// the app's version on a phone). Only clubs with the angels club page have it; elsewhere the route answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AngelsClub } from '@/components/club-site/angels/angels-club';
import { PageTransition } from '@/components/site/page-transition';
import { angelsWords } from '@/clubs/six-angels/words';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() && clubSiteConfig()?.clubPage === 'angels' ? { title: angelsWords(await clubLocale()).how.title } : {};
}

export default async function HowItWorksPage() {
  clubOnly();
  if (clubSiteConfig()?.clubPage !== 'angels') notFound();
  const data = await clubPageData();
  return (
    <PageTransition>
      <AngelsClub data={data} />
    </PageTransition>
  );
}
