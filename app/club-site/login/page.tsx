// /login of a club deployment: the one password field (CLUB_SITE_PASSWORD). Signed in already → the page asked for.
import { clubLocale } from '@/lib/club-site/locale';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ClubLoginForm } from '@/components/club-site/login-form';
import { afterLogin, siteOpen } from '@/lib/club-site/gate';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { CLUB_SESSION_COOKIE, sessionKeys, verifySessionCookie } from '@/lib/club-site/session';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: clubStrings(await clubLocale()).loginTitle } : {};
}

export default async function ClubLogin({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  clubOnly();
  const t = clubStrings(await clubLocale());
  const next = afterLogin((await searchParams).next);
  const keys = sessionKeys();
  if (siteOpen()) redirect(next);
  if (await verifySessionCookie((await cookies()).get(CLUB_SESSION_COOKIE)?.value, keys)) redirect(next);
  return (
    <main className="page-width grid min-h-[60dvh] place-items-center py-16">
      <div className="grid w-full max-w-sm gap-6">
        <div className="grid gap-2">
          <h1 className="font-display text-title">{t.loginTitle}</h1>
          <p className="text-ui text-muted-foreground">{t.loginLead}</p>
        </div>
        {keys.password ? <ClubLoginForm next={next} labels={{ password: t.password, signIn: t.signIn }} /> : <p className="text-ui text-muted-foreground">{t.notConfigured}</p>}
      </div>
    </main>
  );
}
