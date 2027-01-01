'use client';
// A "Write" link that opens the chat (./guest-chat.tsx) where there is one, and is the plain WhatsApp link where there is
// not: the chat switched off, not loaded yet, or no script at all. In a demo it opens the demo notice (./contact-link.tsx).
import type { ComponentProps } from 'react';
import { openGuestChat } from '@f-ck/lubekit/guest-open';
import { ContactLink } from './contact-link';

export function ChatLink(props: ComponentProps<typeof ContactLink>) {
  return (
    <ContactLink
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
