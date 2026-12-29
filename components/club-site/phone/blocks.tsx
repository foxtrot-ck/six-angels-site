/* eslint-disable @next/next/no-img-element -- club art behind the password, as the houses pages */
// The content blocks of her page on a phone: About, Offers, Limits, Visit, House. Each is self-contained and fed by
// her profile (EveningProfile) alone, so both layouts place the same five blocks and neither forks one. A layout may
// give a block its heading (`heading`) or show the heading itself (the sheet's title bar). Server components: the
// question rows are native <details>, one short line each, opening in place.
import Link from 'next/link';
import type { EveningProfile } from '../evening/evening-page';
import type { EveningWords } from '../evening/words';
import type { PhoneWords } from './words';
import c from './phone.module.css';

export interface BlockProps {
  p: EveningProfile;
  w: EveningWords;
  pw: PhoneWords;
  /** show the block's own heading (the layout has no title bar for it) */
  heading?: boolean;
}

export const BLOCK_IDS = ['about', 'offers', 'limits', 'visit', 'house'] as const;
export type BlockId = (typeof BLOCK_IDS)[number];

/** a fact longer than this many characters doesn't fit half the width of a phone */
const WIDE_FACT = 16;

function Heading({ on, children }: { on?: boolean; children: string }) {
  return on ? <h3 className={c.kicker}>{children}</h3> : null;
}

/** her short facts as small pills (the sheet at rest shows four): the languages she speaks by name, then any other
 *  fact short enough for a pill */
export function FactPills({ p, max, label }: { p: EveningProfile; max?: number; label: string }) {
  const languages = p.brief?.languages?.split(' · ').filter(Boolean) ?? [];
  const short = p.facts.map(f => f.v.split(',')[0]!.trim()).filter(v => v.length <= 14 && !/^\d+$/.test(v) && v !== p.brief?.from);
  const pills = [...new Set([...languages, ...short])];
  if (!pills.length) return null;
  return (
    <ul className={c.pills} aria-label={label}>
      {(max ? pills.slice(0, max) : pills).map(v => (
        <li key={v}>{v}</li>
      ))}
    </ul>
  );
}

export function AboutBlock({ p, pw, heading }: BlockProps) {
  return (
    <section className={c.block} data-block="about">
      <Heading on={heading}>{pw.sections.about}</Heading>
      {p.lead && <p className={c.lead}>{p.lead}</p>}
      {/* her facts before her own words: the half-open sheet shows them without a scroll */}
      {p.facts.length > 0 && (
        <dl className={c.factGrid}>
          {p.facts.map(f => (
            // a long value takes the whole row rather than breaking into a narrow column
            <div key={f.k} data-wide={f.v.length > WIDE_FACT ? '' : undefined}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      )}
      {p.intro.map(t => (
        <p key={t} className={c.text}>
          {t}
        </p>
      ))}
      {p.quote && <p className={c.text}>{p.quote}</p>}
      <p className={c.note}>{p.control}</p>
    </section>
  );
}

export function OffersBlock({ p, w, pw, heading }: BlockProps) {
  if (!p.offers.all.length) return null;
  return (
    <section className={c.block} data-block="offers">
      <Heading on={heading}>{w.offers.title}</Heading>
      <ul className={c.tiles}>
        {p.offers.all.map(o => (
          <li key={o.label}>
            <span>{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </li>
        ))}
      </ul>
      <p className={c.note}>{pw.offersNote}</p>
    </section>
  );
}

export function LimitsBlock({ p, w, pw, heading }: BlockProps) {
  return (
    <section className={c.block} data-block="limits">
      <Heading on={heading}>{pw.sections.limits}</Heading>
      <ul className={`${c.rows} ${c.marks}`}>
        {p.limits.condom && <li>{w.limits.condom}</li>}
        {p.limits.not.map(l => (
          <li key={l}>{w.limits.not(l)}</li>
        ))}
        {pw.always.map(a => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <p className={c.note}>{pw.limitsNote}</p>
    </section>
  );
}

export function VisitBlock({ p, pw, heading }: BlockProps) {
  if (!p.questions.length) return null;
  return (
    <section className={c.block} data-block="visit">
      <Heading on={heading}>{pw.sections.visit}</Heading>
      <div className={c.questions}>
        {p.questions.map((q, i) => (
          <details key={q.title}>
            <summary>
              <span>
                {q.title}
                {pw.questionShort[i] && <small>{pw.questionShort[i]}</small>}
              </span>
              <svg className={c.chev} viewBox="0 0 24 24" aria-hidden>
                <path d="m9.5 6 6 6-6 6" />
              </svg>
            </summary>
            <p>{q.body}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function HouseBlock({ p, w, pw, heading }: BlockProps) {
  return (
    <section className={c.block} data-block="house">
      <Heading on={heading}>{p.house ? w.house(p.house.town) : pw.sections.house}</Heading>
      <p className={c.lead}>{w.houseText}</p>
      {p.rooms.length > 0 && (
        <ul className={c.rooms}>
          {p.rooms.slice(0, 3).map(r => (
            <li key={r.src}>
              <img src={r.src} alt={r.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      )}
      {p.week.length > 0 && (
        <dl className={c.facts}>
          <div>
            <dt>{w.week}</dt>
            <dd>
              <ul className={c.days}>
                {p.week.map(d => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      )}
      {p.house && (
        <Link href={p.house.href} className={c.textLink}>
          {w.houseLink}
        </Link>
      )}
      {p.notice && <p className={c.note}>{p.notice}</p>}
    </section>
  );
}

export const BLOCKS: Record<BlockId, (props: BlockProps) => React.JSX.Element | null> = {
  about: AboutBlock,
  offers: OffersBlock,
  limits: LimitsBlock,
  visit: VisitBlock,
  house: HouseBlock,
};
