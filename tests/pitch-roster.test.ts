// The Six Angels pitch sandbox (audit 2026-12-17, roster refreshed 2026-12-19): the CLUB_PITCH_SANDBOX guard, the
// consent split (sandbox_only / worker_approved false / adult_consent not_recorded — never consent.adult true),
// the live girls roster (18 profiles, generated swaps where they exist, dignity headlines, canonicalised services),
// the pitch disclosure, and the words' price-truth / Zug honesty / pitch tense. Pitch content must never render as
// operational content.
import { describe, expect, it } from 'vitest';
import sixAngelsConfig from '@/clubs/six-angels/config';
import { PITCH_PROFILES } from '@/clubs/six-angels/pitch-roster';
import { angelsWords } from '@/clubs/six-angels/words';
import { pitchDisclosureOn, pitchSandboxOn, siteFrom, type RawContent } from '@/lib/club-site/content';
import { ProfileFile } from '@/lib/club-site/content-schema';
import { monogramOf, refusal, toClubProfile } from '@/lib/club-site/profile-adapter';

const REMOVED_SERVICES = ['kamarga-poppers', 'rasiert', 'dufth-schen', 'scat-play'];
const CORE_FIRST = new Set(['kissing', 'massage_erotic', 'massage_relaxing', 'oral_given', 'domination_light', 'anal']);

describe('pitch sandbox guard', () => {
  it('is off by default and on only with CLUB_PITCH_SANDBOX=on for six-angels', () => {
    expect(pitchSandboxOn(sixAngelsConfig, {})).toBe(false);
    expect(pitchSandboxOn(sixAngelsConfig, { CLUB_PITCH_SANDBOX: 'off' })).toBe(false);
    expect(pitchSandboxOn(sixAngelsConfig, { CLUB_PITCH_SANDBOX: 'yes' })).toBe(false);
    expect(pitchSandboxOn(sixAngelsConfig, { CLUB_PITCH_SANDBOX: 'on' })).toBe(true);
    expect(pitchSandboxOn({ ...sixAngelsConfig, id: 'other-club' }, { CLUB_PITCH_SANDBOX: 'on' })).toBe(false);
  });
});

describe('pitch roster consent split', () => {
  it('parses as ProfileFile and carries the split semantics on every profile', () => {
    expect(PITCH_PROFILES).toHaveLength(18);
    for (const p of PITCH_PROFILES) {
      expect(ProfileFile.safeParse(p).success, p.profile_id).toBe(true);
      expect(p.consent.adult, p.profile_id).toBe(false);
      expect(p.consent.sandbox_only, p.profile_id).toBe(true);
      expect(p.consent.worker_approved, p.profile_id).toBe(false);
      expect(p.consent.adult_consent, p.profile_id).toBe('not_recorded');
      expect(p.disclosure?.label_text, p.profile_id).toContain('not a live profile');
      for (const m of p.media ?? []) {
        expect(m.generated, p.profile_id).toBe(true);
        expect(m.role, p.profile_id).toBe('source');
      }
    }
  });

  it('is refused outside the pitch sandbox and admitted inside it', () => {
    for (const p of PITCH_PROFILES) {
      expect(refusal(p), p.profile_id).toBe('pitch sandbox profile outside the pitch sandbox');
      expect(refusal(p, { pitchSandbox: false }), p.profile_id).toBe('pitch sandbox profile outside the pitch sandbox');
      expect(refusal(p, { pitchSandbox: true }), p.profile_id).toBeNull();
      expect(toClubProfile(p, 'x', 'en', 'source'), p.profile_id).toBeNull();
      expect(toClubProfile(p, 'x', 'en', 'source', { pitchSandbox: true })?.disclosure, p.profile_id).toContain('not a live profile');
    }
  });

  it('refuses a pitch profile whose split is broken', () => {
    const base = PITCH_PROFILES[0]!;
    expect(refusal({ ...base, consent: { ...base.consent, adult: true } }, { pitchSandbox: true })).toContain('consent split broken');
    expect(refusal({ ...base, consent: { ...base.consent, worker_approved: true } }, { pitchSandbox: true })).toContain('worker approval');
    expect(refusal({ ...base, consent: { ...base.consent, adult_consent: 'recorded' } }, { pitchSandbox: true })).toContain('not_recorded');
  });
});

