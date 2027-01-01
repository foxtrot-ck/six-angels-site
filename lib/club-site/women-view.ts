// How the women page shows the women: the club's one choice (clubs/<id>/config.ts `womenView`, or the pitch settings).
// Every view gets the same women, filter and words (components/club-site/angels/women-page.tsx), so a site picks one by
// name, and a new way of showing them is one more name here and one more component there. Pure.
//
//   fly    one behind the other in the depth of the studio (fly-through.tsx)
//   row    side by side, the wheel or a finger moves the row (women-row.tsx)
//   grid   tiles, the page scrolls (women-grid.tsx)

export const WOMEN_VIEWS = ['fly', 'row', 'grid'] as const;
export type WomenView = (typeof WOMEN_VIEWS)[number];
export const DEFAULT_WOMEN_VIEW: WomenView = 'fly';
/** where the pitch's switch in the menu keeps the visitor's pick (config `womenViewSwitch`) */
export const WOMEN_VIEW_COOKIE = 'pitch-women-view';

export const isWomenView = (value: unknown): value is WomenView => typeof value === 'string' && (WOMEN_VIEWS as readonly string[]).includes(value);

/** the view a page opens in: the visitor's kept pick while the switch is offered, else the club's */
export function womenView(config: { womenView?: WomenView; womenViewSwitch?: boolean }, kept?: string): WomenView {
  return config.womenViewSwitch && isWomenView(kept) ? kept : (config.womenView ?? DEFAULT_WOMEN_VIEW);
}
