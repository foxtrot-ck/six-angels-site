// The club page as a story (config `clubPage: "story"`): a night at the club told through its venue photos, in
// chapters, with the practical facts where they belong instead of in a table at the end.
//   the opening   the bar full screen, the club's name in giant wide capitals over it, the chapters listed under it
//   01 the door   on the grey: one big line, then the address, today's hours, the way there and the discretion
//   02 the bar    split: the photo pins on the right while the text moves past on the left (on phones the photo pins
//                 behind and the text passes over it on white cards); the entry and what it includes
//   03 choosing   on the grey: the price cards, how and where you pay
//   04 the rooms  a small frame that opens to the full screen as you scroll, then two details side by side
//   05 the dark   full screen, then its corners on a track that moves sideways as you scroll down
//   06 out        on the grey: discretion, the week's hours, the questions
//   the end       who is in (their figures, to their pages) and where to find the club, the way there in big type
// Motion is CSS scroll-driven (club-story.module.css); without support or with reduced motion everything stands still
// and the track scrolls sideways by itself. Every photo keeps its AI label. The words beyond the record come from
// clubs/<id>/house.ts (lib/club-site/house.ts); a club without one gets the chapters with the record's facts only.
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { CLUB_HOUSES } from '@/clubs/houses';
import type { VenuePhotoView } from '@/lib/club-site/content';
import { showPlaceholderPrices } from '@/lib/club-site/config';
import { centralAction, demoSafeTelHref, phoneText } from '@/lib/club-site/contact';
import { messageWords } from '@/lib/club-site/message-words';
import { MessageButton } from './message-button';
import { feesOf } from '@/lib/club-site/fees';
import { say, type Words } from '@/lib/club-site/house';
import { clubStrings, fill } from '@/lib/club-site/i18n';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { rosterLineText } from '@/lib/club-site/roster';
import { mediaSrcSet } from '@/lib/club-site/sizes';
import { cn } from '@/lib/utils';
import s from './club-story.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

const WORDS = {
  en: {
    night: 'A night at {name}',
    chapters: { door: 'The door', bar: 'The bar', choosing: 'Choosing', rooms: 'The rooms', dark: 'The dark room', out: 'Out', tonight: 'Tonight', find: 'Find us' },
    address: 'Address',
    today: 'Open today',
    closedToday: 'Closed today',
    stop: 'Nearest stop',
    station: 'Station',
    parking: 'Parking',
    languages: 'Languages spoken',
    entry: 'Entry',
    perVisit: 'per visit',
    included: 'Included',
    payment: 'Payment',
    extras: 'Extras',
    hours: 'The week',
    questions: 'Questions',
    access: 'Access',
    everyone: 'See everyone',
    directions: 'Directions',
    closed: 'Closed',
    scroll: 'Scroll',
  },
  de: {
    night: 'Eine Nacht im {name}',
    chapters: { door: 'Die Tür', bar: 'Die Bar', choosing: 'Wählen', rooms: 'Die Zimmer', dark: 'Der Dunkelraum', out: 'Hinaus', tonight: 'Heute', find: 'So findest du uns' },
    address: 'Adresse',
    today: 'Heute offen',
    closedToday: 'Heute zu',
    stop: 'Nächste Haltestelle',
    station: 'Bahnhof',
    parking: 'Parkieren',
    languages: 'Sprachen',
    entry: 'Eintritt',
    perVisit: 'pro Besuch',
    included: 'Inbegriffen',
    payment: 'Bezahlen',
    extras: 'Extras',
    hours: 'Die Woche',
    questions: 'Fragen',
    access: 'Zugang',
    everyone: 'Alle ansehen',
    directions: 'Route',
    closed: 'Zu',
    scroll: 'Scrollen',
  },
};

type Chapter = keyof (typeof WORDS)['en']['chapters'];
const CHAPTERS: Chapter[] = ['door', 'bar', 'choosing', 'rooms', 'dark', 'out', 'tonight', 'find'];

