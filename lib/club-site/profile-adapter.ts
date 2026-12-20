// An exported intake profile (profile.json, lib/club-site/content-schema.ts) → the ProfileView the directory's
// profile components already render (lib/directory/profile-view.ts). Pure.
//
// Rules (README "Club sites"):
//   - refused (null + a reason) when consent.adult is not true, consent was revoked, or the profile is archived;
//   - a pitch sandbox profile (consent.sandbox_only) is admitted only inside the pitch sandbox
//     (opts.pitchSandbox, CLUB_PITCH_SANDBOX=on) and only with the split semantics intact (adult false,
//     worker_approved false, adult_consent not_recorded): anywhere else it is refused, so pitch roster content
//     can never render as operational club content, and showing a pitch card records no worker consent;
//   - slug from the stage name (assignClubSlugs makes them unique within the club);
//   - gallery: media with role "source", by `position`; or, for a club that shows generated portraits (config
//     `gallery: "generated"`), the generated "portrait"s, upright ones first; base sheets are never shown;
//   - a generated photo carries the "AI-generated" label (the export's disclosure label when it gives one);
//   - copy by page locale: the profile's own copy when the page speaks its default_locale, else an approved
//     translation, else a machine-translated draft (marked on the page), else the own copy;
//   - per-girl rates are parsed but never shown (club prices are club-wide); no location, no contact channels, no
//     colleagues: on a club site she is at this club and the club is the contact;
//   - provenance, _observations, consent details and source_url are never read (the schema drops them).
import { AI_GENERATED_LABEL, type Labelled, type ProfileAttribute, type ProfileMedia, type ProfileService, type ProfileView } from '@/lib/directory/profile-view';
import { WEEKDAYS, type Weekday } from '@/lib/directory/roster-view';
import type { GallerySource } from './config';
import type { ProfileFile, ProfileMediaFile } from './content-schema';

export interface ClubProfile {
  profileId: string;
  slug: string;
  name: string;
  view: ProfileView & { identity: NonNullable<ProfileView['identity']> };
  /** the export's AI disclosure, when it has generated media */
  disclosure?: string;
  /** "usually in" from the profile's own availability, for when the roster has nothing */
  usual?: { weekdays: Weekday[]; from?: string; to?: string };
  /** kept, never shown */
  rates: NonNullable<ProfileFile['rates']>;
  /** her About is a machine translation from this language (a BCP 47 code): the page says so */
  translatedFrom?: string;
  /** her one line in the page language (taglineFor); `draft` until she has approved the wording */
  tagline?: { text: string; draft: boolean };
  /** a pitch sample profile: an invented example (config `exampleProfiles`), or any profile a pitchMode preview
   *  shows before the woman has approved it — surfaces label it "Example profile — pitch only", never verified */
  example?: boolean;
  /** her stage figure on the club home: a full-length cut-out with a transparent background (media role "cutout") */
  figure?: ProfileMedia;
  /** her moving figure: the turntable loop with a transparent background (scripts/club-turntable.mjs), in place of the figure */
  turntable?: { sources: { url: string; type: string }[]; poster?: string; width?: number; height?: number; aiLabel?: string };
}

/* ------------------------------------------------------------------ vocabulary ------------------------------------------------------------------ */

