// 6 Angels' building blocks, ported from the rekki.com rebuild (components/shared: Button, ButtonXL, CtaBand, StatCard,
// FeatureDescription, BulletPricing, Faq) without Framer's variant machinery: one responsive tree on rekki's
// breakpoints, styles in angels.module.css. Server components; the FAQ opens with <details>, no script.
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { monogramOf, type ClubProfile } from '@/lib/club-site/profile-adapter';
import { mediaSrcSet } from '@/lib/club-site/sizes';
import { MessageButton } from '../message-button';
import { Counter } from './motion';
import s from './angels.module.css';

export { s as angels };

export function Pill({ href, children, size = 'm', tone = 'blue', fill = false, external = false, className }: { href: string; children: ReactNode; size?: 's' | 'm' | 'l'; tone?: 'blue' | 'white' | 'ghost'; fill?: boolean; external?: boolean; className?: string }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(s.pill, size === 'l' && s.pillL, size === 's' && s.pillS, tone === 'white' && s.pillWhite, tone === 'ghost' && s.pillGhost, fill && s.pillFill, className)}
    >
      {children}
    </a>
  );
}

/** a headline whose words rise one after the other on load (CSS only); the text stays one string for readers */
export function Words({ text, className, as: Tag = 'h1' }: { text: string; className?: string; as?: 'h1' | 'h2' }) {
  return (
    <Tag className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden>
          <span className={s.wordMask}>
            <span className={s.word} style={{ animationDelay: `${120 + i * 70}ms` }}>
              {word}
            </span>
          </span>{' '}
        </span>
      ))}
    </Tag>
  );
}

/** the message button in the pill look: the club's own chat (a sheet for now), never a third-party link */
export function Msg({ locale, phone, context, to = 'club', size = 'm', tone = 'blue', fill = false, className, children }: { locale: string; phone?: string | null; context?: string; to?: 'club' | 'her'; size?: 's' | 'm' | 'l'; tone?: 'blue' | 'white' | 'ghost'; fill?: boolean; className?: string; children?: ReactNode }) {
  return (
    // TODO(chat): the club's private chat opens here
    <MessageButton locale={locale} phone={phone} context={context} to={to} className={cn(s.pill, size === 'l' && s.pillL, size === 's' && s.pillS, tone === 'white' && s.pillWhite, tone === 'ghost' && s.pillGhost, fill && s.pillFill, className)}>
      {children}
    </MessageButton>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: 'blue' | 'white' }) {
  return <span className={cn(s.tag, tone === 'blue' && s.tagBlue, tone === 'white' && s.tagWhite)}>{children}</span>;
}

/** StatCard "Icon": a white icon tile, a title and a muted line, on a frosted dark card */
export function Stat({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className={s.stat}>
      <span className={s.statIcon} aria-hidden>
        {icon}
      </span>
      <div className={s.statText}>
        <h3 className={s.title}>{title}</h3>
        <p className={cn(s.small)}>{text}</p>
      </div>
    </div>
  );
}

/** StatCard "Number": a big figure over a short line, a rule on the left */
export function NumberStat({ figure, text }: { figure: string; text: string }) {
  return (
    <div className={s.number}>
      <p className={s.numberFigure}>
        <Counter value={figure} />
      </p>
      <p className={s.small}>{text}</p>
    </div>
  );
}

/** FeatureDescription "L": a title and a muted line under a grey hairline, ink on the white card */
export function Desc({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className={s.desc}>
      <p className={cn(s.title, s.descTitle)}>{title}</p>
      {sub ? <div className={cn(s.body, s.descSub)}>{sub}</div> : null}
    </div>
  );
}

