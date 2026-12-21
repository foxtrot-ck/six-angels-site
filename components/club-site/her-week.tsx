// Her coming days at the club, from the roster: "Fri, 4 Dec  20:00 – 02:00", today marked. Nothing when she has none.
import { Section } from '@/components/profile/section';
import type { ClubShift } from '@/lib/club-site/roster';
import { asRosterInput } from '@/lib/club-site/roster';
import { addDays, toRosterView, wallClock } from '@/lib/directory/roster-view';
import { clubStrings } from '@/lib/club-site/i18n';
import { cn } from '@/lib/utils';

/** `days`: the day names in a language the roster view does not have (Italian): today, tomorrow, and the locale the
 *  other days are written in; default: the roster view's own */
export function HerWeek({
  shifts,
  profileId,
  timezone,
  locale,
  now,
  title,
  note,
  days: names,
}: {
  shifts: ClubShift[];
  profileId: string;
  timezone: string;
  locale: string;
  now: Date;
  title: string;
  note?: string;
  days?: { today: string; tomorrow: string; locale: string };
}) {
  const mine = shifts.filter(s => s.profileId === profileId && s.end > now);
  if (!mine.length) return null;
  // from yesterday: a shift that began yesterday evening and is still running ("in today until 05:00") is
  // grouped on its start day, so a view from today would hide the very shift her badge announces
  const from = addDays(wallClock(now, timezone).date, -1);
  const view = toRosterView({ timezone, shifts: asRosterInput(mine) }, { locale, now, timezone, from, dayCount: 15 });
  const heading = (date: string, index: number, fallback: string) =>
    !names ? fallback : index === 1 ? names.today : index === 2 ? names.tomorrow : new Intl.DateTimeFormat(names.locale, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00Z`));
  const days = view.days.map((d, i) => ({ ...d, heading: heading(d.date, i, d.heading) })).filter(d => d.entries.length);
  if (!days.length) return null;
  return (
    <Section id="week" title={title} intro={note}>
      <ol className="divide-y divide-rule border-y border-rule">
        {days.map(day => (
          <li key={day.date} className="flex items-baseline justify-between gap-6 py-3 text-ui">
            <span className={cn(day.isToday ? 'font-semibold' : 'text-muted-foreground')}>{day.heading}</span>
            <span className="tabular-nums">
              {day.entries.map(e => (
                <span key={e.id} className="block text-right">
                  {/* a full-day placeholder shift: the hours are not known yet, never "00:00 – 24:00" */}
                  {e.fullDay ? clubStrings(locale).hoursTbc : e.timeText}
                  {e.endsNextDay && !e.fullDay && <sup aria-hidden className="ml-0.5">+1</sup>}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
