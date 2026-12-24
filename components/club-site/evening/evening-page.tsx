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
//   7 the close     her closing line and Write / Call, over her
//   8 encore        a white curtain drops over the whole screen and parts again, quickly, on the women before and
//                   after her, standing; the footer below
//
// From 900px her figure is pinned in the middle column from block 1 to block 7 and her look changes between blocks
// (coat, dress, robe: each woman chooses her looks, one to three, all dressed). On phones she is pinned in the opening
// only, with one change, and the door closes over her once more at the end.
//
// PROTOTYPE: the figures are placeholder silhouettes; the woman is one of 6 Angels' invented example profiles
// (clubs/six-angels/examples.ts, AI-generated photos, labelled). Not wired to the gateway yet.
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { EveningStage } from './evening-stage';
import { Silhouette } from './silhouettes';
import { Backdrop } from './backdrop';
import { ChatLink } from '../chat-link';
import { EncoreCurtain } from './encore-curtain';
import { Highlights, Offers, Questions, type EveningPhoto } from './evening-parts';
import type { StageLook } from './evening-stage';
import type { EveningWords } from './words';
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
  /** false: she is not in today, so no green light beside her status on the stage */
  today?: boolean;
  /** the closing line over the door */
  endLine: string;
  house?: { town: string; href: string };
  facts: { k: string; v: string }[];
  /** the strip that stays on screen: where she's from, her languages (names only) */
  brief?: { from?: string; languages?: string };
  offers: { picked: { label: string; note?: string }[]; all: { label: string; note?: string }[] };
  limits: { condom: boolean; not: string[] };
  photos: EveningPhoto[];
  picks: number[];
  /** her looks, top first: her own layered pictures, or placeholder silhouettes until she has them */
  looks: StageLook[];
  rooms: EveningPhoto[];
  /** her next days (day, hours); empty: to be confirmed */
  week: { day: string; time: string }[];
  /** the women before and after her (two, in that order); figure: her full-length cut-out, if she has one */
  /** ground: her own colour (a CSS colour), which the room at the end takes on around her */
  others: { name: string; href: string; photo?: EveningPhoto; figure?: string; status: string | null; ground?: string }[];
  write?: string | null;
  call?: string | null;
  questions: { title: string; body: string }[];
  /** what this page is (a prototype note, the example notice) */
  notice?: string;
  /** the studio behind her: a full-screen picture of an empty seamless backdrop, separate from her cut-outs; true: the
   *  plain CSS sweep until there is a picture; none: the dark page as before */
  backdrop?: string | true;
  /** the end curtain as simulated cloth instead of the photo halves (?curtain=cloth on /prototype, to compare) */
  clothCurtain?: boolean;
}

export function Actions({ p, w, large = false }: { p: EveningProfile; w: EveningWords; large?: boolean }) {
  return (
    <div className={s.actions} data-large={large ? '' : undefined}>
      {p.write && (
        <ChatLink href={p.write} className={s.primary}>
          {w.write(p.name)}
        </ChatLink>
      )}
      {p.call && (
        <a href={p.call} className={s.secondary}>
          {w.call}
        </a>
      )}
    </div>
  );
}

/** her card that never moves: pinned under the top bar from the end of the opening to the door */
function Dock({ p, w }: { p: EveningProfile; w: EveningWords }) {
  const bits = [p.brief?.from, p.house ? w.house(p.house.town) : null, p.brief?.languages].filter(Boolean);
  return (
    <aside className={s.dock} aria-label={p.name}>
      <p className={s.dockName}>
        {p.name}
        {p.age ? <span>{p.age}</span> : null}
      </p>
      {bits.length > 0 && <p className={s.dockFacts}>{bits.join('  ·  ')}</p>}
      <Actions p={p} w={w} />
    </aside>
  );
}

/** 8 · the women before and after her, standing; shared with the scrubbed version (evening-scrub.tsx) */
export function Encore({ p, w, ring }: { p: EveningProfile; w: EveningWords; ring?: boolean }) {
  if (!p.others.length) return null;
  // ring (the scrubbed version): their names on a big ring behind them, which the wheel keeps turning once the page has
  // nowhere further to go (after the end badge on garcy.studio/approach)
  const names = p.others.map(o => o.name.toUpperCase()).join(' · ');
  // Mantle: each woman stands on a wash of her own colour, and the room takes hers when she is pointed at
  const [before, after] = p.others;
  const grounds = before?.ground || after?.ground ? ({ '--prev': before?.ground ?? 'transparent', '--next': after?.ground ?? before?.ground } as CSSProperties) : undefined;
  // repeated until it goes round the ring at an even, tight spacing
  const loop = Array.from({ length: Math.max(2, Math.ceil(44 / (names.length + 3))) }, () => names).join(' · ') + ' · ';
  return (
    <section className={s.encore} aria-label={w.others} data-encore="" data-mantle={grounds ? '' : undefined} style={grounds}>
      {ring && (
        <div className={s.encoreRing} aria-hidden>
          <svg viewBox="0 0 200 200" data-ring="">
            <path id="encore-ring" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" fill="none" />
            <text>
              <textPath href="#encore-ring" textLength="526" lengthAdjust="spacing">
                {loop}
              </textPath>
            </text>
          </svg>
        </div>
      )}
      {p.others.map((o, i) => (
        <Link key={o.href} href={o.href} className={s.encoreWoman} data-side={i === 0 ? 'prev' : 'next'}>
          <span className={s.encoreFigure}>
            {/* eslint-disable-next-line @next/next/no-img-element -- club art, as above */}
            {o.figure ? <img src={o.figure} alt="" loading="lazy" decoding="async" className={s.lookImg} /> : <Silhouette look="dress" />}
          </span>
          <span className={s.encoreName}>
            {i === 0 ? '← ' : ''}
            {o.name}
            {i === 1 ? ' →' : ''}
          </span>
          {o.status && <span className={s.cardChip}>{o.status}</span>}
        </Link>
      ))}
    </section>
  );
}

