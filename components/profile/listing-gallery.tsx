'use client';

import { Images } from 'lucide-react';
import { startTransition, useRef, useState, ViewTransition } from 'react';
import { ProfilePhoto } from '@/components/directory/profile-photo';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { cn } from '@/lib/utils';
import { GalleryViewer } from './gallery-viewer';
import { fillLabel, PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface ListingGalleryProps {
  photos: ProfileMedia[];
  name: string;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** tiles shown in the desktop mosaic; the rest are in the viewer */
const TILES = 5;

/** desktop mosaic per photo count: grid template, and where each tile sits */
const MOSAIC: Record<number, { grid: string; tiles: string[] }> = {
  1: { grid: 'md:grid-cols-1', tiles: ['md:rounded-media'] },
  2: { grid: 'md:grid-cols-2', tiles: ['md:rounded-l-md', 'md:rounded-r-md'] },
  3: { grid: 'md:grid-cols-[1.3fr_1fr] md:grid-rows-2', tiles: ['md:row-span-2 md:rounded-l-md', 'md:rounded-tr-md', 'md:rounded-br-md'] },
  4: { grid: 'md:grid-cols-[1.3fr_1fr_1fr] md:grid-rows-2', tiles: ['md:row-span-2 md:rounded-l-md', '', 'md:rounded-tr-md', 'md:col-span-2 md:rounded-br-md'] },
  5: { grid: 'md:grid-cols-[1.3fr_1fr_1fr] md:grid-rows-2', tiles: ['md:row-span-2 md:rounded-l-md', '', 'md:rounded-tr-md', '', 'md:rounded-br-md'] },
};

/**
 * One set of tiles for every width: a swipeable strip of 4:5 plates on phones (the next one peeks in), a mosaic from
 * 768px. Any tile opens the full-screen viewer; with view transitions the tile morphs into the viewer's photo and back.
 */
export function ListingGallery({ photos, name, labels: t = PROFILE_LABELS }: ListingGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [strip, setStrip] = useState(0);
  const count = Math.min(photos.length, TILES);
  const mosaic = MOSAIC[count] ?? MOSAIC[5];

  const openAt = (index: number) =>
    startTransition(() => {
      setCurrent(index);
      setOpen(index);
    });
  const close = () => startTransition(() => setOpen(null));
  // the tiles were made anew when the viewer opened, so the one that was clicked is gone: focus the photo last seen, or
  // the button that opens them all where that photo has no tile
  const tiles = useRef<HTMLDivElement>(null);
  const all = useRef<HTMLButtonElement>(null);
  const returnFocus = () => {
    const tile = tiles.current?.querySelectorAll<HTMLButtonElement>(':scope > button')[current];
    (tile?.offsetParent ? tile : all.current)?.focus({ preventScroll: true });
  };
  const onStripScroll = (element: HTMLDivElement) => {
    const first = element.firstElementChild as HTMLElement | null;
    if (first) setStrip(Math.round(element.scrollLeft / (first.offsetWidth + 8)));
  };

  return (
    <div className="relative">
      <div
        ref={tiles}
        onScroll={event => onStripScroll(event.currentTarget)}
        className={cn(
          'scrollbar-none -mx-(--gutter) flex snap-x snap-mandatory gap-2 overflow-x-auto px-(--gutter) scroll-px-(--gutter)',
          'md:mx-0 md:grid md:h-[clamp(24rem,44vw,36rem)] md:snap-none md:overflow-visible md:px-0',
          mosaic?.grid,
        )}
      >
        {photos.map((photo, index) => {
          const tile = (
            <button
              key={photo.id}
              type="button"
              onClick={() => openAt(index)}
              aria-label={`${fillLabel(t.openPhoto, { i: index + 1, n: photos.length })}${photo.aiLabel ? `: ${photo.aiLabel}` : ''}`}
              className={cn(
                'group relative aspect-[4/5] w-[86%] shrink-0 snap-start overflow-hidden rounded-media bg-muted min-[560px]:w-[58%] md:aspect-auto md:w-auto md:rounded-none',
                photos.length === 1 && 'w-full min-[560px]:w-full',
                index >= TILES && 'md:hidden',
                mosaic?.tiles[index],
              )}
            >
              <ProfilePhoto
                media={photo}
                fallbackAlt={fillLabel(t.photoOf, { i: index + 1, name })}
                sizes={index === 0 ? '(min-width: 768px) 45vw, 86vw' : '(min-width: 768px) 25vw, 86vw'}
                eager={index < 2}
                className="transition-[opacity,transform,filter] duration-4 ease-out group-hover:scale-[1.02] md:group-hover:brightness-95"
              />
            </button>
          );
          return open === null ? (
            <ViewTransition key={photo.id} name={`photo-${photo.id}`} share="morph" default="none">
              {tile}
            </ViewTransition>
          ) : (
            tile
          );
        })}
      </div>
      {photos.length > 1 && (
        <>
          <span aria-hidden className="pointer-events-none absolute right-[calc(14%+0.75rem)] bottom-3 rounded-full bg-black/55 px-2.5 py-1 text-small font-semibold text-white tabular-nums backdrop-blur-sm min-[560px]:right-[calc(42%+0.75rem)] md:hidden">
            {Math.min(strip + 1, photos.length)} / {photos.length}
          </span>
          <button
            ref={all}
            type="button"
            onClick={() => openAt(0)}
            className="absolute right-4 bottom-4 hidden h-10 items-center gap-2 rounded-full bg-card/95 px-4 text-ui font-semibold shadow-md backdrop-blur-sm transition-colors duration-1 hover:bg-card md:inline-flex"
          >
            <Images aria-hidden className="size-4" />
            {fillLabel(t.showAllPhotos, { n: photos.length })}
          </button>
        </>
      )}
      <GalleryViewer photos={photos} name={name} labels={t} open={open !== null} index={current} onIndexChange={setCurrent} onClose={close} onReturnFocus={returnFocus} />
    </div>
  );
}
