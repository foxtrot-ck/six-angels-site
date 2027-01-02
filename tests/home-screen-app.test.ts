// The site opened from an iPhone's home screen: its launch pictures (lib/club-site/launch.ts) and WhatsApp links.
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { whatsappAppHref, whatsappHref } from '@/lib/club-site/contact';
import { LAUNCH_PICTURES } from '@/lib/club-site/launch';
import { ALWAYS_PUBLIC } from '@/lib/club-site/routes';
import { THEMES } from '@/themes';

describe('the launch pictures', () => {
  it.each(LAUNCH_PICTURES)('$url is there, public, the right size and the app’s own ground', async ({ url }) => {
    const file = `public${url}`;
    expect(existsSync(file)).toBe(true);
    expect(ALWAYS_PUBLIC.test(url)).toBe(true);
    const { width, height } = await sharp(file).metadata();
    expect(url).toContain(`${width}x${height}`);
    const [r, g, b] = await sharp(file).removeAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    expect(`#${[r, g, b].map(v => v!.toString(16).padStart(2, '0')).join('')}`).toBe(THEMES.angels.manifest.background);
  });
});

describe('a WhatsApp link in the app', () => {
  it('goes to WhatsApp itself, with the message', () => {
    expect(whatsappAppHref(whatsappHref('+41 79 000 00 00', 'Hi & hello, Zoë?')!)).toBe('whatsapp://send?phone=41790000000&text=Hi%20%26%20hello%2C%20Zo%C3%AB%3F');
    expect(whatsappAppHref('https://wa.me/41790000000')).toBe('whatsapp://send?phone=41790000000');
  });
  it('leaves every other link alone', () => {
    for (const href of ['', 'tel:+41790000000', 'https://example.ch/wa.me/41', 'https://wa.me/message/ABC', 'http://wa.me/41790000000']) expect(whatsappAppHref(href)).toBeNull();
  });
});
