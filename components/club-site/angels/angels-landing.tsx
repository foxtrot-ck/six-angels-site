// 6 Angels' home ("/"), on the phone and the desktop: the hero and nothing else, one screen tall, no scroll and no footer
// (Matthew, 2026-12-24). One picture (HERO_LAYERS in clubs/six-angels/houses.ts: the women on the stage, a wide one and a
// tall one) in layers: a curtain that opens as the page loads, the cloth at the back, the headline, the floor with the seats,
// the women (Matthew, 2027-01-02; stage.tsx). The type stands over the curtain at the top, clear of them (Matthew, 2026-12-30): one line, whose
// last sentence is a neon sign (neon-sign.tsx), one word that opens the women's page on those in today, and Glow's short "Hi, ich bin Glow" where Glow can answer. Nothing
// here writes to the club: nobody does that first (Matthew, 2026-12-30). The venues, how a visit works and the prices have
// their own pages, in the bar and the menu.
import Link from 'next/link';
import { HERO_LAYERS } from '@/clubs/six-angels/houses';
import { glowWords } from '@/clubs/six-angels/glow-words';
import { glowLinks } from '@/lib/club-site/glow-link';
import { clubWords } from '@/lib/club-site/wording';
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import { cn } from '@/lib/utils';
import { GlowOrb } from './glow-orb';
import { NeonSign } from './neon-sign';
import { Stage } from './stage';
import a from './app.module.css';
import l from './landing.module.css';

/** the black under the picture (landing.module.css): on a phone the browser's bars take it in both schemes */
const HERO_GROUND = '#0b0a09';

/** one layer of the picture; they share size and place, so together they are the picture */
function Layer({ name, className }: { name: keyof typeof HERO_LAYERS; className?: string }) {
  const { src, srcSet, tallSrcSet } = HERO_LAYERS[name];
  return (
    <picture>
      {/* the same shape as in landing.module.css: an upright screen takes the tall picture */}
      <source media="(max-aspect-ratio: 4/5)" srcSet={tallSrcSet} sizes="max(100vw, 57vh)" />
      <img src={src} srcSet={srcSet} sizes="max(100vw, 143vh)" alt="" className={className} fetchPriority="high" decoding="sync" />
    </picture>
  );
}

export async function AngelsLanding({ data }: ClubHomeProps) {
  const { locale } = data;
  const L = (await clubWords(locale)).landing;
  const sentences = L.line.split(/(?<=[.!?]) /);

  return (
    <main className={cn(a.app, l.landing)} data-one-screen="" data-screen-frame="" data-phone-bars={HERO_GROUND}>
      <Stage className={l.hero} openClassName={l.opened} lastClassName={l.line}>
        <div className={cn(l.heroPhoto, l.back)} aria-hidden>
          <Layer name="curtain" className={l.curtain} />
        </div>
        <div className={l.heroText}>
          {/* a sentence to a line, the last of several in neon; the club's name is in the bar */}
          <h1 className={l.line}>
            {sentences.map((sentence, i) => (
              <span key={i}>{i && i === sentences.length - 1 ? <NeonSign text={sentence} /> : sentence} </span>
            ))}
          </h1>
          <div className={l.heroCtas}>
            <Link href="/women?in=today" className={cn(l.btnWhite, a.press)}>
              {L.whoToday}
            </Link>
            {glowLinks().map(({ href }) => (
              <Link key={href} href={href} className={cn(l.btnGlass, l.btnGlow, a.press)}>
                <GlowOrb thinking={false} className={l.orb} />
                {glowWords(locale).hi}
              </Link>
            ))}
          </div>
        </div>
        <div className={cn(l.heroPhoto, l.front)} aria-hidden>
          <Layer name="floor" className={l.floor} />
          <Layer name="women" className={l.women} />
        </div>
        {/* the curtain in front, closed until the page is free to be looked at: the same cloth, in two halves */}
        <div className={cn(l.heroPhoto, l.opening)} aria-hidden>
          <div className={l.half}>
            <Layer name="curtain" />
          </div>
          <div className={l.half}>
            <Layer name="curtain" />
          </div>
        </div>
      </Stage>
    </main>
  );
}
