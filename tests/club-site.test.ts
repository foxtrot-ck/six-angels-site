// Club mode (README "Club sites"): the content format and its adapter, the roster lines, the password gate, the
// club-mode routes, the central contact. Invented data only (inline fixtures).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { centralAction, contactMessage, directionsHref, phoneText, telHref } from '@/lib/club-site/contact';
import { ProfileFile, RosterFile } from '@/lib/club-site/content-schema';
import { afterLogin, clubGate, isLoginPath, type GateRequest } from '@/lib/club-site/gate';
import { assignClubSlugs, copyFor, figureOf, galleryOf, refusal, slugOf, toClubProfile, turntableOf } from '@/lib/club-site/profile-adapter';
import { CLUB_NOT_FOUND, clubRoute } from '@/lib/club-site/routes';
import { daysText, rosterLine, rosterLineText, rosterShifts, rosterTime, type ClubShift } from '@/lib/club-site/roster';
import { checkPassword, makeSessionCookie, verifySessionCookie } from '@/lib/club-site/session';
import { confirmedHouse, houseAssignment } from '@/clubs/six-angels/houses';
import type { ClubProfile } from '@/lib/club-site/profile-adapter';


const sha = (c: string) => c.repeat(64);
/** a minimal invented export in the intake format */
function fixture(over: Record<string, unknown> = {}) {
  return {
    schema_version: '1.0',
    profile_id: 'fixture-one',
    status: 'draft',
    default_locale: 'de-CH',
    person: { stage_name: 'Zoë Fixture', age_display: 27, nationalities: ['CH'], languages: [{ code: 'de', level: 'native', verified: false }] },
    services: { offered: ['kissing', 'club_based', 'anal'], boundaries: ['bareback'], unmapped: ['raw'], evidence: { kissing: ['SECRET-EVIDENCE'] } },
    rates: [{ duration_min: 30, price: 150, currency: 'CHF', service_model: 'club', _label: '30 min' }],
    availability: { weekdays: ['mon', 'sun'], window: '12:00-05:00' },
    copy: { source_bio: 'SECRET-SOURCE', headline: 'Deutsche Zeile', bio: 'Absatz eins.\n\nAbsatz zwei.', tags: ['warm'], tone: 'warm' },
    translations: { en: { headline: 'English line', bio: 'English text.', tags: ['warm'], approved: true }, fr: { headline: 'Ligne', bio: 'Texte.', approved: false } },
    media: [
      { id: 'm3', role: 'source', file: 'photos/Zoë — photo 03.jpg', sha256: sha('c'), width: 800, height: 1000, generated: false, source_url: 'https://secret.invalid/SECRET-URL', position: 3 },
      { id: 'm1', role: 'source', file: 'photos/Zoë — photo 01.png', sha256: sha('a'), width: 800, height: 1000, generated: true, ai_model: 'x', position: 1, dark_file: 'photos/dark.png', dark_sha256: sha('d') },
      { id: 's1', role: 'base_sheet', file: 'images/Zoë — base sheet 01.png', sha256: sha('e'), generated: true, position: 2 },
      { id: 'm2', role: 'source', file: 'photos/Zoë — photo 02.jpg', sha256: sha('b'), generated: false, position: 2 },
    ],
    provenance: { sources: [{ url: 'https://secret.invalid/SECRET-PROVENANCE', fetched_at: '2026-11-20T10:00:00Z' }] },
    consent: { attested_by: 'SECRET-ATTESTED', attested_at: '2026-11-20T10:00:00Z', adult: true, own_media: true, media_generation: true },
    disclosure: { ai_generated_media: true, label_text: 'KI-generiertes Bild' },
    _observations: ['SECRET-OBSERVATION'],
    ...over,
  };
}
const parse = (over?: Record<string, unknown>) => ProfileFile.parse(fixture(over));

