'use client';
// The women list as a card grid (Club Maxim's config `girlsList: "directory"`): the filter ("In today", "All", each house, with counts; kit/club-filter.tsx: one slim bar with the venues in a list, one button on a phone)
// over the cards, two columns on phones, the name and her roster line on the photo. It filters in place; "In today" first when anybody is.
// The filter's own logic (useGirlFilter) is shared with 6 Angels' row of cut-outs (angels/women-row.tsx).
import { useState } from 'react';
import { ProfileGrid } from '@/components/directory/profile-grid';
import type { ProfileCard } from '@/lib/directory/listing';
import { cn } from '@/lib/utils';
import { ClubFilter, type ClubFilterLabels } from './kit/club-filter';
import type { CardLabels } from '@/lib/directory/profile-labels';

export interface ClubGirl {
  card: ProfileCard;
  /** a pitch sample profile: her card carries the "Example profile — pitch only" badge, never a verified one */
  example?: boolean;
  /** her roster line, short ("Today 18:00–05:00", "Next in: Fri") */
  when: string | null;
  live: boolean;
  today: boolean;
  house?: { id: string; town: string };
}

/** her roster line on the photo: a green dot when she is in today */
export function GirlWhen({ when, today }: { when: string; today: boolean }) {
  return (
    <p className="flex items-center gap-1.5 text-small text-white/85">
      <span aria-hidden className={cn('size-2 shrink-0 rounded-full', today ? 'bg-positive' : 'bg-white/45')} />
      <span className="truncate">{when}</span>
    </p>
  );
}

export interface ClubListLabels extends ClubFilterLabels {
  venues: string;
  today: string;
  all: string;
  nobody: string;
  nobodyToday: string;
  /** the cards' own words (photo names, "no photo yet") */
  card?: CardLabels;
  /** the pitch-sample badge's words; absent, no badge (the club says it once instead: config `exampleNoticeOnce`) */
  exampleProfile?: string;
}

/** what the filter needs to know of a woman */
export interface Filterable {
  today: boolean;
  house?: { id: string; town: string };
}

/** the filter over a list of women: who is in today, everyone, or one venue. "today" as a start holds only when anybody is. */
export function useGirlFilter<T extends Filterable>(girls: T[], labels: ClubListLabels, start: string) {
  const inToday = girls.filter(g => g.today).length;
  const houses = [...new Map(girls.filter(g => g.house).map(g => [g.house!.id, g.house!.town])).entries()];
  const known = (id: string) => (id === 'today' ? inToday > 0 : houses.some(([h]) => h === id));
  const [filter, setFilter] = useState(known(start) ? start : 'all');
  const items = [
    { id: 'today', label: labels.today, count: inToday, dot: inToday > 0 },
    { id: 'all', label: labels.all, count: girls.length },
  ];
  const venues = houses.map(([id, town]) => ({ id, label: town, count: girls.filter(g => g.house?.id === id).length }));
  const shown = girls.filter(g => (filter === 'all' ? true : filter === 'today' ? g.today : g.house?.id === filter));
  return { filter, setFilter, shown, bar: { labels, items, group: { label: labels.venues, items: venues }, selected: filter } };
}

/** `open`: the filter the list starts on. "today" (default) starts on who is in today when anybody is; "all" starts on everyone
 *  (pass the girls with those in today first), for a club whose list is short enough to show whole. */
export function ClubGirlsList({ girls, base, labels, open = 'today' }: { girls: ClubGirl[]; base: string; labels: ClubListLabels; open?: 'today' | 'all' }) {
  const { filter, setFilter, shown, bar } = useGirlFilter(girls, labels, open);
  const by = new Map(girls.map(g => [g.card.profileId, g]));
  return (
    <>
      <div className="mb-5 md:mb-8">
        <ClubFilter {...bar} onSelect={setFilter} />
      </div>
      {shown.length ? (
        <ProfileGrid
          cards={shown.map(g => g.card)}
          phoneColumns={2}
          variant="overlay"
          options={card => {
            const g = by.get(card.profileId);
            const badge =
              g?.example && labels.exampleProfile ? (
                <span className="inline-flex w-fit rounded-pill border border-white/45 px-2 py-0.5 text-small font-semibold text-white" data-testid="example-profile-badge">
                  {labels.exampleProfile}
                </span>
              ) : null;
            return {
              href: `${base}/${card.slug}`,
              save: false,
              meta:
                g?.when || badge ? (
                  <div className="grid gap-1">
                    {badge}
                    {g?.when ? <GirlWhen when={g.when} today={g.today} /> : null}
                  </div>
                ) : null,
              ...(labels.card ? { labels: labels.card } : {}),
            };
          }}
        />
      ) : (
        <p className="text-ui text-muted-foreground">{filter === 'today' ? labels.nobodyToday : labels.nobody}</p>
      )}
    </>
  );
}
