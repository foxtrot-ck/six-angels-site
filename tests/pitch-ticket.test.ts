// The way in from the club's pitch (lib/club-site/pitch-ticket.ts): a good ticket opens the site, nothing else does.
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLUB_SESSION_COOKIE, CLUB_SESSION_MAX_AGE, makeSessionCookie, sessionKeys, verifySessionCookie } from '@/lib/club-site/session';
import nextConfig from '@/next.config';
import { proxy } from '@/proxy';

const SECRET = 'a test ticket secret';
const ticketKeys = (secret: string) => ({ club: 'pitch-ticket', password: secret, secret });
const visit = (ticket: string) => proxy(new NextRequest(`https://club.example/from-pitch?ticket=${encodeURIComponent(ticket)}`));

describe('the way in from the pitch', () => {
  beforeEach(() => {
    vi.stubEnv('CLUB_SITE_PASSWORD', 'a test password');
    vi.stubEnv('CLUB_SITE_SECRET', 'a test secret');
    vi.stubEnv('PITCH_TICKET_SECRET', SECRET);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('opens the site for a good ticket', async () => {
    const answer = await visit((await makeSessionCookie(ticketKeys(SECRET)))!);
    expect(answer.headers.get('location')).toBe('https://club.example/');
    expect(answer.headers.get('Cache-Control')).toBe('private, no-store');
    const cookie = answer.cookies.get(CLUB_SESSION_COOKIE)!;
    expect(cookie.httpOnly).toBe(true);
    expect(await verifySessionCookie(cookie.value, sessionKeys())).toBe(true);
  });

  it('sends everybody else to the password', async () => {
    const good = (await makeSessionCookie(ticketKeys(SECRET)))!;
    const old = (await makeSessionCookie(ticketKeys(SECRET), Date.now() - CLUB_SESSION_MAX_AGE * 1000 - 1000))!;
    const ownSession = (await makeSessionCookie(sessionKeys()))!;
    for (const bad of ['', 'x', `${good}x`, old, ownSession, (await makeSessionCookie(ticketKeys('another')))!]) {
      const answer = await visit(bad);
      expect(answer.headers.get('location'), bad).toMatch(/\/login/);
      expect(answer.cookies.get(CLUB_SESSION_COOKIE)).toBeUndefined();
    }
    vi.stubEnv('PITCH_TICKET_SECRET', '');
    expect((await visit(good)).cookies.get(CLUB_SESSION_COOKIE)).toBeUndefined();
    expect((await visit((await makeSessionCookie(ticketKeys('')))  ?? '')).cookies.get(CLUB_SESSION_COOKIE)).toBeUndefined();
  });

  it('lets nobody but the pitch show the site in a frame', async () => {
    const all = (await nextConfig.headers!())[0]!.headers;
    expect(all.find(h => h.key === 'Content-Security-Policy')?.value).toBe("frame-ancestors 'self' https://f-ck.app https://f-ck.co");
  });
});