describe('content format: profile.json (intake v1) → ProfileView', () => {
  it('parses the export and drops everything it does not declare (provenance, _observations, consent details, source_url, evidence)', () => {
    const file = parse();
    const text = JSON.stringify(file);
    for (const secret of ['SECRET-EVIDENCE', 'SECRET-SOURCE', 'SECRET-URL', 'SECRET-PROVENANCE', 'SECRET-ATTESTED', 'SECRET-OBSERVATION']) expect(text).not.toContain(secret);
    const view = JSON.stringify(toClubProfile(file, 'zoe-fixture', 'en'));
    expect(view).not.toMatch(/SECRET-/);
  });

  it('refuses a profile without adult consent, with revoked consent, or archived', () => {
    expect(refusal(parse())).toBeNull();
    const notAdult = parse({ consent: { adult: false } });
    expect(refusal(notAdult)).toMatch(/adult/);
    expect(toClubProfile(notAdult, 'x', 'en')).toBeNull();
    expect(refusal(parse({ consent: { adult: true, revoked_at: '2026-11-30T10:00:00Z' } }))).toMatch(/revoked/);
    expect(refusal(parse({ status: 'archived' }))).toBe('archived');
    // consent missing entirely is not a profile at all
    expect(ProfileFile.safeParse({ ...fixture(), consent: undefined }).success).toBe(false);
  });

  it('never shows a pitch-roster profile (consent.sandbox_only), whatever else its consent says', () => {
    for (const consent of [{ adult: false, sandbox_only: true }, { adult: true, sandbox_only: true }]) {
      const p = parse({ consent });
      expect(refusal(p)).toMatch(/pitch roster/);
      expect(toClubProfile(p, 'x', 'en')).toBeNull();
    }
  });

  it('rejects a media path that leaves the folder', () => {
    const bad = fixture();
    (bad.media as { file: string }[])[0]!.file = '../../etc/passwd.jpg';
    expect(ProfileFile.safeParse(bad).success).toBe(false);
  });


  it('slugs come from the stage name and are unique within the club', () => {
    expect(slugOf('Zoë Fixture')).toBe('zoe-fixture');
    expect(slugOf('  !!! ')).toBe('profile');
    expect(assignClubSlugs(['Mia', 'Zoë', 'Mia', 'mia'])).toEqual(['mia', 'zoe', 'mia-2', 'mia-3']);
  });

  it('gallery: source photos by position, no base sheets; generated ones labelled, with their dark twin; names carry no stage name', () => {
    const file = parse();
    expect(galleryOf(file).map(m => m.id)).toEqual(['m1', 'm2', 'm3']);
    const p = toClubProfile(file, 'zoe-fixture', 'en')!;
    const items = p.view.media!.items;
    expect(items.map(i => i.id)).toEqual(['fixture-one-m1', 'fixture-one-m2', 'fixture-one-m3']);
    expect(items[0]).toMatchObject({ url: `/club-media/p/fixture-one/${sha('a')}.png`, darkUrl: `/club-media/p/fixture-one/${sha('d')}.png`, aiLabel: 'KI-generiertes Bild', cover: true });
    expect(items[1]!.aiLabel).toBeUndefined();
    expect(items.every(i => !i.url.includes('Zo'))).toBe(true);
    expect(p.disclosure).toBe('KI-generiertes Bild');
    // without a disclosure label the built-in one in the page language
    const plain = toClubProfile(parse({ disclosure: { ai_generated_media: false } }), 'x', 'de')!;
    expect(plain.view.media!.items[0]!.aiLabel).toBe('KI-generiert');
    expect(plain.disclosure).toBeUndefined();
  });

  it('the stage figure: the cutout, labelled, kept out of the gallery', () => {
    const cut = { id: 'cutout-01', role: 'cutout', file: 'images/Zoë — portrait 02 cutout.png', sha256: sha('9'), width: 280, height: 1230, generated: true, position: 0 };
    const file = parse({ media: [...fixture().media, cut] });
    expect(figureOf(file)?.id).toBe('cutout-01');
    expect(galleryOf(file).some(m => m.role === 'cutout')).toBe(false);
    const p = toClubProfile(file, 'zoe-fixture', 'en')!;
    expect(p.figure).toMatchObject({ id: 'fixture-one-cutout-01', url: `/club-media/p/fixture-one/${sha('9')}.png`, aiLabel: 'KI-generiertes Bild' });
    expect(toClubProfile(parse(), 'zoe-fixture', 'en')!.figure).toBeUndefined();
  });

  it('never shows a generated nude photo (consent covers lingerie); studio photos only on her page', () => {
    const P = (id: string, alt: string, extra = {}) => ({ id, role: 'portrait', file: `images/${id}.png`, sha256: sha(id.slice(-1)), width: 800, height: 1200, generated: true, alt_text: alt, ...extra });
    const file = parse({
      media: [
        ...fixture().media,
        P('p1', 'Full-length portrait, wearing black corset-style top (topless, chest exposed), plain studio background.'),
        P('p2', 'Portrait, wearing none visible (bare shoulders, arm covering chest).'),
        P('p3', 'Portrait, wearing beige-and-black lace bra and nude/lace briefs, plain studio background.'),
        P('p4', 'Full-length portrait, nude-coloured bikini, plain studio background.'),
        P('p5', 'Portrait at night on a Zurich old-town street, red slip.'),
        P('p6', 'Portrait in a warm bar.', { scene: 'studio' }),
        P('p7', 'Standing.', { scene: 'location' }),
      ],
    });
    expect(galleryOf(file, 'generated').map(m => m.id)).toEqual(['p3', 'p4', 'p6']);
  });

  it('the moving figure: HEVC with alpha for Safari first, then the WebM, the poster; never in the gallery', () => {
    const tt = [
      { id: 'tt-hevc', role: 'turntable_alpha', file: 'media/turntable/a.mov', sha256: sha('5'), width: 568, height: 1440, generated: true },
      { id: 'tt-webm', role: 'turntable_alpha', file: 'media/turntable/a.webm', sha256: sha('6'), width: 568, height: 1440, generated: true },
      { id: 'tt-poster', role: 'turntable_alpha_poster', file: 'media/turntable/a-poster.png', sha256: sha('7'), width: 568, height: 1440, generated: true },
      { id: 'raw', role: 'turntable', file: 'media/generated/raw.mp4', sha256: sha('8'), width: 810, height: 1440, generated: true },
    ];
    const file = parse({ media: [...fixture().media, ...tt] });
    expect(turntableOf(file)).toMatchObject({ hevc: { id: 'tt-hevc' }, webm: { id: 'tt-webm' }, poster: { id: 'tt-poster' } });
    const p = toClubProfile(file, 'zoe-fixture', 'en')!;
    expect(p.turntable).toEqual({
      sources: [
        { url: `/club-media/p/fixture-one/${sha('5')}.mov`, type: 'video/quicktime; codecs="hvc1"' },
        { url: `/club-media/p/fixture-one/${sha('6')}.webm`, type: 'video/webm; codecs="vp9"' },
      ],
      poster: `/club-media/p/fixture-one/${sha('7')}.png`,
      width: 568,
      height: 1440,
      aiLabel: 'KI-generiertes Bild',
    });
    expect(p.view.media!.items.some(i => /\.(mov|webm|mp4)$/.test(i.url))).toBe(false);
    expect(toClubProfile(parse(), 'zoe-fixture', 'en')!.turntable).toBeUndefined();
  });

  it('gallery "generated": the generated portraits, upright first; repeated ids made unique; her own photos when there are none', () => {
    const portraits = [
      { id: 'g1', role: 'portrait', file: 'images/Zoë — portrait 01.png', sha256: sha('1'), width: 1280, height: 720, generated: true, position: 1 },
      { id: 'g2', role: 'portrait', file: 'images/Zoë — portrait 02.png', sha256: sha('2'), width: 800, height: 1280, generated: true, position: 2 },
      { id: 'g2', role: 'portrait', file: 'images/Zoë — portrait 03.png', sha256: sha('3'), width: 720, height: 1280, generated: true, position: 3 },
      { id: 'x1', role: 'portrait', file: 'images/Zoë — portrait 04.png', sha256: sha('4'), width: 800, height: 1000, generated: false, position: 0 },
    ];
    const file = parse({ media: [...fixture().media, ...portraits] });
    expect(galleryOf(file, 'generated').map(m => m.file)).toEqual(['images/Zoë — portrait 02.png', 'images/Zoë — portrait 03.png', 'images/Zoë — portrait 01.png']);
    const items = toClubProfile(file, 'zoe-fixture', 'en', 'generated')!.view.media!.items;
    expect(items.map(i => i.id)).toEqual(['fixture-one-g2', `fixture-one-g2-${sha('3').slice(0, 8)}`, 'fixture-one-g1']);
    expect(items.every(i => i.aiLabel === 'KI-generiertes Bild')).toBe(true);
    expect(galleryOf(parse(), 'generated').map(m => m.id)).toEqual(['m1', 'm2', 'm3']);
  });

  it('copy by page language: own copy in its default_locale, an approved translation, else the own copy', () => {
    const file = parse();
    expect(copyFor(file, 'de').headline).toBe('Deutsche Zeile');
    expect(copyFor(file, 'en').headline).toBe('English line');
    expect(copyFor(file, 'fr').headline).toBe('Deutsche Zeile');
    const p = toClubProfile(file, 'zoe-fixture', 'de')!;
    expect(p.view.identity).toMatchObject({ name: 'Zoë Fixture', age: '27', headline: 'Deutsche Zeile', bio: ['Absatz eins.', 'Absatz zwei.'] });
    expect(p.translatedFrom).toBeUndefined();
  });

  it('a machine-translated draft stands in for a missing approved translation, marked with her own language', () => {
    const draft = { it: { headline: 'Riga', bio: 'Testo.', approved: false, machine_translated: true } };
    const file = parse({ translations: { ...fixture().translations, ...draft } });
    expect(copyFor(file, 'it')).toMatchObject({ headline: 'Riga', bio: 'Testo.', locale: 'it', translatedFrom: 'de-CH' });
    expect(toClubProfile(file, 'zoe-fixture', 'it')!.translatedFrom).toBe('de-CH');
    // an approved translation wins, and is not marked
    expect(copyFor(file, 'en').translatedFrom).toBeUndefined();
    // an unapproved one that is not a machine draft is still not shown
    expect(copyFor(file, 'fr').headline).toBe('Deutsche Zeile');
  });

  it('services from the vocabulary (venue terms left out), boundaries, no rates, no location, no contact; rates kept aside', () => {
    const p = toClubProfile(parse(), 'zoe-fixture', 'en')!;
    expect(p.view.services!.groups[0]!.items.map(i => i.label)).toEqual(['Kissing', 'Anal']);
    expect(p.view.boundaries!.declinedServices).toEqual([{ id: 'bareback', label: 'Unprotected' }]);
    expect(p.view.rates).toBeUndefined();
    expect(p.view.location).toBeUndefined();
    expect(p.view.booking).toBeUndefined();
    expect(p.rates).toHaveLength(1);
    expect(p.usual).toEqual({ weekdays: ['mon', 'sun'], from: '12:00', to: '05:00' });
  });

});


