// What the phone app's cards need of a woman (6 Angels, below 768px), as plain data a client component can take: her
// name, first photo, roster line, house. Only what the site already has; nothing invented. Pure.
import { houseAssignment } from '@/clubs/six-angels/houses';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { isInToday, rosterLineText } from '@/lib/club-site/roster';

export interface AppGirl {
  id: string;
  slug: string;
  name: string;
  age?: string;
  headline?: string;
  photo?: { url: string; width?: number; alt: string; ai: boolean };
  /** "In today until 02:00", "Next in: Fri" … */
  when: string | null;
  live: boolean;
  today: boolean;
  /** YYYY-MM-DD of her next shift on a later day, and how many days away */
  next?: { date: string; inDays: number };
  house?: { id: string; town: string };
}

type Girl = ClubPageData['girls'][number];

export function appGirls(data: ClubPageData, girls: Girl[]): AppGirl[] {
  // pitch sandbox: assignments come from the club, never guessed (houses.ts) — only confirmed ones show
  const houses = houseAssignment(data.girls, !!data.site.config.exampleProfiles, data.site.shifts, data.now);
  const w = angelsWords(data.locale).app;
  return girls.map(({ profile, line }) => {
    const photo = profile.view.media?.items.find(m => m.kind === 'photo');
    const house = houses.get(profile.profileId);
    return {
      id: profile.profileId,
      slug: profile.slug,
      name: profile.name,
      age: profile.view.identity.age ?? undefined,
      headline: profile.tagline?.text ?? profile.view.identity.headline ?? undefined,
      photo: photo ? { url: photo.url, width: photo.width ?? undefined, alt: photo.alt, ai: !!photo.aiLabel } : undefined,
      when: line?.kind === 'now' ? w.now(line.until) : line?.kind === 'later' ? w.later(line.from, line.until) : rosterLineText(line, data.locale),
      live: line?.kind === 'now',
      today: isInToday(line),
      next: line?.kind === 'next' ? { date: line.date, inDays: line.inDays } : undefined,
      house: house ? { id: house.id, town: house.town } : undefined,
    };
  });
}

/** a small copy of a club photo for a face (the media route's 256 step) */
export const faceSrc = (url: string) => (url.startsWith('/club-media/') ? `${url}?w=256` : url.startsWith('/club-art/') && /[a-z0-9]\.webp$/.test(url) && !url.endsWith('-800.webp') ? url.replace(/\.webp$/, '-800.webp') : url);

/** "Mittwoch, 9. Dezember" for a local date (YYYY-MM-DD) */
export function dayText(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

/** today's local date at the club (YYYY-MM-DD) */
export function clubToday(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).format(now);
}

/** the club's central contact (the number and, when it has one, WhatsApp), or null for a template not built yet */
export function clubContactOf(config: ClubPageData['site']['config']): { phone: string; whatsapp?: string } | null {
  const c = config.contact;
  return c.template === 'central' || c.template === 'mixed' ? { phone: c.phone, ...(c.whatsapp ? { whatsapp: c.whatsapp } : {}) } : null;
}

/**
 * the club record's own note (prices, hours) only when the record's copy in the page language holds it: the record view falls
 * back to its language of truth, and an English sentence on a German page reads as a mistake (else the site's words)
 */
export function clubNote(data: ClubPageData, note: string | undefined): string | undefined {
  const lang = data.locale.slice(0, 2).toLowerCase();
  const copy = (data.site.club.record as { copy?: { locale?: unknown }[] }).copy ?? [];
  const holds = (c: object) => Object.values(c).some(v => typeof v === 'string' && v.trim() === note?.trim());
  return note && copy.some(c => typeof c.locale === 'string' && c.locale.slice(0, 2).toLowerCase() === lang && holds(c)) ? note : undefined;
}

/** every opening time of a day, said in full (the tile has room for the first one only) */
export const spansText = (spans: readonly { text: string }[]) => spans.map(s => s.text).join(', ');