/** the intake vocabulary (profile-intake schema/services.json) with en / de / fr / it labels and an icon of the directory's set */
const SERVICES: Record<string, { en: string; de: string; fr: string; it: string; icon?: string; venue?: true }> = {
  gfe: { en: 'Girlfriend experience', de: 'Freundin auf Zeit', fr: 'Petite amie le temps d’un moment', it: 'Esperienza fidanzata', icon: 'heart-handshake' },
  pse: { en: 'Pornstar experience', de: 'Pornostar-Erlebnis', fr: 'Expérience porno star', it: 'Esperienza pornostar', icon: 'star' },
  dinner_date: { en: 'Dinner or evening date', de: 'Dinner oder Abendbegleitung', fr: 'Dîner ou soirée', it: 'Cena o serata insieme', icon: 'gem' },
  overnight: { en: 'Overnight', de: 'Übernachtung', fr: 'Nuit entière', it: 'Notte intera', icon: 'infinity' },
  travel_companion: { en: 'Travel companion', de: 'Reisebegleitung', fr: 'Compagne de voyage', it: 'Compagna di viaggio', icon: 'trees' },
  conversation: { en: 'Conversation and company', de: 'Gesellschaft und Gespräch', fr: 'Compagnie et conversation', it: 'Compagnia e conversazione', icon: 'message-circle' },
  massage_relaxing: { en: 'Relaxing massage', de: 'Entspannungsmassage', fr: 'Massage relaxant', it: 'Massaggio rilassante', icon: 'hand' },
  massage_erotic: { en: 'Erotic massage', de: 'Erotische Massage', fr: 'Massage érotique', it: 'Massaggio erotico', icon: 'hand-heart' },
  massage_nuru: { en: 'Nuru massage', de: 'Nuru-Massage', fr: 'Massage nuru', it: 'Massaggio nuru', icon: 'waves' },
  massage_prostate: { en: 'Prostate massage', de: 'Prostatamassage', fr: 'Massage prostatique', it: 'Massaggio prostatico', icon: 'hand' },
  four_hands: { en: 'Four hands', de: 'Vierhändig', fr: 'À quatre mains', it: 'A quattro mani', icon: 'hand-grab' },
  duo: { en: 'Duo with another woman', de: 'Duo mit einer Kollegin', fr: 'Duo avec une collègue', it: 'Duo con una collega', icon: 'users' },
  kissing: { en: 'Kissing', de: 'Küssen', fr: 'Baisers', it: 'Baci', icon: 'heart' },
  oral_received: { en: 'Oral, received', de: 'Oral, passiv', fr: 'Oral, reçu', it: 'Orale, passivo', icon: 'circle-dot' },
  oral_unprotected: { en: 'Oral without condom', de: 'Oral ohne Kondom', fr: 'Oral sans préservatif', it: 'Orale senza preservativo', icon: 'circle-dot' },
  oral_given: { en: 'Oral, given', de: 'Oral, aktiv', fr: 'Oral, donné', it: 'Orale, attivo', icon: 'circle-dot' },
  intercourse: { en: 'Intercourse', de: 'Geschlechtsverkehr', fr: 'Rapport', it: 'Rapporto', icon: 'heart' },
  anal: { en: 'Anal', de: 'Anal', fr: 'Anal', it: 'Anale', icon: 'circle-dashed' },
  protected_only: { en: 'Protected only', de: 'Nur mit Schutz', fr: 'Uniquement protégé', it: 'Solo protetto', icon: 'shield-check' },
  bareback: { en: 'Unprotected', de: 'Ohne Schutz', fr: 'Sans protection', it: 'Senza protezione', icon: 'circle-dashed' },
  cum_in_mouth: { en: 'Finish in mouth', de: 'Aufnahme in den Mund', fr: 'Finir dans la bouche', it: 'Finale in bocca', icon: 'droplet' },
  cum_on_body: { en: 'Finish on body', de: 'Aufnahme auf den Körper', fr: 'Finir sur le corps', it: 'Finale sul corpo', icon: 'droplet' },
  toy_play: { en: 'Toy play', de: 'Spielzeug', fr: 'Jouets', it: 'Giochi con sex toy', icon: 'shapes' },
  shower_together: { en: 'Shower together', de: 'Gemeinsam duschen', fr: 'Douche à deux', it: 'Doccia insieme', icon: 'droplets' },
  roleplay: { en: 'Roleplay', de: 'Rollenspiel', fr: 'Jeu de rôle', it: 'Gioco di ruolo', icon: 'sparkles' },
  domination_light: { en: 'Light domination', de: 'Leichte Dominanz', fr: 'Domination légère', it: 'Dominazione leggera', icon: 'crown' },
  submissive: { en: 'Submissive role', de: 'Devote Rolle', fr: 'Rôle soumis', it: 'Ruolo sottomesso', icon: 'feather' },
  striptease: { en: 'Striptease or lap dance', de: 'Striptease oder Lapdance', fr: 'Striptease ou lap dance', it: 'Striptease o lap dance', icon: 'music' },
  couples: { en: 'Couples welcome', de: 'Paare willkommen', fr: 'Couples bienvenus', it: 'Coppie benvenute', icon: 'users-round' },
  fetish_specific: { en: 'Specific fetish', de: 'Besonderer Fetisch', fr: 'Fétiche particulier', it: 'Feticcio particolare', icon: 'lock' },
  foot_fetish: { en: 'Foot fetish', de: 'Fussfetisch', fr: 'Fétichisme des pieds', it: 'Feticismo dei piedi', icon: 'footprints' },
  uniform: { en: 'Uniform or dress-up', de: 'Uniform oder Verkleidung', fr: 'Uniforme ou déguisement', it: 'Uniforme o travestimento', icon: 'shirt' },
  photo_video: { en: 'Photo or video', de: 'Foto oder Video', fr: 'Photo ou vidéo', it: 'Foto o video', icon: 'eye' },
  multi_hour: { en: 'Several hours', de: 'Mehrere Stunden', fr: 'Plusieurs heures', it: 'Più ore', icon: 'repeat' },
  // where or how a booking happens: on a club site that is the club, so these are not listed as services
  incall: { en: 'Incall', de: 'Empfang', fr: 'Reçoit', it: 'Riceve', venue: true },
  outcall: { en: 'Outcall', de: 'Haus- und Hotelbesuche', fr: 'Se déplace', it: 'A domicilio e in hotel', venue: true },
  club_based: { en: 'At the club', de: 'Im Club', fr: 'Au club', it: 'Al club', venue: true },
  car_meet: { en: 'Car meet', de: 'Treffen im Auto', fr: 'Rendez-vous en voiture', it: 'Incontro in auto', venue: true },
  discretion: { en: 'Discretion', de: 'Diskretion', fr: 'Discrétion', it: 'Discrezione', venue: true },
  english_spoken: { en: 'English spoken', de: 'Spricht Englisch', fr: 'Parle anglais', it: 'Parla inglese', venue: true },
};

