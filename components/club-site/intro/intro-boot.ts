// The entry screen's keys and its boot script (club-entry.tsx, club-intro.tsx). A plain module, so server components
// can read the strings. The script runs before the page is drawn: a tab that is about to see the intro lines or the
// age question gets the class that shows the cover (the page's own ground), so the page never flashes before them.
export const INTRO_KEY = 'club-intro';
export const DISGUISE_KEY = 'club-disguise';
export const INTRO_WAIT_CLASS = 'club-intro-wait';
/** with the cover: the lines will play, so the cover already shows "Skip", and a tap on it before the page's script
 *  has arrived skips them (window.__clubIntroSkip, read by club-intro.tsx) */
export const INTRO_LINES_CLASS = 'club-intro-lines';
/** pages that come before the club itself: no age question, no lines */
export const ENTRY_FREE = ['/login', '/settings'];

export const entryPath = (pathname: string | null) => (pathname ?? '/').replace(/\/+$/, '') || '/';

/** `age`: this visitor has not passed the age gate; `lines`: this club plays intro lines on its home */
export const introBoot = (age: boolean, lines: boolean) =>
  `(function(){var d=document.documentElement,p=location.pathname.replace(/\\/+$/,'')||'/',s=function(k){try{return sessionStorage.getItem(k)==='1'}catch(e){return k==='${INTRO_KEY}'}};if(${JSON.stringify(ENTRY_FREE)}.indexOf(p)>=0||s('${DISGUISE_KEY}'))return;var l=${lines ? 'true' : 'false'}&&p==='/'&&!s('${INTRO_KEY}');if(${age ? 'true' : 'false'}||l)d.classList.add('${INTRO_WAIT_CLASS}');if(l){d.classList.add('${INTRO_LINES_CLASS}');document.addEventListener('pointerdown',function(){if(d.classList.contains('${INTRO_WAIT_CLASS}'))window.__clubIntroSkip=1},true)}})()`;
