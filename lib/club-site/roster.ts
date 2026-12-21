// The club's roster file (roster.json) → shifts in UTC, and the line a card, her page and the sticky bar show:
// "In today until 02:00", "In today from 18:00 until 02:00", "Next in: Fri" / "Next in: Friday", else (from her own
// availability) "Usually in: Mon, Sun · 12:00–05:00", else nothing. Pure.
import { addDays, daysBetween, openingIntervals, rosterDayText, startOfWeek, wallClock, WEEKDAYS, zonedToUtc, type RosterHoursInput, type RosterShiftInput, type Weekday } from '@/lib/directory/roster-view';
import type { RosterFile } from './content-schema';
import { clubStrings, fill } from './i18n';

export interface ClubShift {
  profileId: string;
  start: Date;
  end: Date;
  /** the site's own house (clubs/six-angels/houses.ts) the shift is at, when the gateway's roster names one (docs/HOUSES.md) */
  houseId?: string;
}

const OFFSET = /(?:Z|[+-]\d{2}:\d{2})$/;

/** a roster time: with an offset as written, without one on the club's wall clock */
export function rosterTime(value: string, timeZone: string): Date {
  if (OFFSET.test(value)) return new Date(value);
  const [date, time] = value.split('T') as [string, string];
  return zonedToUtc(date, time.slice(0, 5), timeZone);
}

/**
 * The file's shifts for the profiles this club shows (`idOf` maps a slug or profile_id to the profile_id, undefined
 * for anyone unknown, who is left out); a shift that does not end after it starts is dropped.
 */
