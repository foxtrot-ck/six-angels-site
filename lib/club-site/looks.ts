// How the site stands on a visitor's home screen: as itself, or under one of three plain names and icons that say
// nothing (components/club-site/install; the icons: public/icons/app-look-<id>-{180,192,512}.png).
//
// The phones read the name and icon from the page's <head> while it loads, so a look is chosen first and the page is
// loaded again with it. It travels as a token, "<look>-<language>", in a cookie and in the installed app's start
// address (/?as=weather-de): the app keeps its look, and the name it was installed under, whatever else changes. Each
// look has a manifest id of its own, so that Android never renames an installed app back to the club's name.
// Pure: proxy.ts, the layout, the manifest and the drawer all ask here.
import type { ClubLanguage } from './config';

export const LOOKS = ['weather', 'recipes', 'garden'] as const;
export type LookId = (typeof LOOKS)[number];

export const LOOK_COOKIE = 'club-look';
/** the query of the installed app's start address */
export const LOOK_PARAM = 'as';
/** proxy.ts tells the layout which look this request has */
export const LOOK_HEADER = 'x-club-look';
export const LOOK_MAX_AGE = 400 * 24 * 60 * 60;

const NAMES: Record<LookId, Record<ClubLanguage, string>> = {
  weather: { en: 'Weather', de: 'Wetter', fr: 'Météo', it: 'Meteo' },
  recipes: { en: 'Recipes', de: 'Rezepte', fr: 'Recettes', it: 'Ricette' },
  garden: { en: 'Garden', de: 'Garten', fr: 'Jardin', it: 'Giardino' },
};

export interface Look {
  token: string;
  id: LookId;
  name: string;
}

export const lookIcon = (id: LookId, size: 180 | 192 | 512) => `/icons/app-look-${id}-${size}.png`;

const language = (locale: string): ClubLanguage => (Object.hasOwn(NAMES.weather, locale.slice(0, 2)) ? (locale.slice(0, 2) as ClubLanguage) : 'en');

export function makeLook(id: LookId, locale: string): Look {
  const lang = language(locale);
  return { token: `${id}-${lang}`, id, name: NAMES[id][lang] };
}

/** the look a token names, or null (no token, or not one of ours) */
export function readLook(token: string | null | undefined): Look | null {
  const m = /^([a-z]+)-(de|en|fr|it)$/.exec(token ?? '');
  return m && (LOOKS as readonly string[]).includes(m[1]!) ? makeLook(m[1] as LookId, m[2]!) : null;
}
