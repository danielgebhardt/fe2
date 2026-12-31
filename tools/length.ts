/**
 * How long the game takes: `npx tsx tools/length.ts`
 * Finished battles are played on paper and their words counted; the rest go by what SPOILERS-plan.md asks for (`PLAN`), until they are built.
 * The seconds were fitted to Daniel's 59 minutes for the prologue and chapters 1 and 2 (2026-12-26). Give or take a quarter; correct them whenever another time is known.
 */
import '../e2e/story.ts';
import { BATTLES } from '../src/story/battles.ts';
import { SCENES } from '../src/story/scenes.ts';
import { KIND, life } from './person.ts';
/** seconds for one of ours to be moved, for a foe's move, words read in a minute, minutes for shopping and choosing people, and how many more turns somebody takes than the player on paper */
const OURS = 13,
  THEIRS = 5,
  AWAKE = 0.6,
  READ = 180,
  BETWEEN = 3,
  SLOWER = 1.4;
type Plan = [people: number, foes: number, turns: number, words: number];
const PLAN: Record<string, Plan> = {
  c7: [10, 18, 8, 850],
  c8: [10, 18, 8, 750],
  c9: [11, 24, 8, 950],
  c10: [10, 20, 9, 1000],
  c11: [8, 20, 8, 900],
  c12: [12, 24, 8, 1100],
  c13: [7, 18, 7, 1000],
  c14: [12, 26, 9, 750],
  c15: [10, 22, 7, 850],
  c16: [10, 24, 8, 950],
  c17: [12, 24, 9, 1000],
  c21: [11, 24, 8, 900],
  c22: [13, 30, 9, 950],
  c23: [9, 22, 8, 900],
  c24: [12, 22, 7, 1200],
  c25: [13, 16, 6, 900],
  c26: [14, 26, 9, 2000],
};
/** side battles and floors of the tower are all of a size */
const SIDE: Plan = [8, 14, 6, 350],
  FLOOR: Plan = [6, 10, 5, 60],
  SIDES = 15,
  FLOORS = 12;
const time = ([n, f, t, w]: Plan, between = BETWEEN) => (t * (n * OURS + f * AWAKE * THEIRS)) / 60 + w / READ + between;
const words = (s?: string) =>
  s
    ? SCENES[s]!.split('\n')
        .filter((l) => /^(>|[\w:|]+(\(\w+\))?: )/.test(l.trim()))
        .join(' ')
        .split(/\s+/).length
    : 0;
const RUNS = 6,
  seen: Record<string, Plan> = {};
for (let s = 1; s <= RUNS; s++) {
  life(KIND.plain!, {
    sides: true,
    casual: true,
    seed: s,
    won: (_g, id, r) => {
      const d = BATTLES[id]!,
        side = (q: string) => r.b.units.filter((u) => u.side === q).length,
        q = (seen[id] ??= [0, 0, 0, 0]);
      // whoever must hold out for a number of turns takes exactly that many
      const turns = d.goal.kind === 'hold' || d.goal.kind === 'guard' ? d.goal.turns : r.turns * SLOWER;
      q[0] += side('player') / RUNS;
      q[1] += side('enemy') / RUNS;
      q[2] += turns / RUNS;
      q[3] =
        words(d.before) +
        words(d.after) +
        words(d.opening) +
        [...(d.waves ?? []), ...(d.talks ?? [])].reduce((a, w) => a + words(w.scene), 0) +
        [...Object.values(d.houses ?? {}), ...Object.values(d.villages ?? {})].reduce((a, h) => a + h.text.join(' ').split(/\s+/).length + words(h.scene), 0);
    },
  });
}
let story = 0,
  sides = 0;
const line = (id: string, p: Plan, note = '') => {
  const m = time(p);
  console.log(
    id.padEnd(4),
    `${m.toFixed(0)} min`.padEnd(8),
    `people ${p[0].toFixed(0)}`.padEnd(10),
    `foes ${p[1].toFixed(0)}`.padEnd(8),
    `turns ${p[2].toFixed(1)}`.padEnd(11),
    `words ${p[3]}`,
    note,
  );
  return m;
};
for (const [id, p] of Object.entries(seen)) {
  const m = line(id, p);
  if (id.startsWith('s')) sides += m;
  else story += m;
}
for (const [id, p] of Object.entries(PLAN)) if (!seen[id]) story += line(id, p, '(planned)');
const more = SIDES - Object.keys(seen).filter((id) => id.startsWith('s')).length;
sides += more * line('side', SIDE, `(planned, ${more} of them)`);
const tower = FLOORS * time(FLOOR, 1),
  h = (m: number) => `${(m / 60).toFixed(1)} h`;
console.log(`\nstory ${h(story)}, side battles ${h(sides)}, tower ${h(tower)}, everything ${h(story + sides + tower)}`);
