// Her page on a club site: the directory's profile page (gallery and viewer, title, at a glance, about, services,
// boundaries) minus everything that points outside the club (no "shown at", no saving, no visitor sign-in, no
// "more like this" from other clubs), plus her days from the roster, the club's prices in short form and the "go
// there" bar / card with the central number.
import { ArrowLeft, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AboutSection } from '@/components/profile/about-section';
import { AtAGlance } from '@/components/profile/at-a-glance';
import { BoundariesSection } from '@/components/profile/boundaries-section';
import { ListingGallery } from '@/components/profile/listing-gallery';
import { ProfileFooter } from '@/components/profile/profile-footer';
import { ProfileTitle } from '@/components/profile/profile-title';
import { ServicesGrid } from '@/components/profile/services-grid';
import { StageFooter } from '@/components/profile/stage-footer';
import { STAGE_HEAD, STAGE_SCROLLER, StageProfile } from '@/components/profile/stage-profile';
import { StickySectionNav, type SectionLink } from '@/components/profile/sticky-section-nav';
import { Button } from '@/components/ui/button';
import { isPitchSite, showExampleProfileLabels, showPlaceholderPrices } from '@/lib/club-site/config';
import { centralAction, demoSafeTelHref } from '@/lib/club-site/contact';
import { clubStrings, dateText, fill } from '@/lib/club-site/i18n';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { clubPhotos, monogramOf, type ClubProfile } from '@/lib/club-site/profile-adapter';
import type { RosterLine } from '@/lib/club-site/roster';
import { PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';
import { reportUrl } from '@/lib/directory/profile-view';
import { messageWords } from '@/lib/club-site/message-words';
import { GirlGrid } from './girl-card';
import { GoThereBar, GoThereCard } from './go-there';
import { MessageButton } from './message-button';
import { HerWeek } from './her-week';
import { pitchPrices } from '@/lib/club-site/pitch-prices';
import { PriceSummary, ProfileExamplePrices, shortPrices } from './price-summary';
import { ReportDemoButton } from './report-demo';
import { RosterChip } from './roster-chip';

/** `back`: where the back link goes (default /women); `more`: the "more women" grid in place of the club cards (the
 *  6 Angels shows the directory's cards there); `place`: the club's address and the directions link
 *  in the go-there card and bar (default on; off for a club that never puts an address on the site, 6 Angels); `tags`:
 *  chips beside her roster line under the title, on every width (6 Angels shows her house there); `labels`: the
 *  profile parts' fixed words (default: the directory's English; 6 Angels gives the page language); `week`: her week's
 *  day names where the roster view lacks the language (HerWeek); `layout`: "page" (default, the directory's profile
 *  page) or "stage" (components/profile/stage-profile.tsx: her photos as stories with the profile in a pull-up sheet
 *  on phones, one large photo beside the profile from 1024px; the same parts inside), with `message`, the pinned
 *  button's words (default "Message"), `face`, a small round crop of her cover beside them (default none: the
 *  message icon), and `colophon`, the quiet footer at the end of the sheet on a phone (stage-footer.tsx: what of the
 *  site's footer matters there, in the page's words); `after`: the club's own sections after the prices (default
 *  none; Club Maxim: the visit and its house rules, club-visit.tsx) */
export function ClubProfilePage({
  data,
  profile,
  line,
  back = '/women',
  more,
  place = true,
  tags,
  labels = PROFILE_LABELS,
  week,
  layout = 'page',
  message,
  face,
  colophon,
  after,
}: {
  data: ClubPageData;
  profile: ClubProfile;
  line: RosterLine | null;
  back?: string;
  more?: ReactNode;
  place?: boolean;
  tags?: ReactNode;
  labels?: ProfileLabels;
  week?: { today: string; tomorrow: string; locale: string };
  layout?: 'page' | 'stage';
  message?: string;
  face?: string;
  colophon?: { links: { href: string; label: string }[]; notes: string[] };
  after?: ReactNode;
}) {
  const { site, locale, now } = data;
  const { view } = profile;
  const { identity } = view;
  const t = clubStrings(locale);
  const photos = clubPhotos(profile);
  // the example notice-once rule hides the per-profile line because the footer says it once; a pitch profile's
  // disclosure is hers to carry on her own page, so the pitch sandbox never hides it
  const hideDisclosure = site.config.exampleProfiles && site.config.exampleNoticeOnce;
  const disclosureTestId = 'ai-disclosure';
  const sections = site.config.sections;
  const hasAbout = !!(identity.bio || view.about);
  const hasWeek = site.shifts.some(s => s.profileId === profile.profileId && s.end > now);
  const clubPrices = shortPrices(site.view.prices).length > 0 || (site.view.prices?.guestFees?.length ?? 0) > 0 || Boolean(site.view.prices?.setByEachWorker);
  // no club price table (the pitch): her own stated rates stand as labelled examples instead of an empty section
  const ownPrices = clubPrices ? null : pitchPrices([profile], locale);
  const hasPrices = sections.prices && (clubPrices || Boolean(ownPrices && (ownPrices.rows.length || ownPrices.extras.length)));
  const action = centralAction(site.config.contact, identity.name, line, locale);
  const exampleLabel = Boolean(profile.example && showExampleProfileLabels(site.config));
  const nav: SectionLink[] = [
    hasAbout && { id: 'about', label: labels.nav.about },
    sections.services && view.services && { id: 'services', label: labels.nav.services },
    sections.boundaries && { id: 'boundaries', label: labels.nav.boundaries },
    hasWeek && { id: 'week', label: t.atTheClub },
    hasPrices && { id: 'prices', label: t.prices },
  ].filter((s): s is SectionLink => !!s);
  // more women of this club only: who is in today first
  const others = data.girls.filter(g => g.profile.profileId !== profile.profileId).slice(0, 4);
  const go = { name: identity.name, locale, line, address: place ? data.address : undefined, directions: place ? data.directions : null, action };
  // her profile's parts, the same in either layout
  const parts = (
    <>
      <AtAGlance identity={identity} languages={view.languages} attributes={view.attributes} labels={labels} />
      {hasAbout && <AboutSection name={identity.name} bio={identity.bio} about={view.about} labels={labels} />}
      {/* the trust line stands above her services on every profile (fix pack §5); an invented pitch profile
          is labelled an example here, never verified */}
      <div className="border-t border-rule py-6" data-testid="profile-trust">
        {exampleLabel && (
          <>
            <p className="mb-3 inline-flex rounded-pill border px-3 py-1 text-small font-semibold" data-testid="example-profile-badge">
              {t.exampleProfile}
            </p>
            <p className="mb-3 max-w-prose text-small text-muted-foreground" data-testid="example-disclaimer">
              {t.exampleDisclaimer}
            </p>
          </>
        )}
        <p className="max-w-prose text-ui text-pretty text-muted-foreground">{fill(t.trustLine, { name: identity.name })}</p>
        {profile.translatedFrom && (
          <p className="mt-2 max-w-prose text-small text-muted-foreground" data-testid="machine-translation">
            {fill(t.machineTranslation, { language: new Intl.DisplayNames([locale], { type: 'language' }).of(profile.translatedFrom) ?? profile.translatedFrom })}
          </p>
        )}
        {!profile.translatedFrom && profile.copyLocale && (
          <p className="mt-2 max-w-prose text-small text-muted-foreground" data-testid="copy-language">
            {fill(t.copyInLanguage, { language: new Intl.DisplayNames([locale], { type: 'language' }).of(profile.copyLocale) ?? profile.copyLocale })}
          </p>
        )}
      </div>
      {sections.services && view.services && <ServicesGrid name={identity.name} services={view.services} labels={labels} />}
      {sections.boundaries &&
        (view.boundaries ? (
          <BoundariesSection boundaries={view.boundaries} labels={labels} />
        ) : (
          <BoundariesSection boundaries={{ saferSexStatement: t.boundariesBaseline }} labels={labels} />
        ))}
      {sections.roster && (
        <HerWeek
          shifts={site.shifts}
          profileId={profile.profileId}
          timezone={site.timezone}
          locale={locale}
          now={now}
          title={t.atTheClub}
          days={week}
          note={site.roster ? fill(t.rosterRange, { from: dateText(site.roster.from, locale), to: dateText(site.roster.to, locale) }) : undefined}
        />
      )}
      {hasPrices &&
        (clubPrices ? (
          <PriceSummary id="prices" prices={site.view.prices} locale={locale} placeholder={showPlaceholderPrices(site.config)} />
        ) : (
          ownPrices && <ProfileExamplePrices id="prices" prices={ownPrices} locale={locale} />
        ))}
      {after}
    </>
  );
  const moreGirls = others.length > 0 && (
    <section aria-labelledby="more-heading" className="mt-16 border-t border-rule pt-10 md:mt-24 md:pt-14">
      <h2 id="more-heading" className="mb-8 font-display text-heading">
        {t.girlsTitle}
      </h2>
      {more ?? <GirlGrid items={others} locale={locale} exampleLabels={showExampleProfileLabels(site.config)} />}
    </section>
  );
  // in a pitch preview the report is a demo modal that sends nothing, and Help goes to the production
  // Guide, never a staging directory (fix pack §6); live, the report goes to the directory as before
  const pitch = isPitchSite(site.config);
  const helpHref = pitch ? (locale.startsWith('de') ? 'https://f-ck.co/de/straight-talk' : 'https://f-ck.co/straight-talk') : `${site.config.directoryOrigin.replace(/\/+$/, '')}/help`;
  const footer = pitch ? (
    <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule pt-6 text-ui text-muted-foreground" data-testid="profile-footer">
      <ReportDemoButton locale={locale} name={identity.name} className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-1 hover:text-foreground" />
      <a href={helpHref} className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-1 hover:text-foreground">
        {t.help}
      </a>
    </div>
  ) : (
    <ProfileFooter
      profileId={profile.profileId}
      name={identity.name}
      reportHref={reportUrl(site.config.directoryOrigin, profile.profileId, { site: site.config.id, lang: locale })}
      helpHref={helpHref}
      labels={{ report: t.report, help: t.help }}
    />
  );

  if (layout === 'stage') {
    const w = messageWords(locale);
    return (
      <main className="page-width">
        <StageProfile
          photos={photos}
          name={identity.name}
          age={identity.age ?? undefined}
          line={<RosterChip line={line} locale={locale} style="long" className="text-ui" />}
          call={action && !action.demo ? { href: demoSafeTelHref(action.number)!, label: w.call } : undefined}
          back={{ href: back, label: t.back }}
          nav={<StickySectionNav name={identity.name} sections={nav} showAfterId={STAGE_HEAD} sectionsOf={labels.sectionsOf} scroller={STAGE_SCROLLER} />}
          dock={
            action && (
              <Button asChild size="lg" className="w-full">
                {/* WhatsApp while the club's private chat is not built (MessageButton) */}
                <MessageButton locale={locale} phone={action.number} whatsapp={action.whatsapp} context={action.text} demo={action.demo} data-testid="central-action">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small copy of her cover */}
                  {face ? <img src={face} alt="" className="-my-1 -ml-4 size-9 shrink-0 rounded-full object-cover" /> : <MessageCircle aria-hidden />}
                  {message ?? w.message}
                </MessageButton>
              </Button>
            )
          }
          labels={labels}
        >
          {identity.headline && <p className="mt-5 max-w-2xl text-lead text-pretty text-foreground/80">{identity.headline}</p>}
          {tags && <div className="mt-5 flex flex-wrap items-center gap-2">{tags}</div>}
          {profile.disclosure && !hideDisclosure && <p className="mt-5 text-small text-muted-foreground" data-testid={disclosureTestId}>{profile.disclosure}</p>}

          <div className="mt-8">{parts}</div>
          {moreGirls}
          {footer}
          {colophon && <StageFooter links={colophon.links} notes={colophon.notes} />}
        </StageProfile>
      </main>
    );
  }

  return (
    <>
      <StickySectionNav name={identity.name} sections={nav} showAfterId="gallery" sectionsOf={labels.sectionsOf} />
      <main className="page-width pb-28 lg:pb-0">
        <div className="flex h-14 items-center md:h-16">
          <Link href={back} className="-ml-1 inline-flex h-10 items-center gap-1.5 rounded-full pr-3 pl-1 text-ui text-muted-foreground transition-colors duration-1 hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden />
            {t.back}
          </Link>
        </div>
        <div id="gallery">
          {photos.length > 0 ? (
            <ListingGallery photos={photos} name={identity.name} labels={labels} />
          ) : (
            // no photo: her typographic monogram (the pitch image treatment), never a substituted picture
            <div className="flex h-56 w-full items-center justify-center rounded-media bg-muted md:h-72" data-testid="profile-monogram">
              <span className="font-display text-[5rem] leading-none tracking-wide text-foreground/25">{monogramOf(identity.name)}</span>
            </div>
          )}
          {/* the footer says it once (config exampleNoticeOnce): then no line under the photos — except a pitch
              profile's own disclosure, which always shows (hideDisclosure) */}
          {profile.disclosure && !hideDisclosure && <p className="mt-3 text-small text-muted-foreground" data-testid={disclosureTestId}>{profile.disclosure}</p>}

        </div>

        <div className="mt-10 md:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-20">
          <div className="min-w-0">
            <ProfileTitle slug={profile.slug} identity={identity} languages={view.languages} clubs={[]} availableNow={false} actions={false} labels={labels} />
            {tags ? (
              <div className="-mt-3 mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                <RosterChip line={line} locale={locale} style="long" className="text-ui lg:hidden" />
                {tags}
              </div>
            ) : (
              <div className="-mt-3 mb-8 lg:hidden">
                <RosterChip line={line} locale={locale} style="long" className="text-ui" />
              </div>
            )}
            {parts}
          </div>
          <div className="hidden lg:block">
            <GoThereCard {...go} />
          </div>
        </div>

        {moreGirls}
        {footer}
      </main>
      <GoThereBar {...go} />
    </>
  );
}