export function rosterShifts(file: RosterFile, timeZone: string, idOf: (ref: string) => string | undefined): ClubShift[] {
  return file.shifts
    .flatMap(s => {
      const profileId = idOf(s.profile);
      // marked "not in" in the console (lib/club-site/admin/roster-edit.ts): not shown anywhere on the site
      if (!profileId || s.absent) return [];
      const start = rosterTime(s.start, timeZone), end = rosterTime(s.end, timeZone);
      return Number.isFinite(start.getTime()) && end > start ? [{ profileId, start, end }] : [];
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** the same shifts in the shape of the gateway's roster API (lib/directory/roster-view.ts toRosterView) */
export const asRosterInput = (shifts: ClubShift[]): RosterShiftInput[] =>
  shifts.map((s, i) => ({ id: `s${i}`, profile_id: s.profileId, starts_at: s.start.toISOString(), ends_at: s.end.toISOString() }));

export type RosterLine =
  | { kind: 'now'; until: string }
  /** in today, but the shift is a full-day placeholder (00:00–00:00): the hours are not known yet and must
   *  never render as "until 00:00" — the line says the hours are to be confirmed (ship-tonight fix pack) */
  | { kind: 'today' }
  | { kind: 'later'; from: string; until: string }
  | { kind: 'next'; date: string; weekday: Weekday; /** days from today (1 = tomorrow) */ inDays: number }
  | { kind: 'usual'; weekdays: Weekday[]; from?: string; to?: string };

/** a shift that covers one whole local day (00:00 to the next 00:00): a placeholder for "in that day", not real hours */
export function isFullDayShift(shift: ClubShift, timeZone: string): boolean {
  const start = wallClock(shift.start, timeZone);
  const end = wallClock(shift.end, timeZone);
  return start.time === '00:00' && end.time === '00:00' && daysBetween(start.date, end.date) === 1;
}

/**
 * Where she stands at `now`: in (a shift running, also one that began yesterday), later today (a shift starting on
 * today's local date), or her next shift on a later day. `usual` (her own weekdays) only when the roster has none.
 */
export function rosterLine(shifts: ClubShift[], profileId: string, now: Date, timeZone: string, usual?: { weekdays: Weekday[]; from?: string; to?: string }): RosterLine | null {
  const mine = shifts.filter(s => s.profileId === profileId && s.end > now).sort((a, b) => a.start.getTime() - b.start.getTime());
  const today = wallClock(now, timeZone).date;
  const first = mine[0];
  if (first) {
    const start = wallClock(first.start, timeZone);
    // a full-day placeholder shift: in today (running, or starting today at 00:00), hours to be confirmed
    if (isFullDayShift(first, timeZone) && start.date <= today) return { kind: 'today' };
    const end = wallClock(first.end, timeZone).time;
    if (first.start <= now) return { kind: 'now', until: end };
    if (start.date === today) return { kind: 'later', from: start.time, until: end };
    return { kind: 'next', date: start.date, weekday: start.weekday, inDays: daysBetween(today, start.date) };
  }
  return usual?.weekdays.length ? { kind: 'usual', ...usual } : null;
}

const weekdayName = (weekday: Weekday, locale: string, style: 'short' | 'long') => {
  // 2024-01-01 was a Monday: format a UTC noon of the right weekday
  const date = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(weekday), 12));
  return new Intl.DateTimeFormat(locale.slice(0, 2), { weekday: style, timeZone: 'UTC' }).format(date);
};

/** the day of a `next` line: the weekday within the coming week ("Fri" / "Friday"), else the date ("Mon, 14 Dec") */
export function nextDayText(line: Extract<RosterLine, { kind: 'next' }>, locale: string, style: 'short' | 'long'): string {
  return line.inDays <= 6 ? weekdayName(line.weekday, locale, style) : rosterDayText(line.date, locale);
}

/** weekdays as short text: "Every day", a run of three or more as "Mon – Fri", the rest listed ("Mon, Wed") */
export function daysText(weekdays: Weekday[], locale: string): string {
  const order = WEEKDAYS.filter(d => weekdays.includes(d));
  if (order.length === 7) return clubStrings(locale).everyDay;
  const runs: Weekday[][] = [];
  for (const d of order) {
    const last = runs.at(-1);
    if (last && WEEKDAYS.indexOf(d) === WEEKDAYS.indexOf(last.at(-1)!) + 1) last.push(d);
    else runs.push([d]);
  }
  const name = (d: Weekday) => weekdayName(d, locale, 'short');
  return runs.map(r => (r.length >= 3 ? `${name(r[0]!)} – ${name(r.at(-1)!)}` : r.map(name).join(', '))).join(', ');
}

/** the line as text in the page language; `style` long on her page and the sticky bar, short on cards */
export function rosterLineText(line: RosterLine | null, locale: string, style: 'short' | 'long' = 'short'): string | null {
  if (!line) return null;
  const t = clubStrings(locale);
  switch (line.kind) {
    case 'now':
      return fill(t.inTodayUntil, { until: line.until });
    case 'today':
      return t.inTodayTbc;
    case 'later':
      return fill(t.inTodayFromUntil, { from: line.from, until: line.until });
    case 'next':
      return fill(t.nextIn, { day: nextDayText(line, locale, style) });
    case 'usual': {
      const days = daysText(line.weekdays, locale);
      return fill(t.usuallyIn, { days: line.from && line.to ? `${days} · ${line.from}–${line.to}` : days });
    }
  }
}

/** in today (now, later, or a full-day placeholder): the girls page lists these first */
export const isInToday = (line: RosterLine | null) => line?.kind === 'now' || line?.kind === 'later' || line?.kind === 'today';

/* ------------------------------------------------------------------ one roster, clamped to the house ------------------------------------------------------------------ */

/**
 * The shifts as the site may show them: clamped to the club's opening hours (shared fix pack §1). A shift that
 * runs past closing ends at closing; one that starts before opening starts at opening; one with no overlap with
 * an opening interval is dropped, so no surface can badge, list or book her outside the hours. Hours the record
 * cannot state (none, or by appointment only) clamp nothing — the site must not invent a closing time.
 * Every surface (today count, badges, week roster, house counts, booking) reads these clamped shifts.
 */
export function clampShiftsToOpeningHours(shifts: ClubShift[], hours: RosterHoursInput | undefined): ClubShift[] {
  if (!hours?.weekly?.length && !hours?.exceptions?.length) return shifts;
  if (hours.mode === 'appointment_only') return shifts;
  if (!shifts.length) return shifts;
  const zone = hours.timezone ?? 'Europe/Zurich';
  const from = wallClock(shifts[0]!.start, zone).date;
  const to = wallClock(shifts[shifts.length - 1]!.end, zone).date;
  const intervals = openingIntervals(hours, from, to);
  if (!intervals.length) return [];
  const out: ClubShift[] = [];
  for (const shift of shifts) {
    for (const iv of intervals) {
      const start = shift.start > iv.start ? shift.start : iv.start;
      const end = shift.end < iv.end ? shift.end : iv.end;
      if (end > start) out.push({ profileId: shift.profileId, start, end, ...(shift.houseId ? { houseId: shift.houseId } : {}) });
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export interface RosterWindow {
  /** Monday of the week shown (YYYY-MM-DD, club-local) */
  weekOf: string;
  /** first day shown: that Monday, so an overnight shift from yesterday is inside the window */
  from: string;
  /** last day shown (YYYY-MM-DD) */
  to: string;
  dayCount: number;
}

/**
 * The window every week surface shows, derived from the clamped shifts themselves (never from the roster
 * file's own week label, which drifted from the dates under it): Monday of the current week through Sunday,
 * extended day by day (to at most the following Sunday) while later shifts exist, so the label's range and
 * the days under it always agree.
 */
export function rosterWindow(shifts: ClubShift[], now: Date, timeZone: string): RosterWindow {
  const today = wallClock(now, timeZone).date;
  const weekOf = startOfWeek(today);
  // the week view groups a shift on its start day, so the window is measured in start days; a shift that
  // began before Monday and is still running pulls the window back to its start day, so the shift her
  // badge announces is inside the window too
  let from = weekOf;
  let last = addDays(weekOf, 6);
  for (const shift of shifts) {
    if (shift.end <= now) continue;
    const startDate = wallClock(shift.start, timeZone).date;
    if (startDate < from) from = startDate;
    if (startDate > last) last = startDate;
  }
  const dayCount = Math.min(15, daysBetween(from, last) + 1);
  return { weekOf, from, to: addDays(from, dayCount - 1), dayCount };
}

/** the clamped shifts that overlap one club-local date: the bookable list for that day (empty = roster to follow, not bookable) */
export function bookableShiftsOn(shifts: ClubShift[], date: string, timeZone: string): ClubShift[] {
  const dayStart = zonedToUtc(date, 0, timeZone);
  const dayEnd = zonedToUtc(addDays(date, 1), 0, timeZone);
  return shifts.filter(s => s.start < dayEnd && s.end > dayStart);
}

export interface ArrivalSlot { at: Date; /** local wall-clock "HH:MM" */ time: string }

/**
 * Arrival slots for a booking of `durationMinutes` inside one clamped shift: a slot is offered only when the
 * whole booking fits before the shift (and therefore the house) ends — a 2-hour booking never overruns shift
 * end or closing, and no slot is offered in the past.
 */
export function arrivalSlots(shift: ClubShift, now: Date, timeZone: string, durationMinutes = 120, stepMinutes = 30): ArrivalSlot[] {
  const out: ArrivalSlot[] = [];
  const latest = shift.end.getTime() - durationMinutes * 60_000;
  for (let at = shift.start.getTime(); at <= latest; at += stepMinutes * 60_000) {
    if (at < now.getTime()) continue;
    out.push({ at: new Date(at), time: wallClock(at, timeZone).time });
  }
  return out;
}
