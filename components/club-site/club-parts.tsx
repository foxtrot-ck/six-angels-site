// The parts of the club page (/club): each renders only when the club's content has it.
import Image from 'next/image';
import type { ReactNode } from 'react';
import { AiBadge } from '@/components/directory/ai-badge';
import type { VenuePhotoView } from '@/lib/club-site/content';
import type { ClubView, PriceItemView } from '@/lib/directory/club-view';
import { cn } from '@/lib/utils';

export function Part({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('grid content-start gap-4 border-t border-rule pt-6 scroll-mt-28', className)} data-club-part={id}>
      <h2 id={`${id}-heading`} className="font-display text-[1.375rem] leading-7 tracking-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Rows({ rows }: { rows: { key: string; label: ReactNode; value: ReactNode }[] }) {
  if (!rows.length) return null;
  return (
    <dl className="grid text-ui">
      {rows.map(row => (
        <div key={row.key} className="flex items-baseline justify-between gap-6 border-b border-rule py-2.5">
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="text-right font-medium tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export const Paragraphs = ({ text }: { text?: string }) =>
  text ? (
    <div className="grid max-w-prose gap-3 text-body text-foreground/85">
      {text.split(/\n\s*\n/).map(p => (
        <p key={p}>{p}</p>
      ))}
    </div>
  ) : null;

const priceRows = (items: PriceItemView[] | undefined) => (items ?? []).map(i => ({ key: i.key, label: i.label.label, value: i.price }));

/** the club's one price table: the rate card per setting, guest fees, extras, what is included */
export function PriceTable({ prices, labels }: { prices: NonNullable<ClubView['prices']>; labels: { fees: string; extras: string; included: string } }) {
  return (
    <div className="grid gap-6">
      {prices.rateCard?.settings.map(s => (
        <div key={s.setting.value} className="grid gap-2">
          {prices.rateCard!.settings.length > 1 && <h3 className="text-ui font-semibold">{s.setting.label}</h3>}
          <Rows rows={priceRows(s.rows)} />
        </div>
      ))}
      {prices.guestFees?.length ? (
        <div className="grid gap-2">
          <h3 className="text-ui font-semibold">{labels.fees}</h3>
          <Rows rows={prices.guestFees.map(f => ({ key: f.key, label: [f.label.label, f.days, f.from].filter(Boolean).join(' · '), value: f.price }))} />
        </div>
      ) : null}
      {prices.extras?.length ? (
        <div className="grid gap-2">
          <h3 className="text-ui font-semibold">{labels.extras}</h3>
          <Rows rows={priceRows(prices.extras)} />
        </div>
      ) : null}
      {prices.included?.length ? (
        <p className="text-ui">
          <span className="text-muted-foreground">{labels.included}: </span>
          {prices.included.map(i => i.label).join(', ')}
        </p>
      ) : null}
      {prices.note && <p className="text-small text-muted-foreground">{prices.note}</p>}
    </div>
  );
}

/** the venue photos: a strip on phones, a grid from 768px; generated ones whole and labelled */
export function VenuePhotos({ photos, label }: { photos: VenuePhotoView[]; label: string }) {
  if (!photos.length) return null;
  return (
    // focusable so the strip scrolls by keyboard too (axe: scrollable-region-focusable)
    <ul aria-label={label} tabIndex={0} className="scrollbar-none -mx-(--gutter) flex snap-x snap-mandatory gap-2 overflow-x-auto px-(--gutter) scroll-px-(--gutter) md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
      {photos.map((p, i) => (
        <li key={p.url} className={cn('relative aspect-[4/3] w-[85%] shrink-0 snap-start overflow-hidden rounded-media bg-muted md:w-auto', i === 0 && 'md:col-span-2 md:row-span-2 md:aspect-auto')}>
          <Image src={p.url} alt={p.alt} fill unoptimized sizes="(min-width: 768px) 33vw, 85vw" loading={i === 0 ? 'eager' : 'lazy'} data-generated={p.aiLabel ? '' : undefined} className="object-cover" />
          {p.aiLabel && <AiBadge label={p.aiLabel} />}
        </li>
      ))}
    </ul>
  );
}
