'use client';
/* eslint-disable @next/next/no-img-element -- her picture comes from the gated media route, as her photos */
// One look of her on the stage (her-stage.tsx, phone/figure-stage.tsx). A look that is a moving picture stands on its
// first frame until she is on screen and the page knows that the visitor allows motion: only then is the film loaded.
// Her looks lie on top of each other, all on screen: `near` keeps the films of later looks from loading at once.
// Both of her pages (desktop and phone) are in the document, and the one not on show never loads it.
import { useEffect, useRef, useState } from 'react';

export function LookPicture({ src, moving, play, near = true, className, alt }: {
  src: string;
  /** the same look as an animated .webp */
  moving?: string;
  /** false while the page is set to Still */
  play: boolean;
  /** this look is on show or the next one; a film once loaded stays */
  near?: boolean;
  className?: string;
  alt: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || !moving || !play || !near || saving) return;
    const watch = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      watch.disconnect();
      setSeen(true);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [moving, play, near]);
  return <img ref={ref} src={moving && play && seen ? moving : src} alt={alt} className={className} draggable={false} />;
}
