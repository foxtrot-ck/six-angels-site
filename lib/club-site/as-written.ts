// The site's fixed words as they are written. Every dictionary passes through here, and here nothing happens: only the
// harmless twin (twin/README.md) puts its own module in this one's place (next.config.ts) and shows neutral words.
// A new dictionary: wrap it too, and list it in tests/twin.test.ts.
export const asWritten = <T>(words: T): T => words;
