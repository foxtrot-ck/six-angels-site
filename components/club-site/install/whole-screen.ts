// Opened from the home screen, iOS can lay the page out short by the height of the status bar and leave an empty strip at
// the bottom of the screen (WebKit bug 313800). It measures again as soon as a finger moves the page, and the page then
// keeps the whole screen (seen on Matthew's iPhone, 2026-12-28). So this moves the page by one pixel and back by itself.
// The site's one-screen pages have nothing to scroll, where scrollTo alone does nothing: for that moment the page is made
// two pixels taller than the window.
// Those pages are also pinned (globals.css, [data-screen-frame]), so a finger cannot move them either.
// Only an icon from before 2027-01-02 still has this: app/layout.tsx no longer asks for a page below the clock.
// While the page is short they are let go (<html data-page-short>), as they were when this was seen to work, and pinned once it is whole.

/** when to try after the app has opened or come back; it stops as soon as the strip is gone */
const TRIES_MS = [50, 350, 1000, 2500];
const HOLD_MS = 50;

const isIphoneApp = () => (navigator as { standalone?: boolean }).standalone === true;

/** the page reaches below the clock. Elsewhere it begins under it, and is rightly shorter than the screen */
const isBelowClock = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-top')) > 0;

/** the page is short by about a status bar, with the phone upright; more than that is something else */
export function isShort(): boolean {
  // the window can already be whole while the page in it, and what is pinned to its edges, is still short
  const missing = window.screen.height - Math.min(window.innerHeight, document.documentElement.clientHeight);
  return isIphoneApp() && isBelowClock() && Math.abs(window.screen.width - window.innerWidth) < 2 && missing >= 20 && missing <= 130;
}

let nudging = false;
/** pinned again, the page went short at once: then it stays free until the app is opened anew, rather than going back and forth */
let stayFree = false;
let pinnedAt = -Infinity;
const RELAPSE_MS = 3000;

/** marks the page while it is short; says whether it is */
function look(): boolean {
  const root = document.documentElement;
  const was = root.hasAttribute('data-page-short');
  if (nudging) return was;
  const short = isShort();
  if (short && !was && performance.now() - pinnedAt < RELAPSE_MS) stayFree = true;
  if (!short && was && !stayFree) pinnedAt = performance.now();
  root.toggleAttribute('data-page-short', short || stayFree);
  return short;
}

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
    look();
  }, HOLD_MS);
}

/** keeps the installed iPhone app on the whole screen; returns the way to stop */
export function keepWholeScreen(): () => void {
  if (!isIphoneApp()) return () => {};
  let tries: ReturnType<typeof setTimeout>[] = [];
  let afterTouch: ReturnType<typeof setTimeout> | undefined;
  const attempt = () => void (document.visibilityState === 'visible' && look() && nudge());
  const start = () => {
    look();
    tries.forEach(clearTimeout);
    tries = TRIES_MS.map(ms => setTimeout(attempt, ms));
  };
  // it can turn short later on too; only on the turn, or its own resizing would keep it going
  let wasShort = isShort();
  const onResize = () => {
    const before = wasShort;
    wasShort = look();
    if (wasShort && !before && !nudging) start();
  };
  // once the tries are used up, each touch gives one more
  const onTouchEnd = () => {
    if (!isShort()) return;
    clearTimeout(afterTouch);
    afterTouch = setTimeout(attempt, 400);
  };
  const events: [EventTarget, string, () => void][] = [
    [window, 'pageshow', start],
    [window, 'orientationchange', start],
    [window, 'resize', onResize],
    [document, 'visibilitychange', start],
    [document, 'focusout', start], // it waits while a field is in use
    [document, 'touchend', onTouchEnd],
  ];
  start();
  events.forEach(([on, name, what]) => on.addEventListener(name, what, { passive: true }));
  return () => {
    tries.forEach(clearTimeout);
    clearTimeout(afterTouch);
    events.forEach(([on, name, what]) => on.removeEventListener(name, what));
  };
}
