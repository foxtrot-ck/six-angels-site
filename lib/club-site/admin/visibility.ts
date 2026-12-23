// What the console and her app add to a stored profile.json, and how the public reader honours it. Pure.
//
// The additions sit beside the intake fields and are dropped by ProfileFile's parse (unknown keys), so the reader
// applies them to the raw document first (lib/club-site/content.ts → publicRaw):
//
//   club_admin.visibility        'hidden' takes the profile off the site at once (she or the club)
//   club_admin.consent           her latest signed consent record, in short: text version, the answer per use
//                                ('yes' | 'preview' | 'no'), when; withdrawn_at once she withdrew
//   media[].review               { state: 'pending' | 'approved' | 'rejected', at, by: 'self' } on an AI picture
//   media[].hidden               "hide on the site" (the club's photo editing)
//
// The rules, in order:
//   1. hidden, withdrawn, or her answer for the profile is "no" (or "preview" while the site is public): not shown.
//   2. a signed consent of an older text version: not shown until she signs the current one ("nothing is published
//      under an unsigned version"). No signed consent at all (the profiles prepared before the console): shown only
//      while `unsignedVisible` (CLUB_UNSIGNED_VISIBLE, default on for the pitch: the owner and a lawyer decide), and
//      only in the sandbox realm (lib/realm.ts): a live deployment never shows an unsigned profile.
//   3. AI pictures: none when her AI answer is "no" (or "preview" on a public site); a rejected one never; a pending
//      one only while `pendingVisible` (CLUB_REVIEW_PENDING_VISIBLE, default on, because the owner has not answered
//      whether each woman saw each picture before it was used: docs/maxim-admin-spec-critique.md, owner question 1).
//      A figure or clip made from a picture (`from`) follows that picture.
//   4. a photo marked hidden: never. Her own photos: none when her photos answer (6 Angels' text) is "no".
//   5. example profiles (config `exampleProfiles`, profile id "…-example-N") are exempt from 2., and leave the site
//      as soon as one real woman is shown (lib/club-site/content.ts).
import { z } from 'zod';
import { isSandbox } from '@/lib/realm';

export const REVIEW_STATES = ['pending', 'approved', 'rejected'] as const;
export type ReviewState = (typeof REVIEW_STATES)[number];
export const ANSWERS = ['yes', 'preview', 'no'] as const;
export type Answer = (typeof ANSWERS)[number];

export const ConsentSummary = z.object({
  version: z.string(),
  profile: z.enum(ANSWERS),
  ai: z.enum(ANSWERS),
  /** her own photos (asked only by a text that asks it, e.g. 6 Angels'); absent: they follow the profile */
  photos: z.enum(ANSWERS).optional(),
  signed_at: z.string(),
  record_id: z.string(),
  withdrawn_at: z.string().nullish(),
});
export type ConsentSummary = z.infer<typeof ConsentSummary>;

export const AdminExt = z.object({
  visibility: z.enum(['shown', 'hidden']).optional(),
  consent: ConsentSummary.optional(),
});
export type AdminExt = z.infer<typeof AdminExt>;

export interface VisibilityPolicy {
  /** pending AI pictures are shown (default true: see 3. above) */
  pendingVisible: boolean;
  /** profiles without any signed consent are shown (default true: see 2. above) */
  unsignedVisible: boolean;
  /** the site is a private preview (behind the shared password, or not in production) */
  privatePreview: boolean;
  /** the consent text version in force (lib/club-site/admin/consent-text.ts) */
  consentVersion: string;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

export function adminExt(raw: unknown): AdminExt {
  const parsed = AdminExt.safeParse(isObj(raw) ? raw.club_admin : undefined);
  return parsed.success ? parsed.data : {};
}

/** an AI picture needs her review: generated, not a derived figure or clip */
export const needsReview = (m: Obj) => m.generated === true && typeof m.from !== 'string';

export function reviewOf(m: Obj): ReviewState {
  const r = isObj(m.review) ? m.review.state : undefined;
  return REVIEW_STATES.includes(r as ReviewState) ? (r as ReviewState) : 'pending';
}

const allowed = (answer: Answer | undefined, privatePreview: boolean) => answer === undefined || answer === 'yes' || (answer === 'preview' && privatePreview);

/** why the profile is not shown under the admin rules, or null */
export function adminRefusal(raw: unknown, policy: VisibilityPolicy): string | null {
  const ext = adminExt(raw);
  if (ext.visibility === 'hidden') return 'hidden';
  const c = ext.consent;
  if (!c) return policy.unsignedVisible ? null : 'no signed consent';
  if (c.withdrawn_at) return 'consent withdrawn';
  if (c.version !== policy.consentVersion) return 'consent not signed for the current text';
  if (!allowed(c.profile, policy.privatePreview)) return 'not consented for this site';
  return null;
}

/** may this media item be shown? (`all` resolves `from`) */
export function mediaShown(m: Obj, all: Obj[], raw: unknown, policy: VisibilityPolicy, depth = 0): boolean {
  if (m.hidden === true) return false;
  const c = adminExt(raw).consent;
  if (m.generated !== true) return !c?.photos || allowed(c.photos, policy.privatePreview);
  if (c && !allowed(c.ai, policy.privatePreview)) return false;
  // rejected itself: never shown, whatever it was made from
  if (reviewOf(m) === 'rejected') return false;
  if (typeof m.from === 'string' && depth < 4) {
    const src = all.find(x => x.id === m.from);
    // made from something no longer there: shown only as its own picture would be
    if (src) return mediaShown(src, all, raw, policy, depth + 1);
  }
  const state = reviewOf(m);
  return state === 'approved' || (state === 'pending' && policy.pendingVisible);
}

/** the raw profile as the public site may see it, or null when it is not shown at all */
export function publicRaw(raw: unknown, policy: VisibilityPolicy): unknown | null {
  if (!isObj(raw)) return raw;
  if (adminRefusal(raw, policy)) return null;
  if (!Array.isArray(raw.media)) return raw;
  const all = raw.media.filter(isObj);
  return { ...raw, media: all.filter(m => mediaShown(m, all, raw, policy)) };
}

/** the policy from the environment (the reader asks once per request) */
export function visibilityPolicy(consentVersion: string, env: Record<string, string | undefined> = process.env): VisibilityPolicy {
  const flag = (v: string | undefined, dflt: boolean) => (/^(?:off|false|0|no)$/i.test(v?.trim() ?? '') ? false : /^(?:on|true|1|yes)$/i.test(v?.trim() ?? '') ? true : dflt);
  return {
    pendingVisible: flag(env.CLUB_REVIEW_PENDING_VISIBLE, true),
    // a pitch's call (the owner and a lawyer decide); live, nothing is shown without her own signed consent
    unsignedVisible: isSandbox(env) && flag(env.CLUB_UNSIGNED_VISIBLE, true),
    privatePreview: Boolean(env.CLUB_SITE_PASSWORD) || env.NODE_ENV !== 'production',
    consentVersion,
  };
}
