/**
 * How far the company has come before a battle: `npx tsx tools/levels.ts [games]` plays whole games on paper (`person.ts`), with and without everything there is on the side, and fails if the best eight are not where the plan wants them ("Growth" in `SPOILERS-plan.md`).
 * A number is a level, and ten more in the second class; the last level there is is 30. Add a line to `PLAN` for every few chapters that are built.
 */
import '../e2e/story.ts';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { cls } from '../src/rules/battle.ts';
import { best, might } from '../src/rules/pace.ts';
import { PACE } from '../src/story/pacing.ts';
import { KIND, life, WHOLE } from './person.ts';

/** the best eight before this battle: with the story alone, and with everything */
const PLAN: Record<string, { story: [number, number]; all: [number, number] }> = {
  c10: { story: [10.5, 13.5], all: [12.5, 15.5] },
  c14: { story: [11.5, 14.5], all: [13.5, 17] },
  // (the story alone stood at 16.98 when the limit was 17, and any change to a battle before it could tip it over)
  c17: { story: [14, 17.5], all: [18, 22.5] },
  c20: { story: [17, 21], all: [21, 25.5] },
};
const LAST = WHOLE.filter((id) => id.startsWith('c')).at(-1)!;
/** so far may the table that foes keep up by (`PACE`) be under or over what a company has that plays only the story; it is written by hand, and once drifted away unnoticed */
const DRIFT = [-4, 11] as const;
type Line = { id: string; all: boolean; kind: string; best: number; top: number; new: number; might: number };
const games = Number(process.argv[2] ?? 3);
if (process.send) {
  const part = Number(process.env.PART),
    parts = Number(process.env.PARTS),
    out: Line[] = [];
  let n = 0;
  for (let seed = 1; seed <= games; seed++)
    for (const kind of ['careful', 'plain', 'careless'])
      for (const all of [false, true]) {
        if (n++ % parts !== part) continue;
        life(KIND[kind]!, {
          sides: all,
          tower: all,
          casual: true,
          seed,
          until: LAST,
          each: (g, id) => {
            if (!id.startsWith('c')) return;
            const r = g.co.units.map((u) => u.level + (cls(u).tier === 2 ? 10 : 0)).sort((p, q) => q - p);
            out.push({
              id,
              all,
              kind,
              best: r.slice(0, 8).reduce((s, q) => s + q, 0) / Math.min(8, r.length),
              top: r[0]!,
              new: r.at(-1)!,
              might: best(g.co.units, might),
            });
          },
        });
      }
  process.send(out);
  process.disconnect!();
} else {
  const parts = Math.min(availableParallelism(), 4),
    list: Line[] = [];
  await Promise.all(
    Array.from(
      { length: parts },
      (_, i) =>
        new Promise<void>((done, fail) => {
          const c = fork(process.argv[1]!, process.argv.slice(2), { env: { ...process.env, PART: String(i), PARTS: String(parts) } });
          c.on('message', (m) => list.push(...(m as Line[])));
          c.on('exit', (code) => (code ? fail(new Error(`part ${i} failed`)) : done()));
        }),
    ),
  );
  const mean = (l: Line[], f: (q: Line) => number) => l.reduce((s, q) => s + f(q), 0) / Math.max(1, l.length),
    wrong: string[] = [];
  console.log('        story alone          with everything\n        best8  first  last   best8  first  last');
  for (const id of WHOLE.filter((q) => q.startsWith('c'))) {
    const cell = (all: boolean) => {
      const l = list.filter((q) => q.id === id && q.all === all),
        n = mean(l, (q) => q.best),
        want = PLAN[id]?.[all ? 'all' : 'story'];
      if (want && !(l.length && n >= want[0] && n <= want[1]))
        wrong.push(`${id} ${all ? 'with everything' : 'story alone'}: ${n.toFixed(1)}, and the plan says ${want.join(' to ')}`);
      return [n, mean(l, (q) => q.top), mean(l, (q) => q.new)].map((q) => q.toFixed(1).padStart(5)).join('  ');
    };
    console.log(id.padEnd(6), cell(false), ' ', cell(true), PLAN[id] ? ' *' : '');
  }
  for (const id of WHOLE.filter((q) => q.startsWith('c') && PACE[q])) {
    const has = mean(
        list.filter((q) => q.id === id && !q.all),
        (q) => q.might,
      ),
      off = PACE[id]![0] - has;
    console.log(`${id.padEnd(6)} might with the story alone ${has.toFixed(1)}, foes keep up from ${PACE[id]![0]} (${off > 0 ? '+' : ''}${off.toFixed(1)})`);
    if (off < DRIFT[0] || off > DRIFT[1])
      wrong.push(`${id}: the table in src/rules/pace.ts is ${off.toFixed(1)} away from a company that plays only the story`);
  }
  if (wrong.length) {
    console.log(wrong.join('\n'));
    process.exit(1);
  }
}