describe('where the content comes from', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('defaults to the database in production and the folder elsewhere; CLUB_CONTENT_SOURCE overrides', async () => {
    const { contentSource } = await import('@/lib/club-site/content');
    vi.stubEnv('NODE_ENV', 'production');
    expect(contentSource()).toBe('database');
    vi.stubEnv('CLUB_CONTENT_SOURCE', 'folder');
    expect(contentSource()).toBe('folder');
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('CLUB_CONTENT_SOURCE', '');
    expect(contentSource()).toBe('folder');
    vi.stubEnv('CLUB_CONTENT_SOURCE', 'database');
    expect(contentSource()).toBe('database');
  });




});

describe('roster lines', () => {
  const TZ = 'Europe/Zurich';
  // Tuesday 1 Dec 2026, 21:00 in Zurich (UTC+1)
  const now = new Date('2026-12-01T20:00:00Z');
  const at = (local: string) => rosterTime(local, TZ);
  const shifts: ClubShift[] = [
    { profileId: 'a', start: at('2026-12-01T18:00'), end: at('2026-12-02T02:00') },
    { profileId: 'b', start: at('2026-12-01T22:00'), end: at('2026-12-02T05:00') },
    { profileId: 'c', start: at('2026-12-04T20:00'), end: at('2026-12-05T04:00') },
    { profileId: 'd', start: at('2026-12-14T20:00'), end: at('2026-12-15T04:00') },
    { profileId: 'e', start: at('2026-11-30T20:00'), end: at('2026-12-01T02:00') },
  ];

  it('reads wall-clock times in the club zone and times with an offset as written', () => {
    expect(at('2026-12-01T18:00').toISOString()).toBe('2026-12-01T17:00:00.000Z');
    expect(at('2026-07-01T18:00').toISOString()).toBe('2026-07-01T16:00:00.000Z');
    expect(rosterTime('2026-12-01T18:00:00Z', TZ).toISOString()).toBe('2026-12-01T18:00:00.000Z');
  });

  it('usual days as text: every day, runs of three or more as a range, the rest listed', () => {
    expect(daysText(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], 'en')).toBe('every day');
    expect(daysText(['mon', 'tue', 'wed', 'thu', 'fri'], 'en')).toBe('Mon – Fri');
    expect(daysText(['sun', 'mon', 'wed'], 'en')).toBe('Mon, Wed, Sun');
    expect(daysText(['mon', 'tue', 'thu', 'fri', 'sat'], 'de')).toMatch(/^Mo\.?, Di\.?, Do\.? – Sa\.?$/);
  });

  it('in now, later today, next on a later day, usual, nothing', () => {
    expect(rosterLine(shifts, 'a', now, TZ)).toEqual({ kind: 'now', until: '02:00' });
    expect(rosterLine(shifts, 'b', now, TZ)).toEqual({ kind: 'later', from: '22:00', until: '05:00' });
    expect(rosterLine(shifts, 'c', now, TZ)).toEqual({ kind: 'next', date: '2026-12-04', weekday: 'fri', inDays: 3 });
    expect(rosterLine(shifts, 'e', now, TZ)).toBeNull();
    expect(rosterLine(shifts, 'e', now, TZ, { weekdays: ['mon', 'sun'], from: '12:00', to: '05:00' })).toEqual({ kind: 'usual', weekdays: ['mon', 'sun'], from: '12:00', to: '05:00' });
  });

  it('as text: "In today until 02:00", "Next in: Fri" / "Friday", a date beyond the week, German', () => {
    const line = (id: string) => rosterLine(shifts, id, now, TZ);
    expect(rosterLineText(line('a'), 'en')).toBe('In today until 02:00');
    expect(rosterLineText(line('b'), 'en')).toBe('In today from 22:00 until 05:00');
    expect(rosterLineText(line('c'), 'en')).toBe('Next in: Fri');
    expect(rosterLineText(line('c'), 'en', 'long')).toBe('Next in: Friday');
    expect(rosterLineText(line('d'), 'en')).toMatch(/^Next in: Mon,? 14 Dec$/);
    expect(rosterLineText(line('a'), 'de')).toBe('Heute da bis 02:00');
    expect(rosterLineText(line('c'), 'de', 'long')).toBe('Wieder da: Freitag');
    expect(rosterLineText({ kind: 'usual', weekdays: ['mon', 'sun'], from: '12:00', to: '05:00' }, 'en')).toBe('Usually in: Mon, Sun · 12:00–05:00');
    expect(rosterLineText(null, 'en')).toBeNull();
  });

  it('rosterShifts keeps known profiles and real intervals only', () => {
    const file = RosterFile.parse({ weekOf: '2026-11-30', shifts: [
      { profile: 'mia', start: '2026-12-01T18:00', end: '2026-12-02T02:00' },
      { profile: 'unknown', start: '2026-12-01T18:00', end: '2026-12-02T02:00' },
      { profile: 'mia', start: '2026-12-01T18:00', end: '2026-12-01T17:00' },
    ] });
    expect(rosterShifts(file, TZ, ref => (ref === 'mia' ? 'id-mia' : undefined))).toEqual([{ profileId: 'id-mia', start: at('2026-12-01T18:00'), end: at('2026-12-02T02:00') }]);
  });
});

