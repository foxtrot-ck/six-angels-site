// Before anything is drawn: an installed app with a PIN starts covered (app/globals.css), so the club is never seen
// first, not even for a moment. The same rules as lib/club-site/pin.ts, in one line of plain script.
import { NO_PIN, PIN_GRACE_MS, PIN_KEY, PIN_SEEN_KEY } from '@/lib/club-site/pin';

/** on <html>: only the lock shows */
export const LOCKED_CLASS = 'app-locked';
/** asks for the PIN drawer from anywhere (the "more" corner) */
export const PIN_EVENT = 'club-pin-setup';

export const LOCK_BOOT = `(function(){try{if(!(navigator.standalone===true||matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches))return;var p=localStorage.getItem('${PIN_KEY}');if(!p||p==='${NO_PIN}')return;var a=Date.now()-Number(sessionStorage.getItem('${PIN_SEEN_KEY}')||NaN);if(!(a>=0&&a<${PIN_GRACE_MS}))document.documentElement.classList.add('${LOCKED_CLASS}')}catch(e){}})()`;
