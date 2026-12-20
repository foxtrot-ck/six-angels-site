// The angels theme's one typeface: Inter Tight (variable, SIL OFL 1.1), a free stand-in for rekki.com's Diatype,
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

export const themeFonts = { variables: interTight.variable };
