// Her page with no scroll: the second version of the evening (evening-page.tsx), for comparing the two. From 900px the
// evening plays on one fixed stage scrubbed by the wheel, the trackpad, the keys or the chapter rail (evening-scrub.tsx);
// below 900px it is the scrolling page as before. The scenes carry the same content as the eight blocks, each in the
// same four places around her (a upper left, b lower left, c the right side, d lower right; * stands forward):
//
//   Arrival   a* her words · d in today and Write / Call                                     coat
//   Her       her name rises behind her and shrinks · a* her line · b facts · c photos     coat, then the dress
//   Offers    c* the offers she chose first (the rest one click away) · b her line in her own words
//   Limits    a* her boundaries, never folded · c the practical questions
//   House     a* where she receives · b her week · c the house's rooms                    robe
//   Goodbye   her closing line and Write / Call, over her
//   then the white curtain falls and parts on the women before and after her, with the footer below
import Link from 'next/link';
import { Actions, Encore, EveningPage, type EveningProfile } from './evening-page';
import { EveningScrub, type ScrubStep } from './evening-scrub';
import { Highlights, Offers, Questions } from './evening-parts';
import type { EveningWords } from './words';
import s from './evening.module.css';
import sc from './scrub.module.css';

export function EveningScrubPage({ p, w, back = '/women' }: { p: EveningProfile; w: EveningWords; back?: string }) {
  const label = p.looks.some(l => l.src) ? '' : w.figure;
  const last = p.looks.length - 1;
  const dress = Math.min(1, last);
  const robe = Math.min(2, last);
  const bits = [p.brief?.from, p.house ? w.house(p.house.town) : null, p.brief?.languages].filter(Boolean);

  const steps: ScrubStep[] = [
    {
      id: 'arrival',
      chapter: 'Arrival',
      look: 0,
      // her words, and Write / Call: neither sits back
      front: ['a', 'd'],
      slots: {
        a: (
        <>
          <Link href={back} className={s.back}>
            {w.back}
          </Link>
          <div className={s.intro}>
            {p.intro.map(t => (
              <p key={t}>{t}</p>
            ))}
            <p className={s.small}>{p.control}</p>
          </div>
        </>
        ),
        d: (
        <>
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
        </>
        ),
      },
    },
    // her name alone, rising behind her
    { id: 'name', chapter: 'Her', look: 0 },
    {
      id: 'her',
      look: dress,
      slots: {
        a: p.lead ? <p className={s.lead}>{p.lead}</p> : undefined,
        b: (
          <dl className={s.facts}>
            {p.facts.map(f => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        ),
        c: <Highlights photos={p.photos} picks={p.picks} labels={{ ...w.photos, gallery: w.photos.gallery(p.name) }} />,
      },
    },
    {
      id: 'offers',
      chapter: 'Offers',
      look: dress,
      slots: {
        c: (
          <div className={s.numbered}>
            <Offers picked={p.offers.picked} all={p.offers.all} labels={w.offers} />
          </div>
        ),
        b: p.quote ? (
        <figure className={sc.quote} data-keep="quote">
          <blockquote className={s.quote}>
            <p>“{p.quote}”</p>
          </blockquote>
          <figcaption className={s.quoteWho}>{w.ownWords(p.name)}</figcaption>
        </figure>
        ) : undefined,
      },
    },
    {
      id: 'limits',
      chapter: 'Limits',
      look: dress,
      slots: {
        a: (
        <>
          <p className={s.kicker}>{w.limits.title}</p>
          <ul className={s.limitList}>
            {p.limits.condom && <li>{w.limits.condom}</li>}
            {p.limits.not.map(l => (
              <li key={l}>{w.limits.not(l)}</li>
            ))}
          </ul>
        </>
        ),
        c: <Questions items={p.questions.map(q => ({ title: q.title, body: <p>{q.body}</p> }))} />,
      },
    },
    {
      id: 'house',
      chapter: 'House',
      look: robe,
      slots: {
        a: (
        <>
          {p.house && <p className={s.kicker}>{w.house(p.house.town)}</p>}
          <p className={s.houseText}>{w.houseText}</p>
        </>
        ),
        b: (
        <>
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
        </>
        ),
        c: (
        <ul className={`${s.rooms} ${sc.rooms}`}>
          {p.rooms.map(r => (
            <li key={r.src}>
              {/* eslint-disable-next-line @next/next/no-img-element -- club art behind the password, as the houses pages */}
              <img src={r.src} alt={r.alt} loading="lazy" decoding="async" className={s.cover} />
            </li>
          ))}
        </ul>
        ),
      },
    },
    {
      id: 'goodbye',
      chapter: 'Goodbye',
      look: robe,
      over: (
        <div className={sc.endActions}>
          <p className={s.endLine}>{p.endLine}</p>
          <Actions p={p} w={w} large />
        </div>
      ),
    },
  ];

  return (
    <>
      {/* phones: the scrolling page, as before (first in the page, so its curtain finds its own section) */}
      <div className={sc.phoneOnly}>
        <EveningPage p={p} w={w} back={back} />
      </div>
      <main className={`${s.page} ${sc.deskOnly}`} data-backdrop={p.backdrop ? '' : undefined}>
        {p.notice && <p className={s.notice}>{p.notice}</p>}
        <h1 className="sr-only">
          {p.name}
          {p.age ? `, ${p.age}` : ''}
        </h1>
        <EveningScrub
          steps={steps}
          looks={p.looks}
          label={label}
          name={p.name}
          age={p.age}
          mark={p.others.map(o => o.name).join('  ·  ')}
          after={p.others.length > 0}
          backdrop={p.backdrop}
          dock={
            <>
              <p className={s.dockName} data-dock-name="">
                {p.name}
                {p.age ? <span>{p.age}</span> : null}
              </p>
              {bits.length > 0 && <p className={s.dockFacts}>{bits.join('  ·  ')}</p>}
              {/* her line, once read, kept small up here */}
              {p.quote && <p className={sc.dockQuote} data-dock-quote="">“{p.quote}”</p>}
              <Actions p={p} w={w} />
            </>
          }
        />
        <Encore p={p} w={w} ring />
      </main>
    </>
  );
}
