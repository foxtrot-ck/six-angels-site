'use client';
// The footer's language switch (club-footer.tsx): EN / DE as small capitals, the current one in ink, the other faint.
// Sets the language cookie (lib/club-site/entry-actions.ts) and redraws the page.
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { setClubLanguage } from '@/lib/club-site/entry-actions';
import { cn } from '@/lib/utils';

export function FooterLanguage({ languages, current, label, className, activeClass }: { languages: string[]; current: string; label: string; className?: string; activeClass?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={label} className={className} aria-busy={pending || undefined}>
      {languages.map(l => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === current}
          disabled={pending}
          className={cn(l === current && activeClass)}
          onClick={() =>
            l !== current &&
            start(async () => {
              await setClubLanguage(l);
              router.refresh();
            })
          }
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
