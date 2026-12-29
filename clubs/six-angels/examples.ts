// 6 Angels' invented example profiles: their photos and words. In production the example profiles' content comes from
// the club database, which holds the test club's placeholder plates and filler; this file replaces both, for this club's
// example profiles only (profile ids ending "-example-N", lib/club-site/content.ts isExampleProfile), and never touches a
// real profile. Once one real woman is shown the examples leave the site, and this file with them.
//
// Every woman here is INVENTED: the names, ages, texts and the AI-generated photos (public/club-art/six-angels/examples,
// README.md there) describe no real person and none of the club's own women. No prices: the club's are club-wide.
import { ART_DIR } from '@/clubs/six-angels/names';
import type { ProfileFile } from '@/lib/club-site/content-schema';
import type { ClubShift } from '@/lib/club-site/roster';
import { EXAMPLES } from '@/clubs/six-angels/example-women';
import { addDays, localDayRange, wallClock } from '@/lib/directory/roster-view';

type Lang = 'de' | 'en' | 'fr' | 'it';
type PerLang = Record<Lang, string>;

export interface ExampleProfile {
  name: string;
  /** her own colour, taken from what she wears in her photos: the ground of the room at the end of the page when she is
   *  one of the women shown there (the encore) */
  ground?: string;
  age: number;
  nationality: string;
  languages: { code: string; level: 'basic' | 'conversational' | 'fluent' | 'native' }[];
  height_cm: number;
  build: 'slim' | 'athletic' | 'curvy' | 'tall';
  hair_colour: string;
  hair_length: 'short' | 'medium' | 'long';
  eye_colour: string;
  offered: string[];
  boundaries: string[];
  /** the house she receives at (clubs/six-angels/houses.ts id) */
  house: string;
  headline: PerLang;
  bio: PerLang;
  /** the three photos: portrait, three-quarter, full-length or seated; the alt text per language */
  photos: [PerLang, PerLang, PerLang];
}

/** where the photos are (public/club-art/six-angels/examples/<slug>-<n>.webp and -800.webp, 4:5) */
export const EXAMPLE_PHOTO_DIR = `${ART_DIR}/examples`;
export const EXAMPLE_PHOTO = { width: 912, height: 1140 } as const;

export { EXAMPLES };

const numberOf = (profileId: string) => Number(/-example-(\d+)$/.exec(profileId)?.[1] ?? NaN);

/** the invented woman for an example profile id, if this file has one */
export const exampleFor = (profileId: string): ExampleProfile | undefined => EXAMPLES[numberOf(profileId)];

/** the invented woman of that name */
export const exampleNamed = (name: string): ExampleProfile | undefined => Object.values(EXAMPLES).find(ex => ex.name === name);

/**
 * Invented days for the invented women (config `exampleRoster`): today and the week after it, whole days at the house
 * each one names. One of them has a day off in turn, so the days differ and most are always in; a woman alone has none.
 */
export function exampleShifts(profileIds: readonly string[], now: Date, timeZone: string): ClubShift[] {
  const today = wallClock(now, timeZone).date;
  return Array.from({ length: 8 }, (_, day) => {
    const [start, end] = localDayRange(addDays(today, day), timeZone);
    return profileIds.flatMap((profileId, i) => {
      const houseId = exampleFor(profileId)?.house;
      return houseId && (profileIds.length === 1 || i !== day % profileIds.length) ? [{ profileId, start, end, houseId }] : [];
    });
  }).flat();
}

/** her photo's file name (slug from her name: these are fixed, ASCII) */
export const examplePhoto = (ex: ExampleProfile, n: 1 | 2 | 3, w?: 800) => `${EXAMPLE_PHOTO_DIR}/${ex.name.toLowerCase()}-${n}${w ? `-${w}` : ''}.webp`;

/**
 * the example profile file with this file's words in place of the filler: name, age, languages, facts, services, her
 * copy in German with approved translations, no tags; its media are dropped (the bundled photos are added by the
 * caller, after the adapter). The rates, availability and consent stay as the record has them; the disclosure says AI.
 */
export function withExample(file: ProfileFile, ex: ExampleProfile): ProfileFile {
  return {
    ...file,
    default_locale: 'de',
    person: { ...file.person, stage_name: ex.name, age_display: ex.age, nationalities: [ex.nationality], languages: ex.languages },
    practicals: { height_cm: ex.height_cm, build: ex.build, hair_colour: ex.hair_colour, hair_length: ex.hair_length, eye_colour: ex.eye_colour },
    services: { offered: ex.offered, boundaries: ex.boundaries },
    copy: { headline: ex.headline.de, bio: ex.bio.de },
    translations: Object.fromEntries((['en', 'fr', 'it'] as const).map(l => [l, { headline: ex.headline[l], bio: ex.bio[l], approved: true }])),
    tagline: undefined,
    media: [],
    disclosure: { ...file.disclosure, ai_generated_media: true },
  };
}
