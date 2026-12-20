// The sandbox border at build time (README "The sandbox border"; lib/realm.ts is the same rule at run time).
// Run by `vercel-build` before anything else. It stops a build when:
//
//   1. FCKCO_REALM is set to something other than "live" or "sandbox";
//   2. a live production build contains pitch data (clubs/<id>/pitch-roster.ts, tools/pitch/**/store): pitch content
//      must not ride into a live deployment, so it has to leave the branch before that branch goes live;
//
// Preview and local builds of a branch with pitch data pass: nothing there is live. Which database a deployment may
// use is not decided here: the database is marked with its realm (gateway/scripts/deploy.mjs, gateway/db/client.ts).
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

/** every pitch data file under `root`, relative to it */
export function pitchData(root) {
  const found = [];
  const clubs = path.join(root, 'clubs');
  if (existsSync(clubs)) {
    for (const club of readdirSync(clubs).sort()) {
      const file = path.join(clubs, club, 'pitch-roster.ts');
      if (existsSync(file) && statSync(file).isFile()) found.push(path.relative(root, file));
    }
  }
  const tool = path.join(root, 'tools', 'pitch');
  if (existsSync(tool)) {
    for (const name of readdirSync(tool).sort()) if (/(^|-)store$/.test(name) && statSync(path.join(tool, name)).isDirectory()) found.push(path.relative(root, path.join(tool, name)));
  }
  return found;
}

/** why this build must stop, or null */
export function realmProblem(env, root) {
  const value = (env.FCKCO_REALM ?? '').trim();
  if (value !== '' && value !== 'live' && value !== 'sandbox') return `FCKCO_REALM="${value}" is neither "live" nor "sandbox"`;
  if (value === 'sandbox') return null;
  if (env.VERCEL_ENV === 'production') {
    const files = pitchData(root);
    if (files.length) return `a live production build must not contain pitch data: ${files.join(', ')}. Remove it from this branch, or build it as a pitch (FCKCO_REALM=sandbox).`;
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problem = realmProblem(process.env, process.cwd());
  if (problem) {
    console.error(`sandbox border: ${problem}`);
    process.exit(1);
  }
  console.log(`sandbox border: ok (${(process.env.FCKCO_REALM ?? '').trim() || 'live'})`);
}
