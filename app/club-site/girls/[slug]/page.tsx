// /girls/<slug> of a club deployment: her page (components/club-site/club-profile-page.tsx). With config `profilePage:
// "stage"` (Club Maxim) the same page in the stage layout (components/profile/stage-profile.tsx: her photos as stories,
// the profile in a pull-up sheet on a phone; one large photo beside the profile from 1024px) inside the club's own
// shell, the parts in the page language and the club's measure (components/club-site/directory-parts.tsx), the club's
// visit and house rules after her prices (club-visit.tsx), her line alone as the page opens when she has one, and the
// quiet footer at the end of the sheet. 6 Angels (`profilePage: "angels"`): the stage layout with her house as a chip,
// her face on the message button, no address and no "go there" card. 6 Angels now (`profilePage: "evening"`): her page as
// an evening after Esther's rum page (components/club-site/evening), her figure pinned while the page passes; below
// 900px her page is the phone layout the club chose, Sheet or Tabs (components/club-site/phone, config `phoneProfile`).
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { faceSrc, appGirls } from '@/components/club-site/angels/app-data';
import { ClubGrid } from '@/components/club-site/club-cards';
import { ClubProfilePage } from '@/components/club-site/club-profile-page';
import { ClubVisit } from '@/components/club-site/club-visit';
import { EveningPage } from '@/components/club-site/evening/evening-page';
import { eveningFromClub } from '@/components/club-site/evening/from-club';
import { GuestChat } from '@/components/club-site/guest-chat';
import { eveningWords } from '@/components/club-site/evening/words';
import sc from '@/components/club-site/evening/scrub.module.css';
import { PhoneProfile } from '@/components/club-site/phone/phone-profile';
import { phoneWords } from '@/components/club-site/phone/words';
import { isPhoneChoice, PHONE_CHOICE_COOKIE, phoneChoice, phoneLayout } from '@/lib/club-site/phone-layout';
import { DirectoryParts } from '@/components/club-site/directory-parts';
import { PageTransition } from '@/components/site/page-transition';
import { clubProfileLabels } from '@/lib/club-site/profile-labels';
import { angelsWords } from '@/clubs/six-angels/words';
import { guestChat } from '@/lib/club-site/gateway';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { type ClubPageData, clubPageData, orderGirls } from '@/lib/club-site/page-data';
import { rosterLocale } from '@/lib/directory/roster-view';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isClubMode()) return {};
  const { slug } = await params;
  const girl = (await clubPageData()).girls.find(g => g.profile.slug === slug);
  return girl ? { title: girl.profile.name, description: girl.profile.view.identity.headline } : { title: 'Not found' };
}

export default async function GirlPage({ params }: Props) {
  clubOnly();
  const { slug } = await params;
  const data = await clubPageData();
  const girl = data.girls.find(g => g.profile.slug === slug);
  if (!girl) notFound();
  const page = data.site.config.profilePage;
  return (
    <>
      <PageTransition>
        {page === 'evening' ? (
          <AngelsEvening data={data} girl={girl} />
        ) : page === 'angels' ? (
          <AngelsStage data={data} girl={girl} />
        ) : page === 'stage' ? (
          <ClubStage data={data} girl={girl} />
        ) : (
          <ClubProfilePage data={data} profile={girl.profile} line={girl.line} />
        )}
      </PageTransition>
      {guestChat() && <GuestChat locale={data.locale} profile={girl.profile.profileId} />}
    </>
  );
}

/** 6 Angels: her page as an evening (components/club-site/evening), her own profile in the page language */
async function AngelsEvening({ data, girl }: { data: ClubPageData; girl: ClubPageData['girls'][number] }) {
  const w = eveningWords(data.locale);
  const p = eveningFromClub(data, girl, w);
  const { phoneProfile, phoneLayoutSwitch = false } = data.site.config;
  const kept = phoneLayoutSwitch ? (await cookies()).get(PHONE_CHOICE_COOKIE)?.value : undefined;
  // below 900px: the layout the club chose (lib/club-site/phone-layout.ts), or the visitor's pick in the pitch; from there up the page is the same either way
  return (
    <>
      <div className={sc.phoneOnly}>
        <PhoneProfile p={p} w={w} pw={phoneWords(data.locale)} start={isPhoneChoice(kept) ? kept : phoneChoice(phoneLayout(phoneProfile))} switchable={phoneLayoutSwitch} />
      </div>
      <div className={sc.deskOnly}>
        <EveningPage p={p} w={w} />
      </div>
    </>
  );
}

/** 6 Angels: her page in the stage layout, in the club's words */
function AngelsStage({ data, girl }: { data: ClubPageData; girl: ClubPageData['girls'][number] }) {
  const { locale, site } = data;
  const w = angelsWords(locale);
  // more girls of this club, who is in today first
  const { today, rest } = orderGirls(data.girls.filter(g => g.profile.profileId !== girl.profile.profileId));
  const others = [...today, ...rest].slice(0, 4);
  // her house, linking to the house's page
  const house = appGirls(data, [girl])[0]?.house;
  const tags = house && (
    <Link href={`/venues/${house.id}`} className="inline-flex h-8 items-center rounded-pill border px-3 text-small font-medium transition-colors duration-1 hover:bg-muted">
      {w.houses.house(house.town)}
    </Link>
  );
  // her week's day names from the club's words where the roster view has no such language (Italian)
  const week = rosterLocale(locale) !== locale.slice(0, 2).toLowerCase() ? { today: w.app.today, tomorrow: w.app.tomorrow, locale } : undefined;
  const cover = girl.profile.view.media?.items.find(m => m.kind === 'photo');
  const once = Boolean(site.config.exampleProfiles && site.config.exampleNoticeOnce);
  return (
    <DirectoryParts ownFooter>
      <ClubProfilePage
        data={data}
        profile={girl.profile}
        line={girl.line}
        more={<ClubGrid data={data} girls={others} eager={0} />}
        place={false}
        tags={tags || undefined}
        labels={clubProfileLabels(locale)}
        week={week}
        layout="stage"
        message={w.stage.messageHer(girl.profile.name)}
        face={cover ? faceSrc(cover.url) : undefined}
        colophon={{ links: [{ href: '/legal', label: w.footer.legal }], notes: [w.footer.adults, ...(once ? [w.footer.sandbox] : [])] }}
      />
    </DirectoryParts>
  );
}

/** a club's her page in the stage layout (Club Maxim), in the page language */
function ClubStage({ data, girl }: { data: ClubPageData; girl: ClubPageData['girls'][number] }) {
  const { locale } = data;
  const t = clubStrings(locale);
  const { profile } = girl;
  // more girls of this club, who is in today first
  const { today, rest } = orderGirls(data.girls.filter(g => g.profile.profileId !== profile.profileId));
  const others = [...today, ...rest].slice(0, 4);
  return (
    <DirectoryParts ownFooter>
      {/* her line, alone, as her page opens, once per tab (a draft line shows too: the pitch) */}
      <ClubProfilePage
        data={data}
        profile={profile}
        line={girl.line}
        more={<ClubGrid data={data} girls={others} eager={0} />}
        labels={clubProfileLabels(locale)}
        layout="stage"
        message={t.goThereShort}
        after={<ClubVisit data={data} />}
        colophon={{ links: [{ href: '/legal', label: t.navLegal }], notes: [t.adultsOnly] }}
      />
    </DirectoryParts>
  );
}
