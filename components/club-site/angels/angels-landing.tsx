// 6 Angels' home ("/"), on the phone and the desktop: the hero and nothing else, one screen tall, no scroll and no footer
// (Matthew, 2026-12-24). One picture (HERO_PHOTO in clubs/six-angels/houses.ts: the women on the stage, a wide one and a
// tall one, moving slowly). The type stands over the curtain at the top, clear of them (Matthew, 2026-12-30): one line, "Wer ist heute da", which opens the women's page on those in today, "Schreiben", and Glow's
// "Sag mir, was du suchst" where Glow can answer. The venues, how
// a visit works and the prices have their own pages, in the bar and the menu.
import Link from 'next/link';
import { HERO_PHOTO } from '@/clubs/six-angels/houses';
import { glowWords } from '@/clubs/six-angels/glow-words';
import { glowLinks } from '@/lib/club-site/glow-link';
import { clubWords } from '@/lib/club-site/wording';
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import { cn } from '@/lib/utils';
import { MessageButton } from '../message-button';
import { clubContactOf } from './app-data';
import { GlowOrb } from './glow-orb';
import a from './app.module.css';
import l from './landing.module.css';

export async function AngelsLanding({ data }: ClubHomeProps) {
  const { site, locale } = data;
  const L = (await clubWords(locale)).landing;
  const contact = clubContactOf(site.config);

  return (
    <main className={cn(a.app, l.landing)} data-one-screen="" data-screen-frame="">
      <div className={l.hero} data-dark="">
        <div className={l.heroPhoto} aria-hidden>
          <picture>
            {/* the same shape as in landing.module.css: an upright screen takes the tall picture */}
            <source media="(max-aspect-ratio: 4/5)" srcSet={HERO_PHOTO.tallSrcSet} sizes="max(100vw, 57vh)" />
            <img src={HERO_PHOTO.src} srcSet={HERO_PHOTO.srcSet} sizes="max(100vw, 143vh)" alt="" fetchPriority="high" decoding="async" />
          </picture>
        </div>
        <div className={l.heroText}>
          {/* a sentence to a line; the club's name is in the bar */}
          <h1 className={l.line}>
            {L.line.split(/(?<=[.!?]) /).map((sentence, i) => (
              <span key={i}>{sentence} </span>
            ))}
          </h1>
          <div className={l.heroCtas}>
            <Link href="/women?in=today" className={cn(l.btnWhite, a.press)}>
              {L.whoToday}
            </Link>
            {contact && (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={contact.phone} className={cn(l.btnGlass, a.press)}>
                {L.write}
              </MessageButton>
            )}
            {glowLinks().map(({ href }) => (
              <Link key={href} href={href} className={cn(l.btnGlass, l.btnGlow, a.press)}>
                <GlowOrb thinking={false} className={l.orb} />
                {glowWords(locale).title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
