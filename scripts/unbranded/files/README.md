# 6 Angels: a club site

A club's site in the angels look (`themes/angels`, `components/club-site/angels`): a phone app shell, the women as a row
of cut-outs, the venues on a map, how a visit works, prices, a loyalty card and a messages preview. In German, English,
French and Italian. **6 Angels is an invented club**: its name, venues, number, operator and women do not exist.

```bash
npm ci
cp .env.example .env.local     # CLUB_SITE=six-angels, FCKCO_REALM=sandbox
npm run dev                    # http://localhost:3000 (no password in development)
npm run lint && npm run typecheck && npm test && CLUB_SITE=six-angels npm run build
```

## Making it a real club's site

1. **Name and facts**: `clubs/six-angels/config.ts` (name, phone, WhatsApp, operator, languages, which layouts), then
   `clubs/six-angels/content/club.json` (the same name, its own `club_id`).
2. **Words**: `clubs/six-angels/words.ts`, in four languages. The loyalty card's terms (`club.bonus`) are an example:
   take them out or put the club's own.
3. **Venues**: `clubs/six-angels/houses.ts` (towns, map frame, room photos). The drawn map behind them:
   `scripts/make-houses-ground.mjs`.
4. **Logo and icons**: `components/club-site/angels/club-logo.tsx`, `public/icons/app-club-six-angels-*.png`.
5. **Pictures**: `public/club-art/six-angels` holds placeholder rooms (Unsplash, `CREDITS.md`) and AI-generated example
   women. Replace the rooms; the examples leave by themselves once a real woman is shown.
6. **Going live**: set `FCKCO_REALM`, `CLUB_SITE_PASSWORD` and `CLUB_SITE_SECRET`, and connect the gateway (`.env.example`).
   A demo open to everyone takes `CLUB_SITE_OPEN=on` in place of the password.
   `skinSwitch`, `phoneLayoutSwitch` and `installPrompt` in the config are off or on per club.

Real women never appear without their consent, and real club content is never committed.

## Lube

`packages/lubekit` is a copy of `@f-ck/lubekit` from the gateway repository (`packages/lubekit/SOURCE` names the
commit). Update it with `npm run lubekit:sync -- ../directory`.
