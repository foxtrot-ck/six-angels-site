// Her page as an evening: a prototype of the profile page laid out after Esther's rum product page
// (drinkesther.com/products/esther-rum) and built on vreni-site's her page (components/club-site/frame/pdp.tsx).
// Eight blocks, in the order a visitor asks: who is she and is she in, what is she like, what does she sound like,
// what she does and does not do, where and when, how to reach her, and who else is in.
//
//   1 opening       her words left · her pinned figure in the middle · in today and Write / Call right
//   2 name band     her name across the whole width, behind her
//   3 details       her line, five facts, the offers she chose first (the rest one click away) · three highlight
//                   photos that open the gallery of all of them
//   4 quote         one line in her own voice
//   5 limits        her boundaries in large type, never folded away · the practical questions, folded
//   6 house         where she receives and her week · the house's rooms
//   7 the door      a door slides across in front of her (the rum bottle dropping into its box); Write / Call
//   8 others        two other women in today
//
// From 900px her figure is pinned in the middle column from block 1 to block 7 and her look changes between blocks
// (coat, dress, robe: each woman chooses her looks, one to three, all dressed). On phones she is pinned in the opening
// only, with one change, and the door closes over her once more at the end.
//
// PROTOTYPE: the figures are placeholder silhouettes; the woman is one of 6 Angels' invented example profiles
// (clubs/six-angels/examples.ts, AI-generated photos, labelled). Not wired to the gateway yet.
import Link from 'next/link';
import { EveningStage } from './evening-stage';
import { Highlights, Offers, Questions, type EveningPhoto } from './evening-parts';
import type { LookId } from './silhouettes';
import s from './evening.module.css';

export interface EveningProfile {
  name: string;
  age?: number;
  /** her own words, top left; the last sentence goes to the quote */
  intro: string[];
  lead?: string;
  quote?: string;
  /** the control note: she writes and controls this page */
  control: string;
  status: string;
  /** the closing line over the door */
  endLine: string;
  house?: { town: string; href: string };
  facts: { k: string; v: string }[];
  offers: { picked: { label: string; note?: string }[]; all: { label: string; note?: string }[] };
  limits: { condom: boolean; not: string[] };
  photos: EveningPhoto[];
  picks: number[];
  looks: { id: LookId; name: string }[];
  rooms: EveningPhoto[];
  week: string;
  others: { name: string; href: string; photo?: EveningPhoto; status: string }[];
  write?: string | null;
  call?: string | null;
  questions: { title: string; body: string }[];
  /** what this page is (a prototype note, the example notice) */
  notice: string;
}

function Actions({ p, large = false }: { p: EveningProfile; large?: boolean }) {
  return (
    <div className={s.actions} data-large={large ? '' : undefined}>
      {p.write && (
        <a href={p.write} className={s.primary}>
          Write to {p.name}
        </a>
      )}
      {p.call && (
        <a href={p.call} className={s.secondary}>
          Call
        </a>
      )}
    </div>
  );
}

