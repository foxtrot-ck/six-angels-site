// /fly-through of the harmless twin (twin/route.ts): the women page, where a woman opens her page as a flight ([slug]), still
// a try-out. On the real site the address goes to /women (lib/club-site/routes.ts).
import type { Metadata } from 'next';
import { WomenFlight } from '@/components/club-site/angels/women-flight';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';
import { womenTitle } from '@/lib/club-site/wording';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: await womenTitle(await clubLocale()) } : {};
}

export default async function FlyThroughPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  clubOnly();
  return <WomenFlight data={await clubPageData()} query={await searchParams} flights />;
}
