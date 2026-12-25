// 6 Angels' invented example profiles: their photos and words. In production the example profiles' content comes from
// the club database, which holds the test club's placeholder plates and filler; this file replaces both, for this club's
// example profiles only (profile ids ending "-example-N", lib/club-site/content.ts isExampleProfile), and never touches a
// real profile. Once one real woman is shown the examples leave the site, and this file with them.
//
// Every woman here is INVENTED: the names, ages, texts and the AI-generated photos (public/club-art/six-angels/examples,
// README.md there) describe no real person and none of the club's own women. No prices: the club's are club-wide.
import type { ProfileFile } from '@/lib/club-site/content-schema';
import type { ClubShift } from '@/lib/club-site/roster';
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
export const EXAMPLE_PHOTO_DIR = '/club-art/six-angels/examples';
export const EXAMPLE_PHOTO = { width: 912, height: 1140 } as const;

/** keyed by the N of the profile id's "-example-N" */
export const EXAMPLES: Record<number, ExampleProfile> = {
  1: {
    name: 'Lea',
    ground: '#7a2333', // burgundy wrap
    age: 33,
    nationality: 'ES',
    languages: [{ code: 'es', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'de', level: 'conversational' }],
    height_cm: 165,
    build: 'curvy',
    hair_colour: 'black',
    hair_length: 'medium',
    eye_colour: 'dark brown',
    offered: ['gfe', 'kissing', 'dinner_date', 'massage_relaxing', 'shower_together', 'intercourse', 'protected_only'],
    boundaries: ['anal', 'bareback'],
    house: 'staefa',
    headline: {
      de: 'Warm, gesprächig und gern ein bisschen verspielt.',
      en: 'Warm, chatty and happy to be a little playful.',
      fr: 'Chaleureuse, bavarde et un peu joueuse.',
      it: 'Calorosa, chiacchierona e un po’ giocosa.',
    },
    bio: {
      de: 'Ich komme aus Valencia und lebe seit ein paar Jahren in der Schweiz. Ich mag es, wenn wir uns zuerst bei einem Glas Wein unterhalten und dann sehen, wohin der Abend führt. Bei mir darfst du ankommen und durchatmen.',
      en: 'I’m from Valencia and have lived in Switzerland for a few years. I like to start with a glass of wine and a chat, and see where the evening takes us. With me you can arrive and breathe out.',
      fr: 'Je viens de Valence et je vis en Suisse depuis quelques années. J’aime commencer par un verre de vin et une conversation, puis voir où la soirée nous mène. Avec moi, tu peux arriver et souffler.',
      it: 'Vengo da Valencia e vivo in Svizzera da qualche anno. Mi piace iniziare con un bicchiere di vino e due chiacchiere, e poi vedere dove ci porta la serata. Con me puoi arrivare e respirare.',
    },
    photos: [
      { de: 'Lea im bordeauxroten Wickelkleid, Porträt', en: 'Lea in a burgundy wrap dress, portrait', fr: 'Lea en robe portefeuille bordeaux, portrait', it: 'Lea in abito a portafoglio bordeaux, ritratto' },
      { de: 'Lea mit einem Glas Rotwein am Bücherregal', en: 'Lea with a glass of red wine by a bookshelf', fr: 'Lea avec un verre de vin rouge près d’une bibliothèque', it: 'Lea con un bicchiere di vino rosso accanto a una libreria' },
      { de: 'Lea sitzt in einem Ledersessel', en: 'Lea sitting in a leather armchair', fr: 'Lea assise dans un fauteuil en cuir', it: 'Lea seduta in una poltrona di pelle' },
    ],
  },
  2: {
    name: 'Sanna',
    ground: '#22305a', // midnight-blue velvet
    age: 39,
    nationality: 'DE',
    languages: [{ code: 'de', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'fr', level: 'basic' }],
    height_cm: 176,
    build: 'athletic',
    hair_colour: 'ash blonde',
    hair_length: 'short',
    eye_colour: 'blue-grey',
    offered: ['gfe', 'conversation', 'dinner_date', 'massage_erotic', 'kissing', 'intercourse', 'protected_only', 'domination_light'],
    boundaries: ['anal', 'bareback', 'cum_in_mouth'],
    house: 'wohlen-ag',
    headline: {
      de: 'Ruhig, direkt, mit einem trockenen Humor.',
      en: 'Calm, direct, with a dry sense of humour.',
      fr: 'Calme, directe, avec un humour pince-sans-rire.',
      it: 'Tranquilla, diretta, con un umorismo asciutto.',
    },
    bio: {
      de: 'Ich bin aus Hamburg und mag klare Worte und lange Abende. Mir ist wichtig, dass du dich wohlfühlst, und ich sage dir auch, was mir gefällt. Gute Gespräche gehören für mich dazu.',
      en: 'I’m from Hamburg and I like plain words and long evenings. I care that you feel at ease, and I’ll tell you what I enjoy too. A good conversation is part of it for me.',
      fr: 'Je viens de Hambourg et j’aime les mots simples et les longues soirées. Je tiens à ce que tu te sentes à l’aise, et je te dirai aussi ce que j’aime. Une bonne conversation en fait partie.',
      it: 'Vengo da Amburgo e mi piacciono le parole chiare e le serate lunghe. Ci tengo che tu ti senta a tuo agio, e ti dico anche cosa piace a me. Una bella conversazione per me fa parte del gioco.',
    },
    photos: [
      { de: 'Sanna im dunkelblauen Samtkleid, Porträt', en: 'Sanna in a midnight-blue velvet dress, portrait', fr: 'Sanna en robe de velours bleu nuit, portrait', it: 'Sanna in abito di velluto blu notte, ritratto' },
      { de: 'Sanna steht am Fenster eines Hotelzimmers', en: 'Sanna standing by a hotel room window', fr: 'Sanna debout près de la fenêtre d’une chambre d’hôtel', it: 'Sanna in piedi accanto alla finestra di una camera d’albergo' },
      { de: 'Sanna sitzt auf einer Bank am Bettende', en: 'Sanna sitting on a bench at the foot of a bed', fr: 'Sanna assise sur un banc au pied du lit', it: 'Sanna seduta su una panca ai piedi del letto' },
    ],
  },
  3: {
    name: 'Mila',
    ground: '#2e4a3b', // the green velvet sofa behind her black silk
    age: 29,
    nationality: 'CH',
    languages: [{ code: 'de', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'fr', level: 'conversational' }],
    height_cm: 168,
    build: 'slim',
    hair_colour: 'dark brown',
    hair_length: 'long',
    eye_colour: 'brown',
    offered: ['gfe', 'kissing', 'massage_erotic', 'shower_together', 'intercourse', 'protected_only', 'oral_given'],
    boundaries: ['anal', 'bareback', 'oral_unprotected'],
    house: 'waedenswil',
    headline: {
      de: 'Zurückhaltend am Anfang, dann ganz da.',
      en: 'Reserved at first, then fully there.',
      fr: 'Réservée au début, puis entièrement là.',
      it: 'Riservata all’inizio, poi tutta presente.',
    },
    bio: {
      de: 'Ich bin am Zürichsee aufgewachsen und mag es ruhig und ohne Eile. Eine Massage zum Ankommen, dann sehen wir weiter. Sei einfach freundlich, den Rest machen wir zusammen.',
      en: 'I grew up on Lake Zurich and I like things quiet and unhurried. A massage to arrive, then we’ll see. Just be kind; we’ll do the rest together.',
      fr: 'J’ai grandi au bord du lac de Zurich et j’aime le calme, sans me presser. Un massage pour arriver, puis on verra. Sois simplement gentil, on fera le reste ensemble.',
      it: 'Sono cresciuta sul lago di Zurigo e mi piacciono le cose tranquille, senza fretta. Un massaggio per arrivare, poi vediamo. Sii gentile, al resto pensiamo insieme.',
    },
    photos: [
      { de: 'Mila im schwarzen Seidenkleid, Porträt', en: 'Mila in a black silk slip dress, portrait', fr: 'Mila en robe nuisette de soie noire, portrait', it: 'Mila in sottoveste di seta nera, ritratto' },
      { de: 'Mila steht am Fenster, eine Hand auf dem Sessel', en: 'Mila standing by the window, one hand on an armchair', fr: 'Mila debout près de la fenêtre, une main sur un fauteuil', it: 'Mila in piedi alla finestra, una mano sulla poltrona' },
      { de: 'Mila sitzt auf einem grünen Samtsofa', en: 'Mila sitting on a green velvet sofa', fr: 'Mila assise sur un canapé de velours vert', it: 'Mila seduta su un divano di velluto verde' },
    ],
  },
  4: {
    name: 'Vera',
    ground: '#0f5f48', // emerald satin
    age: 31,
    nationality: 'BR',
    languages: [{ code: 'pt', level: 'native' }, { code: 'es', level: 'fluent' }, { code: 'en', level: 'conversational' }, { code: 'de', level: 'basic' }],
    height_cm: 163,
    build: 'curvy',
    hair_colour: 'dark brown',
    hair_length: 'long',
    eye_colour: 'dark brown',
    offered: ['gfe', 'kissing', 'striptease', 'massage_erotic', 'shower_together', 'intercourse', 'protected_only', 'roleplay'],
    boundaries: ['anal', 'bareback'],
    house: 'schlieren',
    headline: {
      de: 'Viel Lachen, viel Wärme, keine Eile.',
      en: 'Lots of laughter, lots of warmth, no rush.',
      fr: 'Beaucoup de rires, beaucoup de chaleur, sans se presser.',
      it: 'Tante risate, tanto calore, nessuna fretta.',
    },
    bio: {
      de: 'Ich komme aus Belo Horizonte und tanze für mein Leben gern. Mein Deutsch ist noch klein, aber mit Englisch, Spanisch und einem Lächeln verstehen wir uns. Ich mag Männer, die sich Zeit nehmen.',
      en: 'I’m from Belo Horizonte and I love to dance. My German is still small, but with English, Spanish and a smile we’ll understand each other. I like men who take their time.',
      fr: 'Je viens de Belo Horizonte et j’adore danser. Mon allemand est encore petit, mais avec l’anglais, l’espagnol et un sourire, on se comprendra. J’aime les hommes qui prennent leur temps.',
      it: 'Vengo da Belo Horizonte e adoro ballare. Il mio tedesco è ancora piccolo, ma con l’inglese, lo spagnolo e un sorriso ci capiremo. Mi piacciono gli uomini che si prendono il loro tempo.',
    },
    photos: [
      { de: 'Vera im smaragdgrünen Satinkleid, Porträt', en: 'Vera in an emerald satin dress, portrait', fr: 'Vera en robe de satin émeraude, portrait', it: 'Vera in abito di raso smeraldo, ritratto' },
      { de: 'Vera steht in einer Tür', en: 'Vera standing in a doorway', fr: 'Vera debout dans l’encadrement d’une porte', it: 'Vera in piedi sulla soglia di una porta' },
      { de: 'Vera sitzt auf einer Chaiselongue', en: 'Vera sitting on a chaise longue', fr: 'Vera assise sur une méridienne', it: 'Vera seduta su una chaise longue' },
    ],
  },
  5: {
    name: 'Noa',
    ground: '#c9ad7f', // champagne silk
    age: 41,
    nationality: 'IT',
    languages: [{ code: 'it', level: 'native' }, { code: 'de', level: 'fluent' }, { code: 'en', level: 'conversational' }],
    height_cm: 170,
    build: 'slim',
    hair_colour: 'auburn',
    hair_length: 'long',
    eye_colour: 'green',
    offered: ['gfe', 'dinner_date', 'conversation', 'massage_relaxing', 'massage_erotic', 'kissing', 'intercourse', 'protected_only', 'overnight'],
    boundaries: ['anal', 'bareback', 'duo'],
    house: 'schindellegi',
    headline: {
      de: 'Erfahren, entspannt und gern auch länger.',
      en: 'Experienced, relaxed, and happy to take longer.',
      fr: 'Expérimentée, détendue, et volontiers plus longtemps.',
      it: 'Esperta, rilassata, e volentieri anche più a lungo.',
    },
    bio: {
      de: 'Ich komme aus Bologna und lebe seit vielen Jahren in der Schweiz. Ich mag gutes Essen, ruhige Musik und Männer, die zuhören können. Bei mir musst du nichts beweisen.',
      en: 'I’m from Bologna and have lived in Switzerland for many years. I like good food, quiet music and men who can listen. With me you have nothing to prove.',
      fr: 'Je viens de Bologne et je vis en Suisse depuis de nombreuses années. J’aime la bonne cuisine, la musique douce et les hommes qui savent écouter. Avec moi, tu n’as rien à prouver.',
      it: 'Vengo da Bologna e vivo in Svizzera da tanti anni. Amo la buona cucina, la musica tranquilla e gli uomini che sanno ascoltare. Con me non devi dimostrare niente.',
    },
    photos: [
      { de: 'Noa im champagnerfarbenen Seidenkleid, Porträt', en: 'Noa in a champagne silk dress, portrait', fr: 'Noa en robe de soie champagne, portrait', it: 'Noa in abito di seta color champagne, ritratto' },
      { de: 'Noa steht an einem Kamin', en: 'Noa standing by a fireplace', fr: 'Noa debout près d’une cheminée', it: 'Noa in piedi accanto a un camino' },
      { de: 'Noa sitzt in einem Ohrensessel', en: 'Noa sitting in a wingback chair', fr: 'Noa assise dans un fauteuil à oreilles', it: 'Noa seduta in una poltrona bergère' },
    ],
  },
  6: {
    name: 'Ines',
    ground: '#1c1b1a', // black tuxedo
    age: 34,
    nationality: 'FR',
    languages: [{ code: 'fr', level: 'native' }, { code: 'en', level: 'fluent' }, { code: 'de', level: 'basic' }],
    height_cm: 174,
    build: 'athletic',
    hair_colour: 'black',
    hair_length: 'short',
    eye_colour: 'dark brown',
    offered: ['gfe', 'kissing', 'massage_erotic', 'domination_light', 'toy_play', 'intercourse', 'protected_only', 'couples'],
    boundaries: ['anal', 'bareback', 'submissive'],
    house: 'zuerich-seebach',
    headline: {
      de: 'Selbstbewusst, neugierig, mit Sinn für Stil.',
      en: 'Confident, curious, with an eye for style.',
      fr: 'Sûre d’elle, curieuse, avec le sens du style.',
      it: 'Sicura di sé, curiosa, con il gusto dello stile.',
    },
    bio: {
      de: 'Ich bin Pariserin und seit zwei Jahren in Zürich. Ich führe gern ein wenig, aber immer mit einem Lächeln. Paare sind bei mir willkommen, sprecht mich einfach vorher an.',
      en: 'I’m a Parisian and have been in Zurich for two years. I like to lead a little, always with a smile. Couples are welcome; just talk to me first.',
      fr: 'Je suis parisienne et je vis à Zurich depuis deux ans. J’aime mener un peu, toujours avec le sourire. Les couples sont les bienvenus, parlez-moi d’abord.',
      it: 'Sono parigina e vivo a Zurigo da due anni. Mi piace guidare un po’, sempre con il sorriso. Le coppie sono benvenute, parlatemi prima.',
    },
    photos: [
      { de: 'Ines im schwarzen Smokingkleid, Porträt', en: 'Ines in a black tuxedo dress, portrait', fr: 'Ines en robe smoking noire, portrait', it: 'Ines in abito smoking nero, ritratto' },
      { de: 'Ines steht mit verschränkten Armen am Fenster', en: 'Ines standing by the window, arms crossed', fr: 'Ines debout près de la fenêtre, bras croisés', it: 'Ines in piedi alla finestra, braccia conserte' },
      { de: 'Ines sitzt auf einem Barhocker', en: 'Ines sitting on a bar stool', fr: 'Ines assise sur un tabouret de bar', it: 'Ines seduta su uno sgabello da bar' },
    ],
  },
};

const numberOf = (profileId: string) => Number(/-example-(\d+)$/.exec(profileId)?.[1] ?? NaN);

/** the invented woman for an example profile id, if this file has one */
export const exampleFor = (profileId: string): ExampleProfile | undefined => EXAMPLES[numberOf(profileId)];

/** the invented woman of that name */
export const exampleNamed = (name: string): ExampleProfile | undefined => Object.values(EXAMPLES).find(ex => ex.name === name);

/**
 * Invented days for the invented women (config `exampleRoster`): today and the week after it, whole days at the house
 * each one names. One of them has a day off in turn, so the days differ and most are always in.
 */
export function exampleShifts(profileIds: readonly string[], now: Date, timeZone: string): ClubShift[] {
  const today = wallClock(now, timeZone).date;
  return Array.from({ length: 8 }, (_, day) => {
    const [start, end] = localDayRange(addDays(today, day), timeZone);
    return profileIds.flatMap((profileId, i) => {
      const houseId = exampleFor(profileId)?.house;
      return houseId && i !== day % profileIds.length ? [{ profileId, start, end, houseId }] : [];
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
