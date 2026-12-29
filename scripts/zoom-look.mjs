// Every woman's phone page zooms slowly on two of her looks (clubs/six-angels/looks.ts zoomsOf). This gives one woman others:
//   node scripts/zoom-look.mjs <her name> <number> in|out|off    this look; only the ones set here zoom then
//   node scripts/zoom-look.mjs <her name> off                    none
//   node scripts/zoom-look.mjs <her name> auto                   the usual two again
// The number is the look's place in the bars at the top of her page, from 1 (her clip counts, when she has one).
// in: slowly closer to her face. out: starts close and widens until she stands whole. Two looks at most.
// With her name alone it says what she has. ZOOMS in clubs/six-angels/look-lists.ts is what it changes.
import { readFileSync, writeFileSync } from 'node:fs';

const LISTS = 'clubs/six-angels/look-lists.ts';
const MAX = 6; // looks.ts MAX_LOOKS
const stop = message => {
  console.error(`${message}\nNothing was changed.`);
  process.exit(1);
};

const [who, number, move] = process.argv.slice(2);
// as looks.ts plain
const name = (who ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
if (!/^[a-z]+$/.test(name)) stop('Use: node scripts/zoom-look.mjs <her name> <number> in|out|off, or <her name> off|auto');
const file = readFileSync(LISTS, 'utf8');
const [block, head, body] = file.match(/(export const ZOOMS: [^=]+= \{\n)([\s\S]*?)\};/) ?? stop(`ZOOMS is not in ${LISTS}`);
const women = Object.fromEntries([...body.matchAll(/^ {2}(\w+): \{(.*)\},$/gm)].map(([, w, list]) => [w, Object.fromEntries([...list.matchAll(/(\d+): '(in|out)'/g)].map(m => [m[1], m[2]]))]));

// a line written by hand in another shape would be lost: rather change nothing
const known = Object.entries(women).map(([w, looks]) => `${w}:{${Object.entries(looks).map(([n, m]) => `${n}:'${m}'`).join(',')}},`).join('');
if (known !== body.replace(/\s/g, '')) stop(`ZOOMS in ${LISTS} has a line this cannot read. Write each woman as:  vera: { 2: 'in', 3: 'out' },`);

const say = () => console.log(`${name}: ${women[name] ? Object.entries(women[name]).map(([n, m]) => `look ${n} ${m}`).join(', ') || 'no slow zoom' : 'the usual two'}`);
const save = () => {
  const lines = Object.entries(women).map(([w, looks]) => `  ${w}: {${Object.keys(looks).length ? ` ${Object.entries(looks).map(([n, m]) => `${n}: '${m}'`).join(', ')} ` : ''}},\n`);
  writeFileSync(LISTS, file.replace(block, () => `${head}${lines.join('')}};`));
  say();
};
if (number === undefined) {
  say();
  process.exit(0);
}
if (number === 'off' || number === 'auto') {
  if (number === 'off') women[name] = {};
  else delete women[name];
  save();
  process.exit(0);
}
if (!/^\d+$/.test(number) || +number < 1 || +number > MAX) stop(`"${number}" is not a look: her page shows 1 to ${MAX}`);
if (!['in', 'out', 'off'].includes(move)) stop('Say in, out or off after the number');
const hers = { ...women[name] };
if (move === 'off') delete hers[+number];
else hers[+number] = move;
if (Object.keys(hers).length > 2) stop(`Two looks a woman is the most. ${name} has ${Object.entries(women[name]).map(([n, m]) => `${n} ${m}`).join(' and ')}: switch one off first`);
women[name] = hers;
save();
