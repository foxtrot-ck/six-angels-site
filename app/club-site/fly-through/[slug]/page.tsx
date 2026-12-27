// /fly-through/<slug> of the harmless twin (twin/route.ts): her page as a flight, a try-out opened from /fly-through
// (Matthew, 2026-12-26; components/club-site/angels/fly-profile.tsx). What it shows is what her page shows
// (evening/from-club.ts). The real site answers 404. To have it there
// as her page: a rule in lib/club-site/routes.ts, and `flights` true on the women page (app/club-site/girls/page.tsx).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { clubWords, herWords } from '@/lib/club-site/wording';
import { FlyProfile } from '@/components/club-site/angels/fly-profile';
import { flyPictures, flyScenes, flyTexts } from '@/components/club-site/angels/fly-profile-data';
import { deskLooks, eveningFromClub } from '@/components/club-site/evening/from-club';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';
import { clubListLabels } from '@/lib/club-site/profile-labels';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isClubMode()) return {};
  const { slug } = await params;
  return { title: (await clubPageData()).girls.find(g => g.profile.slug === slug)?.profile.name ?? 'Not found' };
}

export default async function FlyProfilePage({ params }: Props) {
  clubOnly();
  const { slug } = await params;
  const data = await clubPageData();
  const girl = data.girls.find(g => g.profile.slug === slug);
  if (!girl) notFound();
  const w = await herWords(data.locale);
  const words = await clubWords(data.locale);
  const p = eveningFromClub(data, girl, w);
  // never a placeholder silhouette: without a cut-out she opens with her first photo
  const [opener, ...looks] = (deskLooks(data, girl, w) ?? p.looks).filter(l => l.src);
  const still = opener ? undefined : p.photos.find(x => !x.video);
  const { name, age, house, status, write, call, endLine, control } = p;
  const others = p.others.map(o => ({ ...o, href: o.href.replace(/^\/women\//, '/fly-through/') }));
  return (
    <PageTransition>
      <FlyProfile
        key={slug}
        id={girl.profile.profileId}
        p={{ name, age, house, status, write, call, endLine, control, others }}
        scenes={flyScenes(flyTexts(p, w, words.app.facts), flyPictures(p.photos.filter(x => x !== still), looks))}
        opener={opener && { src: opener.src, aiLabel: opener.aiLabel }}
        openerPhoto={still && { src: still.src, aiLabel: still.aiLabel }}
        example={girl.profile.example ? clubListLabels(data.locale).exampleProfile : undefined}
        words={{ back: w.back, prev: words.stage.prev, next: words.stage.next, write: w.write(name), call: w.call, others: w.others }}
      />
    </PageTransition>
  );
}
