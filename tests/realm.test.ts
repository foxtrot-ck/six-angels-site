// The sandbox border (lib/realm.ts, scripts/check-realm.mjs, README "The sandbox border"): which realm a deployment is
// in, what a sandbox may be, what a live deployment never shows, and what stops a build.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { visibilityPolicy } from '@/lib/club-site/admin/visibility';
import { REALM_HEADER, isSandbox, realm, realmRefusal, sameRealm } from '@/lib/realm';
import { pitchData, realmProblem } from '../scripts/check-realm.mjs';

describe('realm', () => {
  it('is live unless it says sandbox', () => {
    expect(realm({})).toBe('live');
    expect(realm({ FCKCO_REALM: '' })).toBe('live');
    expect(realm({ FCKCO_REALM: ' live ' })).toBe('live');
    expect(realm({ FCKCO_REALM: 'sandbox' })).toBe('sandbox');
    expect(isSandbox({ FCKCO_REALM: 'sandbox' })).toBe(true);
    expect(isSandbox({})).toBe(false);
  });

  it('refuses a value it does not know, in every mode', () => {
    expect(() => realm({ FCKCO_REALM: 'Sandbox' })).toThrow(/neither/);
    expect(() => realm({ FCKCO_REALM: 'pitch' })).toThrow(/neither/);
    for (const mode of ['club', 'company', 'personal', 'directory'] as const) expect(realmRefusal(mode, { FCKCO_REALM: 'pitch' })).toMatch(/neither/);
  });

  it('lets every kind of deployment be in either realm (the data keeps them apart)', () => {
    for (const mode of ['club', 'company', 'personal', 'directory'] as const) {
      expect(realmRefusal(mode, {})).toBeNull();
      expect(realmRefusal(mode, { FCKCO_REALM: 'sandbox' })).toBeNull();
    }
  });

  it('uses a gateway answer only from its own realm', () => {
    const answer = (value?: string) => ({ get: (name: string) => (name === REALM_HEADER ? (value ?? null) : null) });
    expect(sameRealm(answer('live'), {})).toBe(true);
    expect(sameRealm(answer('sandbox'), { FCKCO_REALM: 'sandbox' })).toBe(true);
    expect(sameRealm(answer('sandbox'), {})).toBe(false);
    expect(sameRealm(answer('live'), { FCKCO_REALM: 'sandbox' })).toBe(false);
    // a gateway from before the border is a live one
    expect(sameRealm(answer(), {})).toBe(true);
    expect(sameRealm(answer(), { FCKCO_REALM: 'sandbox' })).toBe(false);
  });
});

describe('unsigned profiles', () => {
  it('are never shown live, whatever the switch says', () => {
    expect(visibilityPolicy('v1', {}).unsignedVisible).toBe(false);
    expect(visibilityPolicy('v1', { CLUB_UNSIGNED_VISIBLE: 'on' }).unsignedVisible).toBe(false);
    expect(visibilityPolicy('v1', { FCKCO_REALM: 'live', CLUB_UNSIGNED_VISIBLE: 'on' }).unsignedVisible).toBe(false);
  });

  it('follow the switch in the sandbox (default on)', () => {
    expect(visibilityPolicy('v1', { FCKCO_REALM: 'sandbox' }).unsignedVisible).toBe(true);
    expect(visibilityPolicy('v1', { FCKCO_REALM: 'sandbox', CLUB_UNSIGNED_VISIBLE: 'on' }).unsignedVisible).toBe(true);
    expect(visibilityPolicy('v1', { FCKCO_REALM: 'sandbox', CLUB_UNSIGNED_VISIBLE: 'off' }).unsignedVisible).toBe(false);
  });
});

describe('the build check', () => {
  const dirs: string[] = [];
  const tree = (files: string[]) => {
    const root = mkdtempSync(path.join(tmpdir(), 'realm-'));
    dirs.push(root);
    for (const f of files) {
      mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
      writeFileSync(path.join(root, f), '');
    }
    return root;
  };
  afterEach(() => {
    for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
  });

  it('finds pitch data', () => {
    const root = tree(['clubs/six-angels/pitch-roster.ts', 'clubs/maxim/config.ts', 'tools/pitch/pitch-store/x.json', 'tools/pitch/src/cli.py']);
    expect(pitchData(root)).toEqual(['clubs/six-angels/pitch-roster.ts', 'tools/pitch/pitch-store']);
    expect(pitchData(tree(['clubs/maxim/config.ts']))).toEqual([]);
  });

  it('stops a live production build that carries pitch data, and only that one', () => {
    const withPitch = tree(['clubs/six-angels/pitch-roster.ts']);
    const clean = tree(['clubs/maxim/config.ts']);
    expect(realmProblem({ VERCEL_ENV: 'production' }, withPitch)).toMatch(/must not contain pitch data: clubs\/six-angels\/pitch-roster\.ts/);
    expect(realmProblem({ VERCEL_ENV: 'production', FCKCO_REALM: 'live' }, withPitch)).toMatch(/pitch data/);
    expect(realmProblem({ VERCEL_ENV: 'production' }, clean)).toBeNull();
    expect(realmProblem({ VERCEL_ENV: 'preview' }, withPitch)).toBeNull();
    expect(realmProblem({}, withPitch)).toBeNull();
    expect(realmProblem({ VERCEL_ENV: 'production', FCKCO_REALM: 'sandbox', CLUB_SITE: 'six-angels' }, withPitch)).toBeNull();
  });

  it('lets a sandbox build through, and stops a realm that is not spelled right', () => {
    const root = tree(['clubs/six-angels/pitch-roster.ts']);
    expect(realmProblem({ FCKCO_REALM: 'sandbox' }, root)).toBeNull();
    expect(realmProblem({ FCKCO_REALM: 'sandbox', VERCEL_ENV: 'production', GATEWAY_BOOTSTRAP: '1' }, root)).toBeNull();
    expect(realmProblem({ FCKCO_REALM: 'Sandbox' }, root)).toMatch(/neither/);
  });
});
