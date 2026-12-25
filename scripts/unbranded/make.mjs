// Makes this site without its club: the same code and pages under an invented club's name, logo, venues, contact and
// words. For screenshots, and as the clean start of the next club's site.
//
//   npm run unbranded -- ../new-site                                    a new folder, as the invented club "Opaline"
//   npm run unbranded -- ../new-site --id salon-x --name "Salon X"      the same, already under the next club's name
//   node scripts/unbranded/make.mjs --in-place                          turns this very checkout into it: only on a build
//                                                                       server (the Vercel project "unbranded-demo")
//
// It always starts from the site as it is now, so there is no second copy to keep up. Only files in git are taken, less
// LEFT_OUT. It ends with a search for everything of the club's (REAL): one find, and it fails and says where. When the
// site gains a new fact about the club, that search is what stops it from travelling; add the fact to WORDS or EDITS.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { EDITS, LEFT_OUT, REAL, REAL_ALLOWED, WORDS } from './rules.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const FILES = path.join(import.meta.dirname, 'files');
const TEXT = /\.(?:tsx?|mjs|mts|js|json|css|md|py|svg|txt|example)$|(?:^|\/)\.[\w.]+$/;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { id: { type: 'string', default: 'opaline' }, name: { type: 'string', default: 'Opaline' }, 'in-place': { type: 'boolean', default: false } },
});
const { id, name } = values;
const inPlace = values['in-place'];
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`--id must be lower-case words joined by hyphens, not "${id}"`);
if (!name.trim() || /['"`\\<>{}$]/.test(name)) throw new Error('--name must not be empty or hold quotes, brackets, $ or a backslash');
if (inPlace && !process.env.VERCEL) throw new Error('--in-place rewrites the checkout it runs in, so it only runs on Vercel. Give a folder instead.');
if (!inPlace && positionals.length !== 1) throw new Error('usage: npm run unbranded -- <new folder> [--id club-id] [--name "Club Name"]');
const out = inPlace ? ROOT : path.resolve(positionals[0]);
if (!inPlace && existsSync(out) && readdirSync(out).length) throw new Error(`${out} is not empty`);

const camel = id.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const pascal = camel[0].toUpperCase() + camel.slice(1);
/** the club's id and name in every spelling; the look's own name ("angels") goes too */
const rename = text =>
  text
    .replaceAll('SixAngels', pascal)
    .replaceAll('sixAngels', camel)
    .replaceAll('six-angels', id)
    .replaceAll('6 ANGELS', name.toUpperCase())
    .replaceAll('6 Angels', name)
    .replaceAll('ANGELS', 'SALON')
    .replaceAll('Angels', 'Salon')
    .replaceAll('angels', 'salon');

const isLeftOut = file => LEFT_OUT.some(l => (l.endsWith('/') ? file.startsWith(l) : file === l));
/** the site's files: what git has, or on the build server, where git may be gone, everything but what was installed */
function siteFiles() {
  if (!inPlace) return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
  const installed = /^(?:\.git|\.next|\.vercel)$|(?:^|\/)node_modules$/;
  const walk = dir =>
    readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(e => {
      const file = path.posix.join(dir, e.name);
      return installed.test(file) ? [] : e.isDirectory() ? walk(file) : [file];
    });
  return walk('');
}
const tracked = siteFiles();
const used = new Set();

function unbrand(file, text) {
  for (const [from, to] of EDITS[file] ?? []) {
    const next = text.replace(from, to);
    if (next === text) throw new Error(`${file}: nothing matches ${from} any more; put scripts/unbranded/rules.mjs right`);
    text = next;
  }
  if (EDITS[file]) used.add(file);
  // the kit is the gateway's, copied as it is
  if (!file.startsWith('packages/')) for (const [from, to] of WORDS) text = text.replace(from, to);
  return rename(text);
}

// everything is read and changed before anything is written
const result = new Map();
for (const file of tracked) {
  if (isLeftOut(file)) continue;
  const own = path.join(FILES, file);
  const data = readFileSync(existsSync(own) ? own : path.join(ROOT, file));
  result.set(rename(file), TEXT.test(file) ? unbrand(file, data.toString('utf8')) : data);
}
for (const file of Object.keys(EDITS)) if (!used.has(file)) throw new Error(`${file} is in EDITS but not in the site`);

const finds = [];
for (const [file, data] of result) {
  if (REAL.test(file)) finds.push(file);
  if (typeof data !== 'string') continue;
  data.split('\n').forEach((line, i) => {
    const rest = REAL_ALLOWED.filter(a => a.file.test(file)).reduce((l, a) => l.replace(a.text, ''), line);
    const hit = rest.match(REAL);
    if (hit) finds.push(`${file}:${i + 1}: "${hit[0]}"`);
  });
}
if (finds.length) {
  console.error(`Still the club's own, nothing written:\n${finds.join('\n')}`);
  process.exit(1);
}

const icon = size =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-41 -26 180 180"><rect x="-41" y="-26" width="180" height="180" fill="#0d0e0f"/><g fill="#fff"><path d="M78 52a36 36 0 1 0 6 20h-14a22 22 0 1 1 -4 -12Z"/><circle cx="80" cy="34" r="9"/></g></svg>`,
    ),
  )
    .png()
    .toBuffer();
for (const size of [180, 192, 512]) result.set(`public/icons/app-club-${id}-${size}.png`, await icon(size));

if (inPlace) for (const file of tracked) rmSync(path.join(ROOT, file), { force: true });
for (const [file, data] of result) {
  const to = path.join(out, file);
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, data);
}
console.log(`${name} (${id}): ${result.size} files in ${inPlace ? 'this checkout' : out}`);
