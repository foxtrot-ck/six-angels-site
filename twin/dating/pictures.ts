// The dating flavour's pictures (twin/README.md): where each picture and clip address of the site leads instead. Meret's files
// lie in public/twin/dating (scripts/twin/make-dating-pictures.mjs), the scenery is the flower photographs the site already
// has. An address nobody knows yet gets one of these too, never the site's own picture. Pure.
export const DATING_DIR = '/twin/dating';
const FLOWERS = '/disguise/flowers';

/** one flower for each meeting spot, by the name its photo has on the site (clubs/six-angels/houses.ts), and the home page */
const SCENERY: Readonly<Record<string, string>> = {
  'hero-stage': 'heliconia',
  'hero-stage-tall': 'heliconia',
  'room-a': 'strelitzia',
  'room-b': 'king-protea',
  'room-c': 'anthurium',
  'room-d': 'orchid',
  'room-e': 'torch-ginger',
  'room-f': 'pincushion',
  'room-g': 'heliconia',
  'room-h': 'strelitzia',
};
const LOOKS: readonly string[] = ['everyday', 'ski'];

/** the drawn ground of the map: the site's own, there is nothing on it but lakes and borders */
export const datingGround = (pathname: string): string | undefined => (/^\/club-art\/[a-z0-9-]+\/houses-ground\.svg$/.test(pathname) ? '/club-art/six-angels/houses-ground.svg' : undefined);

/** `art`: the address under /club-art/<club>/ without its ending. Undefined: the drawing "6 Shapes" shows (cloth) */
export function datingPicture(art: string): string | undefined {
  if (art.startsWith('curtain/')) return undefined;
  const name = art.replace(/-(?:720|800|1080|1288|1600|2576)$/, '');
  const photo = /^examples\/[a-z0-9-]+-([123])$/.exec(name);
  if (photo) return `${DATING_DIR}/photo-${photo[1]}${art.endsWith('-800') ? '-800' : ''}.webp`;
  if (/^(?:looks|moving)\//.test(name)) return `${DATING_DIR}/look-${LOOKS.find(l => name.endsWith(`-${l}`)) ?? 'everyday'}.webp`;
  return `${FLOWERS}/${SCENERY[name] ?? 'king-protea'}.jpg`;
}

/** a clip's address without its ending: Meret turning once, in what she wears */
export function datingClip(art: string): string {
  const [, look = 'everyday', av1 = ''] = /^spins\/[a-z0-9-]+?-(everyday|ski)(\.av1)?$/.exec(art) ?? [];
  return `${DATING_DIR}/turn-${look}${av1}.mp4`;
}

/** the club's home-screen icon (lib/club-site/routes.ts CLUB_ICONS) as this flavour's own */
export function datingIcon(pathname: string): string | undefined {
  const size = /^\/icons\/app-club-[a-z0-9-]+-(180|192|512)\.png$/.exec(pathname)?.[1];
  return size && `${DATING_DIR}/icon-${size}.png`;
}
