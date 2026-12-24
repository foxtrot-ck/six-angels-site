// The angels theme's typefaces: Inter Tight (variable, SIL OFL 1.1), a free stand-in for rekki.com's Diatype,
// through next/font (no request to a font service), for reading, interface and display alike. Mono is the system's.
// theme.css uses the variable --font-inter-tight.
import localFont from 'next/font/local';

const interTight = localFont({
  src: '../../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2',
  variable: '--font-inter-tight',
  weight: '100 900',
  display: 'swap',
  fallback: ['system-ui', 'Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
});

// the warm skin's titles (warm.css), Source Serif 4 (variable, SIL OFL 1.1); fetched only by a page that shows it
const sourceSerif = localFont({
  src: '../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2',
  variable: '--font-source-serif',
  weight: '200 900',
  display: 'swap',
  preload: false,
  fallback: ['Iowan Old Style', 'Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
});

export const themeFonts = { variables: `${interTight.variable} ${sourceSerif.variable}` };
