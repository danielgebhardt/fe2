// The smallest company that can stand at the beginning of each battle (SPOILERS).
// Run: node plan/SPOILERS-smallest.mjs           prints the table of part 10 in SPOILERS-6
//      node plan/SPOILERS-smallest.mjs --check   fails if the table there says something else
//
// The data is copied from the tables that decide it: who joins when (SPOILERS-2), in which battle somebody can be lost
// (the first table of SPOILERS-3), what is open on the side (SPOILERS-5). The table itself is worked out and never written by hand.
import { readFileSync } from 'node:fs';

const LEADS = ['Arlo', 'Ragna'];
// company, and the battle with which somebody is there for good. "after" = only once that battle is over.
const PEOPLE = {
  Arlo: ['A', 'P'], Bodil: ['A', 'P'], Siv: ['A', '1'], Tilda: ['A', '2'], Egil: ['A', '2'], Isak: ['A', '5'],
  Harriet: ['A', '8'], Nasrin: ['A', '11', 'after'],
  Ragna: ['R', '3'], Morris: ['R', '3'], Kestrel: ['R', '3'], Fern: ['R', '4'], Zeb: ['R', '4'], Octavia: ['R', '4'],
  Gunnar: ['R', '9'], Ylva: ['R', '12', 'after'],
  Casper: ['both', '15'], Stellan: ['both', '20', 'after'],
};
// Led there before they have joined: they only sit down.
const LED = { 8: ['Harriet'], 9: ['Gunnar'] };
// Away from the company, or in the battle in another way than as one of ours.
const AWAY = { 20: ['Arlo', 'Harriet', 'Ylva'] };
const SITS = ['P', '1', '4', '5', '8', '10', '11', '12', '13', '16', '20'];
const STORY = [
  ['P', 'A'], ['1', 'A'], ['2', 'A'], ['3', 'R'], ['4', 'R'], ['5', 'A'], ['6', 'AR'], ['7', 'A'], ['8', 'A'], ['9', 'R'],
  ['10', 'R'], ['11', 'A'], ['12', 'R'], ['13', 'AR'], ['15', 'AR'], ['16', 'AR'], ['17', 'AR'], ['18', 'AR'], ['20', 'AR'],
  ['21', 'AR'], ['22', 'AR'], ['23', 'AR'], ['24', 'AR'], ['25', 'AR'], ['26', 'AR'],
];
// Side battles in which somebody can be lost: open from this battle on (once it is won) until 21 begins.
const SIDES = { B: ['4', 'R'], D: ['9', 'R'], E: ['11', 'A'], F: ['13', 'AR'], J: ['18', 'AR'] };

const order = STORY.map(([id]) => id);
const at = (id) => order.indexOf(id);
const inside = (who, side) => side === 'AR' || PEOPLE[who][0] === 'both' || PEOPLE[who][0] === side;
/** Has joined and can be brought to battle number n. */
const there = (who, n) => {
  const [, from, after] = PEOPLE[who];
  return after ? at(from) < n : at(from) <= n;
};
const lost = new Set();
const rows = [];
STORY.forEach(([id, side], n) => {
  // Everything on the side that is open before this battle is played first, by everybody who is there.
  for (const [from, whose] of Object.values(SIDES))
    if (at(from) < n && n <= at('21'))
      for (const who of Object.keys(PEOPLE))
        if (there(who, n - 1) || (PEOPLE[who][2] && at(PEOPLE[who][1]) === n - 1)) if (inside(who, whose)) lost.add(who);
  for (const who of LEADS) lost.delete(who);
  const left = Object.keys(PEOPLE).filter((who) => there(who, n) && inside(who, side) && !lost.has(who) && !(AWAY[id] ?? []).includes(who));
  rows.push([id, left]);
  if (!SITS.includes(id)) for (const who of Object.keys(PEOPLE)) if (there(who, n) && inside(who, side) && !(LED[id] ?? []).includes(who) && !LEADS.includes(who)) lost.add(who);
});

// Battles in a row with the same people share a line.
const lines = [];
for (const [id, left] of rows) {
  const last = lines.at(-1);
  if (last && last[1] === left.join(', ')) last[0].push(id);
  else lines.push([[id], left.join(', ')]);
}
const table = lines.map(([ids, left]) => `| ${ids.length > 2 ? `${ids[0]} to ${ids.at(-1)}` : ids.join(', ')} | ${left} |`).join('\n');
console.log(table);
if (process.argv.includes('--check')) {
  const plan = readFileSync(new URL('./SPOILERS-6.md', import.meta.url), 'utf8');
  if (!plan.includes(`${table}\n`)) {
    console.error('The table in part 10 of SPOILERS-6.md says something else.');
    process.exit(1);
  }
}
