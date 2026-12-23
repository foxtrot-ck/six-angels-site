'use client';
// The install drawer: on a phone, a small drawer rises from the bottom once and offers to put the club's site on the
// home screen (config `installPrompt`). Two kinds of phone:
//
//   Android (Chrome and the browsers built on it)  the browser tells the page it can be installed
//                                                  (`beforeinstallprompt`); the Install button opens its own prompt
//   iPhone and iPad                                no page can open a prompt there, so the drawer shows the two
//                                                  steps instead: Share, then "Add to Home Screen"
//
// It stays away when the site already runs from the home screen, on wide screens, on a browser that offers neither,
// while the entry screen (age gate) is still up, and for 30 days after "Not now" or the close button. It lies over
// the tab bar, her resting card and the chat button until it is answered, and keeps clear of the home bar.
//
// To look at it on any device: add ?install=ios or ?install=android to an address (this also forgets "Not now").
import { useCallback, useEffect, useRef, useState } from 'react';
import type { InstallWords } from './install-words';
import c from './install-drawer.module.css';

/** localStorage: when the visitor last said no (ms since 1970) */
export const INSTALL_DISMISSED_KEY = 'club-install-dismissed';
const QUIET_MS = 30 * 24 * 60 * 60 * 1000;
/** the page settles first */
const DELAY_MS = 2500;

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Kind = 'prompt' | 'ios';

function installed(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
function isIos(): boolean {
  // an iPad says it is a Mac, but a Mac has no touch screen
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function dismissedLately(): boolean {
  try {
    const at = Number(window.localStorage.getItem(INSTALL_DISMISSED_KEY));
    return at > 0 && Date.now() - at < QUIET_MS;
  } catch {
    return false;
  }
}
function entered(): boolean {
  return /(?:^|;\s*)club-adult=1/.test(document.cookie);
}

export function InstallDrawer({ icon, words }: { icon: string; words: InstallWords }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [up, setUp] = useState(false);
  const event = useRef<InstallPromptEvent | null>(null);

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('install');
    const demo: Kind | null = forced === 'ios' ? 'ios' : forced === 'android' ? 'prompt' : null;
    if (demo) {
      try {
        window.localStorage.removeItem(INSTALL_DISMISSED_KEY);
      } catch {
        /* private mode */
      }
    } else if (installed() || dismissedLately() || !window.matchMedia('(max-width: 767px)').matches) return;

    let timer = 0;
    // shown once the entry screen is gone and the page has had a moment
    const offer = (k: Kind) => {
      window.clearTimeout(timer);
      const wait = () => {
        if (!demo && !entered()) timer = window.setTimeout(wait, 1000);
        else {
          setKind(k);
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => setUp(true)));
        }
      };
      timer = window.setTimeout(wait, demo ? 300 : DELAY_MS);
    };
    const onPrompt = (e: Event) => {
      e.preventDefault();
      event.current = e as InstallPromptEvent;
      offer('prompt');
    };
    const onInstalled = () => setUp(false);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    if (demo) offer(demo);
    else if (isIos()) offer('ios');
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = useCallback(() => {
    setUp(false);
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {
      /* private mode: it will ask again next visit */
    }
  }, []);

  const install = useCallback(async () => {
    const e = event.current;
    if (!e) return dismiss();
    event.current = null;
    await e.prompt();
    const { outcome } = await e.userChoice;
    if (outcome === 'accepted') setUp(false);
    else dismiss();
  }, [dismiss]);

  if (!kind) return null;
  return (
    <aside className={c.drawer} data-up={up ? '' : undefined} aria-label={words.title} inert={!up} onTransitionEnd={() => !up && setKind(null)}>
      <button type="button" className={c.close} aria-label={words.close} onClick={dismiss}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="m7 7 10 10M17 7 7 17" />
        </svg>
      </button>
      <div className={c.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon} alt="" width={52} height={52} className={c.icon} />
        <div>
          <p className={c.title}>{words.title}</p>
          <p className={c.sub}>{words.sub}</p>
        </div>
      </div>
      {kind === 'ios' ? (
        <ol className={c.steps}>
          <li>
            <span className={c.glyph} aria-hidden>
              <svg viewBox="0 0 24 24">
                <path d="M12 15V3.5M8 7l4-4 4 4M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />
              </svg>
            </span>
            {words.iosShare}
          </li>
          <li>
            <span className={c.glyph} aria-hidden>
              <svg viewBox="0 0 24 24">
                <rect x="4" y="4" width="16" height="16" rx="4" />
                <path d="M12 8.5v7M8.5 12h7" />
              </svg>
            </span>
            {words.iosAdd}
          </li>
        </ol>
      ) : (
        <div className={c.acts}>
          <button type="button" className={c.later} onClick={dismiss}>
            {words.notNow}
          </button>
          <button type="button" className={c.install} onClick={install}>
            {words.install}
          </button>
        </div>
      )}
    </aside>
  );
}
