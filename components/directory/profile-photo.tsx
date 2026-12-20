'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { cn } from '@/lib/utils';
import { AiBadge } from './ai-badge';

interface ProfilePhotoProps {
  media: ProfileMedia;
  /** used when the worker gave no description */
  fallbackAlt: string;
  sizes: string;
  /** above the fold: load at once instead of lazily */
  eager?: boolean;
  /** decorative here (the same photo is described elsewhere) */
  decorative?: boolean;
  className?: string;
}

/**
 * A worker's photo, filling its positioned parent (which keeps the ratio and the sunken colour, so nothing shifts) and
 * fading in once loaded. Served from the URL the gateway issued, never through the image optimizer: its renditions
 * would outlive a revoked grant. Faces sit in the upper third of a portrait, so crops keep that part.
 *
 * A generated image with a dark-mode twin (`darkUrl`) shows the twin while the page is dark: the `.dark` class
 * next-themes sets on <html> (system setting or the manual switch), through Tailwind's `dark:` variant, so it follows
 * a manual toggle too (a <picture> media query would only follow the system). A generated image carries its
 * "AI-generated" label, and `data-generated`: a club site shows those whole, on the page ground (app/globals.css).
 */
export function ProfilePhoto({ media, fallbackAlt, sizes, eager = false, decorative = false, className }: ProfilePhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [darkLoaded, setDarkLoaded] = useState(false);
  const alt = decorative ? '' : media.alt || fallbackAlt;
  const common = { fill: true, unoptimized: true, sizes, draggable: false, fetchPriority: eager ? ('high' as const) : ('auto' as const) };
  return (
    <>
      <Image
        {...common}
        src={media.url}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        data-loaded={loaded || eager}
        data-generated={media.aiLabel ? '' : undefined}
        className={cn('photo-fade object-cover object-[50%_30%]', media.darkUrl && 'dark:hidden', className)}
      />
      {media.darkUrl && (
        <Image
          {...common}
          src={media.darkUrl}
          alt={alt}
          // the hidden one of the pair is not fetched by a lazy load until the scheme switches to it
          loading="lazy"
          onLoad={() => setDarkLoaded(true)}
          data-loaded={darkLoaded || eager}
          data-variant="dark"
          data-generated={media.aiLabel ? '' : undefined}
          className={cn('photo-fade hidden object-cover object-[50%_30%] dark:block', className)}
        />
      )}
      {media.aiLabel && <AiBadge label={media.aiLabel} />}
    </>
  );
}
