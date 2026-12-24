// The directory's profile parts (and cards) in a club site's page language (de, en, fr, it), for every club that shows
// them (6 Angels, Club Maxim). The words were first written for 6 Angels and live in its words file: what a club
// already says (age, languages, her facts, "about her", "her boundaries" …) from its `profile` block, the rest from its
// `parts` block (clubs/six-angels/words.ts). Nothing in them names 6 Angels.
import { angelsWords } from '@/clubs/six-angels/words';
import { clubStrings } from '@/lib/club-site/i18n';
import type { ClubListLabels } from '@/components/club-site/club-girls-list';
import type { ProfileLabels } from '@/lib/directory/profile-labels';

export function clubProfileLabels(locale: string): ProfileLabels {
  const w = angelsWords(locale);
  const { profile: p, parts: x, stage: s, app } = w;
  return {
    age: p.age,
    gender: x.gender,
    pronouns: x.pronouns,
    languages: p.languages,
    nationality: p.nationality,
    alsoWorksAs: x.alsoWorksAs,
    attrs: p.attrs,
    levelCase: x.levelCase,
    glance: p.glance,
    keyFacts: x.keyFacts,
    availableNow: x.availableNow,
    aboutTitle: p.about,
    style: x.style,
    readMore: app.more,
    showLess: app.less,
    servicesTitle: p.services,
    servicesIntro: x.servicesIntro,
    showAllServices: x.showAllServices,
    servicesDescription: x.servicesDescription,
    boundariesTitle: p.boundaries,
    boundariesIntro: x.boundariesIntro,
    condomsRequired: p.condomShort,
    hardLimits: x.hardLimits,
    nav: x.nav,
    sectionsOf: x.sectionsOf,
    openPhoto: x.openPhoto,
    photoOf: x.photoOfName,
    showAllPhotos: x.showAllPhotos,
    photosOf: x.photosOf,
    viewerHelp: x.viewerHelp,
    close: s.close,
    zoomIn: x.zoomIn,
    zoomOut: x.zoomOut,
    previousPhoto: s.prev,
    nextPhoto: s.next,
    slideOf: x.slideOf,
    showPhoto: x.showPhoto,
    noPhoto: x.noPhoto,
    previousPhotoOf: x.previousPhotoOf,
    nextPhotoOf: x.nextPhotoOf,
    raise: app.more,
    lower: app.less,
  };
}

/** the girls list's words (club-girls-list.tsx): the filter, the empty lines and the cards' own words */
export function clubListLabels(locale: string): ClubListLabels {
  const { app, nav } = angelsWords(locale);
  const l = clubProfileLabels(locale);
  return { filter: app.filter, filters: app.filters, close: nav.close, venues: nav.houses, today: app.filterToday, all: app.filterAll, nobody: app.nobodyHere, nobodyToday: app.nobodyToday, exampleProfile: clubStrings(locale).exampleProfile, card: { photoOf: l.photoOf, noPhoto: l.noPhoto, previousPhotoOf: l.previousPhotoOf, nextPhotoOf: l.nextPhotoOf } };
}
