// 6 Angels' houses (docs/six-angels-houses-concept.md): the overview, on every screen size the app's screen
// (app-houses.tsx; from 768px up the map beside the list), and one house in her page's stage layout
// (components/profile/stage-profile.tsx: the room photo, the sheet with who is in today as the directory's cards, the
// hours, getting there and parking, the rooms, and "write to this house"; from 1024px photo left, facts right). A
// house's room photo is a PLACEHOLDER interior (public/club-art/six-angels/CREDITS.md; TODO(owner): real photo), never
// the building. Facts the club has not given are left out until it gives them, never invented; the address is never on the page.
import { MessageCircle } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Section } from '@/components/profile/section';
import { StageFooter } from '@/components/profile/stage-footer';
import { stageLabels } from '@/components/profile/stage-labels';
import { StageProfile } from '@/components/profile/stage-profile';
import { Button } from '@/components/ui/button';
import { HOUSES, housesOfPage, housePhotoSrc, houseText, type House } from '@/clubs/six-angels/houses';
import { housesToday } from '@/lib/club-site/gateway-houses';
import { localDayRange, wallClock } from '@/lib/directory/roster-view';
import { clubProfileLabels } from '@/lib/club-site/profile-labels';
import { clubWords } from '@/lib/club-site/wording';
import { callHref } from '@/lib/club-site/contact';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { ClubGrid } from '../club-cards';
import { DirectoryParts } from '../directory-parts';
import { MessageButton } from '../message-button';
import { clubContactOf } from './app-data';
import { AppHouses, houseStatus } from './app-houses';

type Girl = ClubPageData['girls'][number];

/**
 * Who receives at which house, and who of them is there today. With the gateway's rosters (docs/HOUSES.md in the
 * gateway repository) a woman moves between houses: a house lists everyone with a day there in the window, and "today"
 * only those whose shift today is at this house. Without them (the site's own content) each woman has one house.
 */
export function houseGroups(data: ClubPageData) {
  const assign = housesOfPage(data);
  const todayIds = new Set(orderGirls(data.girls).today.map(g => g.profile.profileId));
  const ordered = [...orderGirls(data.girls).today, ...orderGirls(data.girls).rest];
  const byHouse = new Map<string, { all: Girl[]; today: Girl[] }>();
  for (const h of HOUSES) byHouse.set(h.id, { all: [], today: [] });
  const named = data.site.shifts.filter(s => s.houseId && s.end > data.now);
  if (named.length) {
    const [, endOfDay] = localDayRange(wallClock(data.now, data.site.timezone).date, data.site.timezone);
    const today = housesToday(named, data.now, endOfDay);
    for (const g of ordered) {
      const id = g.profile.profileId;
      for (const houseId of new Set(named.filter(s => s.profileId === id).map(s => s.houseId!))) {
        const e = byHouse.get(houseId);
        if (!e) continue;
        e.all.push(g);
        if (todayIds.has(id) && today.get(id) === houseId) e.today.push(g);
      }
    }
    return { assign, byHouse };
  }
  for (const g of ordered) {
    const h = assign.get(g.profile.profileId);
    if (!h) continue;
    const e = byHouse.get(h.id)!;
    e.all.push(g);
    if (todayIds.has(g.profile.profileId)) e.today.push(g);
  }
  return { assign, byHouse };
}

export function AngelsHouses({ data }: { data: ClubPageData }) {
  return <AppHouses data={data} />;
}

