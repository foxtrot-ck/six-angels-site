'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

const chip = (selected: boolean) =>
  cn(
    'flex h-9 items-center gap-2 rounded-pill border px-4 text-ui font-medium transition-[background-color,border-color,color] duration-2 ease-out',
    selected ? 'border-foreground bg-foreground text-background' : 'border-transparent bg-muted hover:border-foreground/30',
  );
const countClass = (selected: boolean) => cn('text-small tabular-nums', selected ? 'text-background/70' : 'text-muted-foreground');

interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> {
  selected: boolean;
  count?: number;
  /** the green "in today" dot before the label */
  dot?: boolean;
  children: ReactNode;
}

/** one quick filter: a pill toggle with its count (the grid's kind chips, a club's house filter) */
export function FilterChip({ selected, count, dot = false, children, ...rest }: FilterChipProps) {
  return (
    <button type="button" aria-pressed={selected} className={chip(selected)} {...rest}>
      {dot && <span aria-hidden className="size-2 rounded-full bg-positive" />}
      {children}
      {count !== undefined && <span className={countClass(selected)}>{count}</span>}
    </button>
  );
}

export interface FilterChipItem {
  id: string;
  label: string;
  count?: number;
  dot?: boolean;
}

/**
 * One choice out of a row of filter chips, scrolling sideways on phones and wrapping from 768px (`wrap`: wrapping
 * everywhere). A club site's house filter ("In today", "All", each house) uses it as it is.
 */
export function FilterChips({ label, items, selected, onSelect, wrap = false }: { label: string; items: FilterChipItem[]; selected: string; onSelect: (id: string) => void; wrap?: boolean }) {
  return (
    <ul
      aria-label={label}
      className={cn(
        'flex gap-2',
        // sideways on phones: the row fades at both edges so a half-hidden chip reads as "more this way",
        // and the scroll padding keeps the first/last chip clear of the fade
        wrap ? 'flex-wrap' : 'scrollbar-none -mx-(--gutter) overflow-x-auto px-(--gutter) [mask-image:linear-gradient(90deg,transparent,black_28px,black_calc(100%-28px),transparent)] [scroll-padding-inline:var(--gutter)] md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]',
      )}
    >
      {items.map(item => (
        <li key={item.id} className="shrink-0">
          <FilterChip selected={selected === item.id} count={item.count} dot={item.dot} onClick={() => onSelect(item.id)}>
            {item.label}
          </FilterChip>
        </li>
      ))}
    </ul>
  );
}
