import type { ComponentProps } from 'react';
import type { ProfileCard as Card } from '@/lib/directory/listing';
import { ProfileCard } from './profile-card';

/** per-card options a club site sets (its own address, no saving, the roster line); the directory sets none */
export type CardOptions = Pick<ComponentProps<typeof ProfileCard>, 'href' | 'save' | 'meta' | 'labels'>;

/** the photo sizes with two columns on phones */
const TWO_UP_SIZES = '(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 46vw';

/** cards whose photos are above the fold on a desktop grid */
const EAGER = 4;

/**
 * `phoneColumns`: one card per row below 560px (the directory) or two (a club's list, 6 Angels); `variant`: the cards'
 * layout (profile-card.tsx); `narrow`: the grid sits in a narrow column (a profile's side, the stage layout): two
 * across on every width
 */
export function ProfileGrid({
  cards,
  options,
  eager = EAGER,
  phoneColumns = 1,
  variant,
  narrow = false,
}: {
  cards: Card[];
  options?: (card: Card) => CardOptions;
  eager?: number;
  phoneColumns?: 1 | 2;
  variant?: ComponentProps<typeof ProfileCard>['variant'];
  narrow?: boolean;
}) {
  const two = phoneColumns === 2 || narrow;
  return (
    <ul className={narrow ? 'grid grid-cols-2 gap-x-3 gap-y-6 min-[560px]:gap-x-6' : two ? 'grid grid-cols-2 gap-x-3 gap-y-6 min-[560px]:gap-x-6 min-[560px]:gap-y-10 lg:grid-cols-3 lg:gap-y-14 xl:grid-cols-4' : 'grid grid-cols-1 gap-x-6 gap-y-10 min-[560px]:grid-cols-2 lg:grid-cols-3 lg:gap-y-14 xl:grid-cols-4'}>
      {cards.map((card, index) => (
        <li key={card.profileId}>
          <ProfileCard card={card} eager={index < eager} index={index} variant={variant} {...(two ? { sizes: TWO_UP_SIZES } : {})} {...options?.(card)} />
        </li>
      ))}
    </ul>
  );
}
