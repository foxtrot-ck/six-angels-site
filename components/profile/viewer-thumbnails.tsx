'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { cn } from '@/lib/utils';
import { fillLabel, PROFILE_LABELS } from '@/lib/directory/profile-labels';

interface ViewerThumbnailsProps {
  photos: ProfileMedia[];
  selected: number;
  onSelect: (index: number) => void;
  /** each thumbnail's name, {i} (default: the directory's English) */
  showPhoto?: string;
}

/** the strip under the viewer; the current photo stays centred in it */
export function ViewerThumbnails({ photos, selected, onSelect, showPhoto = PROFILE_LABELS.showPhoto }: ViewerThumbnailsProps) {
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    items.current[selected]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selected]);
  return (
    <div className="scrollbar-none flex h-[5.5rem] shrink-0 items-center justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
      {photos.map((photo, index) => (
        <button
          key={photo.id}
          ref={element => {
            items.current[index] = element;
          }}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={fillLabel(showPhoto, { i: index + 1 })}
          aria-current={selected === index}
          className={cn('relative h-14 w-11 shrink-0 overflow-hidden rounded-sm transition-[opacity,box-shadow] duration-2', selected === index ? 'opacity-100 ring-2 ring-white ring-offset-2 ring-offset-viewer' : 'opacity-45 hover:opacity-80')}
        >
          <Image src={photo.url} alt="" fill unoptimized sizes="44px" className={cn('object-cover', photo.darkUrl && 'dark:hidden')} />
          {photo.darkUrl && <Image src={photo.darkUrl} alt="" fill unoptimized sizes="44px" loading="lazy" className="hidden object-cover dark:block" />}
        </button>
      ))}
    </div>
  );
}
