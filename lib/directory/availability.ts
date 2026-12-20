// Reading a profile's weekly schedule: is the worker within their stated hours right now, and the week as a grid.
// Times are local to the profile's time zone; a slot whose end is not later than its start runs past midnight.

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export interface ScheduleSlot {
  days: readonly string[];
  from: string;
  to: string;
}

const DAY_MINUTES = 24 * 60;

function minutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const value = Number(match[1]) * 60 + Number(match[2]);
  return value <= DAY_MINUTES ? value : null;
}

/** weekday and minute of the day at `now` in a time zone; null for a zone the runtime does not know */
function localTime(now: Date, timezone: string): { day: Weekday; minute: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
    const day = WEEKDAYS.find(d => d === part('weekday').toLowerCase().slice(0, 3));
    return day ? { day, minute: Number(part('hour')) * 60 + Number(part('minute')) } : null;
  } catch {
    return null;
  }
}

/** true when `now` falls inside one of the slots (false without a schedule or a usable time zone) */
export function isAvailableNow(schedule: readonly ScheduleSlot[] | undefined, timezone: string | undefined, now: Date): boolean {
  if (!schedule?.length || !timezone) return false;
  const local = localTime(now, timezone);
  if (!local) return false;
  const yesterday = WEEKDAYS[(WEEKDAYS.indexOf(local.day) + 6) % 7];
  return schedule.some(slot => {
    const from = minutes(slot.from);
    const to = minutes(slot.to);
    if (from === null || to === null) return false;
    if (to > from) return slot.days.includes(local.day) && local.minute >= from && local.minute < to;
    return (slot.days.includes(local.day) && local.minute >= from) || (!!yesterday && slot.days.includes(yesterday) && local.minute < to);
  });
}

export interface WeekBlock {
  /** minutes from midnight */
  start: number;
  end: number;
  /** "10:00 – 20:00" as the worker wrote it (the part after midnight shows the whole slot too) */
  label: string;
  /** this block is the after-midnight part of the previous day's slot */
  carried: boolean;
}

export interface WeekDay {
  day: Weekday;
  blocks: WeekBlock[];
}

/** the schedule laid out per weekday; a slot that runs past midnight continues at the top of the next day */
export function weekGrid(schedule: readonly ScheduleSlot[]): WeekDay[] {
  const week: WeekDay[] = WEEKDAYS.map(day => ({ day, blocks: [] }));
  for (const slot of schedule) {
    const from = minutes(slot.from);
    const to = minutes(slot.to);
    if (from === null || to === null) continue;
    const label = `${slot.from} – ${slot.to}`;
    for (const day of slot.days) {
      const index = WEEKDAYS.indexOf(day as Weekday);
      if (index < 0) continue;
      if (to > from) {
        week[index]?.blocks.push({ start: from, end: to, label, carried: false });
      } else {
        week[index]?.blocks.push({ start: from, end: DAY_MINUTES, label, carried: false });
        if (to > 0) week[(index + 1) % 7]?.blocks.push({ start: 0, end: to, label, carried: true });
      }
    }
  }
  for (const day of week) day.blocks.sort((a, b) => a.start - b.start);
  return week;
}
