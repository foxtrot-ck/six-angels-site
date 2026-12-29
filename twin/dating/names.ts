// The dating flavour's names (twin/README.md), in place of clubs/six-angels/names.ts. The pictures' address stays under /club-art,
// which the site's code knows; proxy.ts leads from there to the pictures (pictures.ts).
export const ART_DIR = '/club-art/ufer';
export const CLOTH = `url(${ART_DIR}/curtain/white.webp)`;
export const KEEPS = { bonus: 'ufer:coffee-card', seen: 'ufer-messages-seen', read: 'ufer-threads-read', guide: 'ufer-guide', entered: 'ufer-entered' } as const;
