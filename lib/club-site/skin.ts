// Three looks of the whole site for the pitch, to try side by side (Matthew, 2026-12-24): white, after Claude's iPhone
// app; the grey studio; and one dark, warm charcoal. The menu offers them as one choice (components/club-site/angels/
// skin-switch.tsx).
//
// Underneath, a look is a scheme (next-themes, light or dark) and, in light, a skin: `warm` is the white one, `studio`
// the grey. A skin is tokens only (themes/angels/warm.css, under <html data-skin>). It is a cookie, so the server draws
// the page in it from the first paint; `?skin=warm` or `?skin=studio` on any address picks one too (proxy.ts).
// Pure: proxy.ts, the layout, the switch in the menu and the tests all ask here.
//
// To take the choice out once the club has decided: remove `skinSwitch` from the club's config.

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
  studio: { light: '#b9bbbf', dark: '#262624' },
  warm: { light: '#ffffff', dark: '#262624' },
};

export const LOOKS = ['white', 'grey', 'dark'] as const;
export type Look = (typeof LOOKS)[number];
/** the skin of each light look; dark has none of its own, so a visitor's light one is still there when they go back */
export const LOOK_SKIN: Record<Look, Skin | null> = { white: 'warm', grey: 'studio', dark: null };
export const lookOf = (skin: Skin, dark: boolean): Look => (dark ? 'dark' : skin === 'warm' ? 'white' : 'grey');
