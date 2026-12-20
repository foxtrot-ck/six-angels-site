// /guide of a club deployment: f-ck.co's guide to sex work (the same facts, words and quizzes as f-ck.co/guide:
// lib/guide/company.ts, content/company-guide.ts), drawn in the club's own theme (components/company/guide, skin
// "club") and named as f-ck.co's. Every club site has it: it needs nothing of the club but its theme and its name.
// A club's own guide, where it has one, stays at /straight-talk.
import type { Metadata } from 'next';
import { CompanyGuidePage } from '@/components/company/guide/guide';
import s from '@/components/company/guide/guide.module.css';
import { PageTransition } from '@/components/site/page-transition';
import { pageLinks } from '@/content/company/links';
import { GUIDES } from '@/content/company/pages';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode, requireClubConfig } from '@/lib/club-site/mode';
import { platformHref, platformLocale, platformWords } from '@/lib/club-site/platform';
import { buildCompanyGuide } from '@/lib/guide/company';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  if (!isClubMode()) return {};
  const meta = GUIDES[platformLocale(await clubLocale())].meta;
  return { title: meta.title, description: meta.description };
}

export default async function ClubGuidePage() {
  clubOnly();
  const locale = await clubLocale();
  const lang = platformLocale(locale);
  const w = platformWords(locale);
  const built = buildCompanyGuide(GUIDES[lang]);
  // the closing links are f-ck.co's own pages: on a club site they lead to f-ck.co
  const guide = { ...built, copy: { ...built.copy, end: { ...built.copy.end, links: built.copy.end.links.map(l => ({ ...l, href: platformHref(l.href) })) } } };
  const [before, after = ''] = w.guideByline.split('{club}');
  return (
    <PageTransition>
      <CompanyGuidePage
        guide={guide}
        skin="club"
        top="main"
        byline={
          <p className={s.byline}>
            <span>
              {before}
              {requireClubConfig().name}
              {after}
            </span>{' '}
            <a href={platformHref(pageLinks(lang).guide)} rel="noopener">
              {w.guideSource} <span aria-hidden>↗</span>
            </a>
          </p>
        }
      />
    </PageTransition>
  );
}
