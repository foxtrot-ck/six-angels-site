import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { clubStrings } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';

// a club's 404 has its title in the page language ("Nicht hier." in German)
export async function generateMetadata(): Promise<Metadata> {
  const title = clubStrings(await clubLocale()).notFoundTitle;
  return { title, robots: { index: false } };
}

async function ClubNotFound() {
  const t = clubStrings(await clubLocale());
  return (
    <main className="page-width flex max-w-[calc(44rem+2*var(--gutter))] flex-col items-center py-24 text-center md:py-32">
      <p className="label text-muted-foreground">404</p>
      <h1 className="mt-5 font-display text-display text-balance">{t.notFoundTitle}</h1>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/girls">{t.navGirls}</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="border-foreground/45 text-foreground">
          <Link href="/club">{t.navClub}</Link>
        </Button>
      </div>
    </main>
  );
}

export default function NotFound() {
  return <ClubNotFound />;
}