function Check({ tone = 'blue' }: { tone?: 'blue' | 'grey' }) {
  return (
    <svg viewBox="0 0 32 32" className={cn(s.check, tone === 'blue' ? s.checkBlue : s.checkGrey)} aria-hidden>
      <circle cx="16" cy="16" r="16" fill="currentColor" />
      <path d="M9.5 16.5l4.2 4.2 8.8-9.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** BulletPricing: a check, a title with an optional subtitle, and an optional price on the right */
export function Bullets({ items }: { items: { key: string; title: string; sub?: string; price?: string; off?: boolean }[] }) {
  return (
    <ul className={s.bullets}>
      {items.map(i => (
        <li key={i.key} className={s.bullet}>
          <Check tone={i.off ? 'grey' : 'blue'} />
          <div className={s.bulletText}>
            <p className={s.title}>{i.title}</p>
            {i.sub && <p className={s.small}>{i.sub}</p>}
          </div>
          {i.price && <p className={cn(s.title, s.bulletPrice)}>{i.price}</p>}
        </li>
      ))}
    </ul>
  );
}

/** rekki's category colours: green, blue, purple, orange, brown */
const DOTS = ['#18936f', '#2b8eff', '#6146af', '#f35b05', '#a97e54'];

/** Faq: rows of a coloured dot, a mono category and the question; the answer opens under it */
export function Faq({ items }: { items: { key: string; category: string; colour?: number; q: string; a: string[] }[] }) {
  return (
    <div className={s.faq}>
      {items.map(i => (
        <details key={i.key} className={s.faqItem}>
          <summary>
            <span className={s.faqCat}>
              <span className={s.faqDot} style={{ background: DOTS[(i.colour ?? 0) % DOTS.length] }} aria-hidden />
              <span className={s.monoSm}>{i.category}</span>
            </span>
            <span className={cn(s.monoSm, s.faqQ)}>{i.q}</span>
          </summary>
          <div className={s.faqA}>
            <div>
              {i.a.map(p => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

/** CtaBand: a big centred line, a muted one, and ButtonXL (giant blue pill with an arrow) */
export function CtaBand({ title, sub, label, action, secondary }: { title: string; sub?: string; label: string; action: (className: string, content: ReactNode) => ReactNode; secondary?: ReactNode }) {
  return (
    <section className={s.cta}>
      <h2 className={s.h3}>{title}</h2>
      {sub && <p className={s.small}>{sub}</p>}
      {action(
        s.ctaXL ?? '',
        <>
          {label}
          <ArrowRight aria-hidden strokeWidth={2.5} />
        </>,
      )}
      {secondary ? <div className={s.ctaRow}>{secondary}</div> : null}
    </section>
  );
}

/** the photos a card or her page may show: her gallery, cover first */
export function photosOf(profile: ClubProfile) {
  return profile.view.media?.items.filter(m => m.kind === 'photo') ?? [];
}

/** one photo with its set widths (lib/club-site/sizes.ts) */
export function Photo({ m, sizes, eager = false }: { m: { url: string; width?: number; alt: string }; sizes: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos")
  return <img src={m.url} srcSet={mediaSrcSet(m.url, m.width)} sizes={sizes} alt={m.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/** rekki's half-on, half-off picture: a row of portrait cards that hangs over the hero's lower edge, so the next band
 *  (the light one) runs under them. The cards link to her page; the centre one leads. Needs `.light` right after the hero.
 *  A photoless profile keeps her card with her typographic monogram (the pitch image treatment) — the Fan never
 *  drops her for having no photo. */
export function Fan({ girls, example, exampleLabel, aiLabel }: { girls: { profile: ClubProfile }[]; example: boolean; exampleLabel: string; aiLabel: string }) {
  const cards = girls.map(g => ({ g, photo: photosOf(g.profile)[0] })).slice(0, 3);
  if (!cards.length) return null;
  // the first sits in the middle, the next two flank it
  const order = cards.length === 3 ? [cards[1]!, cards[0]!, cards[2]!] : cards;
  return (
    <div className={s.fan}>
      {order.map(({ g, photo }) => {
        const lead = g === cards[0]!.g;
        return (
          <Link key={g.profile.profileId} href={`/girls/${g.profile.slug}`} className={cn(s.fanCard, lead && s.fanLead)} aria-label={g.profile.name}>
            {photo ? (
              <Photo m={photo} sizes="(min-width: 860px) 26vw, 44vw" eager />
            ) : (
              <span data-testid="profile-monogram" style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: 'var(--a-dim, rgba(127,127,127,0.18))' }}>
                <span className={s.monoSm} style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', letterSpacing: '0.08em', opacity: 0.55 }} aria-hidden>
                  {monogramOf(g.profile.name)}
                </span>
              </span>
            )}
            <span className={s.pfTags}>
              {example && <Tag tone="white">{exampleLabel}</Tag>}
              {photo?.aiLabel && <Tag>{aiLabel}</Tag>}
            </span>
            <span className={cn(s.monoSm, s.fanName)}>{g.profile.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