/** one venue photo, filling its box, with its AI label */
function Photo({ p, sizes = '100vw', eager, className, label = true }: { p?: VenuePhotoView; sizes?: string; eager?: boolean; className?: string; label?: boolean }) {
  if (!p) return <div className={cn(s.photo, s.photoEmpty, className)} />;
  return (
    <figure className={cn(s.photo, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
      <img src={p.url} srcSet={mediaSrcSet(p.url, p.width)} sizes={sizes} width={p.width} height={p.height} alt={p.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
      {label && p.aiLabel && <figcaption className={s.ai}>{p.aiLabel}</figcaption>}
    </figure>
  );
}

/** small-caps label / value rows */
function Facts({ rows, className }: { rows: ({ label: string; value: ReactNode } | false | undefined | null | '' | 0)[]; className?: string }) {
  const shown = rows.filter((r): r is { label: string; value: ReactNode } => Boolean(r));
  if (!shown.length) return null;
  return (
    <dl className={cn(s.facts, className)}>
      {shown.map(r => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ClubStory({ data }: { data: ClubPageData }) {
  const { site, locale, now } = data;
  const t = clubStrings(locale);
  const w = locale.startsWith('de') ? WORDS.de : WORDS.en;
  const { view, config } = site;
  const house = CLUB_HOUSES[config.id];
  const h = (x: Words | undefined) => (x ? say(x, locale) : undefined);
  const line = (k: Chapter) => h(house?.story?.[k]) ?? w.chapters[k];
  const photos = config.sections.venuePhotos ? site.venuePhotos : [];
  const ph = (i: number) => (photos.length ? photos[i % photos.length] : undefined);
  const chapters = config.sections.roster ? CHAPTERS : CHAPTERS.filter(k => k !== 'tonight');
  const chapterNo = (k: Chapter) => `${pad(chapters.indexOf(k) + 1)} / ${pad(chapters.length)}`;
  const kicker = (k: Chapter, light?: boolean) => (
    <p className={cn(s.micro, s.kicker, light && s.light)}>
      <span className={s.faint}>{chapterNo(k)}</span> {w.chapters[k]}
    </p>
  );

  // the facts
  const hours = view.hours;
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: site.timezone }).format(now).slice(0, 3).toLowerCase();
  const today = hours?.days?.find(d => d.day.value === weekday);
  const todayText = today && (today.closed ? w.closed : today.spans.map(x => x.text).join(', '));
  const prices = config.sections.prices && view.prices && !view.prices.setByEachWorker ? view.prices : undefined;
  const cards = prices?.rateCard?.settings[0]?.rows ?? [];
  // the house's own fees are stated also where each worker sets her own prices
  const workerSet = config.sections.prices && Boolean(view.prices?.setByEachWorker);
  const fees = feesOf(view.prices, config.sections.prices);
  const entry = fees.entry;
  const feeRows = [...(entry ? [{ label: w.entry, value: `${entry.price} ${w.perVisit}` }] : []), ...fees.others.map(f => ({ label: f.label.label, value: `${f.price} ${w.perVisit}` }))];
  const loc = view.location;
  const transit = loc?.access?.transit?.[0]?.text ?? h(house?.nearestStop);
  const parking = loc?.access?.parking?.label ?? h(house?.parking);
  const payment = view.prices?.paymentMethods?.map(m => m.label).join(' · ') || h(house?.payment);
  const languages = h(house?.languages) ?? view.identity?.languages?.map(l => l.name).join(' · ');
  const step = (i: number) => house?.arrival[i];
  const room = (i: number) => house?.rooms[i];
  const contact = centralAction(config.contact, site.name, null, locale);
  const reach = contact && { ...contact, text: h(house?.message) ?? contact.text };
  const phone = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact.phone : null;

  const { today: inToday } = orderGirls(data.girls);
  // who is in tonight is the roster's word alone: an empty tonight shows the roster-to-follow line, never the
  // rest of the women dressed as tonight's line-up
  const tonight = inToday.slice(0, 6);

  return (
    <article className={s.story} aria-labelledby="club-title">
      {/* the opening */}
      <header className={s.hero}>
        <Photo p={ph(0)} eager className={s.heroPhoto} />
        <div className={s.heroText}>
          <p className={cn(s.micro, s.light)}>
            {h(house?.line) ?? t.clubTitle}
            {hours?.status && (
              <>
                {' · '}
                <span className={cn(hours.status.open && s.openNow)}>{hours.status.text}</span>
              </>
            )}
          </p>
          <h1 id="club-title" className={cn('font-display', s.mega)}>
            {site.name}
          </h1>
          <nav className={s.toc} aria-label={w.night.replace('{name}', site.name)}>
            <p className={cn(s.micro, s.light)}>{w.night.replace('{name}', site.name)}</p>
            <ol>
              {chapters.map(k => (
                <li key={k}>
                  <a href={`#${k}`} className={s.micro}>
                    <span className={s.faint}>{pad(chapters.indexOf(k) + 1)}</span> {w.chapters[k]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <span className={cn(s.micro, s.light, s.cue)} aria-hidden>
          {w.scroll} ↓
        </span>
      </header>

      {/* 01 the door */}
      <section id="door" className={s.interlude} aria-labelledby="door-title">
        {kicker('door')}
        <h2 id="door-title" className={cn('font-display', s.big, s.rise)}>
          {line('door')}
        </h2>
        <div className={cn(s.cols, s.rise)}>
          <div className={s.prose}>
            {step(0) && <p>{say(step(0)!.text, locale)}</p>}
            {house?.discretion[0] && <p>{say(house.discretion[0], locale)}</p>}
          </div>
          <Facts
            rows={[
              data.address && { label: w.address, value: data.address },
              todayText && { label: today?.closed ? w.closedToday : w.today, value: todayText },
              transit && { label: w.stop, value: transit },
              house && { label: w.station, value: say(house.station, locale) },
              parking && { label: w.parking, value: parking },
              languages && { label: w.languages, value: languages },
            ]}
          />
        </div>
      </section>

      {/* 02 the bar: the photo pins while the text passes */}
      <section id="bar" className={s.split} aria-labelledby="bar-title">
        {[
          {
            p: ph(1),
            body: (
              <>
                {kicker('bar')}
                <h2 id="bar-title" className={cn('font-display', s.big)}>
                  {line('bar')}
                </h2>
                {room(0) && <p>{say(room(0)!.text, locale)}</p>}
              </>
            ),
          },
          {
            p: ph(2),
            body: (
              <>
                {step(1) && (
                  <>
                    <p className={s.micro}>{say(step(1)!.title, locale)}</p>
                    <p>{say(step(1)!.text, locale)}</p>
                  </>
                )}
                <Facts
                  rows={[
                    ...feeRows,
                    prices?.included?.length && { label: w.included, value: prices.included.map(i => i.label).join(', ') },
                  ]}
                />
              </>
            ),
          },
        ].map((b, i) => (
          <div key={i} className={s.beat}>
            <div className={s.pin}>
              <Photo p={b.p} sizes="(min-width: 1024px) 55vw, 100vw" />
            </div>
            <div className={s.beatText}>
              <div className={s.card}>{b.body}</div>
            </div>
          </div>
        ))}
      </section>

      {/* 03 choosing */}
      <section id="choosing" className={s.interlude} aria-labelledby="choosing-title">
        {kicker('choosing')}
        <h2 id="choosing-title" className={cn('font-display', s.big, s.rise)}>
          {line('choosing')}
        </h2>
        <div className={cn(s.cols, s.rise)}>
          <div className={s.prose}>
            {step(2) && <p>{say(step(2)!.text, locale)}</p>}
            {step(3) && (
              <>
                <p className={s.micro}>{say(step(3)!.title, locale)}</p>
                <p>{say(step(3)!.text, locale)}</p>
              </>
            )}
          </div>
          <div>
            {cards.length > 0 && (
              <ul className={s.priceCards} aria-label={t.prices}>
                {cards.map((r, i) => (
                  <li key={r.key} className={s.priceCard} style={{ '--i': i } as CSSProperties}>
                    <span className={cn(s.micro, s.faint)}>{r.label.label}</span>
                    <span className={cn('font-display', s.price)}>{r.price}</span>
                  </li>
                ))}
              </ul>
            )}
            {cards.length > 0 && <p className={cn(s.micro, s.faint, s.note)}>{t.pricesShort}</p>}
            {cards.length > 0 && showPlaceholderPrices(config) && (
              <p className={cn(s.micro, s.note)} data-testid="placeholder-prices">
                {t.placeholderPrices}
              </p>
            )}
            {cards.length > 0 && (
              <p className={cn(s.micro, s.faint, s.note)} data-testid="price-total-note">
                {fees.text ? fill(t.priceTotalWithFees, { fees: fees.text }) : t.priceTotalNoFees}
              </p>
            )}
            {workerSet && <p className={cn(s.micro, s.faint, s.note)}>{t.pricesWorkerSet}</p>}
            <Facts
              rows={[
                ...feeRows,
                ...(prices?.extras ?? []).map(x => ({ label: x.label.label, value: `+ ${x.price}` })),
                payment && { label: w.payment, value: payment },
              ]}
            />
            {prices?.note && <p className={cn(s.micro, s.faint, s.note)}>{prices.note}</p>}
          </div>
        </div>
      </section>

      {/* 04 the rooms: a small frame that opens to the full screen */}
      <section id="rooms" className={s.reveal} aria-labelledby="rooms-title">
        <div className={s.revealStage}>
          <Photo p={ph(8)} className={s.revealPhoto} />
          <div className={s.revealText}>
            {kicker('rooms', true)}
            <h2 id="rooms-title" className={cn('font-display', s.big, s.light)}>
              {line('rooms')}
            </h2>
            {room(2) && <p className={s.light}>{say(room(2)!.text, locale)}</p>}
          </div>
        </div>
      </section>
      <section className={s.pair} aria-label={w.chapters.rooms}>
        {[ph(9), ph(10)].map((p, i) => (
          <div key={i} className={cn(s.pairItem, s.rise)}>
            <Photo p={p} sizes="(min-width: 768px) 50vw, 100vw" />
            {p && <p className={cn(s.micro, s.faint)}>{p.alt}</p>}
          </div>
        ))}
        {(step(4) || Boolean(house?.amenities.length)) && (
          <div className={cn(s.pairText, s.rise)}>
            {step(4) && (
              <>
                <p className={s.micro}>{say(step(4)!.title, locale)}</p>
                <p>{say(step(4)!.text, locale)}</p>
              </>
            )}
            {house && house.amenities.length > 0 && (
              <ul className={s.pills}>
                {house.amenities.map(x => (
                  <li key={x.en} className={s.micro}>
                    {say(x, locale)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* 05 the dark room: full screen, then its corners sideways */}
      <section id="dark" className={s.full} aria-labelledby="dark-title">
        <Photo p={ph(3)} className={s.fullPhoto} />
        <div className={s.fullText}>
          {kicker('dark', true)}
          <h2 id="dark-title" className={cn('font-display', s.big, s.light)}>
            {line('dark')}
          </h2>
          {room(1) && <p className={s.light}>{say(room(1)!.text, locale)}</p>}
        </div>
      </section>
      <section className={s.track} aria-label={w.chapters.dark}>
        <div className={s.trackStage}>
          <ul className={s.trackRow}>
            {[4, 5, 6, 7].map(i => {
              const p = ph(i);
              return (
                <li key={i} className={s.trackItem}>
                  <Photo p={p} sizes="(min-width: 1024px) 45vw, 80vw" />
                  {p && (
                    <p className={cn(s.micro, s.faint)}>
                      <span>{pad(i - 3)}</span> {p.alt}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 06 out */}
      <section id="out" className={s.interlude} aria-labelledby="out-title">
        {kicker('out')}
        <h2 id="out-title" className={cn('font-display', s.big, s.rise)}>
          {line('out')}
        </h2>
        <div className={cn(s.cols, s.rise)}>
          <div className={s.prose}>
            {step(5) && <p>{say(step(5)!.text, locale)}</p>}
            {house && (
              <ol className={s.list}>
                {house.discretion.slice(1).map((x, i) => (
                  <li key={x.en}>
                    <span className={cn(s.micro, s.faint)}>{pad(i + 1)}</span>
                    <span>{say(x, locale)}</span>
                  </li>
                ))}
              </ol>
            )}
            {house && (
              <>
                <p className={s.micro}>{w.access}</p>
                <p className={s.faint}>{say(house.access, locale)}</p>
              </>
            )}
          </div>
          {hours?.days?.length ? (
            <div>
              <p className={cn(s.micro, s.sub)}>{w.hours}</p>
              <Facts
                className={s.week}
                rows={hours.days.map(d => ({
                  label: d.day.label,
                  value: <span className={cn(d === today && s.isToday)}>{d.closed ? w.closed : d.spans.map(x => x.text).join(', ')}</span>,
                }))}
              />
              {(hours.note || house) && <p className={cn(s.micro, s.faint, s.note)}>{hours.note ?? say(house!.hoursNote, locale)}</p>}
            </div>
          ) : null}
        </div>
        {house && (
          <div className={cn(s.faq, s.rise)}>
            <p className={cn(s.micro, s.sub)}>{w.questions}</p>
            <dl>
              {house.faq.map(x => (
                <div key={x.q.en}>
                  <dt className={cn('font-display', s.q)}>{say(x.q, locale)}</dt>
                  <dd>{say(x.a, locale)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      {/* the end: who is in, and where to find us */}
      {config.sections.roster && (
        <section id="tonight" className={s.tonight} aria-labelledby="tonight-title">
          {kicker('tonight')}
          <h2 id="tonight-title" className={cn('font-display', s.big)}>
            {line('tonight')}
            <span className={s.count}>{pad(inToday.length)}</span>
          </h2>
          {tonight.length === 0 && <p className={cn(s.micro, s.faint)}>{t.nobodyToday}</p>}
          <ul className={s.figures}>
            {tonight.map(({ profile, line: l }, i) => {
              const fig = profile.figure ?? profile.view.media?.items.find(m => m.kind === 'photo' && m.width && m.height && m.height > m.width);
              const when = rosterLineText(l, locale);
              return (
                <li key={profile.profileId} style={{ '--i': i } as CSSProperties}>
                  <Link href={`/women/${profile.slug}`} className={s.figure}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
                    {fig && <img src={`${fig.url}?w=512`} alt="" loading="lazy" draggable={false} />}
                    <span className={cn('font-display', s.figName)}>{profile.name}</span>
                    {when && <span className={cn(s.micro, s.faint)}>{when}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/women" className={cn(s.micro, s.more)}>
            {w.everyone} →
          </Link>
        </section>
      )}

      <section id="find" className={s.find} aria-labelledby="find-title">
        {kicker('find')}
        <h2 id="find-title" className={cn('font-display', s.mega, s.findLine)}>
          {data.directions ? (
            <a href={data.directions} target="_blank" rel="noopener noreferrer">
              {line('find')}
            </a>
          ) : (
            line('find')
          )}
        </h2>
        <div className={s.cols}>
          <Facts
            rows={[
              data.address && { label: w.address, value: data.address },
              todayText && { label: today?.closed ? w.closedToday : w.today, value: todayText },
              transit && { label: w.stop, value: transit },
              phone && { label: t.contact, value: demoSafeTelHref(phone) ? <a href={demoSafeTelHref(phone)!}>{phoneText(phone)}</a> : <span data-testid="demo-contact">{t.demoContact}</span> },
            ]}
          />
          <div className={s.actions}>
            {data.directions && (
              <a href={data.directions} target="_blank" rel="noopener noreferrer" className={s.action}>
                <span>{w.directions}</span>
                <span aria-hidden>→</span>
              </a>
            )}
            {reach && (
              // TODO(chat): the club's private chat opens here
              <MessageButton locale={locale} to="club" phone={reach.number} context={reach.text} demo={reach.demo} className={cn(s.action, s.actionLight)}>
                <span>{messageWords(locale).club}</span>
                <span aria-hidden>→</span>
              </MessageButton>
            )}
          </div>
        </div>
        <p className={cn(s.micro, s.faint, s.adults)}>{t.adultsOnly}</p>
      </section>
    </article>
  );
}
