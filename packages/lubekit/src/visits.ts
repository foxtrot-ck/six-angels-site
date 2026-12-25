// Counting page views with Vercel Web Analytics without telling it more than the site decides (browser, no framework).
//
//   const visits = createVisits(path => (path === '/' || path === '/legal' ? path : null));
//   visits.count('/legal');       // on the first page and after every change of page
//
// The site's own function names what may be counted: it turns an address into the name that is sent, and null means
// that page is not counted. So a woman's page can count as `/women/profile` and never as her address. It is asked
// again on the way out, with whatever address Vercel's script is about to send, so its names must map to themselves.
// Query strings and fragments are never sent. Of the page that linked here, only its site is: Vercel's script reads
// document.referrer itself, after beforeSend and out of its reach, so that is cut down before the script loads. Send
// `Referrer-Policy: strict-origin` as well, so this site's addresses don't reach the next site either.
//
// A browser that refuses storage is not counted, because it could not remember a no.
//
// Whether a visit is counted at all (which countries, a switch) is the site's decision, before it calls count().

/** an address of the site (path only) → the name it is counted under, or null for not at all */
export type VisitName = (pathname: string) => string | null;

interface VercelAnalytics {
  va?: (...args: unknown[]) => void;
  vaq?: unknown[][];
}

const SCRIPT = '/_vercel/insights/script.js';
const OFF_KEY = 'visits-off';
const OFF_EVENT = 'visits-off';

/** set for this page alone when the browser refuses storage */
let offHere: boolean | null = null;

/** whether this visitor said no to being counted, in this browser, or could not have the no remembered */
export function visitsOff(): boolean {
  if (offHere !== null) return offHere;
  try {
    return localStorage.getItem(OFF_KEY) === '1';
  } catch {
    return true;
  }
}

/** the visitor's no, or their yes again; from the next page view on, and for one already waiting to be sent */
export function setVisitsOff(off: boolean): void {
  offHere = off;
  try {
    if (off) localStorage.setItem(OFF_KEY, '1');
    else localStorage.removeItem(OFF_KEY);
    offHere = null;
  } catch {
    // storage refused: it holds until the page is closed, and the next page is not counted either (visitsOff)
  }
  window.dispatchEvent(new Event(OFF_EVENT));
}

/** calls back when the switch changes, here or in another tab; returns the way to stop */
export function onVisitsOff(changed: () => void): () => void {
  window.addEventListener(OFF_EVENT, changed);
  window.addEventListener('storage', changed);
  return () => {
    window.removeEventListener(OFF_EVENT, changed);
    window.removeEventListener('storage', changed);
  };
}

/** what may leave the browser for an address: the same site with the page's counted name, or null */
export function countedUrl(url: string, name: VisitName): string | null {
  try {
    const { origin, pathname } = new URL(url);
    const page = name(pathname);
    return page === null ? null : origin + page;
  } catch {
    return null;
  }
}

/** the site an address is on, without the page: 'https://a.example/x?q=1' → 'https://a.example/'; '' for none */
export function siteOf(url: string): string {
  try {
    const { protocol, origin } = new URL(url);
    return protocol === 'https:' || protocol === 'http:' ? `${origin}/` : '';
  } catch {
    return '';
  }
}

export function createVisits(name: VisitName): { count(pathname: string): void } {
  let started = false;
  const start = () => {
    started = true;
    const w = window as unknown as VercelAnalytics;
    w.va ??= (...args) => void (w.vaq ??= []).push(args);
    w.va('beforeSend', (event: { url: string }) => {
      const url = visitsOff() ? null : countedUrl(event.url, name);
      return url === null ? null : { ...event, url };
    });
    Object.defineProperty(document, 'referrer', { value: siteOf(document.referrer), configurable: true });
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.defer = true;
    // only the pages count() names, not every change of address
    script.dataset.disableAutoTrack = '1';
    document.head.appendChild(script);
  };
  return {
    count(pathname) {
      const page = name(pathname);
      if (page === null || visitsOff()) return;
      if (!started) start();
      (window as unknown as VercelAnalytics).va?.('pageview', { route: page, path: page });
    },
  };
}
