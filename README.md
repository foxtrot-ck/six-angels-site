# 6 Angels: a club site (pitch)

6 Angels' site: a pitch, in the angels look (`themes/angels`, `components/club-site/angels`): a phone app shell, the
houses on a map, "So läuft's", prices, a messages preview. In German, English, French and Italian.

Moved out of the gateway repository (`foxtrot-ck/directory`, branch `pitch/six-angels-roster`, `480b42a`) on 20 Dec
2026: every site built on the gateway lives in its own repository and reads worker profiles only through the gateway's
public API, with [`@f-ck/sitekit`](packages/sitekit/README.md).

```bash
npm ci
cp .env.example .env.local     # CLUB_SITE=six-angels, FCKCO_REALM=sandbox
npm run dev                    # http://localhost:3000 (no password in development)
npm run lint && npm run typecheck && npm test && CLUB_SITE=six-angels npm run build
```

## The pitch roster (read this before changing anything)

`clubs/six-angels/pitch-roster.ts` (generated from `pitch-profiles.curated.json`) holds the women as shown on the
club's own public pages, with generated swap photos. **None of them has consented to this site.** Their records say
so (`adult: false`, `sandbox_only: true`, `worker_approved: false`), and they are shown only when all of these hold:

- `CLUB_PITCH_SANDBOX=on` (`pitchSandboxOn` in `lib/club-site/content.ts`; default off),
- `FCKCO_REALM=sandbox` (`lib/realm.ts`),
- the site is behind the password gate.

The footer then carries the pitch disclosure. Never copy these records into operational content, never show them in
the live realm, and take them out once the club decides. Without the switch the site shows the invented example
profiles (`clubs/six-angels/examples.ts`), labelled as examples, until a real woman with a signed consent is shown.

## How it works

- **`proxy.ts`**: every request goes through the password gate (`lib/club-site/gate.ts`, `CLUB_SITE_PASSWORD`), then
  the club's routes (`lib/club-site/routes.ts`) rewrite into `app/club-site/**`. Everything else is 404; the old
  `/girls` addresses redirect to `/women`. Every answer is `noindex`; HTML is `private, no-store`.
- **Pages**: `/` (home, `clubs/six-angels/Home.tsx`), `/women`, `/women/<slug>`, `/houses`, `/houses/<town>`,
  `/how-it-works`, `/prices`, `/messages`, `/for-the-house`, `/legal`, `/login`, `/settings` (pitch settings, linked
  from nowhere). `/club` redirects to `/how-it-works`.
- **Content**: from Postgres (`CLUB_CONTENT_SOURCE=database`, table `club_content`, `CLUB_DATABASE_URL`), or a folder
  in the intake export layout (`CLUB_CONTENT_SOURCE=folder`, `CLUB_CONTENT_DIR`). There is no content folder in this
  repository: real club content is never committed.
- **Consent**: a profile is shown only under the rules in `lib/club-site/admin/visibility.ts` (hidden, withdrawn, or
  a consent of an older text version: not shown; no signed consent at all: shown only in the sandbox realm).
- **From the gateway**: with `CLUB_PROFILE_SOURCE=gateway` the profiles are the ones workers granted this site
  (`lib/club-site/gateway.ts`): signatures checked by the kit, cached at most five minutes, dropped at once by the
  gateway's webhook (`/api/directory/webhook`, signed; it passes the password gate). The realm must match.

## The site kit

`packages/sitekit` is a copy of `@f-ck/sitekit` from the gateway repository (`packages/sitekit/SOURCE` names the
commit). Update it with `npm run sitekit:sync -- ../directory`. It becomes a normal dependency once the kit is
published.

## Left behind on purpose

The club's own console and the women's app (`CLUB_ADMIN`, `/console`, `/me`) and the consent texts stayed in the
gateway repository: on the f-ck/id plan, accounts and consent belong to the gateway. Only the consent version in
force is kept here (`lib/club-site/admin/consent-text.ts`). So did the other clubs and their themes.
