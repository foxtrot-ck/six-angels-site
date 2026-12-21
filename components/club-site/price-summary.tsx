// The club's prices in short form on her page ("30 min CHF 150 · 1 hour CHF 250 …"), linking to the full table on
// /club. The model is stated, never implied: house guide prices with the final price agreed with her, or her own
// prices when the record says each worker sets them (then no house rows are shown as hers). Entry/suite fees are
// listed beside the time prices and the total line says what the total is made of — a time price alone is never
// presented as the whole price (fix pack §4). Placeholder prices carry their label in the page language.
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ClubView } from '@/lib/directory/club-view';
import { clubStrings, fill } from '@/lib/club-site/i18n';
import type { PitchPrices } from '@/lib/club-site/pitch-prices';

export function shortPrices(prices: ClubView['prices'], max = 4): { label: string; price: string }[] {
  const rows = prices?.rateCard?.settings[0]?.rows ?? [];
  return rows.slice(0, max).map(r => ({ label: r.label.label, price: r.price }));
}

export function PriceSummary({ prices, locale, id, placeholder = false }: { prices: ClubView['prices']; locale: string; id?: string; placeholder?: boolean }) {
  const rows = prices?.setByEachWorker ? [] : shortPrices(prices);
  const fees = prices?.guestFees ?? [];
  if (!rows.length && !fees.length && !prices?.setByEachWorker) return null;
  const t = clubStrings(locale);
  const feeText = fees.map(f => `${f.label.label} ${f.price}`).join(' · ');
  return (
    <section id={id} aria-labelledby={`${id ?? 'price'}-heading`} className="border-t border-rule py-10 md:py-14">
      <h2 id={`${id ?? 'price'}-heading`} className="font-display text-heading">
        {t.prices}
      </h2>
      <p className="mt-3 text-ui text-muted-foreground">{prices?.setByEachWorker ? t.pricesWorkerSet : t.pricesShort}</p>
      {placeholder && (
        <p className="mt-2 text-small font-semibold" data-testid="placeholder-prices">
          {t.placeholderPrices}
        </p>
      )}
      <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
        {rows.map(row => (
          <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-rule py-3 text-ui">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium tabular-nums">{row.price}</dd>
          </div>
        ))}
        {fees.map(f => (
          <div key={f.key} className="flex items-baseline justify-between gap-6 border-b border-rule py-3 text-ui">
            <dt className="text-muted-foreground">{f.label.label}</dt>
            <dd className="font-medium tabular-nums">{f.price}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-small text-muted-foreground" data-testid="price-total-note">
        {fees.length ? fill(t.priceTotalWithFees, { fees: feeText }) : t.priceTotalNoFees}
      </p>
      <Link href="/club#prices" className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-ui font-semibold underline-offset-4 hover:underline">
        {t.allPrices}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  );
}

/** her own example prices on a pitch whose club record has no price table: her stated rates and extras
 *  (lib/club-site/pitch-prices.ts), labelled as pitch examples, linking to the full example table */
export function ProfileExamplePrices({ prices, locale, id }: { prices: PitchPrices; locale: string; id?: string }) {
  if (!prices.rows.length && !prices.extras.length) return null;
  const t = clubStrings(locale);
  const rows = [
    ...prices.rows.map(r => ({ key: r.key, label: r.label, price: r.price })),
    ...prices.extras.map(x => ({ key: `x-${x.key}`, label: `${x.label} · ${t.extras}`, price: x.price })),
  ];
  return (
    <section id={id} aria-labelledby={`${id ?? 'price'}-heading`} className="border-t border-rule py-10 md:py-14">
      <h2 id={`${id ?? 'price'}-heading`} className="font-display text-heading">
        {t.prices}
      </h2>
      <p className="mt-3 text-ui text-muted-foreground">{t.pricesShort}</p>
      <p className="mt-2 text-small font-semibold" data-testid="placeholder-prices">
        {t.placeholderPrices}
      </p>
      <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
        {rows.map(row => (
          <div key={row.key} className="flex items-baseline justify-between gap-6 border-b border-rule py-3 text-ui">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium tabular-nums">{row.price}</dd>
          </div>
        ))}
      </dl>
      <Link href="/prices" className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-ui font-semibold underline-offset-4 hover:underline">
        {t.allPrices}
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  );
}
