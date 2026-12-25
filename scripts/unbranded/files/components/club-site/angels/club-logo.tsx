// The club's logo: a neutral stand-in, a ring with a dot and the club's name from its config in the site's own type.
// TODO(owner): put the club's own drawing here. The home-screen icons (public/icons/app-club-six-angels-*.png) are the
// same symbol, white on near-black.
import { cn } from '@/lib/utils';
import config from '@/clubs/six-angels/config';
import s from './club-logo.module.css';

/** a ring, open at the top right, where the dot sits */
const RING = 'M78 52a36 36 0 1 0 6 20h-14a22 22 0 1 1 -4 -12Z';

const Symbol = () => (
  <>
    <path d={RING} />
    <circle cx="80" cy="34" r="9" />
  </>
);

/** the symbol alone; decorative, so name what it stands for beside it or on the link */
export function LogoSymbol({ className }: { className?: string }) {
  return (
    <svg viewBox="6 20 86 92" className={cn(s.logo, className)} aria-hidden>
      <Symbol />
    </svg>
  );
}

/** the symbol and the name in one line; decorative, so the link around it carries the club's name */
export function LogoName({ className }: { className?: string }) {
  return (
    <svg viewBox={`6 6 ${104 + config.name.length * 42} 124`} className={cn(s.logo, className)} style={{ overflow: 'visible' }} aria-hidden>
      <Symbol />
      <text x="104" y="100" fontSize="76" fontWeight="600" letterSpacing="-2" style={{ fontFamily: 'inherit' }}>
        {config.name}
      </text>
    </svg>
  );
}
