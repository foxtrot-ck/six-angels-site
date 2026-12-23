'use client';

// The chat button in the corner (the kit's guest-bubble): visitors write to the club without an account. It draws
// nothing while the club has the chat switched off, and is loaded after the page. Colours: app/globals.css.
//
// On a woman's own page (`profile`, from app/club-site/girls/[slug]) the chat goes to her when the club chose that in its
// console, else to the club; its first line says which. There "Write" opens it (./chat-link.tsx), and the corner button
// comes only with an unread answer. The layout's own copy stays off that page, and off an open conversation.
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** her page (also as /women/<slug>), which mounts its own, and the prototype of it; an open conversation, which has its own message box; and the
 *  password page, where the site's server still refuses the chat: it starts on the page after signing in */
const NO_CHAT = /^\/(?:(?:girls|women|messages)\/.|(?:prototype|login)\/?$)/;

export function GuestChat({ locale, profile }: { locale: string; /** her profile_id, on her page */ profile?: string }) {
  const path = usePathname() ?? '';
  const off = !profile && NO_CHAT.test(path);
  useEffect(() => {
    if (off) return;
    let gone = false;
    let unmount: (() => void) | undefined;
    import('@f-ck/sitekit/guest-bubble').then(
      kit => {
        if (!gone) unmount = kit.mountGuestChat({ lang: locale, profile, quiet: !!profile });
      },
      () => {}, // the page works without it
    );
    return () => {
      gone = true;
      unmount?.();
    };
  }, [locale, off, profile]);
  return null;
}
