// /fly-through: the women page's women as a flight through the days they are in (components/club-site/angels/fly-through.tsx),
// beside the women page and linked from nowhere, to compare the two (Matthew, 2026-12-26). 6 Angels only. A woman opens her
// ordinary page; on the harmless twin (twin/route.ts) her page is a flight as well, still a try-out. To have that on the
// real site too: a rule for /fly-through/<slug> in lib/club-site/routes.ts, and `flights` below always true.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { angelsWords } from '@/clubs/six-angels/words';
import { FlyThrough } from '@/components/club-site/angels/fly-through';
import { flyWomen } from '@/components/club-site/angels/fly-through-data';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData, orderGirls } from '@/lib/club-site/page-data';
import { clubListLabels } from '@/lib/club-site/profile-labels';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: clubStrings(await clubLocale()).girlsTitle } : {};
}

export default async function FlyThroughPage() {
  clubOnly();
  const data = await clubPageData();
  if (data.site.config.chrome !== 'angels') notFound();
  const { today, rest } = orderGirls(data.girls);
  const words = angelsWords(data.locale);
  const labels = clubListLabels(data.locale);
  return (
    <PageTransition>
      <FlyThrough title={clubStrings(data.locale).girlsTitle} women={flyWomen(data, [...today, ...rest], process.env.SITE_TWIN === 'on')} open={words.app.open} prev={words.stage.prev} next={words.stage.next} nobody={labels.nobody} example={labels.exampleProfile} />
    </PageTransition>
  );
}
