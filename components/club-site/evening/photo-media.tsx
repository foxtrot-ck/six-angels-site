'use client';
/* eslint-disable @next/next/no-img-element -- her photos come from the gated media routes in production; the optimizer would cache them */
// One entry of her photos, wherever they are shown (her-stage-parts.tsx, evening-parts.tsx): a picture, or an ordinary
// clip. A clip has no see-through background, so it plays here, in a frame, and never on the stage in her place
// (spin.tsx does that, with a specially made file).
//
// A framed clip plays without sound, over and over, while it is on screen. It stands on its first frame for a visitor
// who asks for less motion or less data, and while the page is set to Still. Opened large it has the browser's own
// controls, so everybody can play it. In the gallery's row of tiles it never plays.
import { useEffect, useRef } from 'react';
import type { EveningPhoto } from './evening-parts';

export function PhotoMedia({ photo, className, full = false, lazy = false, large = false, tile = false, wide = false }: {
  photo: EveningPhoto;
  className?: string;
  /** the larger copy, where there is one */
  full?: boolean;
  lazy?: boolean;
  /** opened in the gallery: described, and a clip has controls */
  large?: boolean;
  /** a small tile: a clip stands on its first frame */
  tile?: boolean;
  /** where there is room for it: computers get the landscape version, when the photo has one */
  wide?: boolean;
}) {
  if (photo.video) return <Clip photo={photo} className={className} large={large} tile={tile} />;
  const img = <img src={full ? (photo.full ?? photo.src) : photo.src} alt={large ? photo.alt : ''} loading={lazy ? 'lazy' : undefined} decoding="async" className={className} draggable={large ? false : undefined} />;
  // 900px: where her page changes from the phone's to the stage (scrub.module.css); only the one that fits is loaded
  return wide && photo.wide ? (
    <picture style={{ display: 'contents' }}>
      <source media="(min-width: 900px)" srcSet={photo.wide} />
      {img}
    </picture>
  ) : img;
}

function Clip({ photo, className, large, tile }: { photo: EveningPhoto; className?: string; large: boolean; tile: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || tile) return;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // the stage's Still switch (her-stage.tsx) is an attribute around this clip
    const stage = v.closest('[data-stage]');
    // a page of the stage that is not on show is only hidden, so it still counts as on screen
    const page = v.closest('section[data-id]');
    let seen = false;
    const update = () => {
      // a phone saving power may refuse to play: the first frame stays
      if (seen && !stage?.hasAttribute('data-still') && (!page || page.hasAttribute('data-on'))) v.play().catch(() => {});
      else v.pause();
    };
    const watch = new IntersectionObserver(entries => {
      seen = entries.at(-1)!.isIntersecting;
      update();
    });
    watch.observe(v);
    const switched = new MutationObserver(update);
    if (stage) switched.observe(stage, { attributes: true, attributeFilter: ['data-still'] });
    if (page) switched.observe(page, { attributes: true, attributeFilter: ['data-on'] });
    return () => {
      watch.disconnect();
      switched.disconnect();
      v.pause();
    };
  }, [tile]);

  // #t: Safari on phones shows no first frame otherwise
  return <video ref={ref} src={`${photo.src}#t=0.001`} className={className} muted loop playsInline preload="metadata" controls={large} aria-label={large ? photo.alt : undefined} aria-hidden={large ? undefined : true} tabIndex={large ? undefined : -1} />;
}
