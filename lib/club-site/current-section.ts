/** Which section of a long scroll the reader is in: the last one whose top has come within `line` of the top of the
 *  view. At the very end it is the last section, which may be too short to get that far up.
 *  `tops` are the sections' distances from the start of the scroll, in order. */
export function currentSection(tops: readonly number[], scrollTop: number, maxScroll: number, line: number): number {
  if (!tops.length) return 0;
  if (maxScroll > 0 && scrollTop >= maxScroll - 1) return tops.length - 1;
  let at = 0;
  tops.forEach((top, i) => {
    if (top <= scrollTop + line) at = i;
  });
  return at;
}
