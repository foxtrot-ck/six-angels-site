'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/utils';

interface ExpandableTextProps {
  paragraphs: string[];
  /** texts up to this many characters are shown whole */
  collapseOver?: number;
  /** the control's words (default: the directory's English) */
  labels?: { more: string; less: string };
}

/** long text behind a "Read more" control; the first paragraph reads as a lead */
export function ExpandableText({ paragraphs, collapseOver = 420, labels = { more: 'Read more', less: 'Show less' } }: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const long = paragraphs.join(' ').length > collapseOver;
  const clamped = long && !expanded;

  return (
    <div>
      <div className="relative">
        <div id={id} className={cn('max-w-[65ch] space-y-4 text-body text-foreground/85', clamped && 'max-h-[11rem] overflow-hidden')}>
          {paragraphs.map((paragraph, index) => (
            <p key={index} className={cn(index === 0 && 'text-lead text-foreground')}>
              {paragraph}
            </p>
          ))}
        </div>
        {clamped && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent" />}
      </div>
      {long && (
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)} className="mt-4 h-10 rounded-full bg-muted px-5 text-ui font-semibold transition-colors duration-1 hover:bg-foreground/[0.08]">
          {expanded ? labels.less : labels.more}
        </button>
      )}
    </div>
  );
}
