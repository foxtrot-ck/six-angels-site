import type { Club } from '@/lib/directory/clubs';
import { cn } from '@/lib/utils';

/** the clubs a profile is also shown at, as small grey pill tags */
export function ClubBadges({ clubs, className }: { clubs: Club[]; className?: string }) {
  return (
    <ul aria-label="Shown at" className={cn('flex flex-wrap gap-1.5', className)}>
      {clubs.map(club => (
        <li key={club.slug} className="rounded-pill bg-muted px-2.5 py-1 text-micro font-medium tracking-normal text-muted-foreground">
          {club.name}
        </li>
      ))}
    </ul>
  );
}
