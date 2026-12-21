// The widths a club picture is served at (app/club-media, `?w=`), after becaneparis.com: 256, 512, 1024, 1536 and
// 2048 wide, plus 768. Pure, for client components too.

export const MEDIA_WIDTHS = [256, 512, 768, 1024, 1536, 2048] as const;

/**
 * a srcset for a /club-media/ url: every width below the original's, then the original at its own width, served
 * through the next step up (app/club-media re-encodes it at its own size as WebP: a cut-out's PNG original is several
 * times heavier; QA 2026-12-02, P2-8); past the largest step, the original itself
 */
/** the smallest copy of a club picture, for a blurred placeholder under the real one (fade-img.tsx) */
export function mediaThumb(url: string): string {
  if (url.startsWith('/club-media/')) return `${url}?w=256`;
  if (url.startsWith('/club-art/') && /[a-z0-9]\.webp$/.test(url) && !url.endsWith('-800.webp')) return url.replace(/\.webp$/, '-800.webp');
  return url;
}

export function mediaSrcSet(url: string, width?: number | null): string | undefined {
  // a bundled picture (public/club-art, e.g. 6 Angels' example photos): its 800 px copy beside it as <name>-800.webp
  if (url.startsWith('/club-art/') && /\/[a-z0-9-]+\.webp$/.test(url) && !/-800\.webp$/.test(url) && width && width > 800) return `${url.replace(/\.webp$/, '-800.webp')} 800w, ${url} ${width}w`;
  if (!url.startsWith('/club-media/') || !width) return undefined;
  const steps = MEDIA_WIDTHS.filter(w => w < width).map(w => `${url}?w=${w} ${w}w`);
  const up = MEDIA_WIDTHS.find(w => w >= width);
  return [...steps, `${up ? `${url}?w=${up}` : url} ${width}w`].join(', ');
}