export function EveningPage({ p, w, back = '/women' }: { p: EveningProfile; w: EveningWords; back?: string }) {
  const label = p.looks.some(l => l.src) ? '' : w.figure;
  return (
    <main className={s.page} data-backdrop={p.backdrop ? '' : undefined}>
      {p.notice && <p className={s.notice}>{p.notice}</p>}
      <Dock p={p} w={w} />
      <div className={s.story}>
        {/* the studio behind her, held still for blocks 1–7 (900px and up) */}
        {p.backdrop && (
          <div className={s.backdropLayer} aria-hidden>
            <Backdrop src={p.backdrop} />
          </div>
        )}
        {/* her figure, pinned in the middle column for blocks 1–7 (900px and up) */}
        <div className={s.pinLayer} aria-hidden>
          <div className={s.pinCol}>
            <div className={s.stage}>
              <EveningStage looks={p.looks} markers="look-desk" label={label} />
            </div>
          </div>
        </div>

        {/* 1 · opening */}
        <section className={`${s.block} ${s.opening}`} data-look-desk="0" aria-label={p.name}>
          <div className={s.left}>
            <Link href={back} className={s.back}>
              {w.back}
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
                {w.house(p.house.town)}
              </Link>
            )}
            <Actions p={p} w={w} />
          </div>
        </section>

        {/* 2 · her name, behind her */}
        <section className={s.band} aria-hidden style={{ ['--chars' as string]: Math.max(4, p.name.length + (p.age ? 1.2 : 0)) }}>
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
            <Offers picked={p.offers.picked} all={p.offers.all} labels={w.offers} />
          </div>
          <div className={s.right}>
            <Highlights photos={p.photos} picks={p.picks} labels={{ ...w.photos, gallery: w.photos.gallery(p.name) }} />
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
            <p className={`${s.right} ${s.quoteWho}`}>{w.ownWords(p.name)}</p>
          </section>
        )}

        {/* 5 · her limits, never folded · the questions, folded */}
        <section className={`${s.block} ${s.limits}`} data-look-desk="1">
          <div className={s.left}>
            <p className={s.kicker}>{w.limits.title}</p>
            <ul className={s.limitList}>
              {p.limits.condom && <li>{w.limits.condom}</li>}
              {p.limits.not.map(l => (
                <li key={l}>{w.limits.not(l)}</li>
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
            {p.house && <p className={s.kicker}>{w.house(p.house.town)}</p>}
            <p className={s.houseText}>{w.houseText}</p>
            <div className={s.week}>
              <strong>{w.week}</strong>
              {p.week.length ? (
                <ul>
                  {p.week.map(d => (
                    <li key={d.day}>
                      <span>{d.day}</span>
                      <span>{d.time}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span> {w.noWeek}</span>
              )}
            </div>
            {p.house && (
              <Link href={p.house.href} className={s.textButton}>
                {w.houseLink}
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
        <section className={`${s.block} ${s.ending}`} data-door-desk="" aria-label={w.reach(p.name)}>
          <div className={s.endActions}>
            <p className={s.endLine}>{p.endLine}</p>
            <Actions p={p} w={w} large />
          </div>
        </section>
      </div>

      {/* phones: the door once more, over the dress */}
      <section className={s.mEnding} data-door-mob="">
        <div className={s.mStage}>
          <EveningStage looks={p.looks} label={label} startLook={1} maxLook={1} />
        </div>
        <div className={s.endActions}>
          <p className={s.endLine}>{p.endLine}</p>
          <Actions p={p} w={w} large />
        </div>
      </section>

      {/* 8 · the curtain rises again on the women before and after her, standing there; the footer follows */}
      <Encore p={p} w={w} />
      {p.others.length > 0 && <EncoreCurtain target="encore" top="--top" mark={p.others.map(o => o.name).join('  ·  ')} cloth={p.clothCurtain} />}
    </main>
  );
}
