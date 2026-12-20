// The directory grid: cards, the filters and sort carried in the URL, and pagination. Pure functions; the cards are
// built from each profile's view for the current viewer, so filters and facets can only use what that viewer may see.
import { isAvailableNow } from './availability';
import { clubsOf, type Club } from './clubs';
import type { Labelled, ProfileMedia } from './profile-view';
import type { DirectoryProfile } from './types';
import { viewOf, type ViewContext } from './views';

export interface ProfileCard {
  slug: string;
  profileId: string;
  name: string;
  headline?: string;
  kinds: Labelled[];
  city?: string;
  country?: string;
  languages: { code: string; name: string }[];
  services: { id: string; label: string }[];
  clubs: Club[];
  cover?: ProfileMedia;
  /** what the card pages through: the cover first, then the worker's order, at most CARD_PHOTO_LIMIT */
  photos: ProfileMedia[];
  photoCount: number;
  availableNow: boolean;
  /** on a club's roster today (in now or later today); set by the page that reads the roster, absent otherwise */
  inToday?: boolean;
  signedAt: string;
}

export const SORTS = ['recent', 'name'] as const;
export type Sort = (typeof SORTS)[number];
export const PAGE_SIZE = 12;
/** photos on a card: enough to get a feel, few enough to keep the grid light */
export const CARD_PHOTO_LIMIT = 5;

export interface ListingQuery {
  club?: string;
  city?: string;
  language?: string;
  service?: string;
  kind?: string;
  available: boolean;
  /** `in=today`: only people on a club's roster today (the grid offers it; absent where it does not) */
  inToday?: boolean;
  sort: Sort;
  page: number;
}

export type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined): string | undefined => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.length <= 100 ? v : undefined;
};

export function parseQuery(params: SearchParams): ListingQuery {
  const sort = first(params.sort);
  const page = Number(first(params.page));
  const inToday = first(params.in) === 'today';
  return {
    club: first(params.club),
    city: first(params.city),
    language: first(params.language),
    service: first(params.service),
    kind: first(params.kind),
    available: first(params.available) === '1',
    ...(inToday ? { inToday } : {}),
    sort: SORTS.find(s => s === sort) ?? 'recent',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** the URL of a query; defaults are left out, and changing a filter goes back to the first page */
export function queryHref(query: ListingQuery, patch: Partial<ListingQuery> = {}, base = '/'): string {
  const next: ListingQuery = { ...query, ...patch, page: patch.page ?? (Object.keys(patch).length ? 1 : query.page) };
  const params = new URLSearchParams();
  for (const key of ['club', 'city', 'language', 'service', 'kind'] as const) {
    const value = next[key];
    if (value) params.set(key, value);
  }
  if (next.available) params.set('available', '1');
  if (next.inToday) params.set('in', 'today');
  if (next.sort !== 'recent') params.set('sort', next.sort);
  if (next.page > 1) params.set('page', String(next.page));
  const search = params.toString();
  return search ? `${base}?${search}` : base;
}

export const activeFilterCount = (query: ListingQuery): number =>
  [query.club, query.city, query.language, query.service, query.kind].filter(Boolean).length + (query.available ? 1 : 0) + (query.inToday ? 1 : 0);

export function buildCards(profiles: readonly DirectoryProfile[], context: ViewContext, now: Date): ProfileCard[] {
  return profiles.flatMap(profile => {
    const view = viewOf(profile, context);
    if (!view.identity) return [];
    const photos = view.media?.items.filter(m => m.kind === 'photo') ?? [];
    const cover = view.media?.cover?.kind === 'photo' ? view.media.cover : photos[0];
    return [{
      slug: profile.slug,
      profileId: profile.profileId,
      name: view.identity.name,
      headline: view.identity.headline,
      kinds: view.identity.kinds ?? [],
      city: view.location?.city,
      country: view.location?.country?.name,
      languages: (view.languages ?? []).map(l => ({ code: l.code, name: l.name })),
      services: (view.services?.groups ?? []).flatMap(g => g.items.filter(i => !i.custom).map(i => ({ id: i.id, label: i.label }))),
      clubs: clubsOf(profile.profileId, profile.shownAt),
      cover,
      photos: (cover ? [cover, ...photos.filter(photo => photo.id !== cover.id)] : photos).slice(0, CARD_PHOTO_LIMIT),
      photoCount: photos.length,
      availableNow: isAvailableNow(view.availability?.schedule?.map(s => ({ days: s.days.map(d => d.value), from: s.from, to: s.to })), view.availability?.timezone, now),
      signedAt: profile.signedAt,
    }];
  });
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface Facets {
  club: FacetOption[];
  city: FacetOption[];
  language: FacetOption[];
  service: FacetOption[];
  kind: FacetOption[];
}

function tally(cards: readonly ProfileCard[], pick: (card: ProfileCard) => { value: string; label: string }[]): FacetOption[] {
  const options = new Map<string, FacetOption>();
  for (const card of cards) {
    for (const { value, label } of pick(card)) {
      const option = options.get(value);
      if (option) option.count += 1; else options.set(value, { value, label, count: 1 });
    }
  }
  return [...options.values()].sort((a, b) => a.label.localeCompare(b.label));
}

/** the values each filter can take, with how many profiles have them */
export function facetsOf(cards: readonly ProfileCard[]): Facets {
  return {
    club: tally(cards, c => c.clubs.map(club => ({ value: club.slug, label: club.name }))),
    city: tally(cards, c => (c.city ? [{ value: c.city, label: c.city }] : [])),
    language: tally(cards, c => c.languages.map(l => ({ value: l.code, label: l.name }))),
    service: tally(cards, c => c.services.map(s => ({ value: s.id, label: s.label }))),
    kind: tally(cards, c => c.kinds.filter(k => !k.custom).map(k => ({ value: k.value, label: k.label }))),
  };
}

export function matches(card: ProfileCard, query: ListingQuery): boolean {
  return (
    (!query.club || card.clubs.some(c => c.slug === query.club)) &&
    (!query.city || card.city === query.city) &&
    (!query.language || card.languages.some(l => l.code === query.language)) &&
    (!query.service || card.services.some(s => s.id === query.service)) &&
    (!query.kind || card.kinds.some(k => k.value === query.kind)) &&
    (!query.available || card.availableNow) &&
    (!query.inToday || !!card.inToday)
  );
}

export interface ListingPage {
  cards: ProfileCard[];
  total: number;
  page: number;
  pageCount: number;
}

export function listing(cards: readonly ProfileCard[], query: ListingQuery): ListingPage {
  const filtered = cards.filter(card => matches(card, query));
  const sorted = [...filtered].sort(
    query.sort === 'name'
      ? (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })
      : (a, b) => b.signedAt.localeCompare(a.signedAt) || a.name.localeCompare(b.name, undefined, { numeric: true }),
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  return { cards: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: sorted.length, page, pageCount };
}
