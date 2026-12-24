// 6 Angels works around the clock: whoever is in today is "In today" with no hours, in every language; the others keep
// their next day, and nobody is called in who is not.
import { describe, expect, it } from 'vitest';
import { whenText } from '../components/club-site/angels/app-data';

describe('her line on 6 Angels', () => {
  it('says in today without hours, now or later', () => {
    const now = { kind: 'now', until: '01:00' } as const;
    expect(['de', 'en', 'fr', 'it'].map(l => whenText(now, l))).toEqual(['Heute da', 'In today', 'Là aujourd’hui', 'Oggi qui']);
    expect(whenText({ kind: 'later', from: '18:00', until: '02:00' }, 'en', 'long')).toBe('In today');
  });

  it('keeps the next day of a woman who is not in today', () => {
    expect(whenText({ kind: 'next', date: '2026-12-25', weekday: 'fri', inDays: 1 }, 'en', 'long')).toBe('Next in: Friday');
    expect(whenText({ kind: 'usual', weekdays: ['mon', 'sun'], from: '12:00', to: '05:00' }, 'en')).toBe('Usually in: Mon, Sun');
    expect(whenText(null, 'en')).toBeNull();
  });
});