export function EveningPage({ p }: { p: EveningProfile }) {
  const label = 'Placeholder figure';
  return (
    <main className={s.page}>
      <p className={s.notice}>{p.notice}</p>
      <div className={s.story}>
        {/* her figure, pinned in the middle column for blocks 1–7 (900px and up) */}
        <div className={s.pinLayer} aria-hidden>
          <div className={s.pinCol}>
            <div className={s.stage}>
              <EveningStage looks={p.looks} markers="look-desk" door="door-desk" label={label} />
            </div>
          </div>
        </div>

        {/* 1 · opening */}
        <section className={`${s.block} ${s.opening}`} data-look-desk="0" aria-label={p.name}>
          <div className={s.left}>
            <Link href="/women" className={s.back}>
              ← All the women
            </Link>
            <div className={s.intro}>
              {p.intro.map(t => (
                <p key={t}>{t}</p>
              ))}
              <p className={s.small}>{p.control}</p>
            </div>
          </div>
          {/* phones: her figure pinned in the opening only, coat to dress once */}
          <div className={s.mOpening}>
            <span className={s.mMark} data-look-mob="0" />
            <span className={s.mMark} style={{ top: '45%' }} data-look-mob="1" />
            <div className={s.mStage}>
              <EveningStage looks={p.looks} markers="look-mob" label={label} maxLook={1} />
            </div>
          </div>
          <div className={s.right}>
            <p className={s.status}>
              <span className={s.live} aria-hidden />
              {p.status}
            </p>
            {p.house && (
              <Link href={p.house.href} className={s.chip}>
                House {p.house.town}
              </Link>
            )}
            <Actions p={p} />
          </div>
        </section>

        {/* 2 · her name, behind her */}
        <section className={s.band} aria-hidden>
          <p>
            {p.name}
            {p.age ? <span>{p.age}</span> : null}
          </p>
        </section>
        <h1 className="sr-only">
          {p.name}
          {p.age ? `, ${p.age}` : ''}
        </h1>

        {/* 3 · details: line, facts, offers · highlight photos */}
        <section className={`${s.block} ${s.details}`} data-look-desk="1">
          <div className={s.left}>
            {p.lead && <p className={s.lead}>{p.lead}</p>}
            <dl className={s.facts}>
              {p.facts.map(f => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            <Offers picked={p.offers.picked} all={p.offers.all} labels={{ title: 'What she offers', lead: 'Her whole list, as she set it. Everything is agreed with her before the visit.', show: 'All {n} she offers', hide: 'Fewer' }} />
          </div>
          <div className={s.right}>
            <Highlights photos={p.photos} picks={p.picks} labels={{ open: 'open the gallery', all: 'All {n} photos', close: 'Close', prev: 'Previous photo', next: 'Next photo', gallery: `Photos of ${p.name}` }} />
          </div>
        </section>

        {/* 4 · her line */}
        {p.quote && (
          <section className={`${s.block} ${s.quoteBlock}`}>
            <figure className={s.left}>
              <blockquote className={s.quote}>
                <p>“{p.quote}”</p>
              </blockquote>
            </figure>
            <p className={`${s.right} ${s.quoteWho}`}>{p.name}, in her own words</p>
          </section>
        )}

        {/* 5 · her limits, never folded · the questions, folded */}
        <section className={`${s.block} ${s.limits}`} data-look-desk="1">
          <div className={s.left}>
            <p className={s.kicker}>Her boundaries · set by her, not up for negotiation</p>
            <ul className={s.limitList}>
              {p.limits.condom && <li>Always with a condom</li>}
              {p.limits.not.map(l => (
                <li key={l}>Not: {l}</li>
              ))}
            </ul>
          </div>
          <div className={s.right}>
            <Questions items={p.questions.map(q => ({ title: q.title, body: <p>{q.body}</p> }))} />
          </div>
        </section>

        {/* 6 · where and when · the rooms */}
        <section className={`${s.block} ${s.house}`} data-look-desk="2">
          <div className={s.left}>
            {p.house && <p className={s.kicker}>House {p.house.town}</p>}
            <p className={s.houseText}>She receives in a private flat. The address comes with her confirmation, never online.</p>
            <p className={s.week}>
              <strong>This week</strong> {p.week}
            </p>
            {p.house && (
              <Link href={p.house.href} className={s.textButton}>
                The house →
              </Link>
            )}
          </div>
          <ul className={`${s.right} ${s.rooms}`}>
            {p.rooms.map(r => (
              <li key={r.src}>
                {/* eslint-disable-next-line @next/next/no-img-element -- club art behind the password, as the houses pages */}
                <img src={r.src} alt={r.alt} loading="lazy" decoding="async" className={s.cover} />
              </li>
            ))}
          </ul>
        </section>

        {/* 7 · the door closes in front of her */}
        <section className={`${s.block} ${s.ending}`} data-door-desk="" aria-label={`Reach ${p.name}`}>
          <div className={s.endActions}>
            <p className={s.endLine}>{p.endLine}</p>
            <Actions p={p} large />
          </div>
        </section>
      </div>

      {/* phones: the door once more, over the dress */}
      <section className={s.mEnding} data-door-mob="">
        <div className={s.mStage}>
          <EveningStage looks={p.looks} door="door-mob" label={label} startLook={1} maxLook={1} />
        </div>
        <div className={s.endActions}>
          <p className={s.endLine}>{p.endLine}</p>
          <Actions p={p} large />
        </div>
      </section>

      {/* 8 · two other women in today */}
      {p.others.length > 0 && (
        <section className={s.others} aria-label="Also in today">
          {p.others.map(o => (
            <Link key={o.href} href={o.href} className={s.card}>
              {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
              {o.photo && <img src={o.photo.src} alt="" loading="lazy" decoding="async" className={s.cover} />}
              {o.photo?.aiLabel && <span className={s.ai}>{o.photo.aiLabel}</span>}
              <span className={s.cardLabel}>
                <span className={s.cardName}>{o.name}</span>
                <span className={s.cardChip}>{o.status}</span>
              </span>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
