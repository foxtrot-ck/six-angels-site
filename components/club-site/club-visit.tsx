// The club's own sections on her page in the stage layout (ClubProfilePage `after`), for a club with one house whose
// address is on the site (Club Maxim): when it is open, where it is and the way there, how it is paid, and its house
// rules (how a visit goes, discretion, the entry: clubs/<id>/house.ts). The same for every woman; in the directory's
// parts (Section, label / value rows), so the club's theme gives them its look. What Maxim's old page showed in its
// "Prices & info" and "House rules" sheets, nothing added.
import { ArrowUpRight } from 'lucide-react';
import { Section } from '@/components/profile/section';
import { CLUB_HOUSES } from '@/clubs/houses';
import { say } from '@/lib/club-site/house';
import { clubStrings } from '@/lib/club-site/i18n';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { cn } from '@/lib/utils';

const WORDS = {
  en: { visit: 'The club', rules: 'House rules', arrival: 'Arrival', discretion: 'Discretion', entry: 'Entry' },
  de: { visit: 'Der Club', rules: 'Hausregeln', arrival: 'Ankommen', discretion: 'Diskretion', entry: 'Eintritt' },
};

function Rows({ items }: { items: { label: string; value: string; strong?: boolean }[] }) {
  return (
    <dl className="grid">
      {items.map(r => (
        <div key={r.label} className="flex items-baseline justify-between gap-6 border-b border-rule py-3 text-ui">
          <dt className="text-muted-foreground">{r.label}</dt>
          <dd className={cn('text-right tabular-nums', r.strong && 'font-medium')}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ClubVisit({ data }: { data: ClubPageData }) {
  const { site, locale } = data;
  const t = clubStrings(locale);
  const w = locale.startsWith('de') ? WORDS.de : WORDS.en;
  const hours = site.view.hours;
  const transit = site.view.location?.access?.transit?.map(x => x.text) ?? [];
  const payment = site.view.prices?.paymentMethods?.map(m => m.label) ?? [];
  const house = CLUB_HOUSES[site.config.id];
  const hasVisit = !!(hours?.summary?.length || hours?.note || data.address || payment.length);
  return (
    <>
      {hasVisit && (
        <Section id="visit" title={w.visit} intro={hours?.status?.text}>
          <div className="grid gap-8">
            {!!(hours?.summary?.length || hours?.note) && (
              <div>
                <h3 className="mb-1 text-small text-muted-foreground">{t.hours}</h3>
                {!!hours.summary?.length && <Rows items={hours.summary.map(r => ({ label: r.daysText, value: r.spansText }))} />}
                {hours.note && <p className="mt-1 text-ui text-muted-foreground">{hours.note}</p>}
              </div>
            )}
            {data.address && (
              <div>
                <h3 className="mb-2 text-small text-muted-foreground">{t.address}</h3>
                <p className="text-body">{data.address}</p>
                {transit.length > 0 && <p className="mt-1 text-ui text-muted-foreground">{transit.join(' · ')}</p>}
                {data.directions ? (
                  <a href={data.directions} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-ui font-semibold underline-offset-4 hover:underline">
                    {t.directions}
                    <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                ) : (
                  <p className="mt-3 text-small text-muted-foreground" data-testid="demo-directions">
                    {t.demoDirections}
                  </p>
                )}
              </div>
            )}
            {payment.length > 0 && <Rows items={[{ label: t.payment, value: payment.join(' · ') }]} />}
          </div>
        </Section>
      )}
      {house && (
        <Section id="house-rules" title={w.rules}>
          <div className="grid gap-8">
            <div>
              <h3 className="mb-1 text-small text-muted-foreground">{w.arrival}</h3>
              <ol className="divide-y divide-rule border-b border-rule">
                {house.arrival.map(step => (
                  <li key={step.title.en} className="py-3 text-ui">
                    <span className="block font-medium">{say(step.title, locale)}</span>
                    <span className="block text-pretty text-muted-foreground">{say(step.text, locale)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mb-1 text-small text-muted-foreground">{w.discretion}</h3>
              <ul className="divide-y divide-rule border-b border-rule">
                {house.discretion.map(x => (
                  <li key={x.en} className="py-3 text-ui text-pretty">
                    {say(x, locale)}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 text-small text-muted-foreground">{w.entry}</h3>
              <ul className="divide-y divide-rule border-b border-rule">
                <li className="py-3 text-ui text-pretty">{say(house.entryNote, locale)}</li>
                <li className="py-3 text-ui text-pretty">{say(house.hoursNote, locale)}</li>
              </ul>
            </div>
          </div>
        </Section>
      )}
    </>
  );
}
