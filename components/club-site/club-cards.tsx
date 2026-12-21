// A club's girls as the directory's own cards (components/directory/profile-card). Her club profile becomes the
// directory's card data; the card leads to her page (/women/<slug>), has no save heart, and carries her roster line
// where the directory shows the clubs. The name on the photo; with houses (6 Angels) the house as the tag and the facts
// line is her house's town; a club with one house (Club Maxim) has neither.
import { ProfileGrid } from '@/components/directory/profile-grid';
import { angelsWords } from '@/clubs/six-angels/words';
import { appGirls } from '@/components/club-site/angels/app-data';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { isInToday, rosterLineText } from '@/lib/club-site/roster';
import type { ProfileCard } from '@/lib/directory/listing';
import { showExampleProfileLabels } from '@/lib/club-site/config';
import { clubStrings } from '@/lib/club-site/i18n';
import { clubPhotos } from '@/lib/club-site/profile-adapter';
import { clubProfileLabels } from '@/lib/club-site/profile-labels';
import { GirlWhen, type ClubGirl } from './club-girls-list';

type Girl = ClubPageData['girls'][number];

function toCard({ profile }: Girl, town: string | undefined): ProfileCard {
  const v = profile.view;
  const photos = clubPhotos(profile);
  return {
    slug: profile.slug,
    profileId: profile.profileId,
    name: profile.name,
    headline: v.identity.headline ?? undefined,
    kinds: [],
    city: town,
    languages: (v.languages ?? []).map(l => ({ code: l.code, name: l.name })),
    services: [],
    clubs: [],
    cover: photos[0],
    photos,
    photoCount: photos.length,
    // her roster line says it (with the green dot), in the page language
    availableNow: false,
    signedAt: '',
  };
}

/** the girls as the list's client part takes them: her card, her short roster line, her house (6 Angels' houses only:
 *  the club with the angels chrome; any other club has none) */
export function clubGirls(data: ClubPageData, girls: Girl[]): ClubGirl[] {
  if (data.site.config.chrome !== 'angels') {
    return girls.map(g => ({ card: toCard(g, undefined), when: rosterLineText(g.line, data.locale), live: g.line?.kind === 'now' || g.line?.kind === 'today', today: isInToday(g.line), example: Boolean(g.profile.example) }));
  }
  const app = new Map(appGirls(data, girls).map(a => [a.id, a]));
  const houseTbc = angelsWords(data.locale).houses.notAssigned;
  return girls.map(g => {
    const a = app.get(g.profile.profileId);
    return { card: toCard(g, a?.house?.town), when: a?.when ?? null, live: !!a?.live, today: !!a?.today, house: a?.house, ...(a?.house ? {} : { houseTbc }), example: Boolean(g.profile.example) };
  });
}

/** the directory's card grid of these girls, in the order given, in the club's look (6 Angels: her house on the photo),
 *  two across: it sits in the stage layout's profile column (her page's "more women", a house's "in today") */
export function ClubGrid({ data, girls, eager = 4 }: { data: ClubPageData; girls: Girl[]; eager?: number }) {
  const items = new Map(clubGirls(data, girls).map(g => [g.card.profileId, g]));
  const labels = clubProfileLabels(data.locale);
  return (
    <ProfileGrid
      cards={[...items.values()].map(g => g.card)}
      eager={eager}
      narrow
      variant="overlay"
      options={card => {
        const g = items.get(card.profileId);
        const badge =
          g?.example && showExampleProfileLabels(data.site.config) ? (
            <span className="inline-flex w-fit rounded-pill border border-white/45 px-2 py-0.5 text-small font-semibold text-white" data-testid="example-profile-badge">
              {clubStrings(data.locale).exampleProfile}
            </span>
          ) : null;
        return {
          href: `/women/${card.slug}`,
          save: false,
          meta:
            g?.when || badge || g?.houseTbc ? (
              <div className="grid gap-1">
                {badge}
                {g?.when ? <GirlWhen when={g.when} today={g.today} /> : null}
                {g?.houseTbc ? <p className="text-small text-white/70">{g.houseTbc}</p> : null}
              </div>
            ) : null,
          labels,
        };
      }}
    />
  );
}
