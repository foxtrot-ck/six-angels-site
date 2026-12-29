// The dating flavour's logo (twin/README.md), in place of components/club-site/angels/club-logo.tsx and in the same two forms:
// the sun over two waves, alone and with the name in the page's own typeface. scripts/twin/make-dating-pictures.mjs draws the
// home-screen icons after it.
import { cn } from '@/lib/utils';
import s from '@/components/club-site/angels/club-logo.module.css';
import { DISC, WAVES } from './mark';

const Mark = () => (
  <>
    <circle {...DISC} />
    {WAVES.map(d => (
      <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={11} strokeLinecap="round" />
    ))}
  </>
);

/** the symbol alone; decorative, so name what it stands for beside it or on the link */
export function LogoSymbol({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 124" className={cn(s.logo, className)} aria-hidden>
      <Mark />
    </svg>
  );
}

/** the symbol and the name in one line; decorative, so the link around it carries the club's name */
export function LogoName({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 150" className={cn(s.logo, className)} aria-hidden>
      <Mark />
      <text x="122" y="112" fontSize="98" fontWeight="650" letterSpacing="-3">
        Ufer
      </text>
    </svg>
  );
}