/** en, de, fr, it */
type Four = [string, string, string, string];
const LEVELS: Record<string, Four> = {
  basic: ['Basic', 'Grundkenntnisse', 'Notions', 'Base'], conversational: ['Conversational', 'Konversation', 'Conversation', 'Conversazione'], fluent: ['Fluent', 'Fliessend', 'Courant', 'Fluente'], native: ['Native', 'Muttersprache', 'Langue maternelle', 'Madrelingua'],
};
const BUILDS: Record<string, Four> = {
  slim: ['Slim', 'Schlank', 'Mince', 'Snella'], athletic: ['Athletic', 'Athletisch', 'Athlétique', 'Atletica'], curvy: ['Curvy', 'Kurvig', 'Pulpeuse', 'Formosa'], plus: ['Plus size', 'Plus Size', 'Grande taille', 'Taglia comoda'], petite: ['Petite', 'Zierlich', 'Menue', 'Minuta'], tall: ['Tall', 'Gross', 'Grande', 'Alta'],
};
const HAIR_LENGTHS: Record<string, Four> = { short: ['Short', 'Kurz', 'Courts', 'Corti'], medium: ['Medium', 'Mittellang', 'Mi-longs', 'Medi'], long: ['Long', 'Lang', 'Longs', 'Lunghi'] };
/** hair and eye colours as the intake writes them (lower case, English); anything else is shown as written */
const COLOURS: Record<string, Four> = {
  black: ['Black', 'Schwarz', 'Noirs', 'Neri'], 'dark brown': ['Dark brown', 'Dunkelbraun', 'Châtain foncé', 'Castano scuro'], brown: ['Brown', 'Braun', 'Châtains', 'Castani'],
  'light brown': ['Light brown', 'Hellbraun', 'Châtain clair', 'Castano chiaro'], blonde: ['Blonde', 'Blond', 'Blonds', 'Biondi'], 'ash blonde': ['Ash blonde', 'Aschblond', 'Blond cendré', 'Biondo cenere'],
  auburn: ['Auburn', 'Kastanienrot', 'Auburn', 'Ramati'], red: ['Red', 'Rot', 'Roux', 'Rossi'], grey: ['Grey', 'Grau', 'Gris', 'Grigi'],
};
const EYES: Record<string, Four> = {
  brown: ['Brown', 'Braun', 'Marron', 'Castani'], 'dark brown': ['Dark brown', 'Dunkelbraun', 'Marron foncé', 'Castano scuro'], blue: ['Blue', 'Blau', 'Bleus', 'Azzurri'],
  'blue-grey': ['Blue-grey', 'Blaugrau', 'Gris-bleu', 'Grigio-azzurri'], green: ['Green', 'Grün', 'Verts', 'Verdi'], hazel: ['Hazel', 'Haselnussbraun', 'Noisette', 'Nocciola'], grey: ['Grey', 'Grau', 'Gris', 'Grigi'],
};
const colourText = (table: Record<string, Four>, v: string, locale: string) => pick(table[v.trim().toLowerCase().replace(/_/g, ' ')], locale) ?? humanize(v);
const INCLUDED: Four = ['Included', 'Inklusive', 'Inclus', 'Incluso'];
const AI_LABEL: Four = [AI_GENERATED_LABEL[0], AI_GENERATED_LABEL[1], AI_GENERATED_LABEL[2], 'Generata con IA'];

