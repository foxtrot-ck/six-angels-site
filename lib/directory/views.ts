// A profile as one viewer sees it: the directory projection for signed-in humans, the public one for everyone else,
// turned into the shared view model (profile-view.ts). The choice is made here, on the server, so a field an
// anonymous visitor may not see is never in what the page renders or sends.
import { SERVICE_LEXICON } from './lexicon';
import { toProfileView, type ProfileProjection, type ProfileView } from './profile-view';
import type { DirectoryProfile } from './types';

export const LOCALE = 'en';

const PLACEHOLDER_MEDIA = /^https:\/\/media\.placeholder\.invalid\/([0-9a-f-]+\.svg)$/;

/** placeholder media live in public/placeholders/; every other URL is used as issued by the gateway */
const mediaUrl = (url: string): string => {
  const match = PLACEHOLDER_MEDIA.exec(url);
  return match ? `/placeholders/${match[1]}` : url;
};

export const projectionFor = (profile: DirectoryProfile, viewer: { human: boolean }): ProfileProjection =>
  viewer.human ? profile.directory : profile.public;

export interface ViewContext {
  viewer: { human: boolean };
  /** every profile this directory shows: colleague links are listed only for these */
  all?: readonly DirectoryProfile[];
}

export function viewOf(profile: DirectoryProfile, { viewer, all = [] }: ViewContext): ProfileView {
  const colleagues: Record<string, { name: string; href: string }> = {};
  for (const other of all) {
    const name = other.public.identity?.public?.working_name;
    if (name && other.profileId !== profile.profileId) colleagues[other.profileId] = { name, href: `/p/${other.slug}` };
  }
  return toProfileView(projectionFor(profile, viewer), { locale: LOCALE, lexicon: SERVICE_LEXICON, mediaUrl, colleagues });
}
