'use client';
// A club picture that arrives softly: a blurred copy of its smallest size holds the frame while the real
// picture loads, then the real one fades in over it — a card never paints a black void (ship-tonight fix pack).
// Club pictures never go through /_next/image (README "Photos"), so this is a plain img with an onLoad fade.
import { useEffect, useRef, useState } from 'react';
import { mediaThumb } from '@/lib/club-site/sizes';
import s from './fade-img.module.css';

export function FadeImg({
  src,
  srcSet,
  sizes,
  alt = '',
  eager = false,
  className,
  frameClassName,
}: {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt?: string;
  eager?: boolean;
  className?: string;
  /** the frame's own class (a card that layers its scrim over the photo puts the frame at z-index -2) */
  frameClassName?: string;
}) {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // a cached picture can finish before React attaches onLoad
  useEffect(() => {
    if (ref.current?.complete) setOn(true);
  }, []);
  return (
    <span className={`${s.wrap} ${frameClassName ?? ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the blurred placeholder copy */}
      <img src={mediaThumb(src)} alt="" aria-hidden className={s.blur} loading="eager" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
      <img
        ref={ref}
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        data-on={on || undefined}
        className={`${s.img} ${className ?? ''}`}
        onLoad={() => setOn(true)}
      />
    </span>
  );
}
