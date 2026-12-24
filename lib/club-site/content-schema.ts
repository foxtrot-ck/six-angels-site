// The club site's content files (README "Club sites"), as zod schemas. Pure: no Node APIs, so the tests and the
// upload script's checks share it.
//
//   clubs/<id>/content/
//     club.json                     the club: its record (club record schema v1, as the gateway projects it), the
//                                   arrival text per language, the venue photos
//     roster.json                   who is in when: shifts by profile, the week shown
//     profiles/<profile_id>/        one exported profile of the intake pipeline (profile.schema.json v1, "Worker
//       profile.json                profile"): the document
//       photos/…, images/…          its media, named in profile.json `media[].file`
//       manifest.json               sha-256 per file (checked by the upload script)
//
// Unknown keys are dropped on parse (zod's default), so internal fields of the export (`_observations`, provenance,
// the consent details, `source_url` …) never reach a page: a page only gets what is declared here. The one
// exception is club.json's `record`, which is passed on whole: toClubView (lubekit) picks what a page shows of it.
import { z } from 'zod';

const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
/** a path inside the export folder: relative, no `..`, no backslash */
const relFile = z.string().min(1).max(300).refine(f => !f.startsWith('/') && !f.split('/').includes('..') && !f.includes('\\') && !f.includes('\0'), 'a relative path inside the folder');
const nullishStr = z.string().nullish();
const intOrNull = z.number().int().nullish();

/* ------------------------------------------------------------------ profile.json (intake v1) ------------------------------------------------------------------ */

export const ProfileMediaFile = z.object({
  id: z.string().min(1),
  role: z.string(),
  file: relFile,
  sha256,
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
  generated: z.boolean().default(false),
  alt_text: nullishStr,
  caption: nullishStr,
  /** a generated photo's setting: "studio" (the white ground) or "location" (street, bar …); only studio is shown for now */
  scene: z.enum(['studio', 'location']).nullish(),
  /** the frame edges she is cut off at (scripts/club-photo-edges.mjs), measured for the bytes of cut_sha256 */
  cut: z.object({ top: z.boolean(), right: z.boolean(), bottom: z.boolean(), left: z.boolean() }).nullish(),
  cut_sha256: sha256.nullish(),
  position: intOrNull,
  /** club-site extension: the dark-mode twin of a generated image (same folder, its own hash) */
  dark_file: relFile.optional(),
  dark_sha256: sha256.optional(),
  /** the photo's background was made transparent on this Mac (scripts/club-transparent.mjs): the hash of the original
   *  white-ground file it was made from, so a re-pull can tell it is the same picture */
  opaque_sha256: sha256.optional(),
  /** cutout was keyed from this portrait id */
  from: z.string().min(1).optional(),
  mime: z.string().min(1).optional(),
  duration_s: z.number().positive().optional(),
  /** turntable: media id of the first-frame still */
  poster: z.string().min(1).optional(),
});

const CopyBlock = z.object({ headline: nullishStr, bio: nullishStr, tags: z.array(z.string()).optional() });

/** text per language, keyed by a two-letter code ("en", "de") */
const PerLanguage = z.record(z.string(), z.string());

/**
 * club-site extension: her one line, shown big for a moment as her page opens (components/club-site/becane/
 * tagline-opening.tsx). Written per language, each a line of its own, not a translation. `draft` stays true until she
 * has approved the wording (an unmarked line counts as a draft). Written into profile.json by hand; scripts/club-pull.mjs
 * carries it over a re-pull, scripts/club-upload.mjs sends it with the profile.
 */
export const ProfileTagline = z.object({
  text: z.record(z.string().regex(/^[a-z]{2}$/), z.string().trim().min(1).max(90)),
  draft: z.boolean().default(true),
});
export type ProfileTagline = z.infer<typeof ProfileTagline>;

