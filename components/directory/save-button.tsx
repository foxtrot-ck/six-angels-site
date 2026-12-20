'use client';

import { Heart } from 'lucide-react';
import { toggleSaved, useSaved } from '@/lib/ui/saved-store';
import { cn } from '@/lib/utils';

interface SaveButtonProps {
  slug: string;
  name: string;
  /** over a photo (a soft disc behind the heart) or on the page */
  tone?: 'photo' | 'page';
  className?: string;
}

/** keeps a profile in this browser's saved list; nothing leaves the device */
export function SaveButton({ slug, name, tone = 'photo', className }: SaveButtonProps) {
  const saved = useSaved().includes(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={() => toggleSaved(slug)}
      className={cn(
        'group/save grid place-items-center rounded-full transition-[transform,background-color] duration-1 ease-out active:scale-90',
        tone === 'photo' ? 'size-10 text-white' : 'size-10 border bg-card text-foreground hover:bg-muted',
        className,
      )}
    >
      <Heart
        aria-hidden
        className={cn(
          'size-[22px] transition-[fill,color,transform] duration-2 ease-out',
          tone === 'photo' && 'drop-shadow-[0_1px_4px_rgb(0_0_0/0.5)]',
          saved ? 'scale-110 fill-accent text-accent' : tone === 'photo' ? 'fill-black/35' : 'fill-transparent',
        )}
      />
    </button>
  );
}
