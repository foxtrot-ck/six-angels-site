'use client';
// The women list of a club with houses (6 Angels' /women): the filter ("In today", "All", each house, with counts; kit/club-filter.tsx: one slim bar with the venues in a list, one button on a phone)
// over the card grid, two columns on phones, the name and her roster line on the photo. It filters in place; "In today" first when anybody is.
import { useState } from 'react';
import { ProfileGrid } from '@/components/directory/profile-grid';
import type { ProfileCard } from '@/lib/directory/listing';
import { mediaSrcSet } from '@/lib/club-site/sizes';
import { cn } from '@/lib/utils';
import { ClubFilter, type ClubFilterLabels } from './kit/club-filter';
import { WomanCard, WomanGrid } from './kit/woman-card';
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

/** `open`: the filter the list starts on. "today" (default) starts on who is in today when anybody is; "all" starts on everyone
 *  (pass the girls with those in today first), for a club whose list is short enough to show whole. */
/** `cards`: "directory" (default) is the directory's overlay card with its photo strip; "slip" is the kit's card, one
 *  photo with the name on it (kit/woman-card.tsx; 6 Angels). */
export function ClubGirlsList({ girls, base, labels, open = 'today', cards = 'directory' }: { girls: ClubGirl[]; base: string; labels: ClubListLabels; open?: 'today' | 'all'; cards?: 'directory' | 'slip' }) {
  const inToday = girls.filter(g => g.today).length;
  const [filter, setFilter] = useState(open === 'today' && inToday ? 'today' : 'all');
  const houses = [...new Map(girls.filter(g => g.house).map(g => [g.house!.id, g.house!.town])).entries()];
  const items = [
    { id: 'today', label: labels.today, count: inToday, dot: inToday > 0 },
    { id: 'all', label: labels.all, count: girls.length },
  ];
  const venues = houses.map(([id, town]) => ({ id, label: town, count: girls.filter(g => g.house?.id === id).length }));
  const shown = girls.filter(g => (filter === 'all' ? true : filter === 'today' ? g.today : g.house?.id === filter));
  const by = new Map(girls.map(g => [g.card.profileId, g]));
  return (
    <>
      <div className="mb-5 md:mb-8">
        <ClubFilter labels={labels} items={items} group={{ label: labels.venues, items: venues }} selected={filter} onSelect={setFilter} />
      </div>
      {shown.length && cards === 'slip' ? (
        <WomanGrid>
          {shown.map((g, i) => {
            const photo = g.card.cover ?? g.card.photos[0];
            const notes = [
              ...(g.example && labels.exampleProfile ? [{ text: labels.exampleProfile, testId: 'example-profile-badge' }] : []),
              ...(photo?.aiLabel ? [{ text: photo.aiLabel }] : []),
            ];
            return (
              <li key={g.card.profileId}>
                <WomanCard
                  href={`${base}/${g.card.slug}`}
                  name={g.card.name}
                  photo={photo ? { url: photo.url, srcSet: mediaSrcSet(photo.url, photo.width), alt: photo.alt } : null}
                  when={g.when}
                  today={g.today}
                  town={g.house?.town}
                  notes={notes}
                  eager={i < 4}
                />
              </li>
            );
          })}
        </WomanGrid>
      ) : shown.length ? (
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