describe('6 Angels house assignments (one derivation, every language)', () => {
  const girl = (profileId: string, slug: string, city?: string) =>
    ({ profile: { profileId, slug, name: slug, view: { identity: { name: slug }, location: city ? { city } : undefined }, rates: [] } as unknown as ClubProfile });

  it('confirmed assignments match the gateway slugs; Zug (still to confirm) receives nobody', () => {
    expect(confirmedHouse('mia-bern')?.id).toBe('waedenswil');
    expect(confirmedHouse('pamela')?.id).toBe('staefa');
    expect(confirmedHouse('kassy')?.id).toBeUndefined(); // her house is Zug, unopened
    expect(confirmedHouse('amara-geneve')).toBeUndefined();
  });

  it('is deterministic: input order (a locale-sorted display order) never changes an assignment', () => {
    const girls = [girl('p-amara', 'amara-geneve', 'Genève'), girl('p-mia', 'mia-bern', 'Bern'), girl('p-kassy', 'kassy'), girl('p-zoe', 'zoe', 'Stäfa')];
    const forward = houseAssignment(girls, false);
    const reversed = houseAssignment([...girls].reverse(), false);
    expect(Object.fromEntries([...forward].map(([k, v]) => [k, v.id]))).toEqual(Object.fromEntries([...reversed].map(([k, v]) => [k, v.id])));
    expect(forward.get('p-mia')?.id).toBe('waedenswil');
    expect(forward.get('p-zoe')?.id).toBe('staefa'); // her own city is an open house
    expect(forward.has('p-amara')).toBe(false); // unconfirmed stays unassigned in the pitch
    expect(forward.has('p-kassy')).toBe(false);
    expect([...forward.values()].some(h => h.id === 'zug')).toBe(false);
  });
});

