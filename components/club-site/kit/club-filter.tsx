'use client';
// One choice that narrows a list ("In today", "All", each venue, with counts). From 768px a row of pills. On a phone a
// row of pills is clumsy and pushes the pictures down, so there is one button instead, with what is showing now beside
// it, and it opens a sheet with the same choices, a thumb high; a tap chooses and closes it. The rule for every club
// site of ours (Matthew, 2026-12-24). Closes on its handle pulled down, the veil, Escape and Back.
import { useCallback, useState } from 'react';
import { Dialog, DialogCloseButton, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SheetContent } from '@/components/ui/sheet';
import { useBackClose } from '../use-back-close';
import f from './club-filter.module.css';

export interface ClubFilterItem {
  id: string;
  label: string;
  count: number;
  /** the green "in today" dot before the label */
  dot?: boolean;
  /** starts a new group in the sheet (the first venue) */
  gap?: boolean;
}

export interface ClubFilterLabels {
  /** the button on a phone, and the sheet's title */
  filter: string;
  /** the row of pills, for a screen reader */
  filters: string;
  close: string;
}

export function ClubFilter({ labels, items, selected, onSelect }: { labels: ClubFilterLabels; items: ClubFilterItem[]; selected: string; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useBackClose(open, close);
  const now = items.find(i => i.id === selected);
  const options = (pick: (id: string) => void) =>
    items.map(i => (
      <li key={i.id} data-gap={i.gap || undefined}>
        <button type="button" aria-pressed={i.id === selected} onClick={() => pick(i.id)}>
          <span className={f.label}>
            {i.dot && <i className={f.dot} aria-hidden />}
            {i.label}
          </span>
          <span className={f.count}>{i.count}</span>
        </button>
      </li>
    ));
  return (
    <>
      <ul className={f.row} aria-label={labels.filters}>
        {options(onSelect)}
      </ul>
      <div className={f.bar}>
        <p className={f.now} aria-live="polite">
          {now?.dot && <i className={f.dot} aria-hidden />}
          <span className={f.nowLabel}>{now?.label}</span>
          <span className={f.count}>{now?.count}</span>
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className={f.open}>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
              <path d="M2.5 6.5h7M14.5 6.5h3M2.5 13.5h3M10.5 13.5h7" />
              <circle cx="12" cy="6.5" r="2.3" />
              <circle cx="8" cy="13.5" r="2.3" />
            </svg>
            {labels.filter}
          </DialogTrigger>
          <SheetContent className={f.sheet} onDragClose={close} showClose={false} aria-describedby={undefined}>
            <header className={f.head}>
              <DialogTitle className={f.title}>{labels.filter}</DialogTitle>
              <DialogCloseButton label={labels.close} className={f.close} />
            </header>
            <ul className={f.list}>
              {options(id => {
                onSelect(id);
                close();
              })}
            </ul>
          </SheetContent>
        </Dialog>
      </div>
    </>
  );
}
