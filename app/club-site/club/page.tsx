// /club of a club deployment (the console's /club does not exist here): the venue photos, the address with the map
// and directions, opening hours, the one price table, how arrival works, getting here, payment, the central number
// and the roster of the week. With config `clubPage: "story"` it is a story instead (components/club-site/club-story.tsx):
// a night at the club told through the venue photos, the facts woven into its chapters. With `clubPage: "becane"`
// it is built as her page is (components/club-site/becane/becane-club.tsx): the venue photos one at a time beside a
// column organised as Becane's product page. With `clubPage: "angels"` (6 Angels) it moved to /how-it-works ("So läuft's",
// components/club-site/angels/angels-club.tsx) and /club redirects there.
import { permanentRedirect } from 'next/navigation';
import { clubLocale } from '@/lib/club-site/locale';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { Paragraphs, Part, PriceTable, Rows, VenuePhotos } from '@/components/club-site/club-parts';
import { ClubStory } from '@/components/club-site/club-story';
import { PageTransition } from '@/components/site/page-transition';
import { WeekRoster } from '@/components/roster/week-roster';
import type { RosterPeople } from '@/components/roster/types';
import { Button } from '@/components/ui/button';
import { MessageButton } from '@/components/club-site/message-button';
import { phoneText, telHref } from '@/lib/club-site/contact';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings, dateText, fill } from '@/lib/club-site/i18n';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';
import { asRosterInput } from '@/lib/club-site/roster';
import { toRosterView } from '@/lib/directory/roster-view';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: clubStrings(await clubLocale()).clubTitle } : {};
}

export default async function ClubPage() {
  clubOnly();
  if (clubSiteConfig()?.clubPage === 'angels') permanentRedirect('/how-it-works');
  const data = await clubPageData();
  if (data.site.config.clubPage === 'story') return <PageTransition><ClubStory data={data} /></PageTransition>;
  const { site, locale, now } = data;
  const t = clubStrings(locale);
  const de = locale.startsWith('de');
  const lang = locale.slice(0, 2);
  const { view, club, config } = site;
  const sections = config.sections;
  const loc = view.location;
  const contact = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact : null;
  const people: RosterPeople = Object.fromEntries(site.profiles.map(p => [p.profileId, { name: p.name, href: `/girls/${p.slug}` }]));
  const roster = sections.roster && site.shifts.length ? toRosterView({ timezone: site.timezone, shifts: asRosterInput(site.shifts) }, { locale, now, timezone: site.timezone }) : null;
  const transit = loc?.access?.transit?.map(x => x.text);
  const textOf = (m?: Record<string, string>) => m?.[lang] ?? (m ? Object.values(m)[0] : undefined);

  return (
    <PageTransition>
      <main className="page-width pt-10 md:pt-16">
        <div className="mb-10 md:mb-14">
          {view.hours?.status && (
            <p className="mb-4 inline-flex items-center gap-2 label text-muted-foreground">
              <span aria-hidden className={view.hours.status.open ? 'size-2 rounded-full bg-positive' : 'size-2 rounded-full bg-muted-foreground/50'} />
              {view.hours.status.text}
            </p>
          )}
          <h1 className="font-display text-display text-balance">{site.name}</h1>
          {view.about?.tagline && <p className="mt-4 max-w-xl text-lead text-pretty text-muted-foreground">{view.about.tagline}</p>}
        </div>

        {sections.venuePhotos && <VenuePhotos photos={site.venuePhotos} label={t.photosOfClub} />}

        <div className="mt-12 grid gap-x-14 gap-y-12 md:mt-16 lg:grid-cols-2">
          {loc && (
            <Part id="address" title={t.address}>
              <address className="text-body not-italic">
                {loc.lines.map(l => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              {loc.addressNote && <p className="text-small text-muted-foreground">{loc.addressNote}</p>}
              {data.directions && (
                <Button asChild variant="outline" className="justify-self-start">
                  <a href={data.directions} target="_blank" rel="noopener noreferrer">
                    <MapPin aria-hidden />
                    {t.directions}
                  </a>
                </Button>
              )}
            </Part>
          )}
          {view.hours?.summary && (
            <Part id="hours" title={t.hours}>
              <Rows rows={view.hours.summary.map((s, i) => ({ key: String(i), label: s.daysText, value: s.spansText }))} />
              {view.hours.exceptions?.map(e => (
                <p key={e.key} className="text-small text-muted-foreground">
                  {e.datesText} · {e.label || e.kind.label}
                  {e.spans ? ` · ${e.spans.map(s => s.text).join(', ')}` : ''}
                </p>
              ))}
              {view.hours.note && <p className="text-small text-muted-foreground">{view.hours.note}</p>}
            </Part>
          )}
          {sections.prices && view.prices && !view.prices.setByEachWorker && (
            <Part id="prices" title={t.prices} className="lg:col-span-2">
              <p className="-mt-2 text-ui text-muted-foreground">{t.pricesShort}</p>
              <PriceTable prices={view.prices} labels={de ? { fees: 'Eintritt', extras: 'Extras', included: 'Inklusive' } : { fees: 'Entry', extras: 'Extras', included: 'Included' }} />
            </Part>
          )}
          {textOf(club.arrival) && (
            <Part id="arrival" title={t.arrival}>
              <Paragraphs text={textOf(club.arrival)} />
            </Part>
          )}
          {(transit?.length || loc?.access?.parking || textOf(club.transport)) && (
            <Part id="transport" title={t.transport}>
              {transit?.length ? (
                <ul className="grid gap-1.5 text-ui">
                  {transit.map(x => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : null}
              {loc?.access?.parking && <p className="text-ui">{loc.access.parking.label}</p>}
              <Paragraphs text={textOf(club.transport)} />
            </Part>
          )}
          {(view.prices?.paymentMethods?.length || textOf(club.payment)) && (
            <Part id="payment" title={t.payment}>
              {view.prices?.paymentMethods?.length ? <p className="text-ui">{view.prices.paymentMethods.map(m => m.label).join(', ')}</p> : null}
              <Paragraphs text={textOf(club.payment)} />
            </Part>
          )}
          {contact && (
            <Part id="contact" title={t.contact}>
              <p className="font-display text-heading tabular-nums">
                <a href={telHref(contact.phone)} className="rounded-sm underline-offset-4 hover:underline">
                  {phoneText(contact.phone)}
                </a>
              </p>
              <p className="text-small text-muted-foreground">{t.centralNote}</p>
              <div className="flex flex-wrap gap-2.5">
                {/* WhatsApp while the club's private chat is not built (MessageButton) */}
                <Button asChild>
                  <MessageButton locale={locale} to="club" phone={contact.phone} whatsapp={contact.whatsapp}>
                    <MessageCircle aria-hidden />
                  </MessageButton>
                </Button>
                <Button asChild variant="outline">
                  <a href={telHref(contact.phone)}>
                    <Phone aria-hidden />
                    {t.call}
                  </a>
                </Button>
              </div>
            </Part>
          )}
          {roster && (
            <Part id="roster" title={t.atTheClub} className="lg:col-span-2">
              {site.roster && <p className="-mt-2 text-ui text-muted-foreground">{fill(t.rosterWeekOf, { date: dateText(site.roster.weekOf, locale) })}</p>}
              <WeekRoster view={roster} people={people} />
            </Part>
          )}
        </div>
      </main>
    </PageTransition>
  );
}
