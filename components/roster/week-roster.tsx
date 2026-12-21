// The week at a club, day by day (RosterView.days): who is in and when; "20:00 – 02:00" with a next-day mark for a
// shift past midnight; today marked; a day with nobody on it says the roster is to follow and is not bookable
// (never a bare "No one yet" under a bookable-looking day). Unknown profiles are left out.
import { type RosterView } from '@/lib/directory/roster-view';
import { cn } from '@/lib/utils';
import { PersonLink } from './person-link';
import type { RosterPeople } from './types';

export function WeekRoster({ view, people, className, emptyDay }: { view: RosterView; people: RosterPeople; className?: string; /** what an empty day says (default: roster to follow — not bookable yet; the directory, which takes no bookings, passes its plain wording) */ emptyDay?: string }) {
  return (
    <section className={cn('grid gap-2', className)} aria-label={view.labels.thisWeek} data-roster="week">
      <ol className="divide-rule divide-y border-y border-rule">
        {view.days.map(day => {
          const entries = day.entries.filter(e => people[e.profileId]);
          return (
            <li key={day.date} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-6" data-roster-day={day.date}>
              <span className={cn('text-ui', day.isToday ? 'font-semibold' : 'text-muted-foreground')}>{day.heading}</span>
              {entries.length ? (
                <ul className="grid gap-1 text-ui">
                  {entries.map(e => (
                    <li key={e.id} className="flex min-w-0 items-baseline gap-3">
                      <span className="text-muted-foreground w-[6.5rem] shrink-0 text-uiall tabular-nums">
                        {e.fullDay ? view.labels.hoursTbc : e.timeText}
                        {e.endsNextDay && <span className="sr-only"> ({view.labels.nextDay})</span>}
                        {e.endsNextDay && <sup aria-hidden className="ml-0.5">+1</sup>}
                      </span>
                      <PersonLink person={people[e.profileId]!} className={cn('truncate hover:underline', e.state === 'now' && 'font-medium')} />
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-muted-foreground text-ui">{emptyDay ?? view.labels.rosterToFollow}</span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