/** label and value rows, as the directory's price summary */
function Rows({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid">
      {items.map(r => (
        <div key={r.label} className="flex items-baseline justify-between gap-6 border-b border-rule py-3 text-ui">
          <dt className="text-muted-foreground">{r.label}</dt>
          <dd className="text-right font-medium">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const Para = ({ children }: { children: ReactNode }) => <p className="max-w-2xl text-body text-pretty">{children}</p>;

export async function AngelsHouse({ data, house }: { data: ClubPageData; house: House }) {
  const { locale, site } = data;
  const w = await clubWords(locale);
  const h = w.houses;
  const group = houseGroups(data).byHouse.get(house.id) ?? { all: [], today: [] };
  const contact = clubContactOf(site.config);
  const status = houseStatus(data, house);
  const own = (k: 'hours' | 'transit' | 'parking' | 'rooms') => houseText(house.facts?.[k], locale);
  const clubHours = site.view.hours?.summary?.map(x => ({ label: x.daysText, value: x.spansText })) ?? [];
  const chips = [...(house.girlshouse ? [h.girlshouse] : []), ...(status ? [status.text] : [])];
  const once = Boolean(site.config.exampleProfiles && site.config.exampleNoticeOnce);
  const n = group.today.length;
  const hours = own('hours');
  const rooms = own('rooms');
  const travel = [
    { label: h.transit, value: own('transit') },
    { label: h.parking, value: own('parking') },
  ].filter((r): r is { label: string; value: string } => Boolean(r.value));
  // a house still to be confirmed has no hours to promise
  const showHours = Boolean(hours || clubHours.length || !house.toConfirm);
  return (
    <DirectoryParts ownFooter>
      <main className="page-width">
        <StageProfile
          photos={[{ id: `house-${house.id}`, kind: 'photo', url: housePhotoSrc(house), width: 1600, alt: '', cover: true, blurred: false, faceVisible: false, verified: false }]}
          name={house.town}
          line={
            <p className="flex items-center gap-2">
              <span aria-hidden className={n ? 'size-2 shrink-0 rounded-full bg-positive' : 'size-2 shrink-0 rounded-full bg-muted-foreground/50'} />
              {n ? h.count(n) : h.none}
            </p>
          }
          call={contact ? { href: callHref(contact), label: w.app.call } : undefined}
          back={{ href: '/venues', label: w.app.back }}
          dock={
            contact && (
              <Button asChild size="lg" className="w-full">
                {/* TODO(chat): the club's private chat opens here */}
                <MessageButton locale={locale} to="club" phone={contact.phone} demo={!contact.phone} context={h.message(house.town)} data-testid="central-action">
                  <MessageCircle aria-hidden />
                  {h.msg}
                </MessageButton>
              </Button>
            )
          }
          labels={{ ...stageLabels(clubProfileLabels(locale)), raise: h.more, lower: w.app.less }}
        >
          {chips.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {chips.map(c => (
                <span key={c} className="inline-flex h-8 items-center rounded-pill border px-3 text-small font-medium">
                  {c}
                </span>
              ))}
            </div>
          )}
          <div className="mt-8">
            <Section id="today" title={h.inToday}>
              {n ? <ClubGrid data={data} girls={group.today} eager={0} /> : <p className="text-ui text-muted-foreground">{h.nobody}</p>}
            </Section>
            {house.toConfirm && (
              <Section id="confirm" title={h.soon}>
                <Para>{h.toConfirm}</Para>
              </Section>
            )}
            {showHours && (
              <Section id="hours" title={h.hoursTitle} intro={!hours && clubHours.length ? h.clubHours : undefined}>
                {hours ? <Para>{hours}</Para> : clubHours.length ? <Rows items={clubHours} /> : <Para>{w.club.hoursFlats}</Para>}
              </Section>
            )}
            <Section id="arrive" title={travel.length ? h.gettingThere : h.addressTitle}>
              {travel.length > 0 && <Rows items={travel} />}
              <p className={`max-w-2xl text-ui text-pretty text-muted-foreground${travel.length ? ' mt-5' : ''}`}>{h.addressText}</p>
            </Section>
            {rooms && (
              <Section id="rooms" title={h.roomsTitle}>
                <Para>{rooms}</Para>
              </Section>
            )}
            <Section id="how" title={w.nav.how}>
              <Para>{w.how.lead}</Para>
              <Link href="/how-it-works" className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-ui font-semibold underline-offset-4 hover:underline">
                {w.landing.howMore}
              </Link>
            </Section>
          </div>
          <StageFooter links={[{ href: '/legal', label: w.footer.legal }]} notes={[w.footer.adults, ...(once ? [w.footer.sandbox] : [])]} />
        </StageProfile>
      </main>
    </DirectoryParts>
  );
}
