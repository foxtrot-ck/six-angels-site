// /legal of a club deployment: the imprint from the club's record, what the site stores (privacy), and the report
// link: to the club's own address where its config names one, else to the directory (every profile has its own too).
import { clubLocale } from '@/lib/club-site/locale';
import { Flag } from 'lucide-react';
import type { Metadata } from 'next';
import { Part, Rows } from '@/components/club-site/club-parts';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { ReportDemoButton } from '@/components/club-site/report-demo';
import { clubStrings } from '@/lib/club-site/i18n';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';
import { reportMail } from '@/lib/club-site/report';
import { clubVisitsOn } from '@/lib/club-site/visits';
import { VisitsSwitch } from '@/components/club-site/visits';
import { isSandbox } from '@/lib/realm';
import { angelsWords } from '@/clubs/six-angels/words';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: clubStrings(await clubLocale()).legalTitle } : {};
}

const REPORT = 'inline-flex min-h-11 items-center gap-2 justify-self-start rounded-sm text-ui font-semibold underline-offset-4 hover:underline';

export default async function LegalPage() {
  clubOnly();
  const { site, locale } = await clubPageData();
  const t = clubStrings(locale);
  const imprint: NonNullable<typeof site.view.legal>['imprint'] = site.view.legal?.imprint ?? site.config.operator;
  const report = new URL('/report', site.config.directoryOrigin);
  report.searchParams.set('site', site.config.id);
  const own = site.config.operator?.email;
  return (
    <PageTransition>
      <main className="page-width max-w-[calc(48rem+2*var(--gutter))] pt-10 md:pt-16">
        <h1 className="mb-10 font-display text-title">{t.legalTitle}</h1>
        {/* the pitch notice in the open: the site has no footer, elsewhere it is in the menu (angels/site-menu.tsx) */}
        {(isSandbox() || (site.config.exampleProfiles && site.config.exampleNoticeOnce)) && (
          <p className="mb-10 max-w-prose text-body text-foreground/85" data-testid="pitch-notice">
            {angelsWords(locale).footer.sandbox}
          </p>
        )}
        <div className="grid gap-12">
          <Part id="imprint" title={t.imprint}>
            {imprint ? (
              <Rows
                rows={[
                  { key: 'name', label: site.name, value: [imprint.name, imprint.legalForm && !imprint.name.includes(imprint.legalForm) ? imprint.legalForm : null].filter(Boolean).join(', ') },
                  imprint.address && { key: 'address', label: t.address, value: imprint.address },
                  imprint.email && { key: 'email', label: locale.startsWith('de') ? 'E-Mail' : 'E-mail', value: imprint.email },
                  imprint.phone && { key: 'phone', label: t.contact, value: imprint.phone },
                  imprint.register && { key: 'register', label: 'Register', value: imprint.register },
                  imprint.responsible && { key: 'responsible', label: locale.startsWith('de') ? 'Verantwortlich' : 'Responsible', value: imprint.responsible },
                ].filter((r): r is { key: string; label: string; value: string } => !!r)}
              />
            ) : (
              <p className="text-ui text-muted-foreground">{site.name}</p>
            )}
          </Part>
          <Part id="privacy" title={t.privacy}>
            <p className="max-w-prose text-body text-foreground/85">{t.privacyText}</p>
            <p className="max-w-prose text-body text-foreground/85">{clubVisitsOn() ? t.privacyVisits : t.privacyNoVisits}</p>
            {clubVisitsOn() && <VisitsSwitch off={t.visitsOff} on={t.visitsOn} isOff={t.visitsAreOff} />}
          </Part>
          <Part id="report" title={t.report}>
            <p className="max-w-prose text-body text-foreground/85">{own ? t.reportLeadClub : t.reportLead}</p>
            {site.config.contact.template === 'demo' ? (
              <ReportDemoButton words={{ report: t.report, reportDemoTitle: t.reportDemoTitle, reportDemoText: t.reportDemoText, closeDemo: t.closeDemo }} className={REPORT} />
            ) : (
              <a href={own ? reportMail(own, t.report) : report.toString()} rel="nofollow" className={REPORT}>
                <Flag aria-hidden className="size-4" />
                {t.report}
              </a>
            )}
          </Part>
        </div>
      </main>
    </PageTransition>
  );
}
