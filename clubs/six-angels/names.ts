// The names a visitor's browser sees that are no words of a page: where the club's pictures are, and what the site keeps in the
// browser. Apart from the rest, so that a twin can have its own (twin/README.md).

/** the club's pictures and clips (public/club-art) */
export const ART_DIR = '/club-art/six-angels';
/** the white curtain's cloth, as a CSS value (the style variable --cloth) */
export const CLOTH = `url(${ART_DIR}/curtain/white.webp)`;

/** keys of localStorage; `entered` is a cookie */
export const KEEPS = { bonus: 'six-angels:bonus-card', seen: 'angels-messages-seen', read: 'angels-threads-read', guide: 'fckco-guide:v1', entered: 'club-adult' } as const;
