import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionProps {
  /** anchor of the section: the sticky nav links to it */
  id: string;
  title: string;
  /** a line under the heading */
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** one part of the listing page: a display heading, an optional line under it, a hairline above */
export function Section({ id, title, intro, children, className }: SectionProps) {
  return (
    <section id={id} data-profile-section aria-labelledby={`${id}-heading`} className={cn('scroll-mb-32 border-t border-rule py-10 md:py-14', className)}>
      <h2 id={`${id}-heading`} className="font-display text-heading">
        {title}
      </h2>
      {intro && <p className="mt-3 max-w-2xl text-ui text-muted-foreground">{intro}</p>}
      <div className="mt-6 md:mt-8">{children}</div>
    </section>
  );
}
