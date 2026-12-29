// Her real profile (the gateway's ClubProfile, lib/club-site/page-data.ts) laid out for the evening page
// (evening-page.tsx). Everything shown is hers: her words, her facts, her offers in her own order, her limits, her photos,
// her days. Nothing is invented; a part she has not filled is left out.
//
// Her pinned figure: the pictures without a background on her profile (looksOf), else her one cut-out (media role
// "cutout", ClubProfile.figure) as a single look, else the placeholder silhouettes, labelled as placeholders. Showing
// her on this page for real needs her layered pictures; the placeholders are for the pitch.
import { appGirls, whenText } from '@/components/club-site/angels/app-data';
import { houseById, housePhotoSrc } from '@/clubs/six-angels/houses';
import { BORROWED_PICTURES, EXAMPLE_CLIPS, EXAMPLE_LOOKS, isOutfit, type LookName, looksFrom, lookSrc, movingSrcs, spinSrc, womenFigures, zoomsOf } from '@/clubs/six-angels/looks';
import { contactMessage, telHref, whatsappHref } from '@/lib/club-site/contact';
import { type ClubPageData, orderGirls } from '@/lib/club-site/page-data';
import { clubProfileLabels } from '@/lib/club-site/profile-labels';
import type { EveningProfile } from './evening-page';
import type { StageLook } from './evening-stage';
import type { EveningWords } from './words';

type Girl = ClubPageData['girls'][number];

/** the placeholder looks, top first: coat over dress over robe, all dressed */
export const placeholderLooks = (w: EveningWords): StageLook[] => [
  { id: 'coat', name: w.looks.coat, silhouette: 'coat', ambient: 'snow' },
  { id: 'dress', name: w.looks.dress, silhouette: 'dress' },
  { id: 'robe', name: w.looks.robe, silhouette: 'robe' },
];

/** a look's name on the page; numbered looks count */
const lookName = (look: LookName, w: EveningWords) => (isOutfit(look) ? w.numberedLook(Number(look.slice('look-'.length))) : w.looks[look]);

/** an invented example woman's generated looks (clubs/six-angels/looks.ts), when she has them */
export function exampleLooks(name: string, w: EveningWords, aiLabel: string): StageLook[] | null {
  const list = EXAMPLE_LOOKS[name.toLowerCase()];
  return list ? list.map(l => ({ id: l, name: lookName(l, w), src: lookSrc(name, l), spin: spinSrc(name, l), aiLabel, ...(isOutfit(l) ? { outfit: true } : {}), ...(l === 'coat' || l === 'ski' ? { ambient: 'snow' as const } : {}) })) : null;
}

/** an invented woman's moving pictures (looks.ts movingSrcs), which come before whatever else she wears */
function movingLooks(profile: Pick<Girl['profile'], 'name' | 'example'>, w: EveningWords, aiLabel: string): StageLook[] {
  const films = profile.example ? movingSrcs(profile.name) : [];
  return films.map((film, i) => ({ id: `moving-${i + 1}`, name: w.numberedLook(i + 1), ...film, aiLabel, outfit: true }));
}

/**
 * Her looks: the pictures without a background on her own profile, whoever she is. Without any, an invented woman of the
 * club's site wears generated ones: the example's she borrows, else her own by name. An invented woman's moving pictures
 * come before them.
 */
export function looksOf(profile: Pick<Girl['profile'], 'profileId' | 'name' | 'example' | 'cutouts'>, w: EveningWords, aiLabel: string): StageLook[] | null {
  const first = movingLooks(profile, w, aiLabel);
  if (profile.cutouts?.length) return [...first, ...profile.cutouts.map((m, i) => ({ id: `look-${i + 1}`, name: w.numberedLook(first.length + i + 1), src: m.url, aiLabel: m.aiLabel, outfit: true }))];
  const looks = profile.example ? exampleLooks(BORROWED_PICTURES[profile.profileId] ?? profile.name, w, aiLabel) : null;
  if (looks) return [...first, ...looks];
  return first.length ? first : null;
}

/**
 * What she wears on the desktop stage: her own looks, else the cut-out she stands in on every other page (womenFigures).
 * An invented woman without looks of her own takes the stand-in's, from the one the women page shows her in onward, so
 * she opens as the visitor last saw her. Null: nothing of hers and nobody to stand in (a real woman without a cut-out).
 */
