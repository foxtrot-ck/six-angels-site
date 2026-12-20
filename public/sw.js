// The service worker of the studio and the club console (gateway/README.md "Passkeys" → "Installing", and
// "Notifications"). Minimal on purpose: it makes the apps installable, takes over open pages at once and shows web
// push notifications. It caches nothing (every key operation needs the gateway) and has no fetch handler, so the
// network behaves exactly as without it.
//
// A notification must never name the trade on a lock screen: the gateway always sends the same neutral sentence under
// the app's neutral name (gateway/server/notify/payload.ts), and without a readable payload this file shows the same.
// One tag: a newer notification replaces an older one. Opening it goes to the waiting list (the payload's url, a path
// on this origin), in an open window of the app when there is one.
const FALLBACK = { title: 'Studio', body: 'Something is waiting for you.', url: '/studio/home', tag: 'waiting' };

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

/** the payload, kept to the four fields the gateway sends (anything else falls back to the neutral defaults) */
function payloadOf(event) {
  let p = {};
  try {
    p = event.data ? event.data.json() : {};
  } catch {
    p = {};
  }
  const text = (v, d) => (typeof v === 'string' && v.length > 0 && v.length <= 120 ? v : d);
  const url = text(p.url, FALLBACK.url);
  return { title: text(p.title, FALLBACK.title), body: text(p.body, FALLBACK.body), url: url.startsWith('/') && !url.startsWith('//') ? url : FALLBACK.url, tag: text(p.tag, FALLBACK.tag) };
}

self.addEventListener('push', event => {
  const p = payloadOf(event);
  event.waitUntil(self.registration.showNotification(p.title, { body: p.body, tag: p.tag, renotify: false, icon: '/icons/app-192.png', data: { url: p.url } }));
});

/** an open window of the same app (studio or console) is reused and sent to the target; otherwise a new one */
async function openTarget(path) {
  const href = new URL(path, self.location.origin).href;
  const app = path.split('/')[1];
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const win = wins.find(c => new URL(c.url).pathname.split('/')[1] === app) ?? wins[0];
  if (win) {
    try {
      await win.focus();
    } catch {
      // focus needs the click's user activation; navigating does not
    }
    try {
      if (win.url !== href) await win.navigate(href);
      return;
    } catch {
      // not controlled by this worker: open a new window instead
    }
  }
  await self.clients.openWindow(href);
}

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data && typeof event.notification.data.url === 'string' ? event.notification.data.url : FALLBACK.url;
  event.waitUntil(openTarget(url.startsWith('/') && !url.startsWith('//') ? url : FALLBACK.url));
});
