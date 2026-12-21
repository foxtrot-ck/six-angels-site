import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { ProfileCard as Card } from '@/lib/directory/listing';
import { type CardLabels, PROFILE_LABELS } from '@/lib/directory/profile-labels';
import { AvailableBadge } from './available-badge';
import { CardCarousel } from './card-carousel';
import { ClubBadges } from './club-badges';
import { SaveButton } from './save-button';

interface ProfileCardProps {
  card: Card;
  /** the first row of the grid loads its photos eagerly */
  eager?: boolean;
  /** position in the grid, for the staggered rise */
  index?: number;
  sizes?: string;
  /** where the card leads (default the directory's profile, /p/<slug>; a club site: its own page of her) */
  href?: string;
  /** the save heart (default on; a club site has no saving) */
  save?: boolean;
  /** the last line in place of the clubs (or languages): a club site's roster line */
  meta?: ReactNode;
  /**
   * where the name goes: under the photo ("under", the directory's card), or on the photo over a dark scrim at its
   * foot ("overlay", a club's card): the name in the theme's display face and the meta line under it, the facts line
   * as a small tag at the top. White on a scrim, as over every photograph; the type and shape come from the theme
   */
  variant?: 'under' | 'overlay';
  /** the card's fixed words (default: the directory's English) */
  labels?: CardLabels;
}

const GRID_SIZES = '(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 560px) 46vw, 92vw';

/** image first: the photos (swipe, arrows, dots), a save heart, then the name, one line of facts and the clubs */
export function ProfileCard({ card, eager = false, index = 0, sizes = GRID_SIZES, href = `/p/${card.slug}`, save = true, meta, variant = 'under', labels = PROFILE_LABELS }: ProfileCardProps) {
  const [kind, ...more] = card.kinds;
  const facts = [kind && (more.length ? `${kind.label} +${more.length}` : kind.label), card.city ?? card.country].filter(Boolean).join(' · ');
  return (
    <article className="group rise-in relative" style={{ '--i': index } as CSSProperties}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-media bg-muted">
        {card.photos.length > 0 ? (
          <CardCarousel photos={card.photos} href={href} name={card.name} sizes={sizes} eager={eager} labels={labels} />
        ) : (
          <Link href={href} tabIndex={-1} aria-hidden className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <span className="font-display text-[4.5rem] leading-none text-foreground/25 transition-transform duration-3 ease-out motion-safe:group-hover:scale-105">{card.name.charAt(0)}</span>
            <span className="text-small">{labels.noPhoto}</span>
          </Link>
        )}
        {variant === 'overlay' ? (
          (facts || card.availableNow) && (
            <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
              {card.availableNow && <AvailableBadge />}
              {facts && <span className="rounded-pill bg-black/55 px-2.5 py-1 text-micro font-medium tracking-normal text-white backdrop-blur-sm">{facts}</span>}
            </div>
          )
        ) : (
          card.availableNow && <AvailableBadge className="absolute top-3 left-3" />
        )}
        {save && <SaveButton slug={card.slug} name={card.name} className="absolute top-1.5 right-1.5 z-10" />}
        {variant === 'overlay' && (
          // pointer-events pass through to the photo strip (it swipes and links); the name is the keyboard's link
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-20 pb-8 text-white">
            <h3 className="font-display text-heading text-balance">
              <Link href={href} className="pointer-events-auto rounded-sm decoration-white/40 underline-offset-4 hover:underline">
                {card.name}
              </Link>
            </h3>
            {meta !== undefined && <div className="mt-1.5">{meta}</div>}
          </div>
        )}
      </div>
      {variant === 'under' && (
        <div className="mt-4 space-y-1">
          <h3 className="text-body font-semibold">
            {/* the whole card is the link (the stretched pseudo-element): the facts and meta under the photo
                are not dead ground; the carousel arrows and the save heart sit above it (z-10) */}
            <Link href={href} className="rounded-sm decoration-foreground/30 underline-offset-4 after:absolute after:inset-0 hover:underline">
              {card.name}
            </Link>
          </h3>
          {facts && <p className="truncate text-small text-muted-foreground">{facts}</p>}
          {meta !== undefined ? (
            meta
          ) : card.clubs.length > 0 ? (
            <ClubBadges clubs={card.clubs} className="pt-2" />
          ) : (
            card.languages.length > 0 && <p className="truncate text-small text-muted-foreground">{card.languages.map(language => language.name).join(', ')}</p>
          )}
        </div>
      )}
    </article>
  );
}
