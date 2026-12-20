// The home page a club gets until its own is built (clubs/<id>/Home.tsx, a later step): open now?, who is in today
// (names leading to their pages), and the two ways on: everyone, and how to find the club.
import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { clubStrings } from '@/lib/club-site/i18n';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { rosterLineText } from '@/lib/club-site/roster';

export interface ClubHomeProps { data: ClubPageData }

export function PlaceholderHome({ data }: ClubHomeProps) {
  const { site, locale } = data;
  const t = clubStrings(locale);
  const { today } = orderGirls(data.girls);
  const status = site.view.hours?.status;
  return (
    <main className="page-width pt-10 md:pt-16 lg:pt-24">
      {status && (
        <p className="mb-5 inline-flex items-center gap-2 label text-muted-foreground">
          <span aria-hidden className={status.open ? 'size-2 rounded-full bg-positive' : 'size-2 rounded-full bg-muted-foreground/50'} />
          {status.text}
        </p>
      )}
      <h1 className="max-w-[14ch] font-display text-display text-balance">{site.name}</h1>
      <p className="mt-5 max-w-xl text-lead text-pretty text-muted-foreground">{site.view.about?.tagline ?? t.homeLead}</p>
      <section aria-labelledby="home-today" className="mt-12 border-t border-rule pt-8 md:mt-16">
        <h2 id="home-today" className="font-display text-heading">
          {t.inToday}
        </h2>
        {today.length ? (
          <ol className="mt-6 divide-y divide-rule border-y border-rule">
            {today.map(({ profile, line }, i) => (
              <li key={profile.profileId}>
                <Link href={`/women/${profile.slug}`} className="flex items-baseline gap-4 py-4 transition-colors duration-1 hover:text-accent">
                  <span className="w-8 shrink-0 text-ui text-muted-foreground tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1 truncate font-display text-heading">{profile.name}</span>
                  <span className="hidden shrink-0 text-ui text-muted-foreground sm:block">{rosterLineText(line, locale)}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-ui text-muted-foreground">{t.nobodyToday}</p>
        )}
      </section>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/women">
            {t.seeEveryone}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/club">
            <MapPin aria-hidden />
            {t.findUs}
          </Link>
        </Button>
      </div>
    </main>
  );
}
