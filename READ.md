# 6 Angels: a club site (pitch)

6 Angels' site: a pitch, in the angels look (`themes/angels`, `components/club-site/angels`): a phone app shell, the
venues on a map, "So läuft's", prices, a messages preview. In German, English, French and Italian.

Moved out of the gateway repository (`foxtrot-ck/directory`, branch `pitch/six-angels-roster`, `480b42a`) on 20 Dec
2026: every site built on the gateway lives in its own repository and reads worker profiles only through the gateway's
public API, with [`@f-ck/sitekit`](packages/sitekit/README.md).

```bash
npm ci
cp .env.example .env.local     # CLUB_SITE=six-angels, FCKCO_REALM=sandbox
npm run dev                    # http://localhost:3000 (no password in development)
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
- **Pages**: `/` (home, `clubs/six-angels/Home.tsx`), `/women`, `/women/<slug>`, `/venues`, `/venues/<town>`,
  `/how-it-works`, `/prices`, `/messages`, `/for-the-house`, `/legal`, `/login`. `/club` redirects to `/how-it-works`.
- **Content**: from the sandbox (`CLUB_CONTENT_SOURCE=gateway`, `lib/club-site/gateway-content.ts`): the club's texts,
  its pictures and the looks are this site's private files at the sandbox gateway, which the club's owners and managers
  change in its console there (Site, Edit), without a deploy. What the sandbox does not have, or while it does not
  answer, comes from `clubs/six-angels/content/`, which holds the name and invented examples only: real club content is
  never committed. Also from Postgres (`database`, table `club_content`, `CLUB_DATABASE_URL`) or a folder (`folder`,
  `CLUB_CONTENT_DIR`).
- **Consent**: a profile is shown only under the rules in `lib/club-site/admin/visibility.ts` (hidden, withdrawn, or
  a consent of an older text version: not shown; no signed consent at all: shown only in the sandbox realm).
- **From the gateway**: with `CLUB_PROFILE_SOURCE=gateway` the profiles are the ones workers granted this site
  (`lib/club-site/gateway.ts`): signatures checked by the kit, cached at most five minutes, dropped at once by the
  gateway's webhook (`/api/directory/webhook`, signed; it passes the password gate). The realm must match.

## Her page on phones

Below 900px her page is one of two layouts, the club's choice (`phoneProfile` in `clubs/<id>/config.ts`, or the pitch
settings; `lib/club-site/phone-layout.ts`): `sheet` (the default: she fills the screen, one sheet grows over her) or
`tabs` (she stands in the middle, her profile a swipe to one side, Write a swipe to the other). Both are built from the
same six parts in `components/club-site/phone` and differ only in the shell; a new profile feature goes into a shared
part and is placed in both shells in the same change. The club chooses the layout only: her looks and their order are
hers, Moving or Still is the visitor's. From 900px up nothing changes.

Try it on the invented examples: `/prototype?v=roster` (add `&layout=tabs` or `&layout=sheet`, `&figure=standin` for
the placeholder figure, `&looks=1` for a woman with one look, `&panels=raised` for the Tabs side screens as raised
panels).

## The site kit

`packages/sitekit` is a copy of `@f-ck/sitekit` from the gateway repository (`packages/sitekit/SOURCE` names the
commit). Update it with `npm run sitekit:sync -- ../directory`. It becomes a normal dependency once the kit is
published.

## Left behind on purpose

The club's own console and the women's app (`CLUB_ADMIN`, `/console`, `/me`) and the consent texts stayed in the
gateway repository: on the f-ck/id plan, accounts and consent belong to the gateway. Only the consent version in
force is kept here (`lib/club-site/admin/consent-text.ts`). So did the other clubs and their themes.
