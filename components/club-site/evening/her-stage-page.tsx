// Her page as a stage (desktop, from 900px): she stands in the middle and four whole pages are set around her, one at a
// time, with a row of tabs under her feet (her-stage.tsx). Below 900px it is the scrolling page as before
// (evening-page.tsx), untouched.
//
//   Vera (her cover)   her name huge behind her · left: her line in her own words · right: in today, Write / Call   coat
//   Photos             a tall print on each side of her, the rest small, any of them opens the gallery            dress
//   About              left: her line and her facts · right: what she offers and her boundaries                   dress
//   Visit              left: where she receives, her days, the rooms · right: Write / Call and the questions      robe
//   More women         the white curtain falls and parts on the women before and after her
//
// Two faces do the talking: everything SHE says is set in the serif italic, everything the house says in the grotesk,
// and small grey type only ever labels; nothing is set in capitals. Her words therefore read as hers on every page without a caption.
/* eslint-disable @next/next/no-img-element -- club art behind the password, as the houses pages */
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/instrument-serif/latin-ext-400.css';
import '@fontsource/instrument-serif/latin-ext-400-italic.css';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Actions, EveningPage, type EveningProfile } from './evening-page';
import { HerStage, type StagePage } from './her-stage';
import { Answers, OfferList, PhotoPage } from './her-stage-parts';
import type { EveningWords } from './words';
import s from './evening.module.css';
import sc from './scrub.module.css';
import c from './her-stage.module.css';

export function HerStagePage({ p, w, back = '/women', phone }: { p: EveningProfile; w: EveningWords; back?: string; /** her page below 900px (components/club-site/phone); none: the scrolling page as before */ phone?: ReactNode }) {
  const label = p.looks.some(l => l.src) ? '' : w.figure;
  const last = p.looks.length - 1;
  // with more than three looks every page has one of its own; with three, Photos and About share the second
  const dress = Math.min(1, last);
  const about = last > 2 ? 2 : dress;
  const robe = Math.min(last > 2 ? 3 : 2, last);
  const bits = [p.brief?.from, p.brief?.languages].filter(Boolean);
  const gallery = { ...w.photos, gallery: w.photos.gallery(p.name) };
  const first = p.picks[0] ?? 0;
  const second = p.picks[1] ?? 1;
  // the two tall prints first, so the small ones are "every other photo"
  const photos = [p.photos[first], p.photos[second], ...p.photos.filter((_, i) => i !== first && i !== second)].filter((x): x is NonNullable<typeof x> => !!x);

  const status = p.status && (
    <p className={c.status}>
      {p.today === false ? <i aria-hidden /> : <span className={s.live} aria-hidden />}
      {p.status}
    </p>
  );

  const pages: StagePage[] = [
    {
      id: 'her',
      tab: p.name,
      look: 0,
      left: (
        <>
          {p.lead && <p className={c.said}>{p.lead}</p>}
          <div className={c.text}>
            {p.intro.map(t => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </>
      ),
      // the decision side: where, who, and when, as short rows; Write / Call are in the rail above
      right: (
        <>
          {p.house && (
            <p className={c.kicker}>
              <Link href={p.house.href} className={c.inlineLink}>
                {w.house(p.house.town)}
              </Link>
            </p>
          )}
          {bits.length > 0 && <p className={c.statement}>{bits.join('  ·  ')}</p>}
          {p.week.length > 0 && (
            <dl className={c.facts}>
              <div>
                <dt>{w.week}</dt>
                <dd>
                  <ul className={c.days}>
                    {p.week.slice(0, 3).map(d => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          )}
        </>
      ),
    },
    ...(photos.length
      ? [
          {
            id: 'photos',
            tab: w.stage.photos,
            look: dress,
            whole: <PhotoPage photos={photos} labels={gallery} note={p.control} />,
          } satisfies StagePage,
        ]
      : []),
    {
      id: 'about',
      tab: w.stage.about,
      look: about,
      left: (
        <>
          {p.quote && (
            <figure className={c.quote}>
              <blockquote className={c.said}>“{p.quote}”</blockquote>
              <figcaption className={c.kicker}>{w.ownWords(p.name)}</figcaption>
            </figure>
          )}
          <dl className={c.facts}>
            {p.facts.map(f => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </>
      ),
      right: (
        <>
          <OfferList picked={p.offers.picked} all={p.offers.all} labels={w.offers} />
          {(p.limits.condom || p.limits.not.length > 0) && (
            <div className={c.limits}>
              <p className={c.kicker}>{w.limits.title}</p>
              <ul>
                {p.limits.condom && <li>{w.limits.condom}</li>}
                {p.limits.not.map(l => (
                  <li key={l}>{w.limits.not(l)}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      ),
    },
    {
      id: 'visit',
      tab: w.stage.visit,
      look: robe,
      left: (
        <>
          {p.house && <p className={c.kicker}>{w.house(p.house.town)}</p>}
          <p className={c.statement}>{w.houseText}</p>
          {p.rooms.length > 0 && (
            <ul className={c.rooms}>
              {p.rooms.map(r => (
                <li key={r.src}>
                  <img src={r.src} alt={r.alt} loading="lazy" decoding="async" className={s.cover} />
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
          <p className={c.note}>{p.control}</p>
        </>
      ),
      right: (
        <>
          <p className={c.statement}>{p.endLine}</p>
          <Answers items={p.questions.map(q => ({ title: q.title, body: <p>{q.body}</p> }))} />
        </>
      ),
    },
  ];

  return (
    <>
      {/* phones: the scrolling page, as before (first in the page, so its curtain finds its own section) */}
      <div className={sc.phoneOnly}>{phone ?? <EveningPage p={p} w={w} back={back} />}</div>
      <main className={`${s.page} ${sc.deskOnly} ${c.main}`} data-backdrop={p.backdrop ? '' : undefined}>
        {p.notice && <p className={s.notice}>{p.notice}</p>}
        <h1 className="sr-only">
          {p.name}
          {p.age ? `, ${p.age}` : ''}
        </h1>
        <HerStage
          pages={pages}
          looks={p.looks}
          label={label}
          backdrop={p.backdrop}
          mark={p.others.map(o => o.name).join('  ·  ')}
          afterTab={w.stage.more}
          backTo={w.stage.backTo(p.name)}
          words={{ tabs: w.stage.nav, next: w.stage.next, moving: w.stage.moving, still: w.stage.still }}
          top={
            <Link href={back} className={s.back}>
              {w.back}
            </Link>
          }
          id={
            <>
              <p className={c.dockName} title={p.name}>
                {p.name}
              </p>
              {p.age ? <span className={c.dockAge}>{p.age}</span> : null}
              {status}
            </>
          }
          actions={<Actions p={p} w={w} />}
          after={
            p.others.length > 0 ? (
              <section className={c.others} aria-label={w.others}>
                {p.others.map((o, i) => (
                  <Link key={o.href} href={o.href} className={c.other} data-side={i === 0 ? 'prev' : 'next'} style={o.ground ? { background: o.ground } : undefined}>
                    {o.photo && <img src={o.photo.src} alt={o.photo.alt} loading="lazy" decoding="async" className={s.cover} />}
                    <span className={c.otherText}>
                      <small>{[o.status, o.photo?.aiLabel].filter(Boolean).join('  ·  ')}</small>
                      <strong>
                        {i === 0 ? '← ' : ''}
                        {o.name}
                        {i === 1 ? ' →' : ''}
                      </strong>
                    </span>
                  </Link>
                ))}
              </section>
            ) : undefined
          }
        />
      </main>
    </>
  );
}
