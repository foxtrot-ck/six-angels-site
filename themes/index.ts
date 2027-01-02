// The theme registry (docs/THEMING.md). One deployment shows one theme, picked by DIRECTORY_THEME at build time
// (default "angels"). Each theme is a folder: themes/<name>/theme.css holds every design token, light and dark, scoped
// by :root[data-theme="<name>"]; themes/<name>/fonts.ts loads its typefaces with next/font/local.
//
// This module stays free of next/font so next.config.ts and the tests can import it: the root layout gets the active
// theme's font classes from the `@directory/theme-fonts` alias, which next.config.ts points at
// themes/<active>/fonts.ts (so only the active theme's fonts are bundled and preloaded).

import { CLUB_CONFIGS } from '../clubs/registry';
import { phoneLayout, type PhoneLayout } from '../lib/club-site/phone-layout';

export interface ThemeMeta {
  /** the folder name and the value of <html data-theme> */
  name: string;
  /** a human name for docs and tooling */
  label: string;
  /** the browser UI colour (viewport.themeColor): the page background in each mode */
  themeColor: { light: string; dark: string };
  /** the installed app's splash background and title bar (web app manifests, light mode) */
  manifest: { background: string; theme: string };
}

export const THEMES = {
  angels: {
    name: 'angels',
    label: 'Angels: after rekki.com, black ground, white type, white cards, REKKI blue pills, mono labels (dark by default, a light grey studio scheme)',
    // the top of the studio's wall in each scheme (theme.css --room-wall-top): the ground runs up into the browser's bars
    themeColor: { light: '#b9bbbf', dark: '#262624' },
    // the black under the home's picture (landing.module.css), the page the app opens on: nothing changes colour on the way in.
    // The iPhone's launch pictures have it too (lib/club-site/launch.ts)
    manifest: { background: '#0b0a09', theme: '#0b0a09' },
  },
} as const satisfies Record<string, ThemeMeta>;

export type ThemeName = keyof typeof THEMES;
export const DEFAULT_THEME: ThemeName = 'angels';
export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

const isThemeName = (value: string): value is ThemeName => Object.hasOwn(THEMES, value);
let warned = false;

/**
 * The theme a club deployment asks for: its config's `theme` (CLUB_SITE, README "Club sites"); undefined in the
 * directory deployment or for an unknown club (lib/club-site/mode.ts refuses that one).
 */
export function clubTheme(club: string | undefined = process.env.CLUB_SITE): string | undefined {
  const id = club?.trim();
  return id && Object.hasOwn(CLUB_CONFIGS, id) ? CLUB_CONFIGS[id]!.theme : undefined;
}

/**
 * The theme name: DIRECTORY_THEME when set, else the club's (CLUB_SITE), else the default; an unknown name falls
 * back to the default with one warning.
 */
export function themeName(value: string | undefined = process.env.DIRECTORY_THEME?.trim() || clubTheme()): ThemeName {
  const v = (value ?? '').trim().toLowerCase();
  if (!v) return DEFAULT_THEME;
  if (isThemeName(v)) return v;
  if (!warned) {
    warned = true;
    console.warn(`DIRECTORY_THEME="${value}" is not a registered theme (${THEME_NAMES.join(', ')}); using "${DEFAULT_THEME}".`);
  }
  return DEFAULT_THEME;
}

/** the theme this deployment shows */
export function activeTheme(): ThemeMeta {
  return THEMES[themeName()];
}

/**
 * The phone layout a club deployment asks for (its config's `phoneProfile`), checked where the build starts
 * (next.config.ts): an unknown or missing value falls back to Sheet with one warning in the build log.
 */
export function clubPhoneProfile(club: string | undefined = process.env.CLUB_SITE, warn: (message: string) => void = console.warn): PhoneLayout | undefined {
  const id = club?.trim();
  if (!id || !Object.hasOwn(CLUB_CONFIGS, id)) return undefined;
  return phoneLayout(CLUB_CONFIGS[id]!.phoneProfile, warn, `club "${id}"`);
}
