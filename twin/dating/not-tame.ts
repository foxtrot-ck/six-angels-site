// The blocklists of the dating flavour (twin/README.md), for tests/twin-dating.test.ts and scripts/twin/check-dating.mjs only.
/** what this flavour never shows, beside what no twin shows (NOT_NEUTRAL in ../as-written.ts): the trade's everyday words */
export const NOT_TAME =
  /f-ck|\bCHF\b|\bFr\. ?\d|%|\bprices?\b|\bpreis|\bprix\b|\bprezz|\bvisit(?:s|ors?)?\b|\bbesuch|\bvisites?\b|\bvisit[ae]\b|\bvenues?\b|\bstandort|\bservices?\b|dienstleist|\bservizi|\bclub|\breceives?\b|empfäng|empfang|\breçoi|\bricev[eo]no\b|\briceve\b|\bclients?\b|\bkund|\bguests?\b|\bgäste|\bstammg|\bospiti\b|\bflats?\b|\bbonus|\broster|\bbook(?:ed|ing|ings|able)?\b|\bbuchung|\bgebucht|\bbuchbar|\bprenot|\bréserv|\bextras?\b|\bpitch|\bworker|\bhouse\b|\bstudios?\b|\bshapes?\b|zeichenstudio|\bfigures?\b|\bconsent|\bmassage|\bangels?\b/i;

/** what is in nothing the browser gets, not even as a name in the code: the page's source and the scripts */
export const NOT_SHIPPED =
  /\bsex(?!tant|tet)|sexarbeit|erotic|erotik|érotis|condom|kondom|préservatif|preservativ|pubic|\bbra\b|\bescort|prostit|massage|\bnude|\badults?\b|erwachsene|\b18 ?\+|f-ck|fckco|six-angels|6 ?angels|Solutions GmbH|\bCHF\b|wa\.me|whatsapp|\btel:\+?\d|\+41|\b0?79 ?000|76 ?542/i;
