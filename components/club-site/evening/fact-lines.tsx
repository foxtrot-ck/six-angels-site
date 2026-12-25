// One fact of hers, one item per line ("163 cm", "long dark brown hair"), so a narrow column never breaks a list in the
// middle of an item. What stands in brackets after an item (how well she speaks a language) goes to the line's far end.
export interface FactLine { text: string; aside?: string }

/** splits at the commas between items, not at the ones inside brackets or numbers */
export function factLines(value: string): FactLine[] {
  return value
    .split(/,\s+(?![^(]*\))/)
    .map(v => v.trim())
    .filter(Boolean)
    .map(v => {
      const m = /^(.+?)\s*\(([^()]+)\)$/.exec(v);
      return m ? { text: m[1]!, aside: m[2]! } : { text: v };
    });
}

export function FactLines({ value }: { value: string }) {
  return factLines(value).map(({ text, aside }) => (
    <span key={text} data-line="">
      <span>{text}</span> {aside && <small>{aside}</small>}
    </span>
  ));
}
