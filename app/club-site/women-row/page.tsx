// /women-row: the women side by side as a row of cut-outs (components/club-site/angels/women-row.tsx), the women page until
// the flight took its place (Matthew, 2026-12-27). 6 Angels only, linked from nowhere. ?in=today and ?venue=<id> as on /women.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WomenRow } from '@/components/club-site/angels/women-row';
import { rowWomen } from '@/components/club-site/angels/women-row-data';
import { RosterOpen } from '@/components/club-site/phone/open-from-roster';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings, dateText, fill } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData, orderGirls } from '@/lib/club-site/page-data';
import { clubListLabels } from '@/lib/club-site/profile-labels';
import { clubWords, womenTitle } from '@/lib/club-site/wording';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: await womenTitle(await clubLocale()) } : {};
}

export default async function WomenRowPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  clubOnly();
  const data = await clubPageData();
  const { site, locale } = data;
  if (site.config.chrome !== 'angels') notFound();
  const { today, rest } = orderGirls(data.girls);
  const { in: when, venue } = await searchParams;
  const words = await clubWords(locale);
  const kicker = site.roster ? fill(clubStrings(locale).rosterWeekOf, { date: dateText(site.roster.weekOf, locale) }) : site.view.hours?.status?.text;
  return (
    <PageTransition>
      {/* on a phone her page opens as a circle from the woman that was tapped */}
      <RosterOpen prefixes={['/women/']} />
      <WomenRow title={await womenTitle(locale)} kicker={kicker} women={rowWomen(data, [...today, ...rest])} labels={clubListLabels(locale, words)} open={words.app.open} start={when === 'today' ? 'today' : typeof venue === 'string' ? venue : 'all'} />
    </PageTransition>
  );
}
