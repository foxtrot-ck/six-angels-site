// "So läuft's" (6 Angels; /how-it-works, what the old club tab held): the large title, a visit from both sides, how
// it works in three steps (a pile, pile-up.tsx), discretion, the opening hours as day tiles, the number with WhatsApp
// and a call, and the questions. The prices, the bonus and paying have a page of their own (/prices, app-prices.tsx).
// Everything from the club's record and words; a part without data is left out. No booking
// and no payment here.
import Link from 'next/link';
import { angelsWords } from '@/clubs/six-angels/words';
import { phoneText, telHref, whatsappHref } from '@/lib/club-site/contact';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';
import { MessageButton } from '../message-button';
import { clubContactOf, clubNote } from './app-data';
import { ChevronIcon, PhoneIcon, WriteIcon } from './app-icons';
import { AppTitle } from './app-title';
import PileUp from './pile-up';
import { TwoSides } from './two-sides';
import a from './app.module.css';

/** the slabs' colours: the scheme's card, the orange, the scheme turned over */
const PILE_TONES = [
  { tone: 'var(--a-card-2)', ink: 'var(--a-text)' },
  { tone: '#ff9124', ink: '#17181a' },
  { tone: 'var(--a-inv)', ink: 'var(--a-inv-fg)' },
];

export function AppHow({ data }: { data: ClubPageData }) {
  const { site, locale, now } = data;
  const de = locale.toLowerCase().startsWith('de');
  const w = angelsWords(locale);
  const c = w.club;
  const t = w.app;
  const { view, config } = site;
  const contact = clubContactOf(config);
  const wa = contact ? whatsappHref(contact.whatsapp) : null;
  const status = view.hours?.status;
  const days = view.hours?.days;
  const todayKey = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: site.timezone }).format(now).slice(0, 3).toLowerCase();
  const hoursNote = clubNote(data, view.hours?.note);

  return (
    <div className={cn(a.app, a.reading)}>
      <AppTitle
        title={w.how.title}
        kicker={
          status ? (
            <>
              <span className={status.open ? a.live : a.off} aria-hidden />
              {site.config.name} · {status.text}
            </>
          ) : (
            site.config.name
          )
        }
        sub={w.how.lead}
      />

      <TwoSides words={w.how.twoSides} />

      <section className={a.block} aria-labelledby="app-steps">
        <div className={a.blockHead}>
          <h2 id="app-steps" className={a.blockTitle}>
            {w.how.twoSides.practicalTitle}
          </h2>
        </div>
        {/* the three steps as slabs that pile up while you scroll (pile-up.tsx): the scheme's shades, the middle one the orange */}
        <div className={a.pile}>
          <PileUp
            label={site.config.name}
            note={w.nav.how}
            sound={false}
            steps={w.how.steps.map((s, i) => ({ title: s.title, line: s.text, tag: `${i + 1} / ${w.how.steps.length}`, ...PILE_TONES[i % PILE_TONES.length]! }))}
          />
        </div>
      </section>

      <Link href="/prices" className={cn(a.allLink, a.press)}>
        {c.pricesTitle}
        <ChevronIcon size={16} />
      </Link>

      <section className={a.block} aria-labelledby="app-discretion">
        <h2 id="app-discretion" className={a.blockTitle} style={{ marginBottom: 6 }}>
          {w.how.discretionTitle}
        </h2>
        <ul className={a.bonusList}>
          {w.how.discretion.map(d => (
            <li key={d}>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </section>

      {days?.length ? (
        <section className={a.block} aria-labelledby="app-hours">
          <div className={a.blockHead}>
            <h2 id="app-hours" className={a.blockTitle}>
              {t.hoursTitle}
            </h2>
          </div>
          <ol className={a.days}>
            {days.map(d => {
              const span = d.spans[0];
              const today = d.day.value.slice(0, 3).toLowerCase() === todayKey;
              return (
                <li key={d.day.value} className={a.dayTile} data-today={today || undefined} data-closed={d.closed || undefined} aria-current={today ? 'date' : undefined}>
                  <span className={a.dayName} title={d.day.label}>
                    {d.day.label.slice(0, de ? 2 : 3)}
                  </span>
                  {d.closed || !span ? (
                    <span className={a.dayTime}>{t.closed}</span>
                  ) : (
                    <span className={a.dayTime} aria-label={span.text}>
                      {span.from}
                      <i aria-hidden>–</i>
                      {span.to}
                      {d.spans.length > 1 ? '+' : ''}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {view.hours?.exceptions?.map(e => (
            <p key={e.key} className={a.note} style={{ marginTop: 10 }}>
              {e.datesText} · {e.label || e.kind.label}
              {e.spans ? ` · ${e.spans.map(s => s.text).join(', ')}` : ''}
            </p>
          ))}
          {hoursNote && (
            <p className={a.note} style={{ marginTop: 10 }}>
              {hoursNote}
            </p>
          )}
        </section>
      ) : (
        <section className={a.block} aria-labelledby="app-hours">
          <h2 id="app-hours" className={a.blockTitle}>
            {t.hoursTitle}
          </h2>
          <p className={a.note} style={{ marginTop: 6 }}>
            {c.hoursTodo}
          </p>
        </section>
      )}

      {contact && (
        <section className={a.block} aria-labelledby="app-contact">
          <h2 id="app-contact" className={cn(a.mono, a.dim)}>
            {t.contactTitle}
          </h2>
          <a href={telHref(contact.phone)} className={a.number}>
            {phoneText(contact.phone)}
          </a>
          <p className={a.note}>{w.cta.sub}</p>
          <div className={a.actions}>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(a.pillBlue, a.press)}>
                <WriteIcon size={18} />
                {w.landing.whatsapp}
              </a>
            ) : (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={contact.phone} whatsapp={contact.whatsapp} className={cn(a.pillBlue, a.press)}>
                {w.nav.write}
              </MessageButton>
            )}
            <a href={telHref(contact.phone)} className={cn(a.pillLine, a.press)}>
              <PhoneIcon size={18} />
              {w.cta.call}
            </a>
          </div>
        </section>
      )}

      {c.faq.length > 0 && (
        <section className={a.block} aria-labelledby="app-faq">
          <h2 id="app-faq" className={a.blockTitle}>
            {c.faqTitle}
          </h2>
          <div className={a.faq}>
            {c.faq.map(f => (
              <details key={f.key}>
                <summary>{f.q}</summary>
                {f.a.map(p => (
                  <p key={p}>{p}</p>
                ))}
              </details>
            ))}
          </div>
        </section>
      )}

      <Link href="/houses" className={cn(a.allLink, a.press)}>
        {w.how.housesLink}
        <ChevronIcon size={16} />
      </Link>
    </div>
  );
}
