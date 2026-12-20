// "/" of a club deployment (rewritten here by proxy.ts): the club's own home page (clubs/homes.tsx), else the
// placeholder home.
import { PageTransition } from '@/components/site/page-transition';
import { CLUB_HOMES } from '@/clubs/homes';
import { PlaceholderHome } from '@/components/club-site/placeholder-home';
import { clubOnly } from '@/lib/club-site/guard';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export default async function ClubHome() {
  clubOnly();
  const data = await clubPageData();
  // the pitch setting "home" can show the plain placeholder home instead of the club's own
  const Home = (data.site.pitch?.home !== 'placeholder' && CLUB_HOMES[data.site.config.id]) || PlaceholderHome;
  return (
    <PageTransition>
      <Home data={data} />
    </PageTransition>
  );
}
