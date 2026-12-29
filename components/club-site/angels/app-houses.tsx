// The houses (6 Angels, /houses): what the studio (houses-studio.tsx) needs, from the club's content. The towns and
// their places come from clubs/six-angels/houses.ts, who is at which house on each of the coming days from the rosters
// (lib/club-site/gateway-houses.ts), a woman's figure as on the women page (clubs/six-angels/looks.ts
// womenFigures: her own full-length cut-out, else a borrowed one). Who is where is never invented: a house
// with nobody in on a day is left out of that day. One house (/venues/<id>) is in angels-houses.tsx.
import { ART_DIR } from '@/clubs/six-angels/names';
import { HOUSES, housesOfPage, houseGround, houseText, type House } from '@/clubs/six-angels/houses';
import { womenFigures } from '@/clubs/six-angels/looks';
import { angelsWords } from '@/clubs/six-angels/words';
import { clubWords } from '@/lib/club-site/wording';
import { houseDays } from '@/lib/club-site/gateway-houses';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { HousesStudio, type StudioDay, type StudioWoman } from './houses-studio';

/** the days the page turns through; the site reads the rosters one day further (lib/club-site/content.ts) */
const DAYS = 7;
const GROUND = `${ART_DIR}/houses-ground.svg`;

/** open or closed now, when hours are known: the house's own, else the club's (one record for all houses) */
export function houseStatus(data: ClubPageData, house: House): { open: boolean; text: string } | null {
  const own = houseText(house.facts?.hours, data.locale);
  if (own) return null; // a house's own hours are shown as written; "open now" needs the club record's hours
  return data.site.view.hours?.status ?? null;
}

/** "Tue" and "Tuesday" of a local date */
function weekday(date: string, locale: string, style: 'short' | 'long') {
  return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).replace(/\.$/, '');
}

export function studioDays(data: ClubPageData, w = angelsWords(data.locale)): StudioDay[] {
  const { site, locale, now } = data;
  const t = w.houses.studio;
  const names = new Map(data.girls.map(g => [g.profile.profileId, g.profile.name]));
  // rosters that name the houses decide alone; only the site's own content falls back to each woman's one house
  const named = site.shifts.some(s => s.houseId);
  const assigned = named ? null : housesOfPage(data);
  const days = houseDays(site.shifts, now, site.timezone, DAYS, assigned ? id => assigned.get(id)?.id : undefined).map(d => ({
    date: d.date,
    at: [...d.at].filter(([id]) => names.has(id)),
  }));
  const unread = new Set(site.unreadHouses);
  return days.map(({ date, at }, i) => {
    const long = i ? weekday(date, locale, 'long') : null;
    const counts: Record<string, string> = {};
    for (const house of HOUSES) {
      const n = at.filter(([, h]) => h === house.id).length;
      if (n) counts[house.id] = t.inOn(n, long);
    }
    return {
      date,
      short: i ? weekday(date, locale, 'short') : w.app.today,
      num: i ? String(Number(date.slice(8))) : undefined,
      sum: at.length ? t.inOn(at.length, long) : unread.size ? t.unread : t.noneOn(long),
      at: Object.fromEntries(at),
      counts,
      // a house with nobody in is not on the page that day (Matthew, 24 Dec 2026); one whose roster was not read stays
      shown: HOUSES.filter(h => counts[h.id] || unread.has(h.id)).map(h => h.id),
    };
  });
}

function studioWomen(data: ClubPageData): StudioWoman[] {
  const figures = womenFigures(data.girls.map(g => g.profile), data.locale);
  return data.girls.map(({ profile }) => {
    const tagline = profile.tagline && !profile.tagline.draft ? profile.tagline.text : undefined;
    return { id: profile.profileId, name: profile.name, href: `/women/${profile.slug}`, said: tagline ?? profile.view.identity.headline ?? undefined, figure: figures.get(profile.profileId) };
  });
}

export async function AppHouses({ data }: { data: ClubPageData }) {
  const words = await clubWords(data.locale);
  const h = words.houses;
  const women = studioWomen(data);
  const perWoman = (text: (name: string) => string) => Object.fromEntries(women.map(w => [w.id, text(w.name)]));
  return (
    <HousesStudio
      ground={GROUND}
      women={women}
      days={studioDays(data, words)}
      houses={HOUSES.map(house => ({
        id: house.id,
        town: house.town,
        href: `/venues/${house.id}`,
        at: houseGround(house),
        label: house.map.label,
        raised: house.map.raised,
      }))}
      words={{
        title: h.title,
        days: h.studio.days,
        all: h.all,
        next: h.studio.next,
        open: h.open,
        address: h.addressText,
        unread: h.studio.unread,
        note: h.mapNote,
        credit: h.studio.mapData,
        herPage: perWoman(h.studio.herPage),
        ownWords: perWoman(h.studio.ownWords),
      }}
    />
  );
}
