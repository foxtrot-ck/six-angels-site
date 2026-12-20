// /straight-talk of a club deployment: the club's guide to sex work (clubs/<id>/guide.ts; the page itself is
// components/guide, shared with the directory). Quiz cards, a flag sorter, the law per country, safer sex, manners,
// what to do when something is off and who to call, every fact with its source. A club without a guide has no such
// page.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CLUB_GUIDES } from '@/clubs/guides';
import { GuidePage } from '@/components/guide/guide-page';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';
import { clubSiteId, isClubMode, requireClubConfig } from '@/lib/club-site/mode';
import { said } from '@/lib/guide/types';

export const dynamic = 'force-dynamic';

const guide = () => CLUB_GUIDES[clubSiteId() ?? ''];

export async function generateMetadata(): Promise<Metadata> {
  const g = isClubMode() ? guide() : undefined;
  if (!g) return {};
  const locale = await clubLocale();
  return { title: said(g.title, locale), description: said(g.description, locale) };
}

export default async function StraightTalkPage() {
  clubOnly();
  const g = guide();
  if (!g) notFound();
  const locale = await clubLocale();
  const t = clubStrings(locale);
  const config = requireClubConfig();
  return (
    <PageTransition>
      <main>
        <GuidePage
          guide={g}
          locale={locale}
          chrome={config.chrome === 'panels' ? 'panel' : 'bar'}
          links={[
            { href: '/', label: t.navGirls },
            { href: '/club', label: t.navClub },
            { href: '/manifesto', label: t.panelManifesto },
          ]}
        />
      </main>
    </PageTransition>
  );
}
