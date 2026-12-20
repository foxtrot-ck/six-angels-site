'use client';

import { Check, Share } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/** the system share sheet where there is one, else the address is copied */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // the share sheet was dismissed, or the clipboard is not available: nothing to do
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
