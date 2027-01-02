'use client';
// The women as photo cards, the plainest way to show them (config `womenViews`, "grid"): two across on a phone, up to four
// on a wide screen, everyone, those in today first. The card is the kit's (kit/woman-card.tsx); the page scrolls.
import { useGirlFilter, type ClubListLabels } from '../club-girls-list';
import { ClubFilter } from '../kit/club-filter';
import { WomanCard, WomanGrid } from '../kit/woman-card';
import app from './app.module.css';
import { showFilter, ViewBar, type ViewSwitchProps } from './view-switch';
import s from './women-grid.module.css';
import type { RowWoman } from './women-row-data';

export interface WomenGridProps {
  title: string;
  women: RowWoman[];
  /** as in the row (women-row.tsx) */
  said?: boolean;
  labels: ClubListLabels;
  /** the filter it starts on: "today", "all" or a venue's id */
  start: string;
  switcher: ViewSwitchProps;
}

/** the cards of the first screen, whose photos do not wait */
const EAGER = 8;

export function WomenGrid({ title, women, said, labels, start, switcher }: WomenGridProps) {
  const { filter, setFilter, shown, bar } = useGirlFilter(women, labels, start);
  const select = (id: string) => {
    setFilter(id);
    showFilter(id === 'all' ? null : id);
  };
  // said once under the cards, as under the row (women-row.tsx)
  const noted = said ? shown.filter(w => !w.example) : shown;
  const example = noted.some(w => w.example) ? labels.exampleProfile : undefined;
  const notes = [example, noted.map(w => w.photo?.aiLabel).find(Boolean)].filter(Boolean);
  return (
    <main className={`${app.app} ${s.page}`} data-screen-frame="">
      <h1 className={s.title}>{title}</h1>
      <div className={s.filter}>
        <ViewBar {...switcher}>
          <ClubFilter {...bar} onSelect={select} compact base="all" />
        </ViewBar>
      </div>
      {shown.length ? (
        <WomanGrid few={shown.length < 5}>
          {shown.map((w, i) => (
            <li key={w.id}>
              <WomanCard href={w.href} name={w.name} age={w.age} photo={w.photo} when={w.when} today={w.today} town={w.house?.town} eager={i < EAGER} />
            </li>
          ))}
        </WomanGrid>
      ) : (
        <p className={s.nobody}>{filter === 'today' ? labels.nobodyToday : labels.nobody}</p>
      )}
      {notes.length > 0 && (
        <p className={s.note} data-testid={example ? 'example-profile-badge' : undefined}>
          {notes.join(' · ')}
        </p>
      )}
    </main>
  );
}
