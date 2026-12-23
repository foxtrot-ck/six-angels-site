// The sums behind the profile pages' moving parts, apart from React so that they can be tested.

/** a new pointer starts a drag of the sheet: never a second finger, never while another pointer moves it */
export const opensDrag = (drag: { id: number; moved: boolean }, primary: boolean) => primary && !(drag.id !== -1 && drag.moved);

/** which ends of a row are reached; a row that does not overflow is at both */
export const rowEdges = (row: { scrollLeft: number; clientWidth: number; scrollWidth: number }) => ({ start: row.scrollLeft < 4, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4 });

/** the slide a click goes to, counted from where the strip is already going (`aim`), or else from the one in view */
export const nextSlide = (aim: number | null, index: number, step: number, count: number) => Math.max(0, Math.min(count - 1, (aim ?? index) + step));

/** how far a row has to scroll sideways to show one of its items whole */
export const scrollToShow = (row: { left: number; right: number }, item: { left: number; right: number }) => (item.left < row.left ? item.left - row.left : item.right > row.right ? item.right - row.right : 0);

/** the section being read: the last one whose top has passed the line, and at the end of the page the last of all */
export const currentSection = (tops: readonly { id: string; top: number }[], line: number, atEnd: boolean) =>
  (atEnd ? tops.at(-1) : (tops.findLast(s => s.top <= line) ?? tops[0]))?.id;

/** the visitor came from a page of this very origin (not from one whose address only starts the same) */
export function sentFrom(referrer: string, origin: string): boolean {
  try {
    return new URL(referrer).origin === origin;
  } catch {
    return false;
  }
}
