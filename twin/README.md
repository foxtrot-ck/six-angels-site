# The harmless twin

It comes in two flavours: "6 Shapes", described first, and ["Ufer"](#ufer-the-dating-flavour), a tame dating app.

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

## Ufer, the dating flavour

For showing the latest design to people outside the industry and asking them about it, where blocks are too abstract: the whole
site as a small dating app around Lake Zurich, with one invented profile (Meret, 34, Wädenswil) and photographs. It is the same
code again, swapped in the same places, so it follows every design change by itself.

```bash
npm run dev:dating                              # http://localhost:3000, no password
npm run build:dating && npm run start:dating    # as in production; the password is "ufer"
```

`SITE_TWIN=dating` makes the difference (`flavour.ts`; any other value stops the build). Its files are in `dating/`; what is not
named here it shares with "6 Shapes" (the guide's address, the try-outs under `/fly-through`, the drawn cloth).

| What | File in `twin/dating` |
| --- | --- |
| the name | `facts.ts`, over the facts of "6 Shapes" |
| the profile, her looks | `example-women.ts`, `look-lists.ts` |
| the words | `words-de.ts`, `words-en.ts`, `words-fr.ts`, `words-it.ts`, laid over the site's dictionaries by `as-written.ts` |
| which picture an address shows | `pictures.ts` |
| the logo, the placeholders | `club-logo.tsx` and `mark.ts`, `silhouettes.tsx` |
| the club's record and the one profile's | `content/` (config `contentFolder`) |
| the words in the browser's own code | `message-words.ts`, `gate-words.ts`, `profile-labels.ts`: complete, not laid over the site's |
| picture addresses, keys in the browser | `names.ts` |
| parts it has no use for | `nothing.tsx`, `guest-open.ts`, `guest-bubble.ts` |
| the blocklists | `not-tame.ts` |

**Nobody to reach.** Its contact is `{ template: 'demo' }`: every "Write" and "Call" opens the notice that this is a design demo, and
no number or outside address is in a page. A new way to call or write goes through `components/club-site/contact-link.tsx` (or
`chat-link.tsx`, `message-button.tsx`), never a `tel:` or WhatsApp link of its own. `/guide` is not in the navigation, and
`/prototype` is a 404 here.

**What a curious colleague finds.** `npm run check:dating` builds it and reads every script and style sheet the browser gets and
the source of every page in four languages; it fails on a word of the trade, `six-angels`, a price, a number or a WhatsApp link, and says
where (`npm run check:dating -- --built` takes the build that is there). Run it before showing the site. A dictionary found in the
browser's code came there by an import: import from a module without words instead (`lib/club-site/entry.ts`, `phone-number.ts`), or
give this flavour its own in `next.config.ts`. What stays: the theme's name (`data-theme="angels"`), the address `/women`, and
class names such as `roster`.

**Pictures.** All from this repository, none generated for it. Meret is the invented, AI-generated Tilda in her two everyday outfits
(jumper and jeans, ski jacket), with the clip of one turn in each; her three photos are those cut-outs before the site's own flower
photographs, out of focus. `scripts/twin/make-dating-pictures.mjs` makes them into `public/twin/dating` and reads no other picture
of hers: keep it so. The home page and the meeting spots show the flower photographs of `public/disguise/flowers`.

**A Vercel project for it** has the build command `npm run build:dating` and these variables, for the build and at run time:
`SITE_TWIN=dating`, `CLUB_SITE=six-angels`, `FCKCO_REALM=sandbox`, `CLUB_CONTENT_SOURCE=folder`, `CLUB_SITE_PASSWORD` and
`CLUB_SITE_SECRET` (32 or more random characters). No gateway, database, Glow or analytics variables: with a gateway or a database the build stops.

**When `tests/twin-dating.test.ts` fails**, it names the text and the word. Write that text, by the same path, in all four
`words-<language>.ts`; it is laid over the site's own. A key the site no longer has fails `npm run typecheck` instead: remove it. A
new dictionary needs a name in `lib/club-site/as-written.ts` and a line in the test. The words may still sound odd after a
change to what a page says, without a forbidden word in them: look at the page.

## When `tests/twin.test.ts` fails

- **A word is not neutral**: it names the place and the word. Add a rule to `as-written.ts`, for each language.
- **A dictionary is unknown**: a new list of words passes through `asWritten`; add it to `DICTIONARIES` in the test.
- **A fact, list or kind of look is missing**: the site's women gained something; give the figures the same.

Words written straight into a component are not in any dictionary, so neither the rules nor the test see them. Put the site's
words in a dictionary.
