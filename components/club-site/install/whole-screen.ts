// Opened from the home screen, iOS can lay the page out short by the height of the status bar and leave an empty strip at
// the bottom of the screen (WebKit bug 313800). It measures again as soon as a finger moves the page, and the page then
// keeps the whole screen (seen on Matthew's iPhone, 2026-12-28). So this moves the page by one pixel and back by itself.
// The site's one-screen pages have nothing to scroll, where scrollTo alone does nothing: for that moment the page is made
// two pixels taller than the window.

/** when to try after the app has opened or come back; it stops as soon as the strip is gone */
const TRIES_MS = [50, 350, 1000, 2500];
const HOLD_MS = 50;

const isIphoneApp = () => (navigator as { standalone?: boolean }).standalone === true;

/** the page is short by about a status bar, with the phone upright; more than that is something else */
export function isShort(): boolean {
  const missing = window.screen.height - window.innerHeight;
  return isIphoneApp() && Math.abs(window.screen.width - window.innerWidth) < 2 && missing >= 20 && missing <= 130;
}

let nudging = false;

function nudge() {
  const at = document.activeElement;
  const field = at instanceof HTMLElement && (at.matches('input, textarea, select') || at.isContentEditable);
  if (nudging || field) return;
  nudging = true;
  const parts = [document.documentElement, document.body];
  const locked = parts.some(p => /hidden|clip/.test(getComputedStyle(p).overflowY));
  const undo = parts.map(p => {
    const [was, how] = [p.style.getPropertyValue('overflow'), p.style.getPropertyPriority('overflow')];
    // an opening screen or a dialog may have locked or freed the page meanwhile: then its word stands
    return () => void (p.style.getPropertyValue('overflow') === 'visible' && p.style.setProperty('overflow', was, how));
  });
  const from = window.scrollY;
  const room = document.createElement('div');
  room.setAttribute('aria-hidden', 'true');
  room.style.cssText = `position:absolute;top:0;left:0;width:1px;height:${Math.max(document.documentElement.scrollHeight, window.innerHeight) + 2}px;visibility:hidden;pointer-events:none`;
  parts.forEach(p => p.style.setProperty('overflow', 'visible', 'important'));
  document.body.append(room);
  window.scrollTo({ top: from + 1, behavior: 'instant' });
  setTimeout(() => {
    // a page that is still locked goes back to its place; otherwise only its own pixel, so that a finger's scroll stays
    const isStillLocked = locked && document.documentElement.style.overflow === 'visible';
    if (isStillLocked || Math.abs(window.scrollY - from - 1) < 1) window.scrollTo({ top: from, behavior: 'instant' });
    room.remove();
    undo.forEach(back => back());
    nudging = false;
  }, HOLD_MS);
}

/** keeps the installed iPhone app on the whole screen; returns the way to stop */
export function keepWholeScreen(): () => void {
  if (!isIphoneApp()) return () => {};
  let tries: ReturnType<typeof setTimeout>[] = [];
  const start = () => {
    tries.forEach(clearTimeout);
    tries = TRIES_MS.map(ms => setTimeout(() => void (document.visibilityState === 'visible' && isShort() && nudge()), ms));
  };
  start();
  window.addEventListener('pageshow', start);
  window.addEventListener('orientationchange', start);
  document.addEventListener('visibilitychange', start);
  document.addEventListener('focusout', start); // it waits while a field is in use
  return () => {
    tries.forEach(clearTimeout);
    window.removeEventListener('pageshow', start);
    window.removeEventListener('orientationchange', start);
    document.removeEventListener('visibilitychange', start);
    document.removeEventListener('focusout', start);
  };
}
