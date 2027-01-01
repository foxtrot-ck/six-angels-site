'use client';
// For the pitch: the women page as a flight, a row or a grid, at one tap in the menu (site-menu.tsx). Open on that page,
// the filter stays and only the way the women are shown changes.
//
// To take it out once the club has chosen: remove `womenViewSwitch` from the club's config and set `womenView`.
import { isWomenView, WOMEN_VIEW_COOKIE, WOMEN_VIEWS, type WomenView } from '@/lib/club-site/women-view';
import { cn } from '@/lib/utils';
import { keptChoice } from '../kept-choice';

const { pick, useShown, useKept } = keptChoice(WOMEN_VIEW_COOKIE, isWomenView);
export const useWomenView = useShown;

export interface WomenViewLabels {
  label: string;
  names: Record<WomenView, string>;
}

export function WomenViewSwitch({ labels, start, className, activeClass }: { labels: WomenViewLabels; /** what the page opens in without a pick */ start: WomenView; className?: string; activeClass?: string }) {
  const on = useKept(start);
  return (
    <div role="radiogroup" aria-label={labels.label} className={className}>
      {WOMEN_VIEWS.map(v => (
        <button key={v} type="button" role="radio" aria-checked={v === on} className={cn(v === on && activeClass)} onClick={() => pick(v)}>
          {labels.names[v]}
        </button>
      ))}
    </div>
  );
}
