// The houses (6 Angels, /houses): what the studio (houses-studio.tsx) needs, from the club's content. The towns and
// their places come from clubs/six-angels/houses.ts, who is at which house on each of the coming days from the rosters
// (lib/club-site/gateway-houses.ts), a woman's figure from her own full-length cut-out. Nothing is invented: a house
// with nobody listed says so. One house (/venues/<id>) is in angels-houses.tsx.
import { HOUSES, houseAssignment, houseGround, houseText, type House } from '@/clubs/six-angels/houses';
import { angelsWords } from '@/clubs/six-angels/words';
import { houseDays } from '@/lib/club-site/gateway-houses';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { exampleLooks } from '../evening/from-club';
import { eveningWords } from '../evening/words';
import { houseGroups } from './angels-houses';
import { HousesStudio, type StudioDay, type StudioWoman } from './houses-studio';

/** the days the page turns through; the site reads the rosters one day further (lib/club-site/content.ts) */
const DAYS = 7;
const GROUND = '/club-art/six-angels/houses-ground.svg';

/** open or closed now, when hours are known: the house's own, else the club's (one record for all houses) */
export function houseStatus(data: ClubPageData, house: House): { open: boolean; text: string } | null {
  const own = houseText(house.facts?.hours, data.locale);
  if (own) return null; // a house's own hours are shown as written; "open now" needs the club record's hours
  return data.site.view.hours?.status ?? null;
}

export function houseCounts(data: ClubPageData): Record<string, number> {
  const { byHouse } = houseGroups(data);
  return Object.fromEntries(HOUSES.map(h => [h.id, byHouse.get(h.id)?.today.length ?? 0]));
}

/** "Tue" and "Tuesday" of a local date */
function weekday(date: string, locale: string, style: 'short' | 'long') {
  return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).replace(/\.$/, '');
}

function studioDays(data: ClubPageData): StudioDay[] {
  const { site, locale, now } = data;
  const w = angelsWords(locale);
  const t = w.houses.studio;
  const names = new Map(data.girls.map(g => [g.profile.profileId, g.profile.name]));
  // rosters that name the houses decide alone; only the site's own content falls back to each woman's one house
  const named = site.shifts.some(s => s.houseId);
  const assigned = named ? null : houseAssignment(data.girls, !!site.config.exampleProfiles, site.shifts, now);
  const days = houseDays(site.shifts, now, site.timezone, DAYS, assigned ? id => assigned.get(id)?.id : undefined).map(d => ({
    date: d.date,
    at: [...d.at].filter(([id]) => names.has(id)),
  }));
  return days.map(({ date, at }, i) => {
    const long = i ? weekday(date, locale, 'long') : null;
    const counts: Record<string, string> = {};
    const nextHere: Record<string, string> = {};
    for (const house of HOUSES) {
      const n = at.filter(([, h]) => h === house.id).length;
      if (n) counts[house.id] = t.inOn(n, long);
      else {
        const later = days.slice(i + 1).find(d => d.at.some(([, h]) => h === house.id));
        const who = later?.at.find(([, h]) => h === house.id)?.[0];
        if (later && who) nextHere[house.id] = t.hereOn(names.get(who)!, weekday(later.date, locale, 'long'));
      }
    }
    return {
      date,
      short: i ? weekday(date, locale, 'short') : w.app.today,
      num: i ? String(Number(date.slice(8))) : undefined,
      sum: at.length ? t.inOn(at.length, long) : t.noneOn(long),
      none: t.noneOn(long),
      at: Object.fromEntries(at),
      counts,
      nextHere,
    };
  });
}

function studioWomen(data: ClubPageData): StudioWoman[] {
  const looks = eveningWords(data.locale);
  const ai = angelsWords(data.locale).tonight.ai;
  return data.girls.map(({ profile }) => {
    const example = profile.example ? exampleLooks(profile.name, looks, ai)?.[0] : undefined;
    const figure = example?.src ? { src: example.src, aiLabel: example.aiLabel } : profile.figure ? { src: profile.figure.url, aiLabel: profile.figure.aiLabel } : undefined;
    const tagline = profile.tagline && !profile.tagline.draft ? profile.tagline.text : undefined;
    return { id: profile.profileId, name: profile.name, href: `/women/${profile.slug}`, said: tagline ?? profile.view.identity.headline ?? undefined, figure };
  });
}

export function AppHouses({ data }: { data: ClubPageData }) {
  const h = angelsWords(data.locale).houses;
  const women = studioWomen(data);
  const perWoman = (text: (name: string) => string) => Object.fromEntries(women.map(w => [w.id, text(w.name)]));
  return (
    <HousesStudio
      ground={GROUND}
      women={women}
      days={studioDays(data)}
      houses={HOUSES.map(house => ({
        id: house.id,
        town: house.town,
        href: `/venues/${house.id}`,
        at: houseGround(house),
        label: house.map.label,
        raised: house.map.raised,
        soon: house.toConfirm ? h.soon : undefined,
      }))}
      words={{
        title: h.title,
        days: h.studio.days,
        all: h.all,
        next: h.studio.next,
        open: h.open,
        address: h.addressText,
        nobody: h.studio.nobody,
        note: h.mapNote,
        credit: h.studio.mapData,
        herPage: perWoman(h.studio.herPage),
        ownWords: perWoman(h.studio.ownWords),
      }}
    />
  );
}