describe('the password gate', () => {
  const base: GateRequest = { pathname: '/girls', signedIn: false, passwordSet: true, secretSet: true, production: true };
  const gate = (over: Partial<GateRequest>) => clubGate({ ...base, ...over });

  it('signed out: pages go to the login with ?next=, media / API / non-GET get 401', () => {
    expect(gate({})).toEqual({ kind: 'login', to: '/login?next=%2Fgirls' });
    expect(gate({ pathname: '/girls/mia', search: '?x=1' })).toEqual({ kind: 'login', to: '/login?next=%2Fgirls%2Fmia%3Fx%3D1' });
    expect(gate({ pathname: '/' })).toEqual({ kind: 'login', to: '/login' });
    expect(gate({ pathname: '/club-media/v/abc.jpg' })).toEqual({ kind: 'deny' });
    expect(gate({ pathname: '/api/v1/profiles' })).toEqual({ kind: 'deny' });
    expect(gate({ pathname: '/club', method: 'POST' })).toEqual({ kind: 'deny' });
  });

  it('the login, Next files, icons and robots.txt pass; signed in everything passes', () => {
    for (const pathname of ['/login', '/_next/static/chunks/a.js', '/robots.txt', '/icon.svg', '/favicon.ico']) expect(gate({ pathname }), pathname).toEqual({ kind: 'pass' });
    expect(gate({ pathname: '/login', method: 'POST' })).toEqual({ kind: 'pass' });
    expect(gate({ pathname: '/_next/image', search: '?url=%2Fclub-media%2Fx' })).toEqual({ kind: 'login', to: '/login?next=%2F_next%2Fimage%3Furl%3D%252Fclub-media%252Fx' });
    expect(gate({ signedIn: true, pathname: '/club-media/v/abc.jpg' })).toEqual({ kind: 'pass' });
  });

  it('fails closed in production without a password or a secret; open outside production without a password', () => {
    expect(gate({ passwordSet: false })).toEqual({ kind: 'closed' });
    expect(gate({ secretSet: false })).toEqual({ kind: 'closed' });
    expect(gate({ passwordSet: false, pathname: '/_next/static/x.css' })).toEqual({ kind: 'pass' });
    expect(gate({ passwordSet: false, production: false })).toEqual({ kind: 'pass' });
    expect(gate({ secretSet: false, production: false })).toEqual({ kind: 'login', to: '/login?next=%2Fgirls' });
  });

  it('the bare gate: only the login path itself is bare (proxy sets the header from this)', () => {
    expect(isLoginPath('/login')).toBe(true);
    expect(isLoginPath('/login/')).toBe(true);
    for (const p of ['/', '/girls', '/loginx', '/club-site/login', '/console/login']) expect(isLoginPath(p), p).toBe(false);
  });

  it('after the login: same-site paths only', () => {
    expect(afterLogin('/girls/mia?x=1')).toBe('/girls/mia?x=1');
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', '/login', '/login?next=/x', '/a b', undefined, 42]) expect(afterLogin(bad), String(bad)).toBe('/');
  });

  it('the cookie: signed, expires, tied to the password and the secret', async () => {
    const keys = { club: 'test-club', password: 'invented-pw', secret: 'invented-secret' };
    const now = Date.UTC(2026, 11, 1);
    const cookie = (await makeSessionCookie(keys, now))!;
    expect(await verifySessionCookie(cookie, keys, now)).toBe(true);
    expect(await verifySessionCookie(cookie, keys, now + 8 * 86_400_000)).toBe(false);
    expect(await verifySessionCookie(cookie, { ...keys, password: 'other' }, now)).toBe(false);
    expect(await verifySessionCookie(cookie, { ...keys, secret: 'other' }, now)).toBe(false);
    expect(await verifySessionCookie(cookie, { ...keys, club: 'maxim' }, now)).toBe(false);
    expect(await verifySessionCookie(`${cookie}x`, keys, now)).toBe(false);
    expect(await verifySessionCookie(`9${cookie}`, keys, now)).toBe(false);
    expect(await checkPassword('invented-pw', keys)).toBe(true);
    expect(await checkPassword('invented-p', keys)).toBe(false);
    expect(await makeSessionCookie({ ...keys, password: undefined }, now)).toBeNull();
  });
});