export function deskLooks(data: ClubPageData, girl: Girl, w: EveningWords): StageLook[] | null {
  const { profile } = girl;
  const own = profile.figure && !profile.cutouts?.length ? null : looksOf(profile, w, aiLabelOf(profile));
  if (own) return own;
  const first = movingLooks(profile, w, aiLabelOf(profile));
  const figure = womenFigures(data.girls.map(g => g.profile), data.locale).get(profile.profileId);
  if (!figure) return first.length ? first : null;
  const worn = figure.borrowed ? looksFrom(figure.src) : [];
  if (!worn.length) return [...first, { id: 'own', name: w.looks.own, src: figure.src, aiLabel: figure.aiLabel }];
  // her own film never leads over to somebody else's looks
  if (first.length) return first;
  return worn.map(l => ({ id: l.look, name: lookName(l.look, w), src: l.src, aiLabel: figure.aiLabel }));
}

const aiLabelOf = (profile: Pick<Girl['profile'], 'view'>) => profile.view.media?.items.find(m => m.aiLabel)?.aiLabel ?? 'AI';

function sentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+["”’]?/g)?.map(t => t.trim()) ?? [text];
}

/** the days of her next shifts, at most four; one that is running counts as today */
function nextDays(data: ClubPageData, profileId: string): string[] {
  const { site, locale, now } = data;
  const day = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: site.timezone });
  const days = site.shifts
    .filter(x => x.profileId === profileId && x.end > now)
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .map(x => day.format(x.start > now ? x.start : now));
  return [...new Set(days)].slice(0, 4);
}

/** her clips: the ones on her own profile, else an invented woman's from this site (EXAMPLE_CLIPS) */
export function clipsOf(profile: Pick<Girl['profile'], 'name' | 'example' | 'view'>, w: EveningWords) {
  const own = (profile.view.media?.items ?? []).filter(m => m.kind === 'video' && !m.blurred);
  const list = own.length ? own.map(m => ({ src: m.url, alt: m.alt, aiLabel: m.aiLabel }))
    : ((profile.example && EXAMPLE_CLIPS[profile.name.toLowerCase()]) || []).map(src => ({ src, alt: '', aiLabel: undefined }));
  return list.map((c, i) => ({ src: c.src, video: true, alt: c.alt || `${profile.name}, ${w.clip} ${i + 1}`, aiLabel: c.aiLabel ?? (profile.example ? aiLabelOf(profile) : undefined) }));
}

