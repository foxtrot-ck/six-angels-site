'use client';

import { Check, Share } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** the system share sheet where there is one, else the address is copied */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          return;
        } catch (e) {
          if ((e as Error).name === 'AbortError') return; // the share sheet was dismissed
          // it could not open: the address is copied instead
        }
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // the clipboard is not available: nothing to do
    }
  }

  return (
    <button type="button" onClick={share} className={cn('grid size-10 place-items-center rounded-full border bg-card transition-colors duration-1 hover:bg-muted', className)}>
      {copied ? <Check className="size-[18px]" aria-hidden /> : <Share className="size-[18px]" aria-hidden />}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Link copied' : 'Share'}
      </span>
    </button>
  );
}
