'use client';
// A "Write" link that opens the chat (./guest-chat.tsx) where there is one, and is the plain WhatsApp link where there is
// not: the chat switched off, not loaded yet, or no script at all.
import type { ComponentPropsWithoutRef } from 'react';
import { openGuestChat } from '@f-ck/lubekit/guest-open';

export function ChatLink(props: ComponentPropsWithoutRef<'a'> & { href: string }) {
  return (
    <a
      {...props}
      onClick={e => {
        props.onClick?.(e);
        if (e.defaultPrevented) return;
        // a new tab or window was asked for: that is the link's
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (openGuestChat()) e.preventDefault();
      }}
    />
  );
}
