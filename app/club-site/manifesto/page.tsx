// /manifesto of a club deployment: the club's manifesto (clubs/<id>/manifesto.ts) as big text, a plain, still page
// (manifesto.module.css): each beat a paragraph of well-spaced lines under its number, the punchline set apart by
// space. A club without a manifesto has no such page. A club with campaign pictures (clubs/art.ts) has
// black-and-white pictures between some beats. The scroll-told version, the red punchlines and panel and the balloons
// were taken out for calm (the owner's directory standard).
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { CLUB_ART, artAlt, artSrc, artSrcSet } from '@/clubs/art';
import { CLUB_GUIDES } from '@/clubs/guides';
import { CLUB_MANIFESTOS } from '@/clubs/manifestos';
import { PageTransition } from '@/components/site/page-transition';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';
import { manifestoWords } from '@/lib/club-site/manifesto';
import { clubSiteId, isClubMode } from '@/lib/club-site/mode';
import { cn } from '@/lib/utils';
import s from './manifesto.module.css';

export const dynamic = 'force-dynamic';

const manifesto = () => CLUB_MANIFESTOS[clubSiteId() ?? ''];

export async function generateMetadata(): Promise<Metadata> {
  const m = isClubMode() ? manifesto() : undefined;
  return m ? { title: manifestoWords(m, await clubLocale()).title } : {};
}

export default async function ManifestoPage() {
  clubOnly();
  const m = manifesto();
  if (!m) notFound();
  const locale = await clubLocale();
  const words = manifestoWords(m, locale);
  const club = clubSiteId() ?? '';
  const guide = Boolean(CLUB_GUIDES[club]);
  const art = CLUB_ART[club]?.manifesto ?? [];
  const total = words.beats.length;
  const no = (n: number) => String(n).padStart(2, '0');
  const de = locale.startsWith('de');
  return (
    <PageTransition>
      <main className={s.page}>
        <h1 className={s.kicker}>{words.kicker}</h1>
        <div className={s.beats}>
          {words.beats.map((beat, i) => [
            <section key={i} className={s.beat}>
              <p className={s.line}>
                <span className={s.no} aria-hidden>
                  Nº {no(i + 1)} / {no(total)}
                </span>
                {beat.map((sentence, n) => (
                  <span key={n} className={cn(s.sentence, n > 0 && n === beat.length - 1 && s.punch)} style={{ '--s': n, '--of': beat.length } as CSSProperties}>
                    <span>{sentence}</span>{' '}
                  </span>
                ))}
              </p>
            </section>,
            ...art
              .filter(p => p.after === i)
              .map(p => (
                <figure key={`art-${p.name}`} className={cn(s.interlude, p.ratio > 1 && s.wide)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the club's own resized files; the image optimizer is closed in club mode */}
                  <img src={artSrc(club, p, p.widths[1] ?? p.widths[0] ?? 800)} srcSet={artSrcSet(club, p)} sizes={p.ratio > 1 ? '100vw' : '(min-width: 768px) 60vw, 100vw'} alt={artAlt(p, locale)} loading="lazy" decoding="async" style={{ objectPosition: p.focus, '--ratio': p.ratio } as CSSProperties} />
                  <figcaption className={s.caption}>{de ? 'Generiertes Bild' : 'Generated image'}</figcaption>
                </figure>
              )),
          ])}
        </div>
        <nav className={s.end} aria-label={words.title}>
          <Link href="/" className={s.out}>
            {words.end.girls}
          </Link>
          <Link href="/club" className={s.out}>
            {words.end.club}
          </Link>
          {guide && (
            <Link href="/straight-talk" className={s.out}>
              {clubStrings(locale).panelGuide}
            </Link>
          )}
        </nav>
      </main>
    </PageTransition>
  );
}
