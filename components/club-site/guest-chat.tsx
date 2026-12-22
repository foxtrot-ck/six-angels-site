'use client';

// The chat button in the corner (the kit's guest-bubble): visitors write to the club without an account. It draws
// nothing while the club has the chat switched off, and is loaded after the page. Colours: app/globals.css.
//
// Not on a woman's own page or in an open conversation: the club answers here, and nobody should think they are writing
// to her. A conversation goes on where it was on the next page.
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** her page (also as /women/<slug> and the prototype of it), and an open conversation, which has its own message box; and the
 *  password page, where the site's server still refuses the chat: it starts on the page after signing in */
const NO_CHAT = /^\/(?:(?:girls|women|messages)\/.|(?:prototype|login)\/?$)/;

export function GuestChat({ locale }: { locale: string }) {
  const off = NO_CHAT.test(usePathname() ?? '');
  useEffect(() => {
    if (off) return;
    let gone = false;
    let unmount: (() => void) | undefined;
    import('@f-ck/sitekit/guest-bubble').then(
      kit => {
        if (!gone) unmount = kit.mountGuestChat({ lang: locale });
      },
      () => {}, // the page works without it
    );
    return () => {
      gone = true;
      unmount?.();
    };
  }, [locale, off]);
  return null;
}
