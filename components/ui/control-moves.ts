// What the shared controls decide, apart from React so that it can be tested.

/** how far (px), or how fast (px/ms) over at least a little way, a pull closes a bottom sheet */
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 0.5;
const FLICK_DISTANCE = 24;

export const closesSheet = (distance: number, ms: number) => distance > CLOSE_DISTANCE || (distance > FLICK_DISTANCE && distance / Math.max(1, ms) > CLOSE_VELOCITY);

/** the option a key goes to in a row of options (it wraps round); null for any other key */
export function optionStep(key: string, at: number, count: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') return (at + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (at - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
