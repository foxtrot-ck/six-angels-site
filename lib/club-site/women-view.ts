// How the women page shows the women (config `womenViews`): one behind the other ("flight", components/club-site/angels/
// fly-through.tsx), side by side as cut-outs ("row", women-row.tsx) or as photo cards ("grid", women-grid.tsx). A club
// names the ones it wants, the first is the one a visitor gets; with more than one, a small switch beside the filter
// changes between them, and a cookie keeps the pick for the way back from her page and the next visit. ?view=<name> in
// the address wins, and shows a view the club does not offer too, to look at it. Pure.
export const WOMEN_VIEWS = ['flight', 'row', 'grid'] as const;
export type WomenView = (typeof WOMEN_VIEWS)[number];

export const WOMEN_VIEW_PARAM = 'view';
export const WOMEN_VIEW_COOKIE = 'women-view';
export const WOMEN_VIEW_MAX_AGE = 60 * 60 * 24 * 30;

export const isWomenView = (v: unknown): v is WomenView => (WOMEN_VIEWS as readonly unknown[]).includes(v);

/** the view to draw: the address's, else the visitor's last pick while the club still offers it, else the club's first */
export function womenView(offered: readonly WomenView[], asked: unknown, kept: unknown): WomenView {
  if (isWomenView(asked)) return asked;
  return isWomenView(kept) && offered.includes(kept) ? kept : (offered[0] ?? 'flight');
}
