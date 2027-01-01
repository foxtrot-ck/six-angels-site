'use client';
// One choice that narrows a list ("In today", "All", each venue, with counts). From 768px one slim bar after the filter
// at the top of awwwards.com/websites (Matthew, 2026-12-24): the quick choices stand in it as words, the venues open as a
// list under theirs. On a phone a row of filters is clumsy and pushes the pictures down, so there is one button instead,
// with what is showing now beside it, and it opens a sheet with the same choices, a thumb high; a tap chooses and closes
// it. The rule for every club site of ours (Matthew, 2026-12-24). The sheet closes on its handle pulled down, the veil,
// Escape and Back. `compact` keeps the one button on wide screens too, over a small menu (6 Angels' women page).
import { DropdownMenu } from 'radix-ui';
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
}

/** choices of one kind (the venues): a list under one word in the bar, a group of its own in the sheet */
export interface ClubFilterGroup {
  label: string;
  items: ClubFilterItem[];
}

export interface ClubFilterLabels {
  /** the button on a phone, and the sheet's title */
  filter: string;
  /** the bar, for a screen reader */
  filters: string;
  close: string;
}

function Choice({ item }: { item: ClubFilterItem }) {
  return (
    <>
      <span className={f.label}>
        {item.dot && <i className={f.dot} aria-hidden />}
        {item.label}
      </span>
      <span className={f.count}>{item.count}</span>
    </>
  );
}

interface ClubFilterProps {
  labels: ClubFilterLabels;
  items: ClubFilterItem[];
  group: ClubFilterGroup;
  selected: string;
  onSelect: (id: string) => void;
  /** one button from 768px up as well, in place of the bar */
  compact?: boolean;
  /** on a phone only the button's icon, to stand beside the page's title; what is showing then stands with the title */
  iconOnly?: boolean;
  /** the choice that narrows nothing (everyone): chosen, the button stays quiet and the choice is not lit like a filter */
  base?: string;
}

export function ClubFilter({ labels, items, group, selected, onSelect, compact, iconOnly, base }: ClubFilterProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useBackClose(open, close);
  const narrowed = base === undefined || selected !== base;
  const inGroup = group.items.find(i => i.id === selected);
  const now = inGroup ?? items.find(i => i.id === selected);
  const sheetList = (choices: ClubFilterItem[]) =>
    choices.length > 0 && (
      <ul className={f.list}>
        {choices.map(i => (
          <li key={i.id}>
            <button
              type="button"
              aria-pressed={i.id === selected}
              data-base={i.id === base ? '' : undefined}
              onClick={() => {
                onSelect(i.id);
                close();
              }}
            >
              <Choice item={i} />
            </button>
          </li>
        ))}
      </ul>
    );
  const showing = (
    <p className={f.now} aria-live="polite">
      {now?.dot && <i className={f.dot} aria-hidden />}
      <span className={f.nowLabel}>{now?.label}</span>
      <span className={f.count}>{now?.count}</span>
    </p>
  );
  const sliders = (
    <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <path d="M2.5 6.5h7M14.5 6.5h3M2.5 13.5h3M10.5 13.5h7" />
      <circle cx="12" cy="6.5" r="2.3" />
      <circle cx="8" cy="13.5" r="2.3" />
    </svg>
  );
  const options = (choices: ClubFilterItem[]) =>
    choices.map(i => (
      <DropdownMenu.RadioItem key={i.id} value={i.id} className={f.option}>
        <Choice item={i} />
      </DropdownMenu.RadioItem>
    ));
  const desk = compact ? (
    <div className={f.compact}>
      {showing}
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger className={f.open} data-active={base !== undefined && narrowed ? '' : undefined}>
          {sliders}
          {labels.filter}
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className={f.menu} align="end" sideOffset={10} collisionPadding={16} aria-label={labels.filters}>
            <DropdownMenu.RadioGroup value={selected} onValueChange={onSelect}>
              {options(items)}
              {group.items.length > 0 && <DropdownMenu.Separator className={f.separator} />}
              {options(group.items)}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  ) : (
    <div className={f.desk} role="group" aria-label={labels.filters}>
      {items.map(i => (
        <button key={i.id} type="button" className={f.entry} aria-pressed={i.id === selected} onClick={() => onSelect(i.id)}>
          <Choice item={i} />
        </button>
      ))}
      {group.items.length > 0 && (
        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger className={f.entry} data-chosen={inGroup ? '' : undefined}>
            {inGroup ? <Choice item={inGroup} /> : group.label}
            <svg className={f.chevron} viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
            </svg>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className={f.menu} align="start" sideOffset={12} collisionPadding={16} aria-label={group.label}>
              <DropdownMenu.RadioGroup value={selected} onValueChange={onSelect}>
                {options(group.items)}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
    </div>
  );
  return (
    <>
      {desk}
      <div className={f.bar} data-icon={iconOnly ? '' : undefined}>
        {showing}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className={f.open} data-quiet={narrowed ? undefined : ''}>
            {sliders}
            <span className={f.word}>{labels.filter}</span>
          </DialogTrigger>
          <SheetContent className={f.sheet} onDragClose={close} showClose={false} aria-describedby={undefined}>
            <header className={f.head}>
              <DialogTitle className={f.title}>{labels.filter}</DialogTitle>
              <DialogCloseButton label={labels.close} className={f.close} />
            </header>
            <div className={f.lists}>
              {sheetList(items)}
              {sheetList(group.items)}
            </div>
          </SheetContent>
        </Dialog>
      </div>
    </>
  );
}
