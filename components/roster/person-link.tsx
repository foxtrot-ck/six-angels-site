// A name in the roster: a link to the profile when the page knows one.
import Link from 'next/link';
import type { RosterPerson } from './types';

export function PersonLink({ person, className }: { person: RosterPerson; className?: string }) {
  return person.href ? <Link href={person.href} className={className}>{person.name}</Link> : <span className={className}>{person.name}</span>;
}
