// Where a twin's requests go instead (proxy.ts, after the password gate). No picture or clip of the site is ever served, but
// for the few mild ones the dating flavour has copies of (dating/pictures.ts).
import { CLUB_NOT_FOUND } from '../lib/club-site/routes';
import { datingClip, datingGround, datingIcon, datingPicture } from './dating/pictures';
import { twinFlavour } from './flavour';

const ART = /^\/club-art\/[a-z0-9-]+\/(.+)\.(webp|png|jpg|mp4)$/;
const TURN = /^spins\/(cone-(?:dress|ski|everyday)(?:\.av1)?)$/;

/** the twin's own address for this one; undefined: as on the site */
export function twinRoute(pathname: string): string | undefined {
  const flavour = twinFlavour();
  if (!flavour) return undefined;
  // what is about the trade itself and not the design: the menu's link to the guide opens "How it works" instead
  if (/^\/(?:guide|straight-talk|for-the-house)\/?$/.test(pathname)) return '/club-site/how-it-works';
  // the pitch's prototypes are written for the club, page by page: this flavour has none
  if (flavour === 'dating' && /^\/prototype\/?$/.test(pathname)) return CLUB_NOT_FOUND;
  // a try-out for the twin alone, her page as a flight, and the women who open it: on the real site /fly-through is /women
  const flight = /^\/fly-through(\/[a-z0-9-]{1,64})?\/?$/.exec(pathname);
  if (flight) return `/club-site/fly-through${flight[1] ?? ''}`;
  if (flavour === 'dating') {
    const own = datingIcon(pathname) ?? datingGround(pathname);
    if (own) return own;
  }
  const art = ART.exec(pathname);
  if (!art) return undefined;
  const [, name = '', kind] = art;
  if (kind === 'mp4') {
    if (flavour === 'dating') return datingClip(name);
    const turn = TURN.exec(name);
    return turn ? `/twin/${turn[1]}.mp4` : '/twin/clip.mp4';
  }
  return (flavour === 'dating' && datingPicture(name)) || `/twin-art/${name}.webp`;
}
