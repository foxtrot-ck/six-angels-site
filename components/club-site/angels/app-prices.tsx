// The prices (6 Angels; /prices, a tab of its own): the club's prices as slot pills (only as the club's record gives
// them), the entry, what is included, the bonus for every 6th visit and its terms, and how to pay. Everything from the
// club's record and words; a part without data is left out. No booking and no payment here.
import Link from 'next/link';
import { angelsWords } from '@/clubs/six-angels/words';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';
import { clubNote } from './app-data';
import { ChevronIcon } from './app-icons';
import { AppTitle } from './app-title';
import a from './app.module.css';

export function AppPrices({ data }: { data: ClubPageData }) {
  const { site } = data;
  const w = angelsWords(data.locale);
  const c = w.club;
  const { view, config } = site;
  const status = view.hours?.status;
  const prices = config.sections.prices && view.prices ? { ...view.prices, note: clubNote(data, view.prices.note) } : undefined;
  const rows = prices && !prices.setByEachWorker ? (prices.rateCard?.settings ?? []).flatMap(s => s.rows.map(r => ({ key: `${s.setting.value}-${r.key}`, label: (prices.rateCard?.settings.length ?? 0) > 1 ? `${r.label.label} · ${s.setting.label}` : r.label.label, price: r.price }))) : [];

  return (
    <div className={cn(a.app, a.reading)}>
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
        <section className={a.block} aria-labelledby="app-prices">
          <div className={a.blockHead}>
            <h2 id="app-prices" className={a.blockTitle}>
              {c.pricesTitle}
            </h2>
          </div>
          {rows.length > 0 && (
            <ul className={a.slots}>
              {rows.map(r => (
                <li key={r.key} className={a.slot}>
                  <span className={a.slotLabel}>{r.label}</span>
                  <span className={a.slotPrice}>{r.price}</span>
                </li>
              ))}
            </ul>
          )}
          {prices.guestFees?.length ? (
            <>
              <p className={cn(a.mono, a.subTitle)}>{w.how.entry}</p>
              <ul className={a.slots}>
                {prices.guestFees.map(f => (
                  <li key={f.key} className={a.slot}>
                    <span className={a.slotLabel}>{f.label.label}</span>
                    <span className={a.slotPrice}>{f.price}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {(prices.note || (prices.setByEachWorker && !rows.length)) && (
            <p className={a.note} style={{ marginTop: rows.length ? 12 : 0 }}>
              {prices.note ?? w.profile.ratesNote}
            </p>
          )}
          {prices.included?.length ? (
            <>
              <p className={cn(a.mono, a.subTitle)}>{w.how.included}</p>
              <ul className={a.tags} style={{ marginTop: 0 }}>
                {prices.included.map(x => (
                  <li key={x.value} className={a.tag}>
                    {x.label}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      )}

      <section className={a.block} aria-labelledby="app-bonus">
        <div className={a.bonus}>
          <p className={a.bonusFigure} aria-hidden>
            {c.bonusFigure}
          </p>
          <div>
            <h2 id="app-bonus" className={a.blockTitle}>
              {c.bonusTitle}
            </h2>
            <p className={a.note} style={{ marginTop: 4 }}>
              {c.bonusLead}
            </p>
          </div>
        </div>
        {c.bonus.length > 0 && (
          <ul className={a.bonusList}>
            {c.bonus.map(b => (
              <li key={b.key}>
                <span>
                  {b.title}
                  {b.sub && <span className={a.dim}> · {b.sub}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={a.block} aria-labelledby="app-payment">
        <h2 id="app-payment" className={a.blockTitle}>
          {w.how.paymentTitle}
        </h2>
        {prices?.paymentMethods?.length ? (
          <ul className={a.tags}>
            {prices.paymentMethods.map(x => (
              <li key={x.value} className={a.tag}>
                {x.label}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <Link href="/how-it-works" className={cn(a.allLink, a.press)}>
        {w.nav.how}
        <ChevronIcon size={16} />
      </Link>
    </div>
  );
}
