// Where the twin's requests go instead (proxy.ts, after the password gate). No picture or clip of the site is ever served.
const ART = /^\/club-art\/[a-z0-9-]+\/(.+)\.(webp|png|jpg|mp4)$/;
const TURN = /^spins\/(cone-(?:dress|ski|everyday)(?:\.av1)?)$/;

/** the twin's own address for this one; undefined: as on the site */
export function twinRoute(pathname: string): string | undefined {
  if (process.env.SITE_TWIN !== 'on') return undefined;
  // what is about the trade itself and not the design: the menu's link to the guide opens "How it works" instead
  if (/^\/(?:guide|straight-talk|for-the-house)\/?$/.test(pathname)) return '/club-site/how-it-works';
  // a try-out for the twin alone, her page as a flight, and the women who open it: on the real site /fly-through is /women
  const flight = /^\/fly-through(\/[a-z0-9-]{1,64})?\/?$/.exec(pathname);
  if (flight) return `/club-site/fly-through${flight[1] ?? ''}`;
  const art = ART.exec(pathname);
  if (!art) return undefined;
  if (art[2] !== 'mp4') return `/twin-art/${art[1]}.webp`;
  const turn = TURN.exec(art[1]!);
  return turn ? `/twin/${turn[1]}.mp4` : '/twin/clip.mp4';
}
