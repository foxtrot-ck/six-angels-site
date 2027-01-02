// The offer to put the site on the home screen (lib/club-site/install.ts), and the icons the phones ask for.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sixAngels from '../clubs/six-angels/config';
import { INSTALLED, INSTALL_AGAIN_MS, installDue, installPath, installPhone } from '../lib/club-site/install';
import { ALWAYS_PUBLIC, CLUB_ICONS, clubIconFile } from '../lib/club-site/routes';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0';

describe('which phone is offered it', () => {
  it('an iPhone in Safari or Chrome, an Android phone', () => {
    expect(installPhone(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`)).toBe('iphone');
    expect(installPhone(`${IPHONE} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`)).toBe('iphone');
    expect(installPhone(`${ANDROID} Mobile Safari/537.36`)).toBe('android');
  });

  it('not a computer, a tablet or the browser inside another app', () => {
    expect(installPhone('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15')).toBeNull();
    expect(installPhone(`${ANDROID} Safari/537.36`)).toBeNull();
    expect(installPhone(`${IPHONE} Mobile/15E148 Instagram 390.0`)).toBeNull();
    expect(installPhone('Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36')).toBeNull();
  });
});

describe('inside another page', () => {
  it('nobody is offered it: there is nothing to add from there', () => {
    expect(installPhone(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, true)).toBeNull();
    expect(installPhone(`${ANDROID} Mobile Safari/537.36`, true)).toBeNull();
  });
});

describe('when it comes back', () => {
  it('on a first visit, 30 days after it was put away, never once installed', () => {
    const now = 1_800_000_000_000;
    expect(installDue(null, now)).toBe(true);
    expect(installDue(String(now - 1000), now)).toBe(false);
    expect(installDue(String(now - INSTALL_AGAIN_MS), now)).toBe(true);
    expect(installDue(INSTALLED, now)).toBe(false);
  });

  it('not on the password page', () => {
    expect(installPath('/login')).toBe(false);
    expect(installPath('/')).toBe(true);
    expect(installPath('/women/vera')).toBe(true);
  });
});

it('6 Angels has its own icons, readable before the password', () => {
  expect(sixAngels.installPrompt).toBe(true);
  expect(CLUB_ICONS).toContain(sixAngels.id);
  for (const size of [180, 192, 512]) {
    const path = `/icons/app-club-${sixAngels.id}-${size}.png`;
    expect(existsSync(`public${path}`), path).toBe(true);
    expect(ALWAYS_PUBLIC.test(path)).toBe(true);
  }
  expect(clubIconFile(sixAngels.id, '/apple-icon.png')).toBe(`/icons/app-club-${sixAngels.id}-180.png`);
});
