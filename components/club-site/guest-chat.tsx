'use client';

// The visitors' chat (the kit's guest-bubble): they write to the club without an account. It opens from the site's own
// buttons: "Write" in the bar from 768px up, the phone's menu, and the pages. Its button in the corner lay over theirs
// (Matthew's check, 2026-12-30), so it comes only with an unread answer. It draws nothing while the club has the chat
// switched off, and is loaded after the page. Colours and place: app/globals.css.
//
// On a woman's own page (`profile`, from app/club-site/girls/[slug]) the chat goes to her when the club chose that in its
// console, else to the club; its first line says which. There "Write" opens it (./chat-link.tsx). The
// layout's own copy stays off that page, and off an open conversation.
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** her page (also as /women/<slug>), which mounts its own, and the prototype of it; an open conversation, which has its own message box; and the
 *  password page, where the site's server still refuses the chat: it starts on the page after signing in */
const NO_CHAT = /^\/(?:(?:girls|women|messages)\/.|(?:prototype|login)\/?$)/;

export function GuestChat({ locale, club, profile }: { locale: string; /** the club's name, over the chat with it */ club: string; /** her profile_id, on her page */ profile?: string }) {
  const path = usePathname() ?? '';
  const off = !profile && NO_CHAT.test(path);
  useEffect(() => {
    if (off) return;
    let gone = false;
    let unmount: (() => void) | undefined;
    import('@f-ck/lubekit/guest-bubble').then(
      kit => {
        if (!gone) unmount = kit.mountGuestChat({ lang: locale, informal: true, club, profile, quiet: true });
      },
      () => {}, // the page works without it
    );
    return () => {
      gone = true;
      unmount?.();
    };
  }, [locale, club, off, profile]);
  return null;
}
