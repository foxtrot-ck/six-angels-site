// What a curious colleague finds in the twin's dating flavour (twin/README.md): npm run check:dating builds it, reads every script and
// style sheet the browser gets and the source of every page in every language, and fails on a word of the blocklists
// (twin/dating/not-tame.ts), an outside contact or a telephone number. `-- --built` takes the build that is there.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { makeSessionCookie, CLUB_SESSION_COOKIE } from '../../lib/club-site/session.ts';
import { KEEPS } from '../../twin/dating/names.ts';
import { NOT_SHIPPED, NOT_TAME } from '../../twin/dating/not-tame.ts';

const ROOT = path.resolve(import.meta.dirname, '../..');
const STATIC = path.join(ROOT, '.next/static');
const PORT = 3117;
const LANGUAGES = ['de', 'en', 'fr', 'it'];
const SPOTS = ['staefa', 'waedenswil', 'zug', 'wilen', 'schindellegi', 'wohlen-ag', 'schlieren', 'zuerich-seebach'];
const PAGES = ['/', '/women', '/women/meret', '/women-row', '/venues', ...SPOTS.map(s => `/venues/${s}`), '/how-it-works', '/prices', '/guide', '/straight-talk', '/for-the-house', '/glow', '/messages', '/messages/meret', '/messages/club', '/legal', '/login', '/fly-through', '/fly-through/meret', '/manifest.webmanifest'];
const NOWHERE = ['/prototype', '/prototype?v=kit', '/no-such-page'];

/** what may stay, and why */
const ALLOWED = [
  [/router transition hook|to receive a single React element/, 'Next.js and React: their messages to a developer'],
  [/Discordbot\|WhatsApp\|SkypeUriPreview/, 'Next.js: its list of link-preview robots'],
];

const found = new Map();
const allowed = new Map();
function look(text, where, list) {
  for (const m of text.matchAll(new RegExp(list, 'gi'))) {
    const around = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, ' ');
    const why = ALLOWED.find(([what]) => what.test(text.slice(Math.max(0, m.index - 60), m.index + 60)))?.[1];
    const into = why ? allowed : found;
    const key = why ? `"${m[0]}": ${why}` : `"${m[0]}" in … ${around} …`;
    into.set(key, (into.get(key) ?? new Set()).add(where));
  }
}

const run = (...args) => {
  if (spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' }).status !== 0) process.exit(1);
};
if (!process.argv.includes('--built')) run('scripts/twin/run.mjs', 'build', 'dating');
if (!existsSync(STATIC)) throw new Error('no build here: npm run build:dating');

// 1. what the browser loads: names in the code against NOT_SHIPPED, whole sentences against the words of the pages too
const files = readdirSync(STATIC, { recursive: true }).map(String).filter(f => /\.(?:js|css|json)$/.test(f));
for (const file of files) {
  const code = readFileSync(path.join(STATIC, file), 'utf8');
  look(code, file, NOT_SHIPPED);
  if (file.endsWith('.js')) for (const [, , text] of code.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.){4,400})\1/g)) if (/^[\p{L}«“¿{][\p{L}\p{N} ,.’'!?:;–—()«»“”{}-]+$/u.test(text) && / /.test(text)) look(text, file, NOT_TAME);
}

// 2. every page, as it is sent
const env = { club: 'six-angels', password: 'check', secret: 'only-for-this-check-0000000000000000' };
const server = spawn(process.execPath, [path.join(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-p', String(PORT)], {
  cwd: ROOT,
  stdio: ['ignore', 'pipe', 'inherit'],
  env: { ...process.env, SITE_TWIN: 'dating', CLUB_SITE: env.club, FCKCO_REALM: 'sandbox', CLUB_CONTENT_SOURCE: 'folder', CLUB_SITE_PASSWORD: env.password, CLUB_SITE_SECRET: env.secret, GATEWAY_URL: '', DIRECTORY_TOKEN: '', CLUB_DATABASE_URL: '', GLOW_API_KEY: '' },
});
let read = 0;
try {
  for await (const line of server.stdout) if (/Ready/.test(String(line))) break;
  const session = await makeSessionCookie(env);
  for (const language of LANGUAGES)
    for (const page of [...PAGES, ...NOWHERE]) {
      const signedIn = page === '/login' ? '' : `${CLUB_SESSION_COOKIE}=${session}; ${KEEPS.entered}=2; `;
      const answer = await fetch(`http://localhost:${PORT}${page}`, { headers: { cookie: `${signedIn}club-lang=${language}` } });
      const html = await answer.text();
      const where = `${page} (${language})`;
      if (answer.status !== (NOWHERE.includes(page) ? 404 : 200)) found.set(`status ${answer.status}`, new Set([where]));
      read++;
      look(html, where, NOT_SHIPPED);
      if (page.endsWith('.webmanifest')) continue;
      const shown = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n');
      const said = [...html.matchAll(/(?:alt|title|aria-label|placeholder|content)="([^"]*)"/g)].map(m => m[1]);
      for (const text of [...shown.split('\n'), ...said]) if (text.trim() && !text.startsWith('/')) look(text, where, NOT_TAME);
    }
} finally {
  if (server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
}

for (const [what, where] of allowed) console.log(`left as it is: ${what} (${[...where].join(', ')})`);
for (const [what, where] of found) console.error(`${what}\n    ${[...where].slice(0, 4).join(', ')}${where.size > 4 ? ` and ${where.size - 4} more` : ''}`);
console.log(`${files.length} files of the browser and ${read} pages read: ${found.size ? `${found.size} things that must not be there` : 'nothing that must not be there'}`);
process.exit(found.size ? 1 : 0);
