import { ViewTransition, type ReactNode } from 'react';

/**
 * A page's content fades out and rises in when the route changes (React's <ViewTransition>, driven by Next's
 * navigation transitions). Filter changes on the same page do not remount it, so they do not animate here. Named
 * photos morph on their own (share="morph" in the card and the gallery).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
