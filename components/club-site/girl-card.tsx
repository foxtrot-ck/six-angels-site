// A card of the women page: the directory card's photo strip, her name and age, and her roster line. No save heart,
// no clubs: on a club site she is at this club.
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CardCarousel } from '@/components/directory/card-carousel';
import { monogramOf, type ClubProfile } from '@/lib/club-site/profile-adapter';
import type { RosterLine } from '@/lib/club-site/roster';
import { clubStrings } from '@/lib/club-site/i18n';
import { RosterChip } from './roster-chip';

const SIZES = '(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 560px) 46vw, 92vw';

export function GirlCard({ profile, line, locale, eager = false, index = 0, exampleLabel = true }: { profile: ClubProfile; line: RosterLine | null; locale: string; eager?: boolean; index?: number; /** show the "Example profile" badge on a pitch sample (off where the club says it once instead: config `exampleNoticeOnce`) */ exampleLabel?: boolean }) {
  const href = `/women/${profile.slug}`;
  const photos = (profile.view.media?.items ?? []).filter(m => m.kind === 'photo');
  const { name, age, headline } = profile.view.identity;
  return (
    <article className="group rise-in relative" style={{ '--i': index } as CSSProperties}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-media bg-muted">
        {photos.length > 0 ? (
          <CardCarousel photos={photos} href={href} name={name} sizes={SIZES} eager={eager} />
        ) : (
          // no photo: her typographic monogram (the pitch image treatment), never a substituted picture
          <Link href={href} tabIndex={-1} aria-hidden className="flex h-full items-center justify-center" data-testid="profile-monogram">
            <span className="font-display text-[4.5rem] leading-none tracking-wide text-foreground/25">{monogramOf(name)}</span>
          </Link>
        )}
      </div>
      <div className="mt-4 space-y-1">
        <h3 className="text-body font-semibold">
          <Link href={href} className="rounded-sm decoration-foreground/30 underline-offset-4 hover:underline">
            {name}
          </Link>
          {age && <span className="font-normal text-muted-foreground">, {age}</span>}
        </h3>
        {headline && <p className="truncate text-small text-muted-foreground">{headline}</p>}
        {profile.example && exampleLabel && (
          <p className="inline-flex rounded-pill border px-2.5 py-0.5 text-small font-semibold" data-testid="example-profile-badge">
            {clubStrings(locale).exampleProfile}
          </p>
        )}
        <RosterChip line={line} locale={locale} className="pt-1" />
      </div>
    </article>
  );
}

export function GirlGrid({ items, locale, eagerFirst = 0, exampleLabels = true }: { items: { profile: ClubProfile; line: RosterLine | null }[]; locale: string; eagerFirst?: number; exampleLabels?: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[560px]:grid-cols-2 lg:grid-cols-3 lg:gap-y-14 xl:grid-cols-4">
      {items.map(({ profile, line }, i) => (
        <li key={profile.profileId}>
          <GirlCard profile={profile} line={line} locale={locale} eager={i < eagerFirst} index={i} exampleLabel={exampleLabels} />
        </li>
      ))}
    </ul>
  );
}
