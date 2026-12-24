// Copies @f-ck/lubekit from a checkout of the gateway repository into packages/lubekit and records the commit.
//   node scripts/sync-lubekit.mjs [path to the gateway repo, default ../directory]
// Temporary: once the kit is published (its own public repository or npm), it becomes a normal dependency and this
// script and packages/lubekit go.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const repo = path.resolve(process.argv[2] ?? '../directory');
const from = path.join(repo, 'packages/lubekit');
const to = path.resolve(import.meta.dirname, '../packages/lubekit');
const commit = execFileSync('git', ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
// a checkout from before the rename has no packages/lubekit: stop before this copy is removed
if (!existsSync(path.join(from, 'package.json'))) throw new Error(`${from} is not there: update the gateway checkout first`);
rmSync(to, { recursive: true, force: true });
// the kit's own tooling (the schema generator reads the gateway's files) stays in the gateway repository
cpSync(from, to, { recursive: true, filter: src => !src.includes('node_modules') && !src.includes(`${path.sep}scripts`) });
const pkgFile = path.join(to, 'package.json');
const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
delete pkg.scripts?.generate;
writeFileSync(pkgFile, `${JSON.stringify(pkg, null, 2)}\n`);
writeFileSync(path.join(to, 'SOURCE'), `foxtrot-ck/directory ${commit}\n`);
process.stdout.write(`packages/lubekit ← ${repo} @ ${commit.slice(0, 7)}\n`);
