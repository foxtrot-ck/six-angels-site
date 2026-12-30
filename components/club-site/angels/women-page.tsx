// 6 Angels' women page (/women, app/club-site/girls): one page, the views the club's config names (`womenViews`,
// lib/club-site/women-view.ts), the flight when it names none. The flight has who is in today; the row and the grid have
// everyone, those in today first. ?in=today and ?venue=<id> open on that filter, ?view=<name> in that view.
import { cookies } from 'next/headers';
import { PageTransition } from '@/components/site/page-transition';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { clubStrings, dateText, fill } from '@/lib/club-site/i18n';
import { clubListLabels } from '@/lib/club-site/profile-labels';
import { womenView, WOMEN_VIEW_COOKIE, type WomenView } from '@/lib/club-site/women-view';
import { clubWords, womenTitle } from '@/lib/club-site/wording';
import { RosterOpen } from '../phone/open-from-roster';
import type { ViewSwitchProps } from './view-switch';
import { WomenFlight } from './women-flight';
import { WomenGrid } from './women-grid';
import { WomenRow } from './women-row';
import { rowWomen } from './women-row-data';

const FLIGHT_ONLY: readonly WomenView[] = ['flight'];

export async function WomenPage({ data, query }: { data: ClubPageData; query: Record<string, string | string[] | undefined> }) {
  const { site, locale } = data;
  const views = site.config.womenViews ?? FLIGHT_ONLY;
  const view = womenView(views, query.view, (await cookies()).get(WOMEN_VIEW_COOKIE)?.value);
  const words = await clubWords(locale);
  const switcher: ViewSwitchProps = { views, view, labels: words.app.views };
  if (view === 'flight') return <WomenFlight data={data} query={query} switcher={switcher} />;

  const { today, rest } = orderGirls(data.girls);
  // the entry screen has said that the women are invented and their pictures generated (config exampleNoticeOnce): no
  // line about it under them
  const said = Boolean(site.config.exampleProfiles && site.config.exampleNoticeOnce);
  const list = {
    title: await womenTitle(locale),
    women: rowWomen(data, [...today, ...rest]),
    said,
    labels: clubListLabels(locale, words),
    start: query.in === 'today' ? 'today' : typeof query.venue === 'string' ? query.venue : 'all',
    switcher,
  };
  const kicker = site.roster ? fill(clubStrings(locale).rosterWeekOf, { date: dateText(site.roster.weekOf, locale) }) : site.view.hours?.status?.text;
  return (
    <PageTransition>
      {/* on a phone her page opens as a circle from the woman that was tapped */}
      <RosterOpen prefixes={['/women/']} />
      {view === 'row' ? <WomenRow {...list} kicker={kicker} open={words.app.open} /> : <WomenGrid {...list} />}
    </PageTransition>
  );
}
