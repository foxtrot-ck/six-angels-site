// The clubs (smaller directories) this directory knows: data/clubs.json, kept by the operator of this site (name,
// city, description). Which profiles appear at each ("shown at"):
//   content mode → data/clubs.json `appearances`
//   gateway mode → the gateway's answer (GET /api/v1/profiles/{id}/directories, or in process): the directories that
//                  hold an active grant for the profile and are marked public; this directory itself is left out.
//                  A directory the gateway names that data/clubs.json does not know is shown by name, linking to
//                  its origin.
import data from '@/data/clubs.json';
import { directoryId } from './config';
import type { ShownAtDirectory } from './types';

export interface Club {
  slug: string;
  name: string;
  /** the club's own directory id on the gateway */
  directoryId: string;
  country: string;
  city: string;
  description: string;
  /** set for a directory this site has no page for: its own origin */
  url?: string;
}

const CLUBS: Club[] = data.clubs.map(c => ({ slug: c.slug, name: c.name, directoryId: c.directory_id, country: c.country, city: c.city, description: c.description }));
const APPEARANCES: Readonly<Record<string, string[] | undefined>> = data.appearances;

export const getClubs = (): Club[] => CLUBS;

export const getClub = (slug: string): Club | undefined => CLUBS.find(c => c.slug === slug);

/** the clubs a profile appears at, in the clubs' order (then unknown directories by name) */
export function clubsOf(profileId: string, shownAt?: readonly ShownAtDirectory[]): Club[] {
  if (!shownAt) {
    const slugs = APPEARANCES[profileId] ?? [];
    return CLUBS.filter(c => slugs.includes(c.slug));
  }
  const own = directoryId();
  const ids = new Set(shownAt.map(d => d.id));
  const known = CLUBS.filter(c => ids.has(c.directoryId));
  const unknown = shownAt
    .filter(d => d.id !== own && !CLUBS.some(c => c.directoryId === d.id))
    .map(d => ({ slug: `dir-${d.id}`, name: d.name, directoryId: d.id, country: '', city: '', description: '', url: d.origin ?? undefined }));
  return [...known, ...unknown];
}
