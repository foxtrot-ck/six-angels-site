// "So läuft's" (6 Angels; /how-it-works, what the old club tab held): the large title, the visit in four numbered
// rows with one sentence on what the women decide themselves, the practical part in three, discretion, the opening hours as rows, the number with WhatsApp and a call, and the
// questions. Slip's rows on hairlines throughout (kit/slip.module.css): no boxes. The prices, the bonus and paying have a page of their own (/prices, app-prices.tsx).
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
import a from './app.module.css';
import k from '../kit/slip.module.css';

export function AppHow({ data }: { data: ClubPageData }) {
  const { site, locale, now } = data;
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
    <div className={cn(a.app, a.reading, k.slip)}>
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

      <section className={k.sec} aria-label={w.how.title}>
        <ol className={k.steps}>
          {w.how.visit.map(s => (
            <li key={s.title}>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={k.say}>{w.how.herTerms}</p>
      </section>

      <section className={k.sec} aria-labelledby="app-steps">
        <h2 id="app-steps" className={k.kicker}>
          {w.how.practicalTitle}
        </h2>
        <ol className={k.steps}>
          {w.how.steps.map(s => (
            <li key={s.title}>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={k.sec} aria-labelledby="app-discretion">
        <h2 id="app-discretion" className={k.kicker}>
          {w.how.discretionTitle}
        </h2>
        <ul className={k.rows}>
          {w.how.discretion.map(d => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section className={k.sec} aria-labelledby="app-hours">
        <h2 id="app-hours" className={k.kicker}>
          {t.hoursTitle}
        </h2>
        {days?.length ? (
          <>
            <ol className={k.rows}>
              {days.map(d => {
                const today = d.day.value.slice(0, 3).toLowerCase() === todayKey;
                return (
                  <li key={d.day.value} data-pair="" data-now={today || undefined} data-closed={d.closed || undefined} aria-current={today ? 'date' : undefined}>
                    <span>{d.day.label}</span>
                    <span>{d.closed || !d.spans.length ? t.closed : d.spans.map(sp => sp.text).join(', ')}</span>
                  </li>
                );
              })}
            </ol>
            {view.hours?.exceptions?.map(e => (
              <p key={e.key} className={k.note}>
                {e.datesText} · {e.label || e.kind.label}
                {e.spans ? ` · ${e.spans.map(sp => sp.text).join(', ')}` : ''}
              </p>
            ))}
            {hoursNote && <p className={k.note}>{hoursNote}</p>}
          </>
        ) : (
          <p className={k.note} style={{ marginTop: 0 }}>
            {c.hoursAll}
          </p>
        )}
      </section>

      {contact && (
        <section className={k.sec} aria-labelledby="app-contact">
          <h2 id="app-contact" className={k.kicker}>
            {t.contactTitle}
          </h2>
          <a href={telHref(contact.phone)} className={k.number}>
            {phoneText(contact.phone)}
          </a>
          <p className={k.note} style={{ marginTop: 0 }}>
            {w.cta.sub}
          </p>
          <div className={k.actions}>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={k.btn} data-kind="write">
                <WriteIcon size={18} />
                {w.landing.whatsapp}
              </a>
            ) : (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={contact.phone} className={k.btn} data-kind="write">
                {w.nav.write}
              </MessageButton>
            )}
            <a href={telHref(contact.phone)} className={k.btn}>
              <PhoneIcon size={18} />
              {w.cta.call}
            </a>
          </div>
        </section>
      )}

      {c.faq.length > 0 && (
        <section className={k.sec} aria-labelledby="app-faq">
          <h2 id="app-faq" className={k.kicker}>
            {c.faqTitle}
          </h2>
          <div className={k.answers}>
            {c.faq.map(f => (
              <details key={f.key}>
                <summary>
                  {f.q}
                  <i aria-hidden />
                </summary>
                {f.a.map(p => (
                  <p key={p}>{p}</p>
                ))}
              </details>
            ))}
          </div>
        </section>
      )}

      <nav className={k.sec} aria-label={w.nav.how}>
        <Link href="/prices" className={k.more}>
          {c.pricesTitle}
          <ChevronIcon size={16} />
        </Link>
        <Link href="/venues" className={k.more}>
          {w.how.housesLink}
          <ChevronIcon size={16} />
        </Link>
      </nav>
    </div>
  );
}
