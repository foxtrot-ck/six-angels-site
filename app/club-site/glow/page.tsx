// /glow of a club deployment: a try-out (Matthew, 2026-12-24), linked from the home and the menus (lib/club-site/glow-link.ts). One question in place of lists of
// services: Glow names two or three women whose profiles fit (lib/club-site/glow.ts), or "See who's in". Only clubs
// with the angels club page have it; elsewhere the route answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AskGlow } from '@/components/club-site/angels/glow';
import { PageTransition } from '@/components/site/page-transition';
import { glowReportWords } from '@/clubs/six-angels/glow-report-words';
import { glowWords } from '@/clubs/six-angels/glow-words';
import { glowKey, MAX_QUESTION } from '@/lib/club-site/glow';
import { canReport } from '@/lib/club-site/glow-errors';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() && clubSiteConfig()?.clubPage === 'angels' ? { title: glowWords(await clubLocale()).title } : {};
}

export default async function GlowPage() {
  clubOnly();
  if (clubSiteConfig()?.clubPage !== 'angels') notFound();
  const locale = await clubLocale();
  return (
    <PageTransition>
      <AskGlow words={glowWords(locale)} report={canReport() ? glowReportWords(locale) : null} on={!!glowKey()} maxLength={MAX_QUESTION} />
    </PageTransition>
  );
}
