// "Made with ♥ by f-ck.co" (club-sites shared fix pack §7): an inline SVG heart with a subtle pulse
// (fck-credit.module.css, still under prefers-reduced-motion), never an emoji glyph. The link's accessible
// name is the whole credit; the visible words and the heart are aria-hidden, so no scramble or glyph
// intermediates leak into the accessibility tree. It links to the club's Guide (/straight-talk) where the
// club has one — the credit is provenance, not decoration.
import Link from 'next/link';
import s from './fck-credit.module.css';

export function FckCredit({ href, className }: { href?: string; className?: string }) {
  const words = (
    <span aria-hidden>
      Made with
      <svg className={s.heart} viewBox="0 0 24 24" aria-hidden focusable="false">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      by f-ck.co
    </span>
  );
  if (!href) {
    return (
      <span role="img" aria-label="Made with love by f-ck.co" className={className} data-fck-credit="">
        {words}
      </span>
    );
  }
  return (
    <Link href={href} aria-label="Made with love by f-ck.co" className={className} data-fck-credit="">
      {words}
    </Link>
  );
}
