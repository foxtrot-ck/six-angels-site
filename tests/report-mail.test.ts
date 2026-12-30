import { describe, expect, it } from 'vitest';
import { reportMail } from '@/lib/club-site/report';

describe('a report to the club', () => {
  it('names the woman and her page, ready to send', () => {
    const url = new URL(reportMail('club@example.ch', 'Profil melden', { name: 'Zoë & Co', path: '/women/zoe' }));
    expect(url.protocol + url.pathname).toBe('mailto:club@example.ch');
    expect(url.searchParams.get('subject')).toBe('Profil melden: Zoë & Co');
    expect(url.searchParams.get('body')).toContain('/women/zoe');
  });
  it('says only what it is without one', () => expect(reportMail('club@example.ch', 'Report a profile')).toBe('mailto:club@example.ch?subject=Report%20a%20profile'));
});
