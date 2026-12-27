# The harmless twin

The site with other content: "6 Shapes", six figures made of blocks who receive visitors in drawing studios. Same code, same
pages, same layouts, in the same four languages. It exists so that anybody, an AI assistant too, can open, design and test the site
without the women's pictures, their texts or the words of the trade. There is no second code base: a change made while looking at
the twin is a change to the real site.

```bash
npm run dev                                 # http://localhost:3000, no password
npm run build:twin && npm run start:twin    # as in production; the password is "shapes"
npm run dev:real                            # the real content
```

`SITE_TWIN=on` makes the difference, and `scripts/twin/run.mjs` sets it. Without it, nothing here is in the site.

| What | Real site | Twin |
| --- | --- | --- |
| the club's facts | `clubs/six-angels/config.ts` | the same, with `facts.ts` over it |
| the women's names, facts and texts | `clubs/six-angels/example-women.ts` | `example-women.ts` |
| who has which looks and clips | `clubs/six-angels/look-lists.ts` | `look-lists.ts` |
| the site's words | as written (`lib/club-site/as-written.ts`) | said neutrally by the rules in `as-written.ts` |
| the placeholder figures | `evening/silhouettes.tsx`, `angels/stand-in.tsx` | `silhouettes.tsx` |
| every picture and clip | `public/club-art` | drawn by `draw.ts` from its address; clips in `public/twin` (`scripts/twin/make-clips.mjs`) |
| `/guide` | f-ck.co's guide | "How it works" |
| `/fly-through` | goes to `/women` | the women page again, but a woman opens the try-out below |
| `/fly-through/<slug>` | 404 | a try-out: her page as a flight |

`next.config.ts` swaps the modules, `proxy.ts` (through `route.ts`) the pictures. The twin takes no gateway and no database: a build
with one stops. The logo and the towns are the site's own.

## When `tests/twin.test.ts` fails

- **A word is not neutral**: it names the place and the word. Add a rule to `as-written.ts`, for each language.
- **A dictionary is unknown**: a new list of words passes through `asWritten`; add it to `DICTIONARIES` in the test.
- **A fact, list or kind of look is missing**: the site's women gained something; give the figures the same.

Words written straight into a component are not in any dictionary, so neither the rules nor the test see them. Put the site's
words in a dictionary.
