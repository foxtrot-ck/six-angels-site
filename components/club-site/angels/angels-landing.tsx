// 6 Angels' landing ("/"), one page for the phone and the desktop: on a phone it is the Today tab of the app (the hero
// collapses into the slim "Heute" bar as it scrolls away, the tab bar stays), from 768px up the same sections sit under
// the desktop header. Held to the directory's calm: one idea per section, one ground, hairlines rather than boxes, the
// blue only on the one WhatsApp action. In order: the hero (a PLACEHOLDER interior moving slowly, the name, "Acht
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
import { pitchPrices } from '@/lib/club-site/pitch-prices';
import { cn } from '@/lib/utils';
import { MessageButton } from '../message-button';
import { appGirls, clubContactOf } from './app-data';
import { FeedCard, TodayFaces } from './app-home';
import { faceSrc } from './app-data';
import { FadeImg } from './fade-img';
import { houseGroups } from './angels-houses';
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
  const cards = (inToday.length ? inToday : coming).slice(0, 3);
  const example = site.config.exampleProfiles && !site.config.exampleNoticeOnce ? w.tonight.example : null;
  const counts = houseCounts(data);
  // the hero's faces and stats: who is in (else who is next), the counts, and a "from" price only when the
  // shown profiles' own rate data states one (pitch-prices.ts) — never an invented figure
  const heroFaces = faces.filter(g => g.photo).slice(0, 3);
  const fromPrice = pitchPrices(site.profiles, locale).from;
  const stats = [L.statsWomen(data.girls.length), L.statsHouses(HOUSES.length), fromPrice && L.statsFrom(fromPrice.text)].filter(Boolean).join(' · ');
  const todayEmpty = faces.length === 0 && cards.length === 0;
  // the same house line as the houses page: in today, else who receives here, else still to confirm —
  // never "nobody listed" under a roster that has women in today
  const assigned = Object.fromEntries(HOUSES.map(house => [house.id, (houseGroups(data).byHouse.get(house.id)?.all ?? []).map(g => g.profile.name)]));

  return (
    <div className={cn(a.app, l.landing)}>
      {/* the hero picture is the page's largest paint: fetch it before anything discovers it */}
      <link rel="preload" as="image" href={HERO_PHOTO.src} imageSrcSet={HERO_PHOTO.srcSet} imageSizes="100vw" fetchPriority="high" />
      <LandingBar title={w.app.today} watch="landing-name" />

      <header className={l.hero} data-dark="">
        <div className={l.heroPhoto} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- a PLACEHOLDER interior (HERO_PHOTO; TODO(owner): real photo) */}
          <img src={HERO_PHOTO.src} srcSet={HERO_PHOTO.srcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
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
              <MessageButton locale={locale} to="club" phone={contact.phone} whatsapp={contact.whatsapp} className={cn(l.btnGlass, a.press)}>
                {L.write}
              </MessageButton>
            )}
          </div>
          <p className={l.stats}>{stats}</p>
          {heroFaces.length > 0 && (
            <ul className={l.heroFaces} aria-label={inToday.length ? w.app.inTonight : w.stage.later}>
              {heroFaces.map(g => (
                <li key={g.id}>
                  <Link href={`/girls/${g.slug}`} className={cn(l.heroFace, a.press)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
                    <img src={faceSrc(g.photo!.url)} alt="" loading="eager" decoding="async" />
                    <span>{g.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/how-it-works" className={cn(l.owners, a.press)}>
            {L.owners}
            <ChevronIcon size={16} />
          </Link>
        </div>
        {HERO_PHOTO.placeholder && <span className={cn(a.mono, l.heroPh)}>{L.placeholder}</span>}
      </header>

      <section id="today" className={cn(l.section, todayEmpty && l.sectionCompact)} aria-labelledby="landing-today">
        <div className={l.head}>
          <h2 id="landing-today" className={l.h2}>
            {inToday.length ? L.todayTitle : w.stage.later}
          </h2>
          <p className={l.lead}>{inToday.length ? L.todayLead : w.app.nobodyToday}</p>
        </div>
        {faces.length > 0 && <TodayFaces girls={faces} label={inToday.length ? w.app.inTonight : w.stage.later} className={l.faces} />}
        {cards.length > 0 && (
          <div className={l.cards}>
            {cards.map((g, i) => (
              <FeedCard key={g.id} g={g} eager={i === 0} openLabel={w.app.open} exampleLabel={example} aiLabel={w.tonight.ai} houseTbcLabel={w.houses.notAssigned} sizes="(min-width: 768px) 32vw, 100vw" />
            ))}
          </div>
        )}
        <Link href="/girls" className={l.textLink}>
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
                <Link href={`/houses/${h.id}`} className={cn(l.house, a.press)}>
                  <FadeImg src={housePhotoSrc(h, 800)} frameClassName={l.housePhoto} />
                  <span className={l.houseBody}>
                    <span className={l.houseTown}>{h.town}</span>
                    <span className={l.houseCount}>
                      <span className={n ? a.live : a.off} aria-hidden />
                      {n ? w.houses.count(n) : assigned[h.id]?.length ? `${w.houses.here}: ${assigned[h.id]!.join(', ')}` : w.houses.mapUnassigned}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/houses" className={l.textLink}>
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
                <MessageButton locale={locale} to="club" phone={contact.phone} whatsapp={contact.whatsapp} className={cn(l.btnBlue, a.press)}>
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
