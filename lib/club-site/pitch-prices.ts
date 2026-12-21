// Example prices for a pitch whose club record carries no price table yet (ship-tonight fix pack: /prices was
// a dead end and her Prices section was empty). Nothing is invented: every figure comes from the shown
// profiles' own rate data (the gateway projection's rates and extra-fee services, lib/directory/profile-view.ts),
// and the surfaces label the table as pitch examples (clubStrings.placeholderPrices). Pure.
import { formatMoney } from '@/lib/directory/profile-view';
import type { ClubProfile } from './profile-adapter';

export interface PitchPriceRow {
  key: string;
  /** "1 hour", "2 hours · Outcall" */
  label: string;
  /** "from CHF 280" (the lowest of the shown profiles for that duration and setting) */
  price: string;
  amount: number;
}

export interface PitchPrices {
  rows: PitchPriceRow[];
  /** extra-fee services as the profiles state them ("Party vibe +CHF 150"), lowest first, one per service */
  extras: { key: string; label: string; price: string }[];
  /** the lowest time price across the shown profiles, for a "from CHF X" strip; null when no data */
  from: { amount: number; text: string } | null;
}

const DURATION_ORDER = ['30m', '45m', '1h', '90m', '2h', '3h', '4h', 'dinner_date', 'overnight', '1d', '1w'];

/**
 * The pitch example table from the shown profiles: per duration and setting the lowest stated amount (a
 * "from" price, never an average nobody charges), plus each extra-fee service once at its lowest stated extra.
 * Profiles without rate data contribute nothing; no data at all → empty rows and `from: null`.
 */
export function pitchPrices(profiles: ClubProfile[], locale: string): PitchPrices {
  const best = new Map<string, { label: string; amount: number; currency: string; duration: string; setting: string }>();
  const extras = new Map<string, { label: string; amount: number; currency: string }>();
  for (const profile of profiles) {
    const rates = profile.view.rates;
    if (rates) {
      for (const group of rates.settings) {
        for (const row of group.rows) {
          if (row.onRequest || row.amount === undefined) continue;
          const key = `${group.setting.value}:${row.duration.value}`;
          const label = rates.settings.length > 1 ? `${row.duration.label} · ${group.setting.label}` : row.duration.label;
          const held = best.get(key);
          if (!held || row.amount < held.amount) best.set(key, { label, amount: row.amount, currency: rates.currency, duration: row.duration.value, setting: group.setting.value });
        }
      }
    }
    for (const group of profile.view.services?.groups ?? []) {
      if (group.status.value !== 'extra_fee') continue;
      for (const item of group.items) {
        if (!item.extraPrice) continue;
        const held = extras.get(item.id);
        if (!held || item.extraPrice.amount < held.amount) extras.set(item.id, { label: item.label, amount: item.extraPrice.amount, currency: item.extraPrice.currency });
      }
    }
  }
  const rows = [...best.entries()]
    .sort((a, b) => DURATION_ORDER.indexOf(a[1].duration) - DURATION_ORDER.indexOf(b[1].duration) || a[1].setting.localeCompare(b[1].setting))
    .map(([key, r]) => ({ key, label: r.label, amount: r.amount, price: formatMoney(r.amount, r.currency, locale) }));
  const lowest = rows.reduce<PitchPriceRow | null>((min, r) => (!min || r.amount < min.amount ? r : min), null);
  return {
    rows,
    extras: [...extras.entries()]
      .sort((a, b) => a[1].amount - b[1].amount)
      .map(([key, e]) => ({ key, label: e.label, price: `+${formatMoney(e.amount, e.currency, locale)}` })),
    from: lowest ? { amount: lowest.amount, text: lowest.price } : null,
  };
}