const LANGS = ['en', 'de', 'fr', 'it'] as const;
/** the column of the page language: 0 en, 1 de, 2 fr, 3 it (English for anything else) */
const col = (locale: string) => Math.max(0, LANGS.indexOf(locale.slice(0, 2).toLowerCase() as (typeof LANGS)[number])) as 0 | 1 | 2 | 3;
const pick = (row: Four | undefined, locale: string) => row?.[col(locale)];
const humanize = (v: string) => v.replace(/[_-]+/g, ' ').replace(/^./, c => c.toUpperCase());
export const serviceLabel = (id: string, locale: string): string => SERVICES[id]?.[LANGS[col(locale)]] ?? humanize(id);

function displayName(kind: 'language' | 'region', code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale.slice(0, 2)], { type: kind }).of(kind === 'region' ? code.toUpperCase() : code) ?? code;
  } catch {
    return code;
  }
}

/* ------------------------------------------------------------------ slugs ------------------------------------------------------------------ */

/** "Anna-Lena Müller" → "anna-lena-muller"; never empty */
export function slugOf(stageName: string): string {
  const s = stageName.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  return s || 'profile';
}

/** unique slugs within one club, in the order given (the second "Mia" is "mia-2") */
export function assignClubSlugs(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map(name => {
    const base = slugOf(name);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}

/* ------------------------------------------------------------------ media ------------------------------------------------------------------ */

const EXT = /\.(jpe?g|png|webp|avif|webm|mov|mp4)$/i;
const extOf = (file: string) => (EXT.exec(file)?.[1] ?? '').toLowerCase().replace('jpeg', 'jpg');

/**
 * The private name of a profile's file in the media store: `p/<profile_id>/<sha256>.<ext>`. It names the bytes, not
 * the person (the export's file names carry her stage name). The upload script uses the same function.
 */
export const profileMediaName = (profileId: string, sha: string, file: string): string | null => (extOf(file) ? `p/${profileId}/${sha}.${extOf(file)}` : null);
/** a venue photo of club.json: `v/<sha256>.<ext>` */
export const venueMediaName = (sha: string, file: string): string | null => (extOf(file) ? `v/${sha}.${extOf(file)}` : null);
/** the club-mode route that serves the store (app/club-media) */
export const mediaPath = (name: string) => `/club-media/${name}`;

const byPosition = (a: { m: ProfileMediaFile; i: number }, b: { m: ProfileMediaFile; i: number }) =>
  (a.m.position ?? Number.MAX_SAFE_INTEGER) - (b.m.position ?? Number.MAX_SAFE_INTEGER) || a.i - b.i;
const upright = (m: ProfileMediaFile) => (m.width && m.height ? m.height >= m.width : false);

/**
 * the gallery. "source": her own photos by position (then file order). "generated": the generated portraits, upright
 * ones first (they lead the home's line-up and the cards, which are upright), each group by position; her own photos
 * when there are none. Base sheets and other roles are left out.
 */
/**
 * a generated photo that shows nudity: never shown. What each woman signed (docs/consent/Zustimmung-KI-Bilder.pdf)
 * covers generated pictures of her in lingerie, not nude or topless; until a signed addition covers more, any
 * generated picture whose description names nudity stays out of every page.
 */
const NUDE = /\b(topless|nude(?!\s*\/|[- ]?(?:colou?red|tone[ds]?|tan|beige|shade|heels?|lips?|lace|briefs|bra|thong))|naked|bare[- ]chested|chest exposed|bare breasts?|nipples?|wearing none)\b/i;
/** generated pictures whose description says lingerie but which show the breasts through or past the fabric (seen by
 *  eye, 2026-12-02: an open-cup harness, see-through mesh and chiffon), by sha-256: held back like the ones above */
const SHOWS_MORE = new Set([
  '3f4c237a4baf82dfd78999566ec19a46e3bec919f74b6d1af2c6cde81c893eef',
  '6cce5ac6b83353c889f9627dbcadbfe903d5a868907d66dc84c356dc33e529d1',
  'cce80c8455acf373e53e313a11cfa0dee801888ba7463b8c80bc256f36f834ad',
  'ea0ecb34d175a35dd34ecec7039aed0228aa486e50063ebbed36174cc86b8b7a',
]);
/**
 * pictures kept off a club's site whatever their source (generated or her own), by sha-256 and per club: seen by
 * eye, 2026-12-02: nude, topless or explicit. 6 Angels: the base sheets (nude wardrobe) of Mia, Pamela and Kassy;
 * two of Kassy's own photos (topless; one a different woman's explicit shot). A hash is content-addressed, so the
 * lists are merged into one lookup.
 */
const HIDDEN_PHOTOS: Record<string, readonly string[]> = {
  'six-angels': [
    '217f106ba7f7a6957e467199a845577ea03a4ec85c049e7026e7fc07d26fa2fe', // Mia, base sheet (nude)
    'bb7b90bf3fc7fb9f8800b8b020da3ea19117afee8e44c32c6d319c9b3fde2379', // Pamela, base sheet (nude)
    'c7887b77cad773f5117f0fa2cded869f2f1f17ec1bb96f6efc394c818f6bf29b', // Kassy, base sheet (nude)
    '3f7ffd82d74a7d1e79fb9bd08c1a5f9c0d755a9a34f1c3028d97046f10729db0', // Kassy, own photo 02 (topless)
    'e3ba8a77dc88e0ca0d790d7d73d100e75abfae944b7f0d7b0ae80c22d85b3110', // Kassy, own photo 07 (explicit)
  ],
};
const HIDDEN_SET = new Set(Object.values(HIDDEN_PHOTOS).flat());
export const isNudeGenerated = (m: ProfileMediaFile) =>
  HIDDEN_SET.has(m.sha256 ?? '') || HIDDEN_SET.has(m.opaque_sha256 ?? '') ||
  (!!m.generated && (NUDE.test(`${m.alt_text ?? ''} ${m.caption ?? ''}`) || SHOWS_MORE.has(m.sha256 ?? '') || SHOWS_MORE.has(m.opaque_sha256 ?? '')));

/** a generated photo away from the white studio ground (street, bar …): kept out of her page for now */
const LOCATION = /\b(street|bar|lounge|night|outdoors?|old[- ]town|club interior|restaurant|hotel room)\b/i;
export const isLocationShot = (m: ProfileMediaFile) => m.scene === 'location' || (m.scene !== 'studio' && LOCATION.test(m.alt_text ?? ''));

export function galleryOf(file: ProfileFile, source: GallerySource = 'source'): ProfileMediaFile[] {
  const media = (file.media ?? []).map((m, i) => ({ m, i })).filter(({ m }) => extOf(m.file) && !isNudeGenerated(m));
  if (source === 'generated') {
    const portraits = media.filter(({ m }) => m.role === 'portrait' && m.generated && !isLocationShot(m));
    if (portraits.length) return portraits.sort((a, b) => Number(upright(b.m)) - Number(upright(a.m)) || byPosition(a, b)).map(({ m }) => m);
  }
  return media
    .filter(({ m }) => m.role === 'source')
    .sort(byPosition)
    .map(({ m }) => m);
}

/**
 * her moving figure (scripts/club-turntable.mjs): the turntable loop with a transparent background, as HEVC (.mov, for
 * Safari) and VP9 (.webm, for the rest), and its poster
 */
export function turntableOf(file: ProfileFile): { hevc?: ProfileMediaFile; webm?: ProfileMediaFile; poster?: ProfileMediaFile } {
  const media = file.media ?? [];
  const alpha = media.filter(m => m.role === 'turntable_alpha');
  return {
    hevc: alpha.find(m => /\.mov$/i.test(m.file)),
    webm: alpha.find(m => /\.webm$/i.test(m.file)),
    poster: media.find(m => m.role === 'turntable_alpha_poster' && /\.png$/i.test(m.file)),
  };
}

/** her stage figure (scripts/club-cutouts.mjs): the first media with role "cutout" (never a nude one) */
export const figureOf = (file: ProfileFile): ProfileMediaFile | undefined => (file.media ?? []).find(m => m.role === 'cutout' && extOf(m.file) && !isNudeGenerated(m));

/* ------------------------------------------------------------------ copy ------------------------------------------------------------------ */

/** her one line for the page language: the line written in it, else the English one; never a line in a third language */
export function taglineFor(file: ProfileFile, locale: string): { text: string; draft: boolean } | undefined {
  const text = file.tagline?.text[locale.slice(0, 2).toLowerCase()] ?? file.tagline?.text.en;
  return text ? { text, draft: file.tagline!.draft } : undefined;
}

/**
 * the copy for the page language: own copy in its default_locale, else an approved translation, else a machine-translated
 * draft (`translatedFrom` names her own language, for the "Translated from …" note), else the own copy
 */
export function copyFor(file: ProfileFile, locale: string): { headline?: string; bio?: string; tags?: string[]; locale: string; translatedFrom?: string } {
  const lang = locale.slice(0, 2).toLowerCase();
  const own = { headline: file.copy?.headline ?? undefined, bio: file.copy?.bio ?? undefined, tags: file.copy?.tags, locale: file.default_locale };
  if (file.default_locale.slice(0, 2).toLowerCase() === lang) return own;
  const inLang = Object.entries(file.translations ?? {}).filter(([k, v]) => k.slice(0, 2).toLowerCase() === lang && (v.headline || v.bio));
  const t = inLang.find(([, v]) => v.approved)?.[1];
  if (t) return { headline: t.headline ?? undefined, bio: t.bio ?? undefined, tags: t.tags, locale: lang };
  const m = inLang.find(([, v]) => v.machine_translated)?.[1];
  if (m) return { headline: m.headline ?? undefined, bio: m.bio ?? undefined, tags: m.tags, locale: lang, translatedFrom: file.default_locale };
  return own;
}

const paragraphs = (text: string | undefined) => text?.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

/* ------------------------------------------------------------------ the adapter ------------------------------------------------------------------ */

/** why a profile is not shown, or null when it may be. `pitchSandbox`: this render is the pitch sandbox deployment
 *  (CLUB_PITCH_SANDBOX=on, lib/club-site/content.ts) — the only place a sandbox_only pitch profile may be shown. */
export function refusal(file: ProfileFile, opts?: { pitchSandbox?: boolean }): string | null {
  const c = file.consent;
  if (c.sandbox_only) {
    if (!opts?.pitchSandbox) return 'pitch sandbox profile outside the pitch sandbox';
    if (c.adult === true) return 'pitch profile records adult consent (consent split broken)';
    if (c.worker_approved) return 'pitch profile claims worker approval';
    if (c.adult_consent !== 'not_recorded') return 'pitch profile adult_consent is not not_recorded';
    if (c.revoked_at) return 'consent was revoked';
    if (file.status === 'archived') return 'archived';
    return null;
  }
  if (c.adult !== true) return 'consent.adult is not true';
  if (c.revoked_at) return 'consent was revoked';
  if (file.status === 'archived') return 'archived';
  return null;
}

/** her typographic monogram (the pitch image treatment, and the fallback wherever a profile has no photo): the
 *  initials of her stage name's first two words, a parenthesised qualifier left out ("Sklavin Lana (Anfängerin)" → "SL") */
export function monogramOf(name: string): string {
  const words = name.replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map(w => w.replace(/[^\p{L}\p{N}]/gu, '').charAt(0)).filter(Boolean);
  return (letters.join('') || name.trim().charAt(0) || '?').toUpperCase();
}

/** "12:00-05:00" → { from, to } */
function windowOf(window: string | null | undefined): { from?: string; to?: string } {
  const m = /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/.exec(window?.trim() ?? '');
  if (!m) return {};
  const t = (h: string, mm: string) => `${h.padStart(2, '0')}:${mm}`;
  return { from: t(m[1]!, m[2]!), to: t(m[3]!, m[4]!) };
}

export function toClubProfile(file: ProfileFile, slug: string, locale: string, gallery: GallerySource = 'source', opts?: { pitchSandbox?: boolean }): ClubProfile | null {
  if (refusal(file, opts)) return null;
  const name = file.person.stage_name.trim();
  const copy = copyFor(file, locale);
  // the export's disclosure is written in English: a page in another language says it in its own (QA 2026-12-02, P3-17)
  const aiLabel = (col(locale) === 0 && file.disclosure?.ai_generated_media && file.disclosure.label_text?.trim()) || AI_LABEL[col(locale)]!;

  // the id names the photo for the morph into her page, so it must be unique on a page: an export numbers photos per
  // profile ("src-01", "tpl-01", the same in every profile) and can repeat one (two generation runs), hence her profile
  // id in front and, for a repeat, the start of the file's hash
  const seen = new Set<string>();
  const items: ProfileMedia[] = galleryOf(file, gallery).flatMap((m, i) => {
    const url = profileMediaName(file.profile_id, m.sha256, m.file);
    if (!url) return [];
    const own = `${file.profile_id}-${m.id}`;
    const id = seen.has(own) ? `${own}-${m.sha256.slice(0, 8)}` : own;
    seen.add(id);
    const dark = m.dark_file && m.dark_sha256 ? profileMediaName(file.profile_id, m.dark_sha256, m.dark_file) : null;
    return [{
      id,
      kind: 'photo' as const,
      url: mediaPath(url),
      width: m.width ?? undefined,
      height: m.height ?? undefined,
      alt: m.alt_text?.trim() || '',
      cover: i === 0,
      blurred: false,
      faceVisible: false,
      verified: false,
      ...(dark ? { darkUrl: mediaPath(dark) } : {}),
      ...(m.generated ? { aiLabel } : {}),
      ...(m.cut && m.cut_sha256 === m.sha256 ? { cut: m.cut } : {}),
    }];
  });

  const figureFile = figureOf(file);
  const figureUrl = figureFile ? profileMediaName(file.profile_id, figureFile.sha256, figureFile.file) : null;
  const figure: ProfileMedia | undefined =
    figureFile && figureUrl
      ? {
          id: `${file.profile_id}-${figureFile.id}`,
          kind: 'photo',
          url: mediaPath(figureUrl),
          width: figureFile.width ?? undefined,
          height: figureFile.height ?? undefined,
          alt: '',
          cover: false,
          blurred: false,
          faceVisible: false,
          verified: false,
          ...(figureFile.generated ? { aiLabel } : {}),
        }
      : undefined;

  const tt = turntableOf(file);
  const ttUrl = (m?: ProfileMediaFile) => (m ? profileMediaName(file.profile_id, m.sha256, m.file) : null);
  // Safari plays the HEVC with alpha; every other browser skips its type and plays the WebM
  const ttSources = [
    ttUrl(tt.hevc) && { url: mediaPath(ttUrl(tt.hevc)!), type: 'video/quicktime; codecs="hvc1"' },
    ttUrl(tt.webm) && { url: mediaPath(ttUrl(tt.webm)!), type: 'video/webm; codecs="vp9"' },
  ].filter((x): x is { url: string; type: string } => Boolean(x));
  const any = tt.webm ?? tt.hevc;
  const turntable: ClubProfile['turntable'] = ttSources.length
    ? {
        sources: ttSources,
        ...(ttUrl(tt.poster) ? { poster: mediaPath(ttUrl(tt.poster)!) } : {}),
        width: any?.width ?? undefined,
        height: any?.height ?? undefined,
        ...(any?.generated ? { aiLabel } : {}),
      }
    : undefined;

  const offered = (file.services?.offered ?? []).filter(id => !SERVICES[id]?.venue);
  const serviceItems: ProfileService[] = offered.map(id => ({ id, label: serviceLabel(id, locale), icon: SERVICES[id]?.icon, status: 'included' as const }));
  const declined = (file.services?.boundaries ?? []).filter(id => !SERVICES[id]?.venue).map(id => ({ id, label: serviceLabel(id, locale) }));

  const p = file.practicals;
  const attributes = ([
    p?.height_cm ? { key: 'height' as const, text: `${p.height_cm} cm`, value: p.height_cm } : null,
    p?.build ? { key: 'body_type' as const, text: pick(BUILDS[p.build], locale) ?? humanize(p.build), value: p.build } : null,
    p?.hair_colour ? { key: 'hair_color' as const, text: colourText(COLOURS, p.hair_colour, locale), value: p.hair_colour } : null,
    p?.hair_length ? { key: 'hair_length' as const, text: pick(HAIR_LENGTHS[p.hair_length], locale) ?? humanize(p.hair_length), value: p.hair_length } : null,
    p?.eye_colour ? { key: 'eye_color' as const, text: colourText(EYES, p.eye_colour, locale), value: p.eye_colour } : null,
    p?.shoe_size_eu ? { key: 'shoe_size' as const, text: `EU ${p.shoe_size_eu}`, value: p.shoe_size_eu } : null,
  ] as (ProfileAttribute | null)[]).filter((a): a is ProfileAttribute => !!a);

  const languages = file.person.languages?.map(l => ({
    code: l.code,
    name: displayName('language', l.code, locale),
    ...(l.level ? { level: { value: l.level, label: pick(LEVELS[l.level], locale) ?? humanize(l.level) } satisfies Labelled } : {}),
  }));
  const nationality = file.person.nationalities?.[0];
  const tags = copy.tags?.filter(Boolean).map(t => ({ value: t, label: t }));

  const view: ClubProfile['view'] = {
    profileId: file.profile_id,
    schemaVersion: `intake-${file.schema_version}`,
    locale,
    sections: [],
    identity: {
      name,
      slug,
      ...(file.person.age_display ? { age: String(file.person.age_display) } : {}),
      ...(tags?.length ? { kinds: tags } : {}),
      ...(nationality ? { nationality: { code: nationality, name: displayName('region', nationality, locale) } } : {}),
      ...(copy.headline ? { headline: copy.headline } : {}),
      ...(paragraphs(copy.bio)?.length ? { bio: paragraphs(copy.bio) } : {}),
      copyLocale: copy.locale,
    },
    ...(attributes.length ? { attributes } : {}),
    ...(languages?.length ? { languages } : {}),
    ...(serviceItems.length ? { services: { count: serviceItems.length, groups: [{ status: { value: 'included' as const, label: INCLUDED[col(locale)] }, items: serviceItems }] } } : {}),
    ...(declined.length ? { boundaries: { declinedServices: declined } } : {}),
    ...(items.length ? { media: { cover: items[0], items } } : {}),
  };
  view.sections = (['identity', 'attributes', 'languages', 'services', 'boundaries', 'media'] as const).filter(s => view[s]);

  const weekdays = (file.availability?.weekdays ?? []).map(d => d.slice(0, 3).toLowerCase()).filter((d): d is Weekday => (WEEKDAYS as readonly string[]).includes(d));
  const usual = weekdays.length ? { weekdays: WEEKDAYS.filter(d => weekdays.includes(d)), ...windowOf(file.availability?.window) } : undefined;

  return {
    profileId: file.profile_id,
    slug,
    name,
    view,
    // a pitch profile's disclosure is the pitch disclosure (not a live profile; she approves every word before
    // operational use): it shows on her page in the pitch sandbox whether or not she has media — she has none
    ...(file.consent.sandbox_only
      ? { disclosure: file.disclosure?.label_text?.trim() || 'Private pitch concept — not a live profile. She approves every word before operational use.' }
      : file.disclosure?.ai_generated_media && items.some(i => i.aiLabel)
        ? { disclosure: file.disclosure.label_text?.trim() || aiLabel }
        : {}),
    ...(usual ? { usual } : {}),
    ...(copy.translatedFrom && copy.bio ? { translatedFrom: copy.translatedFrom } : {}),
    rates: file.rates ?? [],
    ...(taglineFor(file, locale) ? { tagline: taglineFor(file, locale) } : {}),
    ...(figure ? { figure } : {}),
    ...(turntable ? { turntable } : {}),
  };
}
