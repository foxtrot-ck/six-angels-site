'use client';
// WhatsApp from the site opened from an iPhone's home screen. There a wa.me link opens as a web page over the app, hands on
// to WhatsApp and is still there, blank, when the visitor comes back. So the link goes to WhatsApp itself; only where that
// does not take the visitor away (it is not installed) does the web page open as before. Everywhere else links are as they are.
import { useEffect } from 'react';
import { whatsappAppHref } from '@/lib/club-site/contact';

/** how long WhatsApp may take to come up before the web page is tried */
const WAIT_MS = 2500;
const LEFT = ['blur', 'pagehide', 'visibilitychange'] as const;

export function AppLinks() {
  useEffect(() => {
    if ((navigator as { standalone?: boolean }).standalone !== true) return;
    let stop = () => {};
    // on the window, so that a link that opens the site's own chat (chat-link.tsx) has already said so
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null;
      const app = link && !e.defaultPrevented ? whatsappAppHref(link.href) : null;
      if (!link || !app) return;
      e.preventDefault();
      stop();
      const timer = setTimeout(() => {
        stop();
        window.location.href = link.href;
      }, WAIT_MS);
      stop = () => {
        clearTimeout(timer);
        LEFT.forEach(name => window.removeEventListener(name, stop, true));
      };
      LEFT.forEach(name => window.addEventListener(name, stop, true));
      window.location.href = app;
    };
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('click', onClick);
      stop();
    };
  }, []);
  return null;
}
