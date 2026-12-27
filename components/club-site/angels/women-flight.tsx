// The women page as a flight, with its data: /women (app/club-site/girls), and on the harmless twin /fly-through as well,
// where a woman opens her page as a flight.
import { PageTransition } from '@/components/site/page-transition';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { clubListLabels } from '@/lib/club-site/profile-labels';
import { clubWords, womenTitle } from '@/lib/club-site/wording';
import { RosterOpen } from '../phone/open-from-roster';
import { FlyThrough } from './fly-through';
import { flyWomen } from './fly-through-data';

/** @param query the address's own: ?in=today or ?venue=<id>, the filter it starts on */
export async function WomenFlight({ data, query, flights = false }: { data: ClubPageData; query: Record<string, string | string[] | undefined>; flights?: boolean }) {
  const { today, rest } = orderGirls(data.girls);
  const words = await clubWords(data.locale);
  return (
    <PageTransition>
      {/* on a phone her page opens as a circle from the woman that was tapped */}
      <RosterOpen prefixes={['/women/']} />
      <FlyThrough title={await womenTitle(data.locale)} women={flyWomen(data, [...today, ...rest], flights, words)} open={words.app.open} prev={words.stage.prev} next={words.stage.next} labels={clubListLabels(data.locale, words)} start={query.in === 'today' ? 'today' : typeof query.venue === 'string' ? query.venue : 'all'} />
    </PageTransition>
  );
}
