// When a phone is offered the site for its home screen (components/club-site/install), as pure rules.
//   Android   Chrome and its relatives hand the page the system's install question (`beforeinstallprompt`), but only
//             after a tap and about 30 seconds on the site; until then the drawer names the menu entry instead.
//   iPhone    no site can open the system's sheet, in any browser: the drawer shows the three taps.
//   Never     on a computer or tablet, in another app's built-in browser (it has no such entry), in the installed app,
//             or shown inside another page, like the club's pitch on f-ck.app.
export type InstallPhone = 'iphone' | 'android';

/** localStorage: when the drawer was last put away (a time in ms), or INSTALLED */
export const INSTALL_KEY = 'club-install';
export const INSTALLED = 'installed';
/** put away, it stays away this long */
export const INSTALL_AGAIN_MS = 30 * 24 * 60 * 60 * 1000;

/** which phone this is, or null where nothing can be installed from; `framed`: the site is shown inside another page */
export function installPhone(userAgent: string, framed = false): InstallPhone | null {
  if (framed) return null;
  // every real browser on an iPhone says Safari; the built-in ones of other apps do not
  if (/iPhone|iPod/.test(userAgent)) return /Safari\//.test(userAgent) && !/Instagram|FBAN|FBAV|Line\//.test(userAgent) ? 'iphone' : null;
  if (/Android/.test(userAgent) && /Mobile/.test(userAgent)) return /; wv\)|Instagram|FBAN|FBAV|Line\//.test(userAgent) ? null : 'android';
  return null;
}

/** whether the drawer may show again, from what INSTALL_KEY holds */
export function installDue(stored: string | null, now: number): boolean {
  if (stored === null) return true;
  if (stored === INSTALLED) return false;
  const at = Number(stored);
  return !Number.isFinite(at) || now - at >= INSTALL_AGAIN_MS;
}

/** the password page is no place for it */
export const installPath = (pathname: string): boolean => !/^\/login\/?$/.test(pathname);
