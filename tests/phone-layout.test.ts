// Her page on phones: the club's one setting (lib/club-site/phone-layout.ts), its fallback and its build warning, and
// that the pitch settings can switch it without touching anything that is hers.
import { describe, expect, it, vi } from 'vitest';
import sixAngels from '../clubs/six-angels/config';
import { DEFAULT_PHONE_LAYOUT, isPhoneChoice, PHONE_LAYOUTS, phoneChoice, phoneLayout } from '../lib/club-site/phone-layout';
import { applySettings, PitchSettings } from '../lib/club-site/settings-schema';
import { clubPhoneProfile } from '../themes';

describe('phone layout', () => {
  it('knows sheet and tabs, and defaults to sheet', () => {
    expect(PHONE_LAYOUTS).toEqual(['sheet', 'tabs']);
    expect(DEFAULT_PHONE_LAYOUT).toBe('sheet');
    expect(phoneLayout('sheet')).toBe('sheet');
    expect(phoneLayout('tabs')).toBe('tabs');
  });

  it('falls back to sheet for a missing value, with a warning', () => {
    const warn = vi.fn();
    expect(phoneLayout(undefined, warn, 'club "x"')).toBe('sheet');
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]![0]).toMatch(/not set for club "x"/);
  });

  it('falls back to sheet for an unknown value, with a warning that names it', () => {
    const warn = vi.fn();
    expect(phoneLayout('drawer', warn, 'club "x"')).toBe('sheet');
    expect(warn.mock.calls[0]![0]).toMatch(/"drawer".*not a phone layout/);
    expect(phoneLayout(3, vi.fn())).toBe('sheet');
  });

  it('does not warn for a valid value', () => {
    const warn = vi.fn();
    phoneLayout('tabs', warn);
    expect(warn).not.toHaveBeenCalled();
  });

  it('is checked for the club being built, silently when its config is valid', () => {
    const warn = vi.fn();
    expect(clubPhoneProfile('six-angels', warn)).toBe(sixAngels.phoneProfile);
    expect(warn).not.toHaveBeenCalled();
    expect(clubPhoneProfile('no-such-club', warn)).toBeUndefined();
  });

  it('is switched by the pitch settings, and by nothing else in them', () => {
    const tabs = applySettings({ ...sixAngels, phoneProfile: 'sheet' }, PitchSettings.parse({ phoneProfile: 'tabs' }));
    expect(tabs.phoneProfile).toBe('tabs');
    const kept = applySettings({ ...sixAngels, phoneProfile: 'tabs' }, PitchSettings.parse({}));
    expect(kept.phoneProfile).toBe('tabs');
    expect(() => PitchSettings.parse({ phoneProfile: 'drawer' })).toThrow();
  });

  it('opens the layout the club chose in the pitch switch, and takes only a known pick from the cookie', () => {
    expect(phoneChoice('sheet', true)).toBe('sheet');
    expect(phoneChoice('tabs')).toBe('flat');
    expect(phoneChoice('tabs', true)).toBe('raised');
    expect(['sheet', 'flat', 'raised'].every(isPhoneChoice)).toBe(true);
    expect(isPhoneChoice('tabs')).toBe(false);
    expect(isPhoneChoice(undefined)).toBe(false);
  });
});