export const ProfileFile = z.object({
  schema_version: z.literal('1.0'),
  profile_id: z.string().regex(/^[a-z0-9-]{6,64}$/),
  status: z.enum(['draft', 'stub', 'review', 'approved', 'published', 'archived']),
  default_locale: z.string().default('en'),
  person: z.object({
    stage_name: z.string().min(1).max(60),
    age_display: z.number().int().min(18).max(99).nullish(),
    nationalities: z.array(z.string().regex(/^[A-Z]{2}$/)).optional(),
    languages: z.array(z.object({ code: z.string().min(2), level: z.enum(['basic', 'conversational', 'fluent', 'native']).nullish() })).optional(),
  }),
  practicals: z
    .object({
      height_cm: intOrNull,
      build: z.enum(['slim', 'athletic', 'curvy', 'plus', 'petite', 'tall']).nullish(),
      shoe_size_eu: z.number().nullish(),
      hair_colour: nullishStr,
      hair_length: z.enum(['short', 'medium', 'long']).nullish(),
      eye_colour: nullishStr,
    })
    .optional(),
  services: z.object({ offered: z.array(z.string()).optional(), boundaries: z.array(z.string()).optional(), unmapped: z.array(z.string()).optional() }).optional(),
  /** parsed and kept, never shown on a club site: the club's prices are club-wide */
  rates: z.array(z.object({ duration_min: z.number().int(), price: z.number(), currency: z.string().regex(/^[A-Z]{3}$/), service_model: nullishStr })).optional(),
  availability: z.object({ timezone: nullishStr, weekdays: z.array(z.string()).optional(), window: nullishStr }).optional(),
  copy: CopyBlock.optional(),
  /** her copy in other languages. `approved` when she or the club has approved the wording; `machine_translated` for a
   *  draft translated by machine from her own copy (written here, carried over a re-pull by scripts/club-pull.mjs),
   *  shown with a "Translated from …" note until an approved one replaces it */
  translations: z.record(z.string(), CopyBlock.extend({ approved: z.boolean().default(false), machine_translated: z.boolean().optional() })).optional(),
  tagline: ProfileTagline.optional(),
  media: z.array(ProfileMediaFile).optional(),
  /**
   * only what decides whether the profile may be shown; the rest of the block is never read. The pitch fields split
   * the semantics a pitch profile must never merge (audit 2026-12-17): a sandbox pitch profile carries
   * `sandbox_only: true`, `worker_approved: false`, `adult_consent: "not_recorded"` and `adult: false` — showing it
   * in the pitch sandbox records no worker consent. Operational profiles carry none of the pitch fields.
   */
  consent: z.object({
    adult: z.boolean(),
    revoked_at: nullishStr,
    sandbox_only: z.boolean().optional(),
    worker_approved: z.boolean().optional(),
    adult_consent: z.enum(['not_recorded', 'recorded']).optional(),
  }),
  disclosure: z.object({ ai_generated_media: z.boolean().optional(), label_text: nullishStr }).optional(),
});
export type ProfileFile = z.infer<typeof ProfileFile>;
export type ProfileMediaFile = z.infer<typeof ProfileMediaFile>;

/* ------------------------------------------------------------------ club.json ------------------------------------------------------------------ */

export const VenuePhoto = z.object({
  file: relFile,
  sha256,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: PerLanguage.optional(),
  generated: z.boolean().default(false),
});

export const ClubFile = z.object({
  /**
   * The club's record in the club record schema v1 (schemas/club/v1, lib/directory/club-view.ts ClubProjection): name,
   * address and geo, hours, prices (rate card, guest fees, payment methods), access (parking, public transport),
   * imprint. Checked for the parts the pages need; the rest is passed to toClubView as it is.
   */
  record: z
    .object({
      schema_version: z.string().optional(),
      club_id: z.string().optional(),
      language_of_truth: z.string().optional(),
      identity: z.object({ trading_name: z.string().min(1) }).loose(),
      location: z.object({ street_address: z.string().optional(), city: z.string().optional(), geo: z.object({ lat: z.number(), lon: z.number() }).loose().optional() }).loose().optional(),
      hours: z.object({ timezone: z.string().optional() }).loose().optional(),
    })
    .loose(),
  /** "how arrival works", per language */
  arrival: PerLanguage.optional(),
  /** extra words on getting here and on paying, per language (the record's access and payment methods come first) */
  transport: PerLanguage.optional(),
  payment: PerLanguage.optional(),
  photos: z.array(VenuePhoto).optional(),
});
export type ClubFile = z.infer<typeof ClubFile>;

/* ------------------------------------------------------------------ roster.json ------------------------------------------------------------------ */

/** "2026-12-04T20:00" (the club's wall clock) or a full ISO time with an offset */
const When = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?$/);

export const RosterFile = z.object({
  /** the club's IANA zone; default: the record's hours.timezone, else Europe/Zurich */
  timezone: z.string().optional(),
  /** the Monday of the week the roster covers, shown as "Roster for the week of …" */
  weekOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** when it was taken from the club (a date or a time) */
  asOf: z.string().optional(),
  shifts: z.array(
    z.object({
      /** her slug or profile_id */ profile: z.string().min(1),
      start: When,
      end: When,
      /** she is not in after all (the console's "not in tonight"): kept so "in after all" restores her times; not shown */
      absent: z.boolean().optional(),
    }),
  ),
});
export type RosterFile = z.infer<typeof RosterFile>;
