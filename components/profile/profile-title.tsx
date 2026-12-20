import { MapPin } from 'lucide-react';
import { AvailableBadge } from '@/components/directory/available-badge';
import { ClubBadges } from '@/components/directory/club-badges';
import { SaveButton } from '@/components/directory/save-button';
import type { Club } from '@/lib/directory/clubs';
import type { ProfileView } from '@/lib/directory/profile-view';
import { ShareButton } from './share-button';
import { PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface ProfileTitleProps {
  slug: string;
  identity: NonNullable<ProfileView['identity']>;
  location?: ProfileView['location'];
  languages?: ProfileView['languages'];
  clubs: Club[];
  availableNow: boolean;
  /** the save and share buttons (a club site has no saving: false) */
  actions?: boolean;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** who this is, in the order a visitor asks: what they do, their name, their own line, then the facts that matter */
export function ProfileTitle({ slug, identity, location, languages, clubs, availableNow, actions = true, labels: t = PROFILE_LABELS }: ProfileTitleProps) {
  const who = [identity.gender?.label, identity.pronouns?.length ? `(${identity.pronouns.map(p => p.label).join(', ')})` : undefined].filter(Boolean).join(' ');
  const facts = [identity.age, who || undefined, languages?.map(l => l.name).join(', ')].filter(Boolean);
  return (
    <div className="flex items-start justify-between gap-6 pb-8 md:pb-10">
      <div className="min-w-0">
        {identity.kinds && <p className="mb-4 label text-muted-foreground">{identity.kinds.map(kind => kind.label).join(' · ')}</p>}
        <h1 className="font-display text-title text-balance">{identity.name}</h1>
        {identity.headline && <p className="mt-4 max-w-2xl text-lead text-pretty text-foreground/80">{identity.headline}</p>}
        {facts.length > 0 && (
          <ul aria-label={t.keyFacts} className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ui text-muted-foreground">
            {facts.map((fact, index) => (
              <li key={fact} className="flex items-center gap-2.5">
                {index > 0 && <span aria-hidden className="size-[3px] rounded-full bg-muted-foreground/60" />}
                {fact}
              </li>
            ))}
          </ul>
        )}
        {location?.summary && (
          <p className="mt-1.5 flex items-start gap-1.5 text-ui text-muted-foreground">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
            {location.summary}
          </p>
        )}
        {(availableNow || clubs.length > 0) && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {availableNow && <AvailableBadge className="border bg-card shadow-none" label={t.availableNow} />}
            {clubs.length > 0 && <ClubBadges clubs={clubs} />}
          </div>
        )}
      </div>
      {actions && (
        <div className="hidden shrink-0 gap-2 sm:flex">
          <SaveButton slug={slug} name={identity.name} tone="page" />
          <ShareButton title={identity.name} />
        </div>
      )}
    </div>
  );
}
