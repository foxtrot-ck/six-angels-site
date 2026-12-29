// The harmless twin of the site (twin/README.md):
//
//   npm run dev                          http://localhost:3000, open, no password
//   npm run build:twin && npm run start:twin
//   npm run dev:dating, build:dating, start:dating   its other flavour, a dating app with one profile
//
// It sets what makes the site the twin and empties what could bring in the real content, whatever .env.local says (Next
// keeps a variable that is already set, an empty one too). On Vercel the project's own settings hold instead.
import { spawn } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const [command, ...args] = process.argv.slice(2);
const dating = args[0] === 'dating';
const rest = dating ? args.slice(1) : args;
if (!['dev', 'build', 'start'].includes(command)) throw new Error('usage: node scripts/twin/run.mjs dev|build|start [dating]');
const none = Object.fromEntries(['GATEWAY_URL', 'DIRECTORY_ID', 'DIRECTORY_TOKEN', 'DIRECTORY_WEBHOOK_SECRET', 'CLUB_PROFILE_SOURCE', 'CLUB_CONTENT_DIR', 'CLUB_CONTENT_FIRST', 'CLUB_MEDIA_DIR', 'CLUB_DATABASE_URL', 'CLUB_MEDIA_DATABASE_URL', 'DATABASE_URL', 'GLOW_API_KEY', 'GLOW_BASE_URL', 'CLUB_ANALYTICS'].map(k => [k, '']));
const local = process.env.VERCEL ? {} : { CLUB_SITE_PASSWORD: '', CLUB_SITE_SECRET: '' };
// a local production server asks for a password; this one is no secret, there is nothing behind it
if (command === 'start') Object.assign(local, { CLUB_SITE_PASSWORD: dating ? 'ufer' : 'shapes', CLUB_SITE_SECRET: 'the-twin-has-nothing-to-hide-000000' });
const env = { ...process.env, ...none, ...local, SITE_TWIN: dating ? 'dating' : 'on', CLUB_SITE: 'six-angels', FCKCO_REALM: 'sandbox', CLUB_CONTENT_SOURCE: 'folder' };
// the twin that goes online leaves the site's pictures at home; the ground of the map is a drawing and stays
if (command === 'build' && process.env.VERCEL) {
  const art = path.resolve(import.meta.dirname, '../../public/club-art');
  for (const file of readdirSync(art, { recursive: true })) if (/\.(?:webp|png|jpe?g|mp4)$/.test(file)) rmSync(path.join(art, file));
}
console.log(`The twin: the site's code with ${dating ? 'one invented profile and the words of a dating app' : 'drawn figures and invented words'}. The real content: npm run ${command}${command === 'dev' ? ':real' : ''}`);
const next = spawn('npx', ['next', command, ...rest], { stdio: 'inherit', env });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => next.kill(signal));
next.on('exit', code => process.exit(code ?? 1));
