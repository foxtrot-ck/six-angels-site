import { DISGUISE_KEY, INTRO_WAIT_CLASS } from '../intro/intro-boot';
import { LOCKED_CLASS } from '../lock/lock-boot';

/** the page has to be free this long before a drawer comes up by itself */
const FREE_MS = 1200;
const LOOK_MS = 300;

export const isInstalledApp = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** the guest chat draws inside a shadow root, which a plain query does not see */
const inPageAndChat = <T extends Element>(selector: string): T[] => [...document.querySelectorAll<T>(selector), ...(document.querySelector('[data-guest-chat]')?.shadowRoot?.querySelectorAll<T>(selector) ?? [])];

const dialogOpen = () => inPageAndChat('[role="dialog"]').some(d => d.checkVisibility?.() ?? !d.hasAttribute('hidden'));

/** loading the page again would take something away: an open dialog or chat, or words typed and not sent */
export const wouldLoseWork = () => dialogOpen() || inPageAndChat<HTMLInputElement | HTMLTextAreaElement>('textarea, input:not([type="hidden"], [type="checkbox"], [type="radio"])').some(f => f.value !== f.defaultValue);

/** nothing else has the screen: not the entry screen, the flower shop, the PIN, an open chat or another dialog */
function pageIsFree(): boolean {
  if (document.visibilityState !== 'visible') return false;
  const root = document.documentElement.classList;
  if (root.contains(INTRO_WAIT_CLASS) || root.contains('disguised') || root.contains(LOCKED_CLASS)) return false;
  if (document.querySelector('[data-club-intro]')) return false;
  try {
    if (sessionStorage.getItem(DISGUISE_KEY) === '1') return false;
  } catch {
    /* no storage: no flowers either */
  }
  return !dialogOpen();
}

/** calls `then` once the page has been free for a moment; returns the way to stop waiting */
export function whenPageIsFree(then: () => void): () => void {
  let free = 0;
  const look = setInterval(() => {
    free = pageIsFree() ? free + LOOK_MS : 0;
    if (free < FREE_MS) return;
    clearInterval(look);
    then();
  }, LOOK_MS);
  return () => clearInterval(look);
}
