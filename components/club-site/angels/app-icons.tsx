// The phone app's icons (6 Angels, below 768px): inline SVG on a 24 grid, a 1.7 stroke. No icon font, no emoji.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { on?: boolean; size?: number };

const base = (size = 24): SVGProps<SVGSVGElement> => ({ viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, focusable: false });

/** messages: a speech bubble */
export function MessagesIcon({ on, size, ...rest }: P) {
  return (
    <svg {...base(size)} {...rest}>
      <path d="M12 4.2c4.7 0 8.4 3.1 8.4 7.1S16.7 18.4 12 18.4c-.9 0-1.8-.1-2.6-.3L5 20.2l1.2-3.6C4.6 15.3 3.6 13.4 3.6 11.3c0-4 3.7-7.1 8.4-7.1Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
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
