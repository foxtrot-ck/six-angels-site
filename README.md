# 6 Angels: a club site (pitch)

6 Angels' site: a pitch, in the angels look (`themes/angels`, `components/club-site/angels`): a phone app shell, the
venues on a map, "So läuft's", prices, a messages preview. In German, English, French and Italian.

Moved out of the gateway repository (`foxtrot-ck/directory`, branch `pitch/six-angels-roster`, `480b42a`) on 20 Dec
2026: every site built on the gateway lives in its own repository and reads worker profiles only through the gateway's
public API, with [`@f-ck/lubekit`](packages/lubekit/README.md).

```bash
npm ci
cp .env.example .env.local     # CLUB_SITE=six-angels, FCKCO_REALM=sandbox
npm run dev                    # http://localhost:3000: the harmless twin, drawn figures in place of the women (twin/README.md)
npm run dev:real               # the same with the site's own pictures and words (no password in development)
npm run lint && npm run typecheck && npm test && CLUB_SITE=six-angels npm run build
```

## The women

Invented. Until this site reads its cast from the sandbox gateway (the directory repo's `docs/PITCH-PROFILES.md`), it
shows the six invented example profiles of `clubs/six-angels/examples.ts` (Lea, Sanna, Mila, Vera, Noa, Ines, with
generated photos), labelled as examples. The roster of the club's real public pages that this pitch once carried was
removed on 20 Dec 2026: real women never appear on a pitch without their consent. A profile marked
`consent.sandbox_only` is refused outright (`lib/club-site/profile-adapter.ts`).

## How it works

- **`proxy.ts`**: every request goes through the password gate (`lib/club-site/gate.ts`, `CLUB_SITE_PASSWORD`), then
  the club's routes (`lib/club-site/routes.ts`) rewrite into `app/club-site/**`. Everything else is 404; the old
  `/girls` addresses redirect to `/women`. Every answer is `noindex`; HTML is `private, no-store`.
- **Pages**: `/` (home, `clubs/six-angels/Home.tsx`: the hero alone, one screen tall; its pictures, wide and tall, are `HERO_PHOTO` in
  `clubs/six-angels/houses.ts`), `/women`, `/women/<slug>`, `/venues`, `/venues/<town>`,
  `/how-it-works`, `/prices`, `/messages`, `/for-the-house`, `/legal`, `/login`. `/club` redirects to `/how-it-works`.
- **Three looks, for the pitch** (`skinSwitch` in the club's config, `lib/club-site/skin.ts`): white, after the Claude
  iPhone app; the grey studio; and one dark, charcoal (`themes/angels/warm.css` holds the white and the dark). One choice in
  the menu. The site opens in dark. `?skin=warm` (white) or `?skin=studio` (grey) on any address picks the light look; a
  cookie keeps it.
- **No footer**: the legal page, the club's number, the pitch notice and "Powered by" are in the menu
  (`components/club-site/angels/site-menu.tsx`).
- **Content**: from the sandbox (`CLUB_CONTENT_SOURCE=gateway`, `lib/club-site/gateway-content.ts`): the club's texts,
  its pictures and the looks are this site's private files at the sandbox gateway, which the club's owners and managers
  change in its console there (Site, Edit), without a deploy. What the sandbox does not have, or while it does not
  answer, comes from `clubs/six-angels/content/`, which holds the name and invented examples only: real club content is
  never committed. Also from Postgres (`database`, table `club_content`, `CLUB_DATABASE_URL`) or a folder (`folder`,
  `CLUB_CONTENT_DIR`). With `gateway` the headlines, buttons and other words of the code are sent there too, and the club
  changes them by asking Glow in its console. `lib/club-site/wording.ts` lists which: a new word on a page is added there.
- **Consent**: a profile is shown only under the rules in `lib/club-site/admin/visibility.ts` (hidden, withdrawn, or
  a consent of an older text version: not shown; no signed consent at all: shown only in the sandbox realm).
- **From the gateway**: with `CLUB_PROFILE_SOURCE=gateway` the profiles are the ones workers granted this site
  (`lib/club-site/gateway.ts`): signatures checked by the kit, which asks on every page view who may be shown right
  now and shows nobody without a yes; the texts are cached at most five minutes, dropped at once by the
  gateway's webhook (`/api/directory/webhook`, signed; it passes the password gate). The realm must match.
- **Guest chat** (`app/api/guest-chat`, `components/club-site/guest-chat.tsx`): visitors write to the club without an
  account. The button appears once the club switches the chat on in its console (Messages → Guests). It needs
  `GATEWAY_URL`, `DIRECTORY_ID` and `DIRECTORY_TOKEN`; how it works is in the gateway's README, "Guest chat". What it
  stores is in the privacy text (`lib/club-site/i18n.ts`).
- **Glow for visitors** (`/glow`, `app/api/glow`, `lib/club-site/glow.ts`): a try-out, linked from the home and the menus where Glow can answer (`glow-link.ts`). A visitor
  says what they are looking for and Glow, a language model on our Modal account, names two or three women with a reason each. It
  needs `GLOW_API_KEY` and `GLOW_BASE_URL` and only runs in the sandbox realm with invented women: Modal has not agreed
  to this use with real people's data. Without both the page says that Glow isn't available. Questions are neither kept nor logged here. Languages and hair
  colours are looked up in the profiles by our own code; asked what it costs, Glow shows the way to `/prices`. When it fails, the
  gateway's "Glow errors" list hears of it, without the question, and the visitor can add a message or say that an
  answer was wrong (`lib/club-site/glow-errors.ts`, `app/api/glow/report`); that needs `GATEWAY_URL` and `DIRECTORY_TOKEN`.

## The harmless twin

`npm run dev`, `npm run build:twin` and `npm run start:twin` run this same code as "6 Shapes": six figures made of blocks, drawn
rooms, neutral words. It is where the design is worked on and tested; every change there is a change here, because only the content
differs. How it works, and what to do when its test fails: `twin/README.md`.

## The site without its club

`npm run unbranded -- ../new-site` writes this site as it is now into a new folder under an invented club, "Opaline":
another name, logo, venues, contact and words, no key and nobody's own pictures. Add `--id salon-x --name "Salon X"` to
start the next club's site under its own name; its README says what to fill in. What is replaced is in
`scripts/unbranded/rules.mjs`; the script stops, and so does `tests/unbranded.test.ts`, when anything of the club's is
left. The same script makes the unbranded site for screenshots (Vercel project `unbranded-demo`, on every merge here).

## Lube

`packages/lubekit` is a copy of `@f-ck/lubekit` from the gateway repository (`packages/lubekit/SOURCE` names the
commit). Update it with `npm run lubekit:sync -- ../directory`. It becomes a normal dependency once the kit is
published.

## Left behind on purpose

The club's own console and the women's app (`CLUB_ADMIN`, `/console`, `/me`) and the consent texts stayed in the
gateway repository: on the l-ck/key plan, accounts and consent belong to the gateway. Only the consent version in
force is kept here (`lib/club-site/admin/consent-text.ts`). So did the other clubs and their themes.
