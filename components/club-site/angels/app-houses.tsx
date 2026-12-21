// The houses (6 Angels): the Häuser tab (/houses: the large title, the stylised map, one card per house with its room
// photo, the town, who is in today, open or closed when hours are known, the Girlshouse label, Zug still to confirm).
// One house (/houses/<id>) is in angels-houses.tsx. Facts the club has not given show as "coming soon", never
// invented; the address is never on the page. The room photos are
// PLACEHOLDERS (public/club-art/six-angels/CREDITS.md). TODO(owner): real photo, per house.
import Link from 'next/link';
import { HOUSES, housePhotoSrc, housePhotoSrcSet, houseText, type House } from '@/clubs/six-angels/houses';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { isInToday } from '@/lib/club-site/roster';
import { cn } from '@/lib/utils';
import { houseGroups } from './angels-houses';
import { ChevronIcon } from './app-icons';
import { AppTitle } from './app-title';
import { HouseFaces, type HouseFace } from './house-faces';
import { HOUSE_GREY } from './house-inks';
import { HousesMap } from './houses-map';
import { HousesStack } from './houses-stack';
import a from './app.module.css';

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

export function AppHouses({ data }: { data: ClubPageData }) {
  const w = angelsWords(data.locale);
  const h = w.houses;
  const counts = houseCounts(data);
  // everyone in today (the roster's count), not only those already assigned to a house: the kicker must agree
  // with Home and Women even while assignments are outstanding
  const inToday = data.girls.filter(g => isInToday(g.line)).length;
  // who receives at each house, only where confirmed (pitch: Mia/Wädenswil, Pamela/Stäfa, Kassy/Zug);
  // the rest are honestly unassigned, never spread over the houses to look full
  const { byHouse } = houseGroups(data);
  const assigned = Object.fromEntries(HOUSES.map(house => [house.id, (byHouse.get(house.id)?.all ?? []).map(g => g.profile.name)]));
  // the women who are at each house today, as her card shows her (her name, her cover photo): the house's card prints them
  const faces: Record<string, HouseFace[]> = Object.fromEntries(
    HOUSES.map(house => [
      house.id,
      (byHouse.get(house.id)?.today ?? []).flatMap(g => {
        const cover = (g.profile.view.media?.items ?? []).find(m => m.kind === 'photo');
        return cover?.url ? [{ name: g.profile.name, src: cover.url }] : [];
      }),
    ]),
  );
  const unassigned = data.girls.length - Object.values(assigned).reduce((sum, names) => sum + names.length, 0);
  return (
    <div className={a.app}>
      <AppTitle
        title={h.title}
        kicker={
          <>
            <span className={inToday ? a.live : a.off} aria-hidden />
            {w.stage.houses(HOUSES.length)}{inToday ? ` · ${w.stage.inToday(inToday)}` : ''}
          </>
        }
        sub={h.lead}
      />
      {/* from 768px up the map stays on the left beside the list */}
      <div className={a.houseSplit}>
      <div className={a.houseMap}>
        <HousesMap
          counts={counts}
          assigned={assigned}
          words={{
            title: h.mapTitle,
            note: h.mapNote,
            tap: h.mapTap,
            loading: h.mapLoading,
            area: h.mapArea,
            reference: h.mapReference,
            honesty: unassigned > 0 ? h.mapHonesty(unassigned) : null,
            unassigned: h.mapUnassigned,
            here: h.here,
            open: h.open,
            soon: h.soon,
            girlshouse: h.girlshouse,
            countToday: h.inToday,
          }}
        />
      </div>
      <div>
      {/* a phone: the fold-stack, one colour card per house (houses-stack.tsx); from 768px up the photo cards below */}
      <div className={a.houseStack}>
        <HousesStack
          words={{ open: h.open, today: h.inToday }}
          houses={HOUSES.map(house => {
            const n = counts[house.id] ?? 0;
            return {
              id: house.id,
              town: house.town,
              href: `/houses/${house.id}`,
              count: n,
              line: n ? h.count(n) : assigned[house.id]?.length ? `${h.here}: ${assigned[house.id]!.join(', ')}` : h.mapUnassigned,
              note: houseStatus(data, house)?.text,
              chips: [...(house.girlshouse ? [h.girlshouse] : []), ...(house.toConfirm ? [h.soon] : [])],
              faces: faces[house.id] ?? [],
            };
          })}
        />
      </div>
      <ul className={a.houseList}>
        {HOUSES.map((house, i) => {
          const n = counts[house.id] ?? 0;
          const status = houseStatus(data, house);
          return (
            <li key={house.id}>
              <Link href={`/houses/${house.id}`} className={cn(a.houseCard, a.press)}>
                <span className={a.cardPhoto}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a placeholder room photo (TODO(owner): real photo) */}
                  <img src={housePhotoSrc(house, 800)} srcSet={housePhotoSrcSet(house)} sizes="(min-width: 768px) 40vw, 100vw" alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                  {/* the women who are here today, printed in grey dots, one after the other (house-faces.tsx) */}
                  <HouseFaces className={a.cardPrint} faces={faces[house.id] ?? []} ink={HOUSE_GREY.dark} focus={0.2} delay={i * 280} />
                </span>
                <span className={a.cardTop}>
                  {house.girlshouse && <span className={a.chip}>{h.girlshouse}</span>}
                  {house.toConfirm && <span className={a.chip}>{h.soon}</span>}
                </span>
                <span className={a.houseBody}>
                  <span className={a.houseTown}>{house.town}</span>
                  <span className={a.houseLine}>
                    <span className={n ? a.live : a.off} aria-hidden />
                    {n ? h.count(n) : assigned[house.id]?.length ? `${h.here}: ${assigned[house.id]!.join(', ')}` : h.mapUnassigned}
                  </span>
                  {status && <span className={a.houseNote}>{status.text}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className={a.note} style={{ padding: '14px var(--edge) 0' }}>
        {h.addressText}
      </p>
      <Link href="/how-it-works" className={cn(a.allLink, a.press)}>
        {w.nav.how}
        <ChevronIcon size={16} />
      </Link>
      </div>
      </div>
    </div>
  );
}
