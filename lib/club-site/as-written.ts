// The site's fixed words as they are written. Every dictionary passes through here, and here nothing happens: only the
// harmless twin (twin/README.md) puts its own module in this one's place (next.config.ts) and shows neutral words.
// A new dictionary: wrap it too, give it a name here, and list it in tests/twin.test.ts and tests/twin-dating.test.ts.

/** the name of a dictionary: a twin that writes texts of its own (twin/dating) finds them by it */
export type WordsName = 'angels' | 'evening' | 'phone' | 'glow' | 'glow-report' | 'strings' | 'gate' | 'platform' | 'message';

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- `name` is for the module that takes this one's place
export const asWritten = <T>(words: T, name?: WordsName): T => words;
