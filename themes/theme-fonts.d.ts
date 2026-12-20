// The active theme's fonts (themes/<name>/fonts.ts), resolved by the alias in next.config.ts. Every theme's fonts.ts
// exports this shape.
declare module '@directory/theme-fonts' {
  /** the next/font variable classes to put on <html> (they define the theme's --font-* sources) */
  export const themeFonts: { variables: string };
}
