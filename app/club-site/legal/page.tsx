// /legal of a club deployment: the imprint from the club's record, what the site stores (privacy), and the report
// link to the directory (every profile has its own too).
import { clubLocale } from '@/lib/club-site/locale';
import { ExternalLink, Flag } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Part, Rows } from '@/components/club-site/club-parts';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: clubStrings(await clubLocale()).legalTitle } : {};
}

export default async function LegalPage() {
  clubOnly();
  const { site, locale } = await clubPageData();
  const t = clubStrings(locale);
  const imprint = site.view.legal?.imprint;
  const report = new URL('/report', site.config.directoryOrigin);
  report.searchParams.set('site', site.config.id);
  return (
    <PageTransition>
      <main className="page-width max-w-[calc(48rem+2*var(--gutter))] pt-10 md:pt-16">
        <h1 className="mb-10 font-display text-title">{t.legalTitle}</h1>
        <div className="grid gap-12">
          <Part id="imprint" title={t.imprint}>
            {imprint ? (
              <Rows
                rows={[
                  { key: 'name', label: site.name, value: [imprint.name, imprint.legalForm && !imprint.name.includes(imprint.legalForm) ? imprint.legalForm : null].filter(Boolean).join(', ') },
                  imprint.address && { key: 'address', label: t.address, value: imprint.address },
                  imprint.email && {
                    key: 'email',
                    label: locale.startsWith('de') ? 'E-Mail' : 'E-mail',
                    value: (
                      <a href={`mailto:${imprint.email}`} className="underline-offset-4 hover:underline">
                        {imprint.email}
                      </a>
                    ) as ReactNode,
                  },
                  imprint.phone && { key: 'phone', label: t.contact, value: imprint.phone },
                  imprint.register && { key: 'register', label: 'Register', value: imprint.register },
                  imprint.responsible && { key: 'responsible', label: locale.startsWith('de') ? 'Verantwortlich' : 'Responsible', value: imprint.responsible },
                ].filter((r): r is { key: string; label: string; value: ReactNode } => !!r)}
              />
            ) : (
              <p className="text-ui text-muted-foreground">{site.name}</p>
            )}
          </Part>
          <Part id="privacy" title={t.privacy}>
            <p className="max-w-prose text-body text-foreground/85">{t.privacyText}</p>
          </Part>
          <Part id="report" title={t.report}>
            <p className="max-w-prose text-body text-foreground/85">{t.reportLead}</p>
            {/* the report lives on the directory's site: say that it leaves this one */}
            <a href={report.toString()} rel="nofollow noopener" className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-sm text-ui font-semibold underline-offset-4 hover:underline">
              <Flag aria-hidden className="size-4" />
              {t.report}
              <span className="inline-flex items-center gap-1 text-small font-normal text-muted-foreground">
                <ExternalLink aria-hidden className="size-3.5" />
                {t.externalSite}
              </span>
            </a>
          </Part>
        </div>
      </main>
    </PageTransition>
  );
}
