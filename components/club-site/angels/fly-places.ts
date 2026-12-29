// Where the women of the fly-through stand (fly-through.tsx). Apart from fly-through-data.ts, which only the server needs. Pure.

/** the distance between two women; the camera looks along it */
export const GAP = 6;

/** how far along each woman stands */
export const flyPlaces = (count: number): number[] => Array.from({ length: count }, (_, i) => i * GAP);
