// 6 Angels' landing ("/"), one page for the phone and the desktop: on a phone it is the Today tab of the app (the hero
// collapses into the slim "Heute" bar as it scrolls away, the tab bar stays), from 768px up the same sections sit under
// the desktop header. Held to the directory's calm: one idea per section, one ground, hairlines rather than boxes, the
// blue only on "Schreiben" and the WhatsApp action. In order: the hero (a PLACEHOLDER interior moving slowly, the name, "Acht
// private Wohnungen. Eine Nummer.", "Wer ist heute da" and "Schreiben"; nothing else), who is in today (the face strip
// and the first three cards), the houses (plain photo cards with live counts, sideways), how it works as three numbered
// lines, four short reasons as plain lines, and the closing "Schreib uns" with WhatsApp and a call. The footer follows
// from the chrome. No booking, no payment, no prices here.
//
// No extra sticky "Schreiben" control: on a phone the tab bar already carries the round call key and the Messages tab,
// and a third floating thing would stack on the glass bar; on a desktop the header's message pill stays in view.
import Link from 'next/link';
import { HERO_PHOTO, HOUSES, housePhotoSrc } from '@/clubs/six-angels/houses';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubHomeProps } from '@/components/club-site/placeholder-home';
import { phoneText, telHref, whatsappHref } from '@/lib/club-site/contact';
import { orderGirls } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';
import { MessageButton } from '../message-button';
import { appGirls, clubContactOf } from './app-data';
import { mediaSrcSet } from '@/lib/club-site/sizes';
import { WomanCard, WomanGrid } from '../kit/woman-card';
import { TodayFaces } from './app-home';
import { houseCounts } from './app-houses';
import { ChevronIcon } from './app-icons';
import { LandingBar } from './landing-bar';
import a from './app.module.css';
import l from './landing.module.css';

