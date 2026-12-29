<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Work on the twin

This site has a harmless twin, "6 Shapes": the same code with drawn blocks for the women, drawn rooms, and neutral invented
words in all four languages (`twin/README.md`). `npm run dev` opens it. Design, build, test and take screenshots there; it is
also the example to look at when another site needs something 6 Angels has. Code and design changes made there are the real
site's changes: there is one code base, and nothing to copy over.

- Put new pictures and texts nowhere in the twin by hand. A new picture address is drawn by itself (`twin/draw.ts`); a new word
  comes from the site's own dictionaries, and `tests/twin.test.ts` says when one needs a neutral form (`twin/as-written.ts`).
- The task doesn't need these, so leave them closed, and list them by name only: the pictures and clips in
  `public/club-art/six-angels` (looks, spins, examples, and each woman's own folder), and the profile texts in
  `clubs/six-angels/example-women.ts`. `npm run looks`, `npm run build` and `npm run dev:real` read the pictures.
- For people outside the industry there is a second flavour, "Ufer", a tame dating app with one invented profile: `npm run dev:dating`.
- When a task is about the real pictures or profile texts themselves, the twin is no way around it: say so and ask Matthew.