export function eveningFromClub(data: ClubPageData, girl: Girl, w: EveningWords): EveningProfile {
  const { site, locale } = data;
  const { profile, line } = girl;
  const { view } = profile;
  const id = view.identity;
  const labels = clubProfileLabels(locale);
  const sections = site.config.sections;

  // her words: the bio up top; her tagline is the quote, else her last sentence when she wrote more than one
  const bio = [...(id.bio ?? []), ...(view.about?.text ?? [])];
  let intro = bio;
  let quote = profile.tagline && !profile.tagline.draft ? profile.tagline.text : undefined;
  if (!quote && bio.length) {
    const said = sentences(bio[bio.length - 1] ?? '');
    // a short last line only: a whole paragraph is not a quote
    if ((said.length > 1 || bio.length > 1) && (said.at(-1)?.length ?? 0) <= 160) {
      quote = said.at(-1);
      intro = [...bio.slice(0, -1), said.slice(0, -1).join(' ')].filter(Boolean);
    }
  }

  // five facts: languages, where from, how she looks, her build, her age
  const attr = (k: string) => view.attributes?.find(a => a.key === k)?.text;
  const looksLine = [attr('height'), attr('hair_color') && [attr('hair_length'), attr('hair_color')].filter(Boolean).join(' '), attr('eye_color')].filter(Boolean).join(', ');
  const facts = [
    view.languages?.length ? { k: labels.languages, v: view.languages.map(l => (l.level ? `${l.name} (${l.level.label.toLowerCase()})` : l.name)).join(', ') } : null,
    id.nationality ? { k: labels.nationality, v: id.nationality.name } : null,
    looksLine ? { k: w.factLooks, v: looksLine } : null,
    attr('body_type') ? { k: labels.attrs.body_type, v: attr('body_type')! } : null,
    id.age ? { k: labels.age, v: id.age } : null,
  ].filter((x): x is { k: string; v: string } => !!x);

  // her offers in her own order; the first three of what she includes are shown first
  const groups = sections.services ? (view.services?.groups ?? []) : [];
  const all = groups.flatMap(g => g.items.map(i => ({ label: i.label, note: i.status === 'included' ? undefined : i.extraPrice ? `+ ${i.extraPrice.text ?? ''}`.trim() : g.status.label })));
  const included = groups.find(g => g.status.value === 'included')?.items ?? [];
  const picked = (included.length ? included : groups.flatMap(g => g.items)).slice(0, 3).map(i => all.find(a => a.label === i.label) ?? { label: i.label });

  const bounds = sections.boundaries ? view.boundaries : undefined;
  const not = [...(bounds?.hardLimits?.map(l => l.label) ?? []), ...(bounds?.declinedServices?.map(d => d.label) ?? [])];

  // her clips come first, each in a frame like a photo
  const photos = [...clipsOf(profile, w), ...(view.media?.items ?? [])
    .filter(m => m.kind === 'photo' && !m.blurred)
    .map((m, i) => ({ src: m.url, alt: m.alt || `${profile.name} ${i + 1}`, width: m.width, height: m.height, aiLabel: m.aiLabel, ...(profile.wide?.[m.id] ? { wide: profile.wide[m.id] } : {}) }))];

  const worn = looksOf(profile, w, aiLabelOf(profile)) ?? [];
  // a film alone does not take the place of her cut-out
  const own: StageLook[] = profile.figure && worn.every(l => l.moving) ? [{ id: 'own', name: w.looks.own, src: profile.figure.url, aiLabel: profile.figure.aiLabel }] : [];
  const hers = [...worn, ...own];
  const zooms = zoomsOf(hers, profile.example ? profile.name : undefined);
  const looks: StageLook[] = hers.length ? hers.map((l, i) => (zooms[i + 1] ? { ...l, zoom: zooms[i + 1] } : l)) : placeholderLooks(w);

  const house = appGirls(data, [girl])[0]?.house;
  const when = whenText(line, locale, 'long');
  const contact = site.config.contact.template === 'central' || site.config.contact.template === 'mixed' ? site.config.contact : null;
  const message = contactMessage(profile.name, line, locale);

  // the women before and after her in the club's order (in today first), wrapping round
  const { today, rest } = orderGirls(data.girls);
  const order = [...today, ...rest];
  const at = order.findIndex(g => g.profile.profileId === profile.profileId);
  const others = [order.at(at - 1), order[(at + 1) % order.length]]
    .filter((g): g is (typeof order)[number] => !!g && g.profile.profileId !== profile.profileId)
    .map(g => {
      const ph = g.profile.view.media?.items.find(m => m.kind === 'photo' && !m.blurred);
      const figure = looksOf(g.profile, w, aiLabelOf(g.profile))?.find(l => !l.moving && (l.id === 'dress' || l.outfit))?.src ?? g.profile.figure?.url;
      return { name: g.profile.name, href: `/women/${g.profile.slug}`, status: whenText(g.line, locale), figure, photo: ph ? { src: ph.url, alt: '', aiLabel: ph.aiLabel } : undefined };
    });

  // the strip that stays: where she's from and what she speaks, names only
  const brief = { from: id.nationality?.name, languages: view.languages?.map(l => l.name).join(' · ') || undefined };

  return {
    brief,
    name: profile.name,
    age: id.age ? Number(id.age) || undefined : undefined,
    intro,
    lead: id.headline,
    quote,
    control: w.control(profile.name),
    status: when ?? undefined,
    today: line?.kind === 'now' || line?.kind === 'later',
    endLine: w.endLine(profile.name, line?.kind === 'now' || line?.kind === 'later' ? when : null),
    house: house ? { town: house.town, href: `/venues/${house.id}` } : undefined,
    facts,
    offers: { picked, all },
    limits: { condom: !!bounds?.condomRequired, not },
    photos,
    picks: [0, 1, 2],
    looks,
    rooms: (() => {
      const h = house ? houseById(house.id) : undefined;
      return h ? [{ src: housePhotoSrc(h, 800), alt: w.house(h.town) }] : [];
    })(),
    week: sections.roster ? nextDays(data, profile.profileId) : [],
    others,
    write: contact ? whatsappHref(contact.whatsapp ?? contact.phone, message) : null,
    call: contact ? telHref(contact.phone) : null,
    questions: w.questions.map(q => ({ title: q.title, body: q.body(profile.name) })),
  };
}