export function AngelsLanding({ data }: ClubHomeProps) {
  const { site, locale } = data;
  const w = angelsWords(locale);
  const L = w.landing;
  const contact = clubContactOf(site.config);
  const wa = contact ? whatsappHref(contact.whatsapp) : null;
  const { today, rest } = orderGirls(data.girls);
  const inToday = appGirls(data, today);
  const coming = appGirls(data, rest).filter(g => g.next);
  const faces = inToday.length ? inToday : coming.slice(0, 8);
  const cards = (inToday.length ? inToday : coming).slice(0, 4);
  const example = site.config.exampleProfiles && !site.config.exampleNoticeOnce ? w.tonight.example : null;
  const counts = houseCounts(data);

  return (
    <div className={cn(a.app, l.landing)}>
      <LandingBar title={w.app.today} watch="landing-name" />

      <header className={l.hero} data-dark="" data-screen-photo="">
        <div className={l.heroPhoto} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- a PLACEHOLDER interior (HERO_PHOTO; TODO(owner): real photo) */}
          <img src={HERO_PHOTO.src} srcSet={HERO_PHOTO.srcSet} sizes="(max-width: 767.98px) 150vh, 100vw" alt="" fetchPriority="high" decoding="async" />
        </div>
        <div className={l.heroText}>
          <h1 id="landing-name" className={l.name}>
            {site.config.name}
          </h1>
          <p className={l.line}>{L.line}</p>
          <div className={l.heroCtas}>
            <a href="#today" className={cn(l.btnWhite, a.press)}>
              {L.whoToday}
            </a>
            {contact && (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={contact.phone} className={cn(l.btnGlass, a.press)}>
                {L.write}
              </MessageButton>
            )}
          </div>
        </div>
      </header>

      <section id="today" className={l.section} aria-labelledby="landing-today">
        <div className={l.head}>
          <h2 id="landing-today" className={l.h2}>
            {inToday.length ? L.todayTitle : w.stage.later}
          </h2>
          <p className={l.lead}>{inToday.length ? L.todayLead : w.app.nobodyToday}</p>
        </div>
        {faces.length > 0 && <TodayFaces girls={faces} label={inToday.length ? w.app.inTonight : w.stage.later} className={l.faces} />}
        {cards.length > 0 && (
          <div className={l.cards}>
            <WomanGrid few>
              {cards.map((g, i) => (
                <li key={g.id}>
                  <WomanCard
                    href={`/women/${g.slug}`}
                    name={g.name}
                    age={g.age}
                    photo={g.photo ? { url: g.photo.url, srcSet: mediaSrcSet(g.photo.url, g.photo.width), alt: g.photo.alt } : null}
                    when={g.when}
                    today={g.today}
                    town={g.house?.town}
                    notes={[...(example ? [{ text: example }] : []), ...(g.photo?.ai ? [{ text: w.tonight.ai }] : [])]}
                    eager={i < 2}
                    sizes="(min-width: 1100px) 24vw, 48vw"
                    morph={`her-${g.id}`}
                  />
                </li>
              ))}
            </WomanGrid>
          </div>
        )}
        <Link href="/women" className={l.textLink}>
          {w.app.seeAll}
          <ChevronIcon size={16} />
        </Link>
      </section>

      <section className={l.section} aria-labelledby="landing-houses">
        <div className={l.head}>
          <h2 id="landing-houses" className={l.h2}>
            {L.housesTitle}
          </h2>
          <p className={l.lead}>{L.housesLead}</p>
        </div>
        <ul className={l.houses}>
          {HOUSES.map(h => {
            const n = counts[h.id] ?? 0;
            return (
              <li key={h.id}>
                <Link href={`/venues/${h.id}`} className={cn(l.house, a.press)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a PLACEHOLDER room photo (TODO(owner): real photo) */}
                  <img src={housePhotoSrc(h, 800)} alt="" loading="lazy" decoding="async" />
                  <span className={l.houseBody}>
                    <span className={l.houseTown}>{h.town}</span>
                    <span className={l.houseCount}>
                      <span className={n ? a.live : a.off} aria-hidden />
                      {n ? w.houses.count(n) : w.houses.none}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/venues" className={l.textLink}>
          {w.houses.all}
          <ChevronIcon size={16} />
        </Link>
      </section>

      <section className={l.section} aria-labelledby="landing-how">
        <div className={l.head}>
          <h2 id="landing-how" className={l.h2}>
            {L.howTitle}
          </h2>
        </div>
        <ol className={l.lines}>
          {w.how.steps.map((s, i) => (
            <li key={s.title} className={l.lineItem}>
              <span className={cn(a.mono, l.no)}>{String(i + 1).padStart(2, '0')}</span>
              <span>
                <span className={l.lineTitle}>{s.title}</span>
                <span className={l.lineText}>{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className={l.textLink}>
          {L.howMore}
          <ChevronIcon size={16} />
        </Link>
      </section>

      <section className={l.section} aria-labelledby="landing-reasons">
        <div className={l.head}>
          <h2 id="landing-reasons" className={l.h2}>
            {L.reasonsTitle}
          </h2>
        </div>
        <ul className={l.lines}>
          {L.reasons.map(r => (
            <li key={r.title} className={l.lineItem} data-plain="">
              <span>
                <span className={l.lineTitle}>{r.title}</span>
                <span className={l.lineText}>{r.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {contact && (
        <section className={cn(l.section, l.closing)} aria-labelledby="landing-write">
          <div className={l.head}>
            <h2 id="landing-write" className={l.h2}>
              {L.closingTitle}
            </h2>
            <p className={l.lead}>{L.closingSub}</p>
            <a href={telHref(contact.phone)} className={l.number}>
              {phoneText(contact.phone)}
            </a>
            <div className={l.closingCtas}>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(l.btnBlue, a.press)}>
                  {L.whatsapp}
                </a>
              ) : (
                <MessageButton locale={locale} to="club" phone={contact.phone} className={cn(l.btnBlue, a.press)}>
                  {L.write}
                </MessageButton>
              )}
              <a href={telHref(contact.phone)} className={cn(l.btnLine, a.press)}>
                {w.cta.call}
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
