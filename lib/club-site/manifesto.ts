// A club's manifesto (clubs/<id>/manifesto.ts, shown at /manifesto): a speech in short lines, one beat per screen.
// Pure data: the page (app/club-site/manifesto) only lays it out.
import type { ClubLanguage } from './config';

export interface ManifestoWords {
  /** the page title (browser tab) */
  title: string;
  /** the small capitals above the first beat */
  kicker: string;
  /** one entry per screen; its sentences stand one under the other, each arriving a beat after the one before
   *  (the last one is the punchline) */
  beats: string[][];
  /** the quiet end: the two links out */
  end: { girls: string; club: string };
}

/** English always; any other language of the club beside it, written as its own text */
export type ClubManifesto = { en: ManifestoWords } & Partial<Record<ClubLanguage, ManifestoWords>>;

/** the manifesto in the page language, else in English */
export const manifestoWords = (m: ClubManifesto, locale: string): ManifestoWords => m[locale.slice(0, 2) as ClubLanguage] ?? m.en;
