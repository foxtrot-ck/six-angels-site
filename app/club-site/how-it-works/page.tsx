// /how-it-works of a club deployment ("So läuft's"): the visit in three numbered steps on one screen, with the hours and
// WhatsApp (6 Angels; the prices are /prices, components/club-site/angels/app-how.tsx). Only clubs with the angels club
// page have it; elsewhere the route answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AngelsClub } from '@/components/club-site/angels/angels-club';
import { PageTransition } from '@/components/site/page-transition';
import { clubWords } from '@/lib/club-site/wording';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() && clubSiteConfig()?.clubPage === 'angels' ? { title: (await clubWords(await clubLocale())).how.title } : {};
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
