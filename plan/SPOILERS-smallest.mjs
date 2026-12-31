// The smallest company that can stand at the beginning of each battle (SPOILERS).
// Run: node plan/SPOILERS-smallest.mjs           prints the table of part 10 in SPOILERS-6
//      node plan/SPOILERS-smallest.mjs --check   fails if the table there says something else
//
// Everything is read from the tables that decide it, so a change there shows here: who comes when and to whom (SPOILERS-2), who leads and in which battle
// somebody can be lost (SPOILERS-3), the order of the battles and what is open on the side (SPOILERS-6). Four things stand in sentences and not in tables.
// They are written down below, and the script stops if the table beside them no longer fits.
import { readFileSync } from 'node:fs';

const file = (name) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');
const [PEOPLE_MD, STORY_MD, LEVELS_MD] = ['SPOILERS-2.md', 'SPOILERS-3.md', 'SPOILERS-6.md'].map(file);
const stop = (why) => {
  console.error(why);
  process.exit(1);
};
const must = (ok, why) => ok || stop(why);
/** the rows of the table that begins with this line */
const table = (text, head) => {
  const from = text.indexOf(head);
  must(from >= 0, `No table begins with "${head}".`);
  const rows = text.slice(from).split('\n');
  const end = rows.findIndex((r) => !r.startsWith('|'));
  return rows.slice(2, end).map((r) => r.split('|').slice(1, -1).map((c) => c.replaceAll('*', '').trim()));
};
const numbers = (s) => s.match(/\b(?:P|\d+)\b/g) ?? [];

// ---- what stands in sentences
/** joins for good only once that battle is over */
const LATE = { Nasrin: '11', Ylva: '12', Stellan: '20' };
/** isn't there when that battle begins, but comes in the middle of it and is led from then on */
const ON_THE_WAY = { 4: ['Fern', 'Octavia'], 11: ['Nasrin'], 15: ['Casper'] };
/** is led there before joining: only sits down, also in a battle in which others can be lost */
const LED = { 8: ['Harriet'], 9: ['Gunnar'] };
/** away from the company, or in the battle in another way than as one of ours */
const AWAY = { 20: ['Arlo', 'Harriet', 'Ylva'] };

// ---- who comes when, and to whom
const PEOPLE = {},
  LEADS = [];
let whose = '';
for (const [side, name, , what, comes] of table(PEOPLE_MD, '| | Who | Age | What | Comes |')) {
  whose = side || whose;
  if (whose.startsWith('Led')) continue;
  const who = name.split(' ')[0];
  PEOPLE[who] = { side: { "Arlo's": 'A', "Ragna's": 'R', Both: 'AR' }[whose] ?? stop(`Whose is ${who}?`), from: comes };
  if (what.startsWith('lead')) LEADS.push(who);
}
must(Object.keys(PEOPLE).length === 18 && LEADS.length === 2, 'The company should have 18 people and two leads.');
for (const [who, n] of [...Object.entries(LATE), ...[...Object.entries(ON_THE_WAY), ...Object.entries(LED)].flatMap(([n, l]) => l.map((w) => [w, n]))])
  must(PEOPLE[who]?.from === n, `${who} comes in ${PEOPLE[who]?.from} by SPOILERS-2, and this script thinks in ${n}.`);

// ---- the battles, who leads them, and where nobody can be lost
const order = table(LEVELS_MD, '| | Battle | Kind | Goal (part 3)').map(([id]) => id);
must(order.length === 25, `${order.length} battles instead of 25.`);
const led = (id) => {
  const part = STORY_MD.split(/^## /m).find((p) => p.startsWith(id === 'P' ? 'Prologue.' : `${id}.`)) ?? stop(`No chapter ${id}.`);
  const lead = part.match(/^\*Lead: (\w+)/m)?.[1];
  return { Arlo: 'A', Ragna: 'R', both: 'AR' }[lead] ?? (Number(id) > 13 ? 'AR' : stop(`Who leads ${id}?`));
};
const lossRows = table(STORY_MD, '| | Battles | Who |');
const row = (name) => lossRows.find(([n]) => n === name)?.[1] ?? stop(`No row "${name}" in SPOILERS-3.`);
const nobody = numbers(row('Nobody dies here')),
  classic = numbers(row('Classic'));
must(order.every((id) => nobody.includes(id) !== classic.includes(id)), 'Each battle has to stand in exactly one of the first two rows of SPOILERS-3.');
const SITS = [...nobody, ...numbers(row('In Classic battles, only sit down').match(/ours: ([^,]*)/)[1])];
for (const [id, , , , , , , , , , sits] of table(LEVELS_MD, '| | Battle | Kind | Goal (part 3)'))
  must((sits === 'yes') === nobody.includes(id), `${id}: "nobody dies" isn't the same in SPOILERS-3 and SPOILERS-6.`);

// ---- on the side: where somebody can be lost, from when on, and whose it is
const deadly = row('Side battles').match(/Classic: ([A-Z, ]+)/)[1].trim().split(/, */);
const SIDES = table(LEVELS_MD, '| | Name | After | Ours |').map(([id, , after, , , , sits]) => {
  must((sits === 'yes') !== deadly.includes(id) || id === 'I', `${id}: "nobody dies" isn't the same in SPOILERS-3 and SPOILERS-6.`);
  // (14 is a scene, and the side battle after it opens with the end of 13)
  const n = Math.max(...order.map((q, i) => (q === 'P' || Number(q) <= Number(after) ? i : -1)));
  return { id, from: n, side: Number(after) < 13 ? led(after) : 'AR' };
}).filter(({ id }) => deadly.includes(id));

// ---- worked out
const at = (id) => order.indexOf(id);
const inside = (who, side) => side === 'AR' || PEOPLE[who].side === 'AR' || PEOPLE[who].side === side;
/** has joined, and can be brought to battle number n */
const there = (who, n) => (LATE[who] ? at(PEOPLE[who].from) < n : at(PEOPLE[who].from) <= n);
const lost = new Set();
const rows = [];
order.forEach((id, n) => {
  const side = led(id);
  // everything on the side that is open before this battle is played first, by everybody who is there
  for (const s of SIDES)
    if (s.from < n && n <= at('21')) for (const who of Object.keys(PEOPLE)) if (inside(who, s.side) && at(PEOPLE[who].from) < n) lost.add(who);
  for (const who of LEADS) lost.delete(who);
  const way = ON_THE_WAY[id] ?? [];
  const left = Object.keys(PEOPLE).filter((who) => there(who, n) && inside(who, side) && !lost.has(who) && !(AWAY[id] ?? []).includes(who) && !way.includes(who));
  rows.push([id, left.join(', ') + (way.length ? ` (on the way: ${way.join(', ')})` : '')]);
  if (!SITS.includes(id))
    for (const who of Object.keys(PEOPLE)) if (there(who, n) && inside(who, side) && !(LED[id] ?? []).includes(who) && !LEADS.includes(who)) lost.add(who);
});

// battles in a row with the same people share a line
const lines = [];
for (const [id, left] of rows) {
  const last = lines.at(-1);
  if (last && last[1] === left) last[0].push(id);
  else lines.push([[id], left]);
}
const out = lines.map(([ids, left]) => `| ${ids.length > 2 ? `${ids[0]} to ${ids.at(-1)}` : ids.join(', ')} | ${left} |`).join('\n');
console.log(out);
if (process.argv.includes('--check')) must(LEVELS_MD.includes(`|---|---|\n${out}\n`), 'The table in part 10 of SPOILERS-6.md says something else.');
