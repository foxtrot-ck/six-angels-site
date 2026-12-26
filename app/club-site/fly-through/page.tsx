// /fly-through of the harmless twin (twin/route.ts): a try-out, linked from nowhere (Matthew, 2026-12-26). The women page's women
// as a flight through the days they are in (components/club-site/angels/fly-through.tsx). The real site answers 404: to
// put it there too, add '/fly-through' to PAGES in lib/club-site/routes.ts and take its line out of twin/route.ts.
import type { Metadata } from 'next';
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
  const { today, rest } = orderGirls(data.girls);
  const words = angelsWords(data.locale);
  const labels = clubListLabels(data.locale);
  return (
    <PageTransition>
      <FlyThrough title={clubStrings(data.locale).girlsTitle} women={flyWomen(data, [...today, ...rest])} open={words.app.open} prev={words.stage.prev} next={words.stage.next} nobody={labels.nobody} example={labels.exampleProfile} />
    </PageTransition>
  );
}
