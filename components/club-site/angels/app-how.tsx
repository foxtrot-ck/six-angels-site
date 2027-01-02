// "So läuft's" (6 Angels; /how-it-works): one screen, no scroll, like the home page (Matthew, 2026-12-24). The title, the
// visit in three numbered rows on hairlines, under the title what the women decide themselves, then the hours, WhatsApp and the call; from 768px up
// the title and the women's line stand on the left, the rows and the hours on the right. Prices, the bonus and paying are
// on /prices, the towns on /venues, the operator on /legal. A window too low for the text grows and scrolls: nothing is cut.
import { clubWords } from '@/lib/club-site/wording';
import { demoSafeTelHref, whatsappHref } from '@/lib/club-site/contact';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';
import { MessageButton } from '../message-button';
import { clubContactOf, clubNote, spansText } from './app-data';
import { PhoneIcon, WriteIcon } from './app-icons';
import a from './app.module.css';
import h from './how.module.css';

export async function AppHow({ data }: { data: ClubPageData }) {
  const { site, locale, now } = data;
  const w = await clubWords(locale);
  const contact = clubContactOf(site.config);
  const wa = contact ? whatsappHref(contact.whatsapp) : null;
  const tel = contact ? demoSafeTelHref(contact.phone) : null;
  const hours = site.view.hours;
  const todayKey = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: site.timezone }).format(now).slice(0, 3).toLowerCase();
  const today = hours?.days?.find(d => d.day.value.slice(0, 3).toLowerCase() === todayKey);
  const note = clubNote(data, hours?.note);
  // a holiday or a closure: the one that covers today replaces its hours, the next one is announced under them
  const todayIso = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: site.timezone }).format(now);
  const change = hours?.exceptions?.filter(e => (e.dateTo ?? e.date) >= todayIso).sort((x, y) => x.date.localeCompare(y.date))[0];
  // its own name where the club gave one, then its hours, else what it is (closed)
  const changeParts = change && [change.label === change.kind.label ? '' : change.label, change.spans?.length ? spansText(change.spans) : change.kind.label];
  const changeText = change && `${change.datesText}: ${changeParts?.filter(Boolean).join(', ')}`;
  const changedToday = !!change && change.date <= todayIso;

  return (
    <div className={cn(a.app, h.how)} data-one-screen="" data-screen-frame="">
      <h1 className={h.title}>{w.how.title}</h1>

      {/* right under the title: what a guest should know first */}
      <p className={h.terms}>{w.how.herTerms}</p>

      <ol className={h.steps}>
        {w.how.screen.map((s, i) => (
          <li key={i} className={h.step}>
            <span className={h.no} aria-hidden>
              {i + 1}
            </span>
            <div>
              <h2 className={h.name}>{s.title}</h2>
              <p className={h.text}>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className={h.foot}>
        {/* the club's own hours for today where its record has them */}
        {today || changedToday ? (
          <p className={h.hours}>
            <strong>{changedToday ? changeText : today && `${today.day.label}: ${today.closed || !today.spans.length ? w.app.closed : spansText(today.spans)}`}</strong>
            {!changedToday && changeText && <span>{changeText}</span>}
            {note && <span>{note}</span>}
          </p>
        ) : (
          <p className={h.hours}>
            <strong>{w.how.hours.flats}</strong>
            <span>{w.how.hours.girlshouse}</span>
            {changeText && <span>{changeText}</span>}
          </p>
        )}
        {contact && (
          <div className={h.reach}>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(h.write, a.press)}>
                <WriteIcon size={18} />
                {w.landing.whatsapp}
              </a>
            ) : (
              // TODO(chat): the club's private chat opens here (MessageButton's sheet until then)
              <MessageButton locale={locale} to="club" phone={contact.phone} className={cn(h.write, a.press)}>
                {w.nav.write}
              </MessageButton>
            )}
            {tel && (
              <a href={tel} className={cn(h.write, h.call, a.press)}>
                <PhoneIcon size={18} />
                {w.app.call}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
