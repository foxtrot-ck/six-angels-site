'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, ViewTransition } from 'react';
import { type CardLabels, fillLabel, PROFILE_LABELS } from '@/lib/directory/profile-labels';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { nextSlide } from '@/components/profile/motion';
import { cn } from '@/lib/utils';
import { ProfilePhoto } from './profile-photo';

interface CardCarouselProps {
  photos: ProfileMedia[];
  href: string;
  name: string;
  sizes: string;
  /** the first photo loads at once */
  eager?: boolean;
  /** the photos' and arrows' names (default: the directory's English) */
  labels?: CardLabels;
}

const arrow =
  'absolute top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-card/95 text-foreground shadow-md transition-[opacity,transform] duration-2 ease-out hover:scale-105 pointer-events-none opacity-0 disabled:opacity-0! [@media(hover:hover)]:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100';

/**
 * The photos of a card: a native scroll-snap strip (it swipes on touch), arrows on hover (pointer devices only), dots. The
 * strip is part of the card's link for the pointer; keyboard and screen-reader users get the name link instead.
 */
export function CardCarousel({ photos, href, name, sizes, eager = false, labels: t = PROFILE_LABELS }: CardCarouselProps) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // where the last click sends the strip, until it gets there: a second quick click counts on from it
  const aim = useRef<number | null>(null);
  const settle = () => {
    aim.current = null;
  };
  const many = photos.length > 1;

  const onScroll = () => {
    const element = strip.current;
    if (!element) return;
    const at = element.scrollLeft / Math.max(1, element.clientWidth);
    if (aim.current !== null && Math.abs(at - aim.current) < 0.02) settle();
    setIndex(Math.round(at));
  };
  const go = (step: number) => {
    const element = strip.current;
    if (!element) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    aim.current = nextSlide(aim.current, index, step, photos.length);
    element.scrollTo({ left: aim.current * element.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative h-full">
      <Link href={href} tabIndex={-1} aria-hidden draggable={false} className="block h-full">
        <div ref={strip} onScroll={many ? onScroll : undefined} onScrollEnd={settle} onWheel={settle} onTouchStart={settle} className="scrollbar-none flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {photos.map((photo, i) => {
            const slide = (
              <div key={photo.id} className="relative h-full w-full shrink-0 snap-start snap-always">
                <ProfilePhoto media={photo} fallbackAlt={fillLabel(t.photoOf, { i: i + 1, name })} decorative sizes={sizes} eager={eager && i === 0} className="transition-[opacity,transform] duration-3 ease-out motion-safe:group-hover:scale-[1.04]" />
              </div>
            );
            return i === 0 ? (
              <ViewTransition key={photo.id} name={`photo-${photo.id}`} share="morph" default="none">
                {slide}
              </ViewTransition>
            ) : (
              slide
            );
          })}
        </div>
      </Link>
      {many && (
        <>
          <button type="button" onClick={() => go(-1)} disabled={index === 0} tabIndex={-1} aria-label={fillLabel(t.previousPhotoOf, { name })} className={cn(arrow, 'left-2.5')}>
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={index >= photos.length - 1} tabIndex={-1} aria-label={fillLabel(t.nextPhotoOf, { name })} className={cn(arrow, 'right-2.5')}>
            <ChevronRight aria-hidden className="size-4" />
          </button>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {photos.map((photo, i) => (
              <span key={photo.id} className={cn('size-1.5 rounded-full bg-white shadow-[0_0_2px_rgb(0_0_0/0.4)] transition-opacity duration-2', i === index ? 'opacity-100' : 'opacity-55')} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
