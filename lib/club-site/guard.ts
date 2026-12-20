// The club pages (app/club-site/**) exist only in club mode: anywhere else they are 404, like any unknown address.
import 'server-only';
import { notFound } from 'next/navigation';
import { isClubMode } from './mode';

export function clubOnly(): void {
  if (!isClubMode()) notFound();
}
