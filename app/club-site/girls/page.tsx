// /girls of a club deployment: who is in today first, then everyone else, as the club's card grid with each one's
// roster line ("Roster for the week of …" says which week it shows); or, with config `girlsList: "directory"` (Club
// Maxim), the directory's own list (components/club-site/club-girls-list.tsx: the filter over a grid of overlay cards,
// two columns on phones), under the club's own title. 6 Angels (the angels chrome) shows one screen instead: the women
// as a row of cut-outs that the wheel moves sideways (components/club-site/angels/women-row.tsx). There ?in=today opens
// it on who is in today and ?venue=<id> on one venue.
import { clubLocale } from '@/lib/club-site/locale';
import type { Metadata } from 'next';
import { GirlGrid } from '@/components/club-site/girl-card';
import { PageTransition } from '@/components/site/page-transition';
import { clubGirls } from '@/components/club-site/club-cards';
import { ClubGirlsList } from '@/components/club-site/club-girls-list';
import { DirectoryParts } from '@/components/club-site/directory-parts';
import { WomenRow } from '@/components/club-site/angels/women-row';
import { rowWomen } from '@/components/club-site/angels/women-row-data';
import { RosterOpen } from '@/components/club-site/phone/open-from-roster';
import { clubListLabels } from '@/lib/club-site/profile-labels';
import { clubWords, womenTitle } from '@/lib/club-site/wording';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings, dateText, fill } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData, orderGirls } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: await womenTitle(await clubLocale()) } : {};
}

export default async function GirlsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  clubOnly();
  const data = await clubPageData();
  const { site, locale } = data;
  const t = clubStrings(locale);
  const { today, rest } = orderGirls(data.girls);
  const status = site.view.hours?.status?.text;
  const week = site.roster ? fill(t.rosterWeekOf, { date: dateText(site.roster.weekOf, locale) }) : null;
  if (site.config.chrome === 'angels') {
    const { in: when, venue } = await searchParams;
    const words = await clubWords(locale);
    return (
      <PageTransition>
        {/* on a phone her page opens as a circle from the woman that was tapped */}
        <RosterOpen prefixes={['/women/']} />
        <WomenRow title={await womenTitle(locale)} kicker={week ?? status} women={rowWomen(data, [...today, ...rest])} labels={clubListLabels(locale, words)} open={words.app.open} start={when === 'today' ? 'today' : typeof venue === 'string' ? venue : 'all'} />
      </PageTransition>
    );
  }
  if (site.config.girlsList === 'directory') {
    const kicker = week ?? status;
    return (
      <PageTransition>
        <DirectoryParts>
          <main className="page-width pt-4 pb-16 md:pt-6">
            <header className="mb-8 grid gap-3">
              {kicker && <p className="label text-muted-foreground">{kicker}</p>}
              <h1 className="font-display text-display text-balance">{t.girlsTitle}</h1>
            </header>
            <ClubGirlsList girls={clubGirls(data, [...today, ...rest])} base="/girls" labels={clubListLabels(locale)} open="all" />
          </main>
        </DirectoryParts>
      </PageTransition>
    );
  }
  return (
    <PageTransition>
      <main className="page-width pt-10 md:pt-16">
        <div className="mb-10 md:mb-14">
          {status && <p className="mb-4 label text-muted-foreground">{status}</p>}
          <h1 className="font-display text-display text-balance">{t.girlsTitle}</h1>
          <p className="mt-4 max-w-xl text-lead text-pretty text-muted-foreground">{t.girlsLead}</p>
          {site.roster && (
            <p className="mt-3 text-small text-muted-foreground" data-testid="roster-week">
              {fill(t.rosterWeekOf, { date: dateText(site.roster.weekOf, locale) })}
              {site.roster.asOf && ` · ${fill(t.rosterAsOf, { date: dateText(site.roster.asOf, locale) })}`}
            </p>
          )}
        </div>
        <section aria-labelledby="today-heading" data-testid="in-today">
          <h2 id="today-heading" className="mb-6 font-display text-heading">
            {t.inToday}
          </h2>
          {today.length ? (
            <GirlGrid items={today} locale={locale} eagerFirst={4} />
          ) : (
            <p className="text-ui text-muted-foreground">{t.nobodyToday}</p>
          )}
        </section>
        {rest.length > 0 && (
          <section aria-labelledby="everyone-heading" className="mt-14 border-t border-rule pt-10 md:mt-20 md:pt-14" data-testid="everyone">
            <h2 id="everyone-heading" className="mb-6 font-display text-heading">
              {t.everyone}
            </h2>
            <GirlGrid items={rest} locale={locale} eagerFirst={today.length ? 0 : 4} />
          </section>
        )}
      </main>
    </PageTransition>
  );
}
