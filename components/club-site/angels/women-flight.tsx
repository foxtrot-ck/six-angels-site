// The women page as a flight, with its data: a view of /women (women-page.tsx), and on the harmless twin /fly-through as well,
// where a woman opens her page as a flight.
import { PageTransition } from '@/components/site/page-transition';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { clubListLabels } from '@/lib/club-site/profile-labels';
import { clubWords, womenTitle } from '@/lib/club-site/wording';
import { RosterOpen } from '../phone/open-from-roster';
import { FlyThrough } from './fly-through';
import { flyWomen } from './fly-through-data';
import type { ViewSwitchProps } from './view-switch';

/** @param query the address's own: ?venue=<id>, the venue it starts on; else everyone who is in today */
export async function WomenFlight({ data, query, switcher, flights = false }: { data: ClubPageData; query: Record<string, string | string[] | undefined>; /** the switch to the page's other views */ switcher?: ViewSwitchProps; flights?: boolean }) {
  const { today } = orderGirls(data.girls);
  const words = await clubWords(data.locale);
  return (
    <PageTransition>
      {/* on a phone her page opens as a circle from the woman that was tapped */}
      <RosterOpen prefixes={['/women/']} />
      <FlyThrough title={await womenTitle(data.locale)} women={flyWomen(data, today, flights)} open={words.app.open} prev={words.stage.prev} next={words.stage.next} labels={clubListLabels(data.locale, words)} switcher={switcher} start={typeof query.venue === 'string' ? query.venue : 'today'} />
    </PageTransition>
  );
}
