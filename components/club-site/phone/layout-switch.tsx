'use client';
// For the pitch: her page on a phone in each of its layouts, Sheet, Flat tabs or Raised tabs, at one tap in the menu's
// settings (angels/site-menu.tsx). Open on her page, she stays where she is and only the shell around her changes.
//
// To take it out once the club has chosen: remove `phoneLayoutSwitch` from the club's config and set `phoneProfile`.
import { PHONE_CHOICES, type PhoneChoice } from '@/lib/club-site/phone-layout';
import { cn } from '@/lib/utils';
import { pickLayout, useKeptChoice } from './layout-choice';

export interface LayoutLabels {
  label: string;
  names: Record<PhoneChoice, string>;
}

export function LayoutSwitch({ labels, start, className, activeClass }: { labels: LayoutLabels; /** what her page opens in without a pick */ start: PhoneChoice; className?: string; activeClass?: string }) {
  const on = useKeptChoice(start);
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {PHONE_CHOICES.map(v => (
        <button key={v} type="button" role="radio" aria-checked={v === on} className={cn(v === on && activeClass)} onClick={() => pickLayout(v)}>
          {labels.names[v]}
        </button>
      ))}
    </div>
  );
}
