// The prices (6 Angels; /prices, a tab of its own): the club's prices as rows on hairlines (only as the club's record
// gives them; Slip, kit/slip.module.css), the entry, what is included, the bonus for every 6th visit and its terms, and how to pay. Everything from the
// club's record and words; a part without data is left out. No booking and no payment here.
import Link from 'next/link';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';
import { clubNote } from './app-data';
import { ChevronIcon } from './app-icons';
import { AppTitle } from './app-title';
import a from './app.module.css';
import k from '../kit/slip.module.css';

export function AppPrices({ data }: { data: ClubPageData }) {
  const { site } = data;
  const w = angelsWords(data.locale);
  const c = w.club;
  const { view, config } = site;
  const status = view.hours?.status;
  const prices = config.sections.prices && view.prices ? { ...view.prices, note: clubNote(data, view.prices.note) } : undefined;
  const rows = prices && !prices.setByEachWorker ? (prices.rateCard?.settings ?? []).flatMap(s => s.rows.map(r => ({ key: `${s.setting.value}-${r.key}`, label: (prices.rateCard?.settings.length ?? 0) > 1 ? `${r.label.label} · ${s.setting.label}` : r.label.label, price: r.price }))) : [];

  return (
    <div className={cn(a.app, a.reading, k.slip)}>
      <AppTitle
        title={c.pricesTitle}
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
        sub={w.how.paymentText}
      />

      {prices && (rows.length > 0 || prices.note || prices.setByEachWorker || prices.guestFees?.length) && (
        <section className={k.sec} aria-labelledby="app-prices">
          <h2 id="app-prices" className={k.kicker}>
            {c.pricesTitle}
          </h2>
          {rows.length > 0 && (
            <ul className={k.rows}>
              {rows.map(r => (
                <li key={r.key} data-pair="" data-price="">
                  <span>{r.label}</span>
                  <span>{r.price}</span>
                </li>
              ))}
            </ul>
          )}
          {prices.guestFees?.length ? (
            <>
              <p className={k.kicker} style={{ marginTop: rows.length ? 28 : 0 }}>
                {w.how.entry}
              </p>
              <ul className={k.rows}>
                {prices.guestFees.map(f => (
                  <li key={f.key} data-pair="" data-price="">
                    <span>{f.label.label}</span>
                    <span>{f.price}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {(prices.note || (prices.setByEachWorker && !rows.length)) && (
            <p className={k.note} style={{ marginTop: rows.length || prices.guestFees?.length ? 12 : 0 }}>
              {prices.note ?? w.profile.ratesNote}
            </p>
          )}
          {prices.included?.length ? (
            <>
              <p className={k.kicker} style={{ marginTop: 28 }}>
                {w.how.included}
              </p>
              <ul className={k.rows}>
                {prices.included.map(x => (
                  <li key={x.value}>{x.label}</li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      )}

      <section className={k.sec} aria-labelledby="app-bonus">
        <p className={k.figure} aria-hidden>
          {c.bonusFigure}
        </p>
        <h2 id="app-bonus" className={k.h2} style={{ marginBottom: 4 }}>
          {c.bonusTitle}
        </h2>
        <p className={k.note} style={{ marginTop: 0, marginBottom: 20 }}>
          {c.bonusLead}
        </p>
        {c.bonus.length > 0 && (
          <ul className={k.rows}>
            {c.bonus.map(b => (
              <li key={b.key}>
                {b.title}
                {b.sub && <small>{b.sub}</small>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {prices?.paymentMethods?.length ? (
        <section className={k.sec} aria-labelledby="app-payment">
          <h2 id="app-payment" className={k.kicker}>
            {w.how.paymentTitle}
          </h2>
          <ul className={k.rows}>
            {prices.paymentMethods.map(x => (
              <li key={x.value}>{x.label}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className={k.sec} aria-label={c.pricesTitle}>
        <Link href="/how-it-works" className={k.more}>
          {w.nav.how}
          <ChevronIcon size={16} />
        </Link>
      </nav>
    </div>
  );
}
