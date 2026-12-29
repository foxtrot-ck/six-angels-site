'use client';
// "Call", and any other way to reach the club or a woman that is a plain link. In a demo (config `contact.template: 'demo'`)
// the same control opens the demo notice of ./message-button.tsx and leads nowhere.
import { useSyncExternalStore, type ComponentPropsWithoutRef } from 'react';
import { DEMO_HREF } from '@/lib/club-site/phone-number';
import { MessageButton } from './message-button';

const never = () => () => {};

export function ContactLink({ href, className, children, ...rest }: ComponentPropsWithoutRef<'a'> & { href: string; [data: `data-${string}`]: string | undefined }) {
  // the notice is closed until it is asked for: the page's language is soon enough then
  const locale = useSyncExternalStore(never, () => document.documentElement.lang, () => 'en');
  if (href !== DEMO_HREF) return <a href={href} className={className} {...rest}>{children}</a>;
  const { 'aria-label': label, ...others } = rest;
  const data = Object.fromEntries(Object.entries(others).filter(([k]) => k.startsWith('data-')));
  return (
    <MessageButton demo locale={locale} className={className} aria-label={label} {...data}>
      {children}
    </MessageButton>
  );
}
