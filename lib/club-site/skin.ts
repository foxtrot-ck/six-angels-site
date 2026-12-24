// Two looks of the whole site for the pitch, to try side by side (Matthew, 2026-12-24): `studio`, the grey room, and
// `warm` ("App" in the menu), after Claude's iPhone app: plain white with bold sans titles and a near-black main button in
// light, warm charcoal with serif titles and a clay main button in dark. Each has a light and a dark scheme.
//
// A skin is tokens only (themes/angels/warm.css, under <html data-skin="warm">). The choice is a cookie, so the server
// draws the page in it from the first paint; `?skin=warm` or `?skin=studio` on any address picks one too (proxy.ts).
// Pure: proxy.ts, the layout, the switch in the menu and the tests all ask here.
//
// To take it out once the club has chosen: remove `skinSwitch` from the club's config.

export const SKINS = ['studio', 'warm'] as const;
export type Skin = (typeof SKINS)[number];
export const DEFAULT_SKIN: Skin = 'studio';

export const SKIN_COOKIE = 'pitch-skin';
export const SKIN_PARAM = 'skin';
/** proxy.ts tells the layout which skin this request has */
export const SKIN_HEADER = 'x-pitch-skin';
export const SKIN_MAX_AGE = 30 * 24 * 60 * 60;

export const isSkin = (value: unknown): value is Skin => typeof value === 'string' && (SKINS as readonly string[]).includes(value);

/** the browser's own bars in each skin and scheme: the colour at the top of the page (themes/angels/theme.css and
 *  warm.css, --room-wall-top) */
export const SKIN_BARS: Record<Skin, { light: string; dark: string }> = {
  studio: { light: '#b9bbbf', dark: '#0c0d0e' },
  warm: { light: '#ffffff', dark: '#262624' },
};
