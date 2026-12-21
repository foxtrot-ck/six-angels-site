// Today's pieces (6 Angels): the row of face capsules for who is in today, and the big photo card (her name heavy on
// the photo, her roster line and house as chips, one white pill). The phone's Today tab is the landing now
// (angels-landing.tsx), which uses them at every width.
import Link from 'next/link';
import { ViewTransition } from 'react';
import { monogramOf } from '@/lib/club-site/profile-adapter';
import { mediaSrcSet } from '@/lib/club-site/sizes';
import { cn } from '@/lib/utils';
import { faceSrc, type AppGirl } from './app-data';
import { FadeImg } from './fade-img';
import a from './app.module.css';

export function TodayFaces({ girls, label, className }: { girls: AppGirl[]; label: string; className?: string }) {
  return (
    <nav aria-label={label}>
      <ul className={cn(a.faces, className)}>
        {girls.map(g => (
          <li key={g.id}>
            <Link href={`/girls/${g.slug}`} className={cn(a.face, a.press)}>
              <span className={a.faceImg}>
                {g.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos")
                  <img src={faceSrc(g.photo.url)} alt="" loading="lazy" decoding="async" />
                ) : (
                  // no photo: her typographic monogram (the pitch image treatment)
                  <span data-testid="profile-monogram" style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', fontWeight: 600, opacity: 0.6 }} aria-hidden>
                    {monogramOf(g.name)}
                  </span>
                )}
                {g.live && <span className={a.live} aria-hidden />}
              </span>
              <span className={a.faceText}>
                <span className={a.faceName}>{g.name}</span>
                {g.when && <span className={a.faceWhen}>{g.when}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function FeedCard({ g, eager = false, openLabel, exampleLabel, aiLabel, houseTbcLabel, sizes = '100vw' }: { g: AppGirl; eager?: boolean; openLabel: string; exampleLabel: string | null; aiLabel: string; /** her house chip while the club has not confirmed it ("House to be confirmed") */ houseTbcLabel?: string; sizes?: string }) {
  return (
    <Link href={`/girls/${g.slug}`} className={cn(a.card, a.press)}>
      {g.photo ? (
        <ViewTransition name={`her-${g.id}`} share="morph" default="none">
          <span className={a.cardPhoto}>
            <FadeImg src={g.photo.url} srcSet={mediaSrcSet(g.photo.url, g.photo.width)} sizes={sizes} alt={g.photo.alt} eager={eager} />
          </span>
        </ViewTransition>
      ) : (
        // no photo: her typographic monogram holds the card (the pitch image treatment), never a substituted picture
        <span className={a.cardPhoto} data-testid="profile-monogram" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 'clamp(3rem, 14vw, 5rem)', fontWeight: 600, letterSpacing: '0.08em', opacity: 0.35 }} aria-hidden>
            {monogramOf(g.name)}
          </span>
        </span>
      )}
      <span className={a.cardTop}>
        {g.when && (
          <span className={a.chip}>
            {g.live && <span className={a.live} aria-hidden />}
            {g.when}
          </span>
        )}
        {g.house ? <span className={a.chip}>{g.house.town}</span> : houseTbcLabel ? <span className={a.chip}>{houseTbcLabel}</span> : null}
      </span>
      <span className={a.cardBody}>
        {/* the required notes, small and in one place */}
        {(exampleLabel || g.photo?.ai) && <span className={cn(a.mono, a.tallNote)}>{[exampleLabel, g.photo?.ai ? aiLabel : null].filter(Boolean).join(' · ')}</span>}
        <span className={a.cardName}>
          {g.name}
          {g.age ? <small>{g.age}</small> : null}
        </span>
        {g.headline && <span className={a.cardLine}>{g.headline}</span>}
        <span className={a.white} aria-hidden>
          {openLabel}
        </span>
      </span>
    </Link>
  );
}
