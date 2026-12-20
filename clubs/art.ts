// Each club's campaign pictures (public/club-art/<id>/), by club id: black-and-white photographs that set the mood on
// the intro and between the beats of the manifesto, after the Badass Bitches in Brand podcast's identity (Houston
// Group): strict black and white, the club's red only ever in the type, never on a picture.
// The pictures are AI-generated (Atlas Cloud, Seedream 5.0 Pro, from text prompts only: scripts and prompts in
// public/club-art/<id>/README.md) and show no real person: legs, hands, a back, never a face. They are not the women
// of the club and never stand for one. A club without art keeps the text-only intro and manifesto.
export interface ClubArtPicture {
  /** under /club-art/<club>/: "<name>-<width>.webp" exists for every width in `widths` */
  name: string;
  widths: readonly number[];
  /** width / height */
  ratio: number;
  /** what the picture shows, for screen readers; says it is generated */
  alt: { en: string; de: string };
  /** where the subject sits, as a CSS object-position (the crop keeps it on narrow screens) */
  focus?: string;
}

export interface ClubArt {
  /** the intro's lines stand around these, one per line in turn */
  intro: readonly ClubArtPicture[];
  /** full-screen pictures between the manifesto's beats: shown after beat `after` (0-based) */
  manifesto: readonly (ClubArtPicture & { after: number })[];
}

export const CLUB_ART: Readonly<Record<string, ClubArt>> = {};

/** the address of one size of a picture */
export const artSrc = (club: string, p: ClubArtPicture, width: number) => `/club-art/${club}/${p.name}-${width}.webp`;

/** a srcset with every size of a picture */
export const artSrcSet = (club: string, p: ClubArtPicture) => p.widths.map(w => `${artSrc(club, p, w)} ${w}w`).join(', ');

/** the description in the page language */
export const artAlt = (p: ClubArtPicture, locale: string) => (locale.startsWith('de') ? p.alt.de : p.alt.en);