describe('club-mode routes', () => {
  it('rewrites the club pages into app/club-site', () => {
    expect(clubRoute('/')).toEqual({ kind: 'rewrite', to: '/club-site' });
    expect(clubRoute('/women')).toEqual({ kind: 'rewrite', to: '/club-site/girls' });
    expect(clubRoute('/women/')).toEqual({ kind: 'rewrite', to: '/club-site/girls' });
    expect(clubRoute('/women/test-worker-one')).toEqual({ kind: 'rewrite', to: '/club-site/girls/test-worker-one' });
    // the old address redirects to the renamed one (the dignity rename, fix pack §8)
    expect(clubRoute('/girls')).toEqual({ kind: 'redirect', to: '/women' });
    expect(clubRoute('/girls/')).toEqual({ kind: 'redirect', to: '/women' });
    expect(clubRoute('/girls/test-worker-one')).toEqual({ kind: 'redirect', to: '/women/test-worker-one' });
    expect(clubRoute('/club')).toEqual({ kind: 'rewrite', to: '/club-site/club' });
    expect(clubRoute('/legal')).toEqual({ kind: 'rewrite', to: '/club-site/legal' });
    expect(clubRoute('/login')).toEqual({ kind: 'rewrite', to: '/club-site/login' });
  });

  it("rewrites the houses, one house and \"So läuft's\" (the pages themselves answer 404 without the angels chrome)", () => {
    expect(clubRoute('/houses')).toEqual({ kind: 'rewrite', to: '/club-site/houses' });
    expect(clubRoute('/houses/zug')).toEqual({ kind: 'rewrite', to: '/club-site/houses/zug' });
    expect(clubRoute('/houses/wohlen-ag/')).toEqual({ kind: 'rewrite', to: '/club-site/houses/wohlen-ag' });
    expect(clubRoute('/how-it-works')).toEqual({ kind: 'rewrite', to: '/club-site/how-it-works' });
    expect(clubRoute('/how-it-works/')).toEqual({ kind: 'rewrite', to: '/club-site/how-it-works' });
    expect(clubRoute('/prices')).toEqual({ kind: 'rewrite', to: '/club-site/prices' });
    for (const p of ['/how-it-works/x', '/houses/a/b', '/houses/Zug', '/club-site/how-it-works']) expect(clubRoute(p), p).toEqual({ kind: 'notFound', api: false });
  });


  it('serves the club art (the campaign pictures, 6 Angels\' placeholder room photos) and nothing else from it', () => {
    for (const p of ['/club-art/six-angels/hero-1600.webp', '/club-art/six-angels/room-a-800.webp', '/club-art/maxim/chair-800.webp', '/club-art/six-angels/examples/mila-1.webp']) expect(clubRoute(p), p).toEqual({ kind: 'pass' });
    for (const p of ['/club-art/six-angels/CREDITS.md', '/club-art/six-angels/room-a.jpg', '/club-art/six-angels/examples/README.md', '/club-art/six-angels/a/b/c.webp', '/club-art/six-angels/../x.webp']) expect(clubRoute(p), p).toEqual({ kind: 'notFound', api: false });
  });

  it('rewrites the messages preview and one conversation of it (the page itself answers 404 without the angels chrome)', () => {
    expect(clubRoute('/messages')).toEqual({ kind: 'rewrite', to: '/club-site/messages' });
    expect(clubRoute('/messages/')).toEqual({ kind: 'rewrite', to: '/club-site/messages' });
    expect(clubRoute('/messages/test-worker-one')).toEqual({ kind: 'rewrite', to: '/club-site/messages/test-worker-one' });
    expect(clubRoute('/messages/club')).toEqual({ kind: 'rewrite', to: '/club-site/messages/club' });
    for (const p of ['/messages/a/b', '/messages/Mia', '/messages/-x', '/messages/x_y', '/club-site/messages']) expect(clubRoute(p), p).toEqual({ kind: 'notFound', api: false });
  });

  it('passes Next files, the media route, robots and icons; never the image optimizer', () => {
    for (const p of ['/_next/static/chunks/a.js', '/club-media/v/abc.jpg', '/robots.txt', '/icon.svg', '/apple-icon.png', '/manifest.webmanifest', '/disguise/flowers/strelitzia-cut.webp', '/disguise/flowers/orchid.jpg']) expect(clubRoute(p), p).toEqual({ kind: 'pass' });
    expect(clubRoute('/disguise/flowers/CREDITS.md')).toEqual({ kind: 'notFound', api: false });
    expect(clubRoute('/_next/image')).toEqual({ kind: 'notFound', api: false });
  });


  it('every other route is 404: the directory, the studio, the console, the operator, the gateway API, the preview', () => {
    const pages = ['/p/test-worker-01', '/clubs', '/clubs/maxim', '/studio', '/studio/home', '/club/home', '/club/roster', '/operator', '/start', '/preview', '/preview/p/x', '/account', '/help', '/report', '/suspend', '/club-site', '/club-site/girls', '/girls/Mia', '/girls/a/b', '/placeholders/x.svg', '/sw.js'];
    for (const p of pages) expect(clubRoute(p), p).toEqual({ kind: 'notFound', api: false });
    for (const p of ['/api/v1/profiles', '/api/operator/login', '/api/auth/world/challenge', '/api']) expect(clubRoute(p), p).toEqual({ kind: 'notFound', api: true });
    expect(clubRoute(CLUB_NOT_FOUND)).toEqual({ kind: 'notFound', api: false });
  });
});

