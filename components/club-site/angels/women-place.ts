// The woman the visitor went to from the women page, and the filter she was found with, for the way back
// (sessionStorage). One place for every view of the page.
const PLACE_KEY = 'women-place';

export interface WomenPlace {
  id: string;
  filter?: string;
  /** how far along the row was (women-row.tsx) */
  left?: number;
}

export function rememberPlace(place: WomenPlace) {
  try {
    sessionStorage.setItem(PLACE_KEY, JSON.stringify(place));
  } catch {}
}

/** asked for once: the next visit starts from the beginning again */
export function takePlace(): WomenPlace | null {
  try {
    const place = JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? 'null') as WomenPlace | null;
    sessionStorage.removeItem(PLACE_KEY);
    return place;
  } catch {
    return null;
  }
}
