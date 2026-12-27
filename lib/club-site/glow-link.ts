// The way to Glow (/glow) in the site's menus and on its home. Empty where Glow has no key, or the site shows real people
// (glow.ts), so nothing ever leads to a page that can only say it isn't available. Server-only.
import 'server-only';
import { glowKey } from './glow';

export const glowLinks = (env?: Parameters<typeof glowKey>[0]): { href: string; label: string }[] => (glowKey(env) ? [{ href: '/glow', label: 'Glow' }] : []);