describe('central contact', () => {
  const contact = { template: 'central' as const, phone: '+41 00 000 00 00', whatsapp: '+41000000001' };

  it('the message names her and the day, in the page language', () => {
    expect(contactMessage('Mia', { kind: 'now', until: '02:00' }, 'en')).toBe("Hi, I'd like to see Mia today around …");
    expect(contactMessage('Mia', { kind: 'next', date: '2026-12-04', weekday: 'fri', inDays: 3 }, 'en')).toBe("Hi, I'd like to see Mia on Friday around …");
    expect(contactMessage('Mia', null, 'en')).toBe("Hi, I'd like to see Mia. When is she in next?");
    expect(contactMessage('Mia', { kind: 'later', from: '20:00', until: '02:00' }, 'de')).toBe('Hallo, ich möchte heute gegen … zu Mia kommen.');
  });

  it('a message to the club with the prefilled first message and a call fallback; nothing for templates not built yet', () => {
    const m = centralAction({ ...contact, phone: '+41 44 123 45 67' }, 'Mia', { kind: 'now', until: '02:00' }, 'en')!;
    expect(m).toEqual({ kind: 'message', href: 'tel:+41441234567', number: '+41 44 123 45 67', text: "Hi, I'd like to see Mia today around …", demo: false, whatsapp: '+41000000001' });
    // a placeholder number is demo data: the action explains the demo and offers no call (fix pack §3)
    const demo = centralAction(contact, 'Mia', { kind: 'now', until: '02:00' }, 'en')!;
    expect(demo).toEqual({ kind: 'message', href: '#', number: '+41 00 000 00 00', text: "Hi, I'd like to see Mia today around …", demo: true, whatsapp: null });
    // the action carries the number, never a wa.me URL: the button builds the link (and refuses placeholders)
    expect(JSON.stringify(m)).not.toMatch(/wa\.me/i);
    expect(centralAction({ template: 'request' }, 'Mia', null, 'en')).toBeNull();
    expect(telHref('+41 (0)00 000')).toBe('tel:+41000000');
    expect(phoneText('+41000000000')).toBe('+41 00 000 00 00');
  });

  it('directions by coordinates, else by address', () => {
    expect(directionsHref({ lat: 47.3769, lon: 8.5417 })).toBe('https://www.google.com/maps/dir/?api=1&destination=47.3769%2C8.5417');
    expect(directionsHref({ address: 'Teststrasse 1, 8001 Zürich' })).toBe('https://www.google.com/maps/dir/?api=1&destination=Teststrasse+1%2C+8001+Z%C3%BCrich');
    // placeholder pins and addresses render no Maps link (fix pack §3)
    expect(directionsHref({ lat: 47, lon: 8 })).toBeNull();
    expect(directionsHref({ address: 'Teststrasse 1, 0000 Test City' })).toBeNull();
    expect(directionsHref({})).toBeNull();
  });
});