describe('pitch roster copy and services', () => {
  it('has dignity headlines in de/en/fr/it and no limitless or teen/MILF marketing', () => {
    for (const p of PITCH_PROFILES) {
      const heads = [p.copy?.headline, p.translations?.en?.headline, p.translations?.fr?.headline, p.translations?.it?.headline];
      for (const h of heads) expect(h?.trim(), p.profile_id).toBeTruthy();
      const all = [p.copy?.headline, p.copy?.bio, ...Object.values(p.translations ?? {}).flatMap(t => [t.headline, t.bio]), ...Object.values(p.tagline?.text ?? {})].join(' ');
      expect(all, p.profile_id).not.toMatch(/without limits|keine grenzen|sans limites|senza (limiti|confini)|pas de limites|non conosce limiti|\bteen\b|\bmilf\b/i);
    }
    const sv = PITCH_PROFILES.find(p => p.person.stage_name === 'Sklavin Vivien')!;
    expect(sv.translations?.fr?.bio).toContain('limites claires');
    expect(sv.translations?.it?.bio).toContain('limiti chiari');
    expect(sv.tagline?.text.fr).not.toMatch(/sans limites/i);
    expect(sv.tagline?.text.it).not.toMatch(/senza confini/i);
  });

  it('has deduped, canonicalised services with the removed slugs absent', () => {
    for (const p of PITCH_PROFILES) {
      const offered = p.services?.offered ?? [];
      expect(new Set(offered).size, p.profile_id).toBe(offered.length);
      for (const r of REMOVED_SERVICES) expect(offered, p.profile_id).not.toContain(r);
      if (offered.length) expect(CORE_FIRST.has(offered[0]!), `${p.profile_id} first service ${offered[0]}`).toBe(true);
    }
    // canonicalised mappings from the completeness report land on their canonical slug
    const byName = new Map(PITCH_PROFILES.map(p => [p.person.stage_name, p.services?.offered ?? []]));
    expect(byName.get('Loredana')).toEqual(['anal']);
    expect(byName.get('Angelika')).toContain('self-pleasure');
    expect(byName.get('Miss Vivien')).toContain('bondage');
    expect(byName.get('Nicole')).toContain('duowunsch-mit-pamela');
    expect(byName.get('Sklavin Vivien')).toContain('deepthroat');
    expect(byName.get('Vivien')).toContain('domination_light');
    expect(byName.get('Samantha')).toEqual(['anal']);
    expect(byName.has('Kassy')).toBe(false);
    expect(byName.has('Pamela')).toBe(false);
  });

  it('gives every photoless profile a monogram', () => {
    expect(monogramOf('Christine')).toBe('C');
    expect(monogramOf('Miss Vivien')).toBe('MV');
    expect(monogramOf('Sklavin Lana (Anfängerin)')).toBe('SL');
    expect(monogramOf('Sklavin Vivien')).toBe('SV');
    expect(PITCH_PROFILES.filter(p => !(p.media ?? []).length).map(p => p.person.stage_name)).toEqual([
      'Miss Vivien',
      'Natascha',
      'Lana',
      'Sklavin Lana (Anfängerin)',
      'Sklavin Vivien',
      'Vanessa',
      'Vivien',
    ]);
  });
});

describe('pitch sandbox site render', () => {
  const raw: RawContent = {
    club: { record: { identity: { trading_name: '6 Angels' } } },
    roster: null,
    profiles: PITCH_PROFILES.map(json => ({ where: `pitch ${json.profile_id}`, json, folder: null })),
  };

  it('shows no pitch profile without the sandbox, and all 18 with it', () => {
    const off = siteFrom(sixAngelsConfig, raw, 'en', new Date('2026-12-18T00:00:00Z'));
    expect(off.profiles).toHaveLength(0);
    expect(off.pitchSandbox).toBeUndefined();
    const on = siteFrom(sixAngelsConfig, raw, 'en', new Date('2026-12-18T00:00:00Z'), undefined, { pitchSandbox: true });
    expect(on.pitchSandbox).toBe(true);
    expect(on.profiles).toHaveLength(18);
    const withPhotos = new Set(PITCH_PROFILES.filter(p => (p.media ?? []).length).map(p => p.profile_id));
    for (const p of on.profiles) {
      if (withPhotos.has(p.profileId)) expect(p.view.media?.items.length, p.profileId).toBeGreaterThan(0);
      else expect(p.view.media, p.profileId).toBeUndefined();
      expect(p.disclosure, p.profileId).toContain('not a live profile');
    }
    expect(pitchDisclosureOn(on)).toBe(true);
  });

  it('skips invented example profiles (and their photos) in the pitch sandbox', () => {
    const example = { ...PITCH_PROFILES[0]!, profile_id: 'pitch-example-1', consent: { adult: true, revoked_at: null } };
    const withExample: RawContent = { ...raw, profiles: [...raw.profiles, { where: 'example', json: example, folder: null }] };
    const on = siteFrom(sixAngelsConfig, withExample, 'en', new Date('2026-12-18T00:00:00Z'), undefined, { pitchSandbox: true });
    expect(on.profiles.map(p => p.profileId)).not.toContain('pitch-example-1');
    expect(on.profiles).toHaveLength(18);
    expect(on.profiles.some(p => p.view.media)).toBe(true);
  });
});

describe('six angels words in pitch mode', () => {
  it('keeps price truth, Zug honesty and pitch tense in de/en/fr/it', () => {
    const de = angelsWords('de');
    const en = angelsWords('en');
    const fr = angelsWords('fr');
    const itw = angelsWords('it');
    expect(en.hero.lead).toContain('Zug is in preparation');
    expect(de.hero.lead).toContain('Zug ist in Vorbereitung');
    expect(fr.hero.lead).toContain('Zoug est en préparation');
    expect(itw.hero.lead).toContain('Zugo è in preparazione');
    for (const w of [de, en, fr, itw]) {
      expect(w.landing.housesLead).not.toMatch(/eight|acht|huit|otto/i);
      expect(w.footer.sandbox).toMatch(/pitch/i);
    }
    expect(de.club.faq.find(f => f.key === 'price')?.a[0]).toContain('Pitch-Konzept');
    expect(fr.club.faq.find(f => f.key === 'price')?.a[0]).toContain('concept pitch');
    expect(itw.club.faq.find(f => f.key === 'price')?.a[0]).toContain('concept pitch');
    expect(de.how.twoSides.her[0]?.title).not.toContain('hat diesen Text freigegeben');
    expect(fr.how.twoSides.her[0]?.title).toContain('approuvera');
    expect(itw.how.twoSides.her[0]?.title).toContain('Approverà');
    expect(en.how.twoSides.her[0]?.title).toContain('will approve');
  });
});
