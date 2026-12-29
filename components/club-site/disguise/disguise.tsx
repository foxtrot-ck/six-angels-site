'use client';

// The flower-shop button (pitch setting "disguise"), a nod to the dating apps' panic buttons that turned the screen
// into something dull in one tap: here the whole site becomes a tropical flower shop at once. Nothing is fetched,
// nothing navigates: a layer covers the page, the tab's title and icon change, the page under it is inert, and the
// tab remembers it (sessionStorage) so a reload stays on the flowers. Two quick presses of Escape do the same as the
// button. Back to the club: tap the shop's name three times.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FlowerShop } from '@/components/club-site/disguise/flower-shop';

const KEY = 'club-disguise';
const TITLE = { en: 'Paradisea · Tropical flowers', de: 'Paradisea · Tropische Blumen' };

/** runs before the page is drawn (an inline script from the club chrome): a tab on the flowers never shows the club */
export const DISGUISE_BOOT = `try{if(sessionStorage.getItem('${KEY}')==='1'){document.documentElement.classList.add('disguised');var t=${JSON.stringify(TITLE)};document.title=(document.documentElement.lang||'').indexOf('de')===0?t.de:t.en}}catch(e){}`;
const EVENT = 'club-disguise';
const ICON = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g transform="translate(16 16)">' + [0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="11" cy="-7" fill="#e8742a" transform="rotate(${a})"/>`).join('') + '<circle r="4" fill="#2a6b3f"/></g></svg>')}`;

const store = {
  get: () => {
    try {
      return sessionStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  },
  set: (on: boolean) => {
    try {
      if (on) sessionStorage.setItem(KEY, '1');
      else sessionStorage.removeItem(KEY);
    } catch {}
    window.dispatchEvent(new CustomEvent(EVENT, { detail: on }));
  },
};

/** turn the disguise on from anywhere (the button) */
export const disguiseOn = () => store.set(true);

/** the small flower button for the header */
export function DisguiseButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={disguiseOn} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
        <g transform="translate(12 12)" fill="currentColor">
          {[0, 72, 144, 216, 288].map(a => (
            <ellipse key={a} rx="3.4" ry="7" cy="-5" transform={`rotate(${a})`} opacity="0.85" />
          ))}
          <circle r="2.4" fill="var(--background)" />
        </g>
      </svg>
    </button>
  );
}

/** the layer itself, mounted once in the club chrome */
export function DisguiseLayer({ locale }: { locale: string }) {
  const [on, setOn] = useState(false);
  const saved = useRef<{ title: string; icons: { el: HTMLLinkElement; href: string }[] } | null>(null);

  useEffect(() => {
    // the tab may already be on the flowers (a reload)
    const sync = () => setOn(store.get());
    sync();
    const onEvent = (e: Event) => setOn(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener(EVENT, onEvent);
    let lastEsc = 0;
    const onKey = (e: KeyboardEvent) => {
      // held down is one press, not two
      if (e.key !== 'Escape' || e.repeat) return;
      const now = Date.now();
      if (now - lastEsc < 600) store.set(true);
      lastEsc = now;
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(EVENT, onEvent);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    const main = document.getElementById('main');
    // the club's page, header and footer go inert; never anything inside the shop itself (its own header holds the way back)
    const others = [main, ...document.querySelectorAll<HTMLElement>('header, footer')].filter((x): x is HTMLElement => !!x && !x.closest('[data-disguise-shop]'));
    if (on) {
      saved.current ??= {
        title: document.title,
        icons: [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel="apple-touch-icon"]')].map(el => ({ el, href: el.href })),
      };
      document.title = locale.startsWith('de') ? TITLE.de : TITLE.en;
      saved.current.icons.forEach(({ el }) => (el.href = ICON));
      if (!saved.current.icons.length) {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.href = ICON;
        link.dataset.disguise = '1';
        document.head.appendChild(link);
      }
      others.forEach(el => el.setAttribute('inert', ''));
      document.documentElement.style.overflow = 'hidden';
      document.documentElement.classList.add('disguised');
      window.scrollTo(0, 0);
    } else if (saved.current) {
      // the page was loaded on the flowers: its own title was never seen here, so load it again as itself
      if (saved.current.title === TITLE.en || saved.current.title === TITLE.de) {
        window.location.reload();
        return;
      }
      document.title = saved.current.title;
      saved.current.icons.forEach(({ el, href }) => (el.href = href));
      document.querySelectorAll('link[data-disguise]').forEach(el => el.remove());
      others.forEach(el => el.removeAttribute('inert'));
      document.documentElement.style.overflow = '';
      document.documentElement.classList.remove('disguised');
      saved.current = null;
    }
  }, [on, locale]);

  // while on, the tab keeps the shop's title (the app sets its own title again after a page load)
  useEffect(() => {
    if (!on) return;
    const title = locale.startsWith('de') ? TITLE.de : TITLE.en;
    const keep = () => {
      if (document.title !== title) document.title = title;
    };
    keep();
    const watch = new MutationObserver(keep);
    watch.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => watch.disconnect();
  }, [on, locale]);

  const leave = useCallback(() => store.set(false), []);
  return on ? createPortal(<FlowerShop locale={locale} onLeave={leave} />, document.body) : null;
}
