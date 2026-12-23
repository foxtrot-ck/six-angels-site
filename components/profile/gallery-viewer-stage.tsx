'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, ViewTransition, type KeyboardEvent, type PointerEvent } from 'react';
import { AiBadge } from '@/components/directory/ai-badge';
import { DialogClose } from '@/components/ui/dialog';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { useMediaQuery } from '@/lib/ui/use-media-query';
import { cn } from '@/lib/utils';
import { ViewerThumbnails } from './viewer-thumbnails';
import { fillLabel, PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface GalleryViewerStageProps {
  photos: ProfileMedia[];
  name: string;
  /** the photo the viewer opens on */
  initialIndex: number;
  onIndexChange: (index: number) => void;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

const ZOOM = 2.2;
const round = 'grid size-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors duration-1 hover:bg-white/20 disabled:opacity-30';

/** the space a photo may take: the viewport less the top bar and the thumbnails */
const STAGE_HEIGHT = 'calc(100dvh - 11.5rem)';

/**
 * The inside of the viewer, mounted when it opens: the carousel starts on the chosen photo (also before Embla has
 * measured, so the morph lands on the right photo) and the selection follows the carousel.
 */
export function GalleryViewerStage({ photos, name, initialIndex, onIndexChange, labels: t = PROFILE_LABELS }: GalleryViewerStageProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, startIndex: initialIndex, duration: 22 });
  const [selected, setSelected] = useState(initialIndex);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const zoomable = useMediaQuery('(min-width: 1024px) and (hover: hover)');
  const stage = useRef<HTMLDivElement>(null);

  // focus lands on the stage, so the arrow keys work at once and no control shows a focus ring it was not given
  useEffect(() => stage.current?.focus(), []);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      const index = emblaApi.selectedScrollSnap();
      setSelected(index);
      setZoom(null);
      onIndexChange(index);
    };
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onIndexChange]);

  // zoomed in or not, not where: panning must not start the carousel over
  const zoomed = !!zoom;
  useEffect(() => {
    emblaApi?.reInit({ watchDrag: !zoomed });
  }, [emblaApi, zoomed]);

  const go = useCallback((index: number) => emblaApi?.scrollTo(Math.max(0, Math.min(photos.length - 1, index))), [emblaApi, photos.length]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') go(selected - 1);
    else if (event.key === 'ArrowRight') go(selected + 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(photos.length - 1);
    else return;
    event.preventDefault();
  }

  const toggleZoom = (event: PointerEvent<HTMLButtonElement>) => {
    if (!zoomable) return;
    const box = event.currentTarget.getBoundingClientRect();
    setZoom(zoom ? null : { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 });
  };
  const pan = (event: PointerEvent<HTMLButtonElement>) => {
    if (!zoom) return;
    const box = event.currentTarget.getBoundingClientRect();
    setZoom({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 });
  };

  const many = photos.length > 1;
  return (
    <div ref={stage} data-slot="viewer-stage" tabIndex={-1} onKeyDown={onKeyDown} className="flex h-full flex-col outline-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-16 shrink-0 items-center justify-between px-3 sm:px-5">
        <DialogClose className="flex h-10 items-center gap-2 rounded-full bg-white/10 pr-4 pl-3 text-ui font-semibold backdrop-blur-sm transition-colors duration-1 hover:bg-white/20">
          <X className="size-[18px]" aria-hidden />
          {t.close}
        </DialogClose>
        <p aria-live="polite" className="text-ui font-semibold tabular-nums">
          {selected + 1} / {photos.length}
        </p>
        {zoomable ? (
          <button type="button" onClick={() => setZoom(zoom ? null : { x: 50, y: 40 })} className={round} aria-pressed={!!zoom}>
            {zoom ? <ZoomOut className="size-5" aria-hidden /> : <ZoomIn className="size-5" aria-hidden />}
            <span className="sr-only">{zoom ? t.zoomOut : t.zoomIn}</span>
          </button>
        ) : (
          <span className="size-10" />
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        <div ref={emblaRef} className="h-full overflow-hidden">
          <div className="flex h-full" style={{ transform: `translate3d(${-initialIndex * 100}%, 0, 0)` }}>
            {photos.map((photo, index) => {
              const ratio = photo.width && photo.height ? photo.width / photo.height : 4 / 5;
              const zoomed = zoom && index === selected;
              const frame = (
                <div className="relative mx-auto overflow-hidden rounded-media bg-white/5" style={{ aspectRatio: ratio, width: `min(100%, calc(${STAGE_HEIGHT} * ${ratio}))` }}>
                  <button
                    type="button"
                    tabIndex={index === selected && zoomable ? 0 : -1}
                    onClick={toggleZoom}
                    onPointerMove={pan}
                    aria-label={zoomable ? (zoomed ? t.zoomOut : t.zoomIn) : undefined}
                    className={cn('absolute inset-0', zoomable && (zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'))}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.alt || fillLabel(t.photoOf, { i: index + 1, name })}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 70vw, 100vw"
                      loading={Math.abs(index - initialIndex) <= 1 ? 'eager' : 'lazy'}
                      draggable={false}
                      className={cn('object-cover transition-transform duration-3 ease-out', photo.darkUrl && 'dark:hidden')}
                      style={zoomed ? { transform: `scale(${ZOOM})`, transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                    />
                    {/* the dark-mode twin of a generated image, while the page is dark (.dark on <html>) */}
                    {photo.darkUrl && (
                      <Image
                        src={photo.darkUrl}
                        alt={photo.alt || fillLabel(t.photoOf, { i: index + 1, name })}
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 70vw, 100vw"
                        loading="lazy"
                        draggable={false}
                        className="hidden object-cover transition-transform duration-3 ease-out dark:block"
                        style={zoomed ? { transform: `scale(${ZOOM})`, transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                      />
                    )}
                  </button>
                  {photo.aiLabel && <AiBadge label={photo.aiLabel} />}
                </div>
              );
              return (
                <div key={photo.id} role="group" aria-roledescription="slide" aria-label={fillLabel(t.slideOf, { i: index + 1, n: photos.length })} className="flex h-full min-w-0 flex-[0_0_100%] items-center px-3 sm:px-20">
                  {index === selected ? (
                    <ViewTransition name={`photo-${photo.id}`} share="morph" default="none">
                      {frame}
                    </ViewTransition>
                  ) : (
                    frame
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {many && (
          <>
            <button type="button" onClick={() => go(selected - 1)} disabled={selected === 0} className={cn(round, 'absolute top-1/2 left-4 hidden -translate-y-1/2 sm:grid')}>
              <ChevronLeft className="size-6" aria-hidden />
              <span className="sr-only">{t.previousPhoto}</span>
            </button>
            <button type="button" onClick={() => go(selected + 1)} disabled={selected === photos.length - 1} className={cn(round, 'absolute top-1/2 right-4 hidden -translate-y-1/2 sm:grid')}>
              <ChevronRight className="size-6" aria-hidden />
              <span className="sr-only">{t.nextPhoto}</span>
            </button>
          </>
        )}
      </div>

      {many ? <ViewerThumbnails photos={photos} selected={selected} onSelect={go} showPhoto={t.showPhoto} /> : <div className="h-6" />}
    </div>
  );
}
