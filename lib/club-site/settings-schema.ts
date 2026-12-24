// The pitch settings' shape and how they lie over a club's config (lib/club-site/settings.ts stores them). The
// choices are the gateway's too (its lib/club-site/settings-schema.ts), whose console offers them; `phoneProfile` is
// this site's own and is not offered there yet.
import { z } from 'zod';
import type { ClubSiteConfig } from './config';

export const SETTING_CHOICES = {
  home: ['own', 'placeholder'],
  profilePage: ['stage', 'directory'],
  phoneProfile: ['sheet', 'tabs'],
  girlsList: ['directory', 'cards'],
  clubPage: ['becane', 'story', 'sections'],
  chrome: ['panels', 'bar'],
  gallery: ['generated', 'source'],
  scheme: ['light', 'any'],
} as const;

const one = <K extends keyof typeof SETTING_CHOICES>(k: K) => z.enum(SETTING_CHOICES[k]).optional();
/** a setting stored before a look was retired reads as the look that replaced it: her page "full" / "index" (the
 *  Becane product pages) as "stage", the girls "index" (Becane's index of figures) as "directory"; the stored row is
 *  left as it is */
const RETIRED: Partial<Record<keyof typeof SETTING_CHOICES, Record<string, string>>> = {
  profilePage: { full: 'stage', index: 'stage' },
  girlsList: { index: 'directory' },
};
const renamed = <K extends keyof typeof SETTING_CHOICES>(k: K) => z.preprocess(v => (typeof v === 'string' ? (RETIRED[k]?.[v] ?? v) : v), one(k));

export const PitchSettings = z.object({
  /** the club's own home page, or the plain placeholder home */
  home: one('home'),
  profilePage: renamed('profilePage'),
  /** her page on phones (lib/club-site/phone-layout.ts) */
  phoneProfile: one('phoneProfile'),
  girlsList: renamed('girlsList'),
  clubPage: one('clubPage'),
  chrome: one('chrome'),
  gallery: one('gallery'),
  /** "light": light mode only, the visitor's dark mode is ignored and the switch is hidden; "any": as the config says */
  scheme: one('scheme'),
  sections: z
    .object({ roster: z.boolean(), prices: z.boolean(), venuePhotos: z.boolean(), services: z.boolean(), boundaries: z.boolean() })
    .partial()
    .optional(),
  /** the flower-shop button: one tap turns the screen into a flower shop */
  disguise: z.boolean().optional(),
  /** the intro lines before the home (components/club-site/intro, clubs/<id>/intro.ts), once per browser session; on
   *  when unset. The age question after them shows either way. */
  intro: z.boolean().optional(),
});
export type PitchSettings = z.infer<typeof PitchSettings>;

export interface AppliedConfig extends ClubSiteConfig {
  /** from the settings only */
  pitch: { home: 'own' | 'placeholder'; scheme: 'light' | 'any'; disguise: boolean; intro: boolean };
}

/** the config with the settings over it */
export function applySettings(config: ClubSiteConfig, s: PitchSettings): AppliedConfig {
  return {
    ...config,
    ...(s.profilePage ? { profilePage: s.profilePage } : {}),
    ...(s.phoneProfile ? { phoneProfile: s.phoneProfile } : {}),
    ...(s.girlsList ? { girlsList: s.girlsList } : {}),
    ...(s.clubPage ? { clubPage: s.clubPage } : {}),
    ...(s.chrome ? { chrome: s.chrome } : {}),
    ...(s.gallery ? { gallery: s.gallery } : {}),
    ...(s.scheme === 'light' ? { defaultScheme: 'light' as const } : {}),
    sections: { ...config.sections, ...s.sections },
    pitch: { home: s.home ?? 'own', scheme: s.scheme ?? 'any', disguise: s.disguise ?? false, intro: s.intro ?? true },
  };
}