describe('pitch settings', () => {

  it('read a retired look as the one that replaced it, and keep the other settings', async () => {
    const { PitchSettings } = await import('@/lib/club-site/settings-schema');
    expect(PitchSettings.parse({ profilePage: 'full', girlsList: 'index', disguise: true })).toEqual({ profilePage: 'stage', girlsList: 'directory', disguise: true });
    expect(PitchSettings.parse({ profilePage: 'index' })).toEqual({ profilePage: 'stage' });
  });


  it('the page language is the visitor\'s choice when the club speaks it, else the club\'s first', async () => {
    const { pickClubLocale } = await import('@/lib/club-site/i18n');
    expect(pickClubLocale(undefined, ['en', 'de'])).toBe('en');
    expect(pickClubLocale('de', ['en', 'de'])).toBe('de');
    expect(pickClubLocale('DE-ch', ['en', 'de'])).toBe('de');
    expect(pickClubLocale('de', ['en'])).toBe('en');
    expect(pickClubLocale('fr', ['de', 'en'])).toBe('de');
  });

  it('the cover before the entry screen: the age question everywhere but the login and the settings, the lines on the home once', async () => {
    const { introBoot } = await import('@/components/club-site/intro/intro-boot');
    const showsSkip: boolean[] = [];
    const run = (age: boolean, lines: boolean, pathname: string, session: Record<string, string> = {}) => {
      const classes = new Set<string>();
      const doc = { documentElement: { classList: { add: (c: string) => classes.add(c), contains: (c: string) => classes.has(c) } }, addEventListener: () => {} };
      new Function('document', 'location', 'sessionStorage', introBoot(age, lines))(doc, { pathname }, { getItem: (k: string) => session[k] ?? null });
      showsSkip.push(classes.has('club-intro-lines'));
      return classes.has('club-intro-wait');
    };
    expect(run(true, false, '/girls')).toBe(true);
    expect(run(true, true, '/login')).toBe(false);
    expect(run(true, true, '/settings/')).toBe(false);
    expect(run(false, true, '/')).toBe(true);
    expect(run(false, true, '/', { 'club-intro': '1' })).toBe(false);
    expect(run(false, true, '/girls')).toBe(false);
    expect(run(true, true, '/', { 'club-disguise': '1' })).toBe(false);
    expect(run(false, false, '/')).toBe(false);
    // the cover shows "Skip" only where the lines are coming (QA 2026-12-02, P2-13)
    expect(showsSkip).toEqual([false, false, false, true, false, false, false, false]);
  });

  it('the settings page has its own address', () => {
    expect(clubRoute('/settings')).toEqual({ kind: 'rewrite', to: '/club-site/settings' });
  });
});


describe('the manifesto', () => {
  it('has its own address', () => {
    expect(clubRoute('/manifesto')).toEqual({ kind: 'rewrite', to: '/club-site/manifesto' });
    expect(clubRoute('/manifesto/')).toEqual({ kind: 'rewrite', to: '/club-site/manifesto' });
  });

});


describe('the guide to sex work', () => {
  it('has its own address', () => {
    expect(clubRoute('/straight-talk')).toEqual({ kind: 'rewrite', to: '/club-site/straight-talk' });
    expect(clubRoute('/today')).toEqual({ kind: 'rewrite', to: '/club-site/today' });
    expect(clubRoute('/straight-talk/')).toEqual({ kind: 'rewrite', to: '/club-site/straight-talk' });
  });

});

describe('the profile parts in the club language', () => {
  it('fills the slots, keeps the unknown ones', async () => {
    const { fillLabel } = await import('@/lib/directory/profile-labels');
    expect(fillLabel('Photo {i} of {name}', { i: 2, name: 'Mila' })).toBe('Photo 2 of Mila');
    expect(fillLabel('{i} of {n}', { i: 1 })).toBe('1 of {n}');
  });

  it('6 Angels gives every word in de, en, fr and it, with the slots its parts fill', async () => {
    const { PROFILE_LABELS } = await import('@/lib/directory/profile-labels');
    const { clubProfileLabels } = await import('@/lib/club-site/profile-labels');
    const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const locale of ['de', 'en', 'fr', 'it']) {
      const l = clubProfileLabels(locale);
      for (const [key, value] of Object.entries(l)) {
        if (typeof value !== 'string') continue;
        expect(value, `${locale} ${key}`).not.toBe('');
        // "About her", "More about her" need no name
        if (key !== 'aboutTitle' && key !== 'raise') expect(slots(value), `${locale} ${key}`).toBe(slots(PROFILE_LABELS[key as keyof typeof PROFILE_LABELS] as string));
      }
      expect(Object.keys(l.attrs).sort()).toEqual(Object.keys(PROFILE_LABELS.attrs).sort());
    }
    // German language levels are nouns: "Muttersprache", not "muttersprache"
    expect(clubProfileLabels('de').levelCase).toBe('as-is');
    // the directory's sentences about "the worker" and the lexicon are not the club's
    expect(clubProfileLabels('en').servicesIntro).not.toBe(PROFILE_LABELS.servicesIntro);
    expect(clubProfileLabels('en').boundariesIntro).not.toBe(PROFILE_LABELS.boundariesIntro);
  });
});
