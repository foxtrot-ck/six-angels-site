'use client';
// The bar over the women: the filter, and beside it one button for each way the club shows its women (config `womenViews`,
// lib/club-site/women-view.ts). A club with one way has no switch. The pick goes into a cookie and the page is asked for
// again, so the server draws the right view at once on the next visit too; the filter in the address stays.
import { useRouter } from 'next/navigation';
import { useEffect, useOptimistic, useTransition, type ReactNode } from 'react';
import { WOMEN_VIEW_COOKIE, WOMEN_VIEW_MAX_AGE, WOMEN_VIEW_PARAM, type WomenView } from '@/lib/club-site/women-view';
import s from './view-switch.module.css';

export interface ViewSwitchProps {
  /** the views the club offers, the first is its own choice */
  views: readonly WomenView[];
  /** the one on show */
  view: WomenView;
  labels: Record<WomenView, string> & { label: string };
}

const ICONS: Record<WomenView, ReactNode> = {
  // one behind the other
  flight: <path d="M3.5 2.5h7M2.8 5.8h8.4M4 9.5h12v8H4z" transform="translate(0 -.2)" />,
  // side by side
  row: <path d="M2.5 4.5v11M6 4.5h8v11H6zM17.5 4.5v11" />,
  grid: <path d="M3 3h5.5v5.5H3zM11.5 3H17v5.5h-5.5zM3 11.5h5.5V17H3zM11.5 11.5H17V17h-5.5z" />,
};

const keep = (view: WomenView) => {
  document.cookie = `${WOMEN_VIEW_COOKIE}=${view}; path=/; max-age=${WOMEN_VIEW_MAX_AGE}; samesite=lax`;
};

/** the address says no view any more: it would win over the pick */
function dropView() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(WOMEN_VIEW_PARAM)) return;
  url.searchParams.delete(WOMEN_VIEW_PARAM);
  window.history.replaceState(null, '', url);
}

/** the filter as the address's own (?in=today, ?venue=<id>), for a reload or a link sent on; `id` null: everybody the view starts with */
export function showFilter(id: string | null) {
  const url = new URL(window.location.href);
  url.searchParams.delete('in');
  url.searchParams.delete('venue');
  if (id === 'today') url.searchParams.set('in', 'today');
  else if (id) url.searchParams.set('venue', id);
  window.history.replaceState(null, '', url);
}

export function ViewBar({ views, view, labels, children }: ViewSwitchProps & { /** the filter */ children: ReactNode }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [on, setOn] = useOptimistic(view);
  const offered = views.includes(view);

  // opened by an address that names it (/women-row, a link sent on): from here on it is the visitor's pick
  useEffect(() => {
    if (!offered || !new URLSearchParams(window.location.search).has(WOMEN_VIEW_PARAM)) return;
    keep(view);
    dropView();
  }, [offered, view]);

  const pick = (v: WomenView) => {
    if (v === view) return;
    keep(v);
    dropView();
    start(() => {
      setOn(v);
      router.refresh();
    });
  };

  return (
    <div className={s.bar}>
      {children}
      {views.length > 1 && (
        <div role="group" aria-label={labels.label} className={s.switch}>
          {views.map(v => (
            <button key={v} type="button" aria-pressed={v === on} aria-label={labels[v]} title={labels[v]} onClick={() => pick(v)}>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {ICONS[v]}
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
