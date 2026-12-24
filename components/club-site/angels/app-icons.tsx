// The phone app's icons (6 Angels, below 768px): inline SVG on a 24 grid, a 1.7 stroke, and a filled form for the
// chosen tab. No icon font, no emoji.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { on?: boolean; size?: number };

const base = (size = 24): SVGProps<SVGSVGElement> => ({ viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, focusable: false });

/** the women: two figures */
export function WomenIcon({ on, size, ...rest }: P) {
  const fill = on ? 'currentColor' : 'none';
  return (
    <svg {...base(size)} {...rest}>
      <circle cx="9.5" cy="8" r="3.6" fill={fill} stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 19.6c.7-3.3 3.3-5.2 6.5-5.2s5.8 1.9 6.5 5.2Z" fill={fill} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M15.6 4.8a3.4 3.4 0 0 1 0 6.4M18 14.6c1.6.8 2.7 2.4 3 4.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** the home page: a house */
export function HomeIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M4 10.4 12 4l8 6.4V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9.8 20.6v-5.2h4.4v5.2" fill="none" stroke={on ? 'var(--a-door, #1c1c1e)' : 'currentColor'} strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

/** the venues: a pin on the map */
export function VenuesIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="9.8" r="2.4" fill={on ? 'var(--a-door, #1c1c1e)' : 'none'} stroke={on ? 'none' : 'currentColor'} strokeWidth="1.7" />
    </svg>
  );
}

/** messages: a speech bubble */
export function MessagesIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 4.2c4.7 0 8.4 3.1 8.4 7.1S16.7 18.4 12 18.4c-.9 0-1.8-.1-2.6-.3L5 20.2l1.2-3.6C4.6 15.3 3.6 13.4 3.6 11.3c0-4 3.7-7.1 8.4-7.1Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

/** the prices: a price tag */
export function PricesIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M4 5.6A1.6 1.6 0 0 1 5.600 4h5.900c.4 0 .8.2 1.100.5l7 7a1.600 1.600 0 0 1 0 2.200l-5.900 5.900a1.600 1.600 0 0 1-2.200 0l-7-7A1.600 1.600 0 0 1 4 11.500Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="8.6" cy="8.6" r="1.4" fill={on ? 'var(--a-door, #1c1c1e)' : 'currentColor'} />
    </svg>
  );
}

export function PhoneIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M6.6 3.6h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.4 6.4l1.3-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.6 5.8a2 2 0 0 1 2-2.2Z" fill="currentColor" />
    </svg>
  );
}

export function BackIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M14.6 5.4 8 12l6.6 6.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="m9.4 5.6 6.4 6.4-6.4 6.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowUpIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 19V5.6M6.4 11 12 5.4l5.6 5.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** the menu: three lines, a cross while it is open */
export function MenuIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d={on ? 'M6 6l12 12M18 6 6 18' : 'M4 6.5h16M4 12h16M4 17.5h16'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** a written message (WhatsApp, the club's chat): a bubble with two lines */
export function WriteIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 4.2c4.7 0 8.4 3.1 8.4 7.1S16.7 18.4 12 18.4c-.9 0-1.8-.1-2.6-.3L5 20.2l1.2-3.6C4.6 15.3 3.6 13.4 3.6 11.3c0-4 3.7-7.1 8.4-7.1Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.4 10h7.2M8.4 13h4.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function RouteIcon({ size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 2.8 20.4 20 12 16.4 3.6 20Z" fill="currentColor" transform="rotate(45 12 12)" />
    </svg>
  );
}
