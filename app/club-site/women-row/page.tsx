// /women-row: the address the row of cut-outs had while the flight was the only view of /women. It opens that page in the
// row (lib/club-site/women-view.ts), with the filter it was asked for. 6 Angels only.
import { notFound, redirect } from 'next/navigation';
import { requireClubConfig } from '@/lib/club-site/mode';
import { clubOnly } from '@/lib/club-site/guard';

export const dynamic = 'force-dynamic';

export default async function WomenRowPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  clubOnly();
  if (requireClubConfig().chrome !== 'angels') notFound();
  const { in: when, venue } = await searchParams;
  const query = new URLSearchParams({ view: 'row' });
  if (when === 'today') query.set('in', 'today');
  if (typeof venue === 'string') query.set('venue', venue);
  redirect(`/women?${query}`);
}
