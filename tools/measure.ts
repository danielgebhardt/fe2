/**
 * How hard every battle is for a company that shops, promotes and wears its weapons down: `npx tsx tools/measure.ts [ids|all] [games] [fights]`
 * Whole games are played on paper (`person.ts`) by a careful, a plain and a careless player, half of them with the side battles; each battle is then fought several times more by the company that has arrived there.
 * Columns: won, turns, how many fall, falls on turn 1, health of the company at its worst, turns in which nobody struck, turns after the last blow the company took.
 * A number can be off by 5 to 8 points. ONLY=story|sides asks for one kind of game, SEE=1 also says who falls to whom, KINDS=careful,planner asks for some of the players, CREST=20 keeps everybody from being promoted before that level.
 */
import '../e2e/story.ts';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { byBattle } from '../src/story/route.ts';
import { reunited } from '../src/game/save.ts';
import { battle, choose, KIND, life, way } from './person.ts';

type Line = { id: string; kind: string; won: boolean; turns: number; fell: number; first: number; low: number; quiet: number; tail: number; who: string[] };
const [want = 'all', games = '12', fights = '3'] = process.argv.slice(2),
  KINDS = process.env.KINDS?.split(',') ?? ['careful', 'plain', 'careless'],
  ids = way({ sides: true, tower: true }).filter((id) => want === 'all' || want.split(',').includes(id));

if (process.send) {
  const part = Number(process.env.PART),
    parts = Number(process.env.PARTS);
  let n = 0;
  for (const kind of KINDS)
    for (let seed = 1; seed <= Number(games); seed++) {
      if (n++ % parts !== part) continue;
      const w = { ...KIND[kind]!, ...(process.env.CREST && { crest: Number(process.env.CREST) }) },
        sides = process.env.ONLY ? process.env.ONLY === 'sides' : seed % 2 === 0 || ids.every((id) => byBattle(id).side),
        out: Line[] = [];
      life(w, {
        sides,
        casual: true,
        seed,
        tower: ids.some((id) => byBattle(id).floors),
        until: ids.at(-1),
        each: (g, id) => {
          if (!ids.includes(id)) return;
          for (let i = 0; i < Number(fights); i++) {
            const c = structuredClone({ ...g, log: [] }),
              r = battle(id, reunited(c, id), w, (seed * 911 + i * 7919 + id.charCodeAt(0) * 53 + id.charCodeAt(1) * 1013) >>> 0, {
                picked: choose(c, w, id),
                lost: c.lost,
              });
            out.push({
              id,
              kind,
              won: r.won,
              turns: r.turns,
              fell: r.fallen.length,
              first: r.fallen.filter((f) => f.first).length,
              low: r.avg,
              quiet: r.quiet,
              tail: r.tail,
              who: r.fallen.map((f) => `${f.id} by ${f.by.replace(/\d+$/, '')} (${f.wpn})`),
            });
          }
        },
      });
      process.send!(out);
    }
  process.disconnect!();
} else {
  const parts = Math.min(availableParallelism(), 4),
    all: Line[] = [];
  await Promise.all(
    Array.from(
      { length: parts },
      (_, i) =>
        new Promise<void>((done, fail) => {
          const c = fork(process.argv[1]!, process.argv.slice(2), { env: { ...process.env, PART: String(i), PARTS: String(parts) } });
          c.on('message', (m) => all.push(...(m as Line[])));
          c.on('exit', (code) => (code ? fail(new Error(`part ${i} failed`)) : done()));
        }),
    ),
  );
  const mean = (l: Line[], f: (q: Line) => number) => l.reduce((s, q) => s + f(q), 0) / Math.max(1, l.length);
  console.log('id   kind      won  turns  fell  first  low   quiet  tail');
  for (const id of ids) {
    for (const kind of KINDS) {
      const l = all.filter((q) => q.id === id && q.kind === kind);
      if (l.length)
        console.log(
          id.padEnd(4),
          kind.padEnd(9),
          `${(100 * mean(l, (q) => Number(q.won))).toFixed(0)}%`.padEnd(5),
          mean(l, (q) => q.turns)
            .toFixed(1)
            .padEnd(6),
          mean(l, (q) => q.fell)
            .toFixed(1)
            .padEnd(5),
          mean(l, (q) => q.first)
            .toFixed(1)
            .padEnd(6),
          mean(l, (q) => q.low)
            .toFixed(2)
            .padEnd(5),
          mean(l, (q) => q.quiet)
            .toFixed(1)
            .padEnd(6),
          mean(l, (q) => q.tail).toFixed(1),
        );
    }
    if (process.env.SEE) {
      const c: Record<string, number> = {};
      for (const q of all) if (q.id === id) for (const w of q.who) c[w] = (c[w] ?? 0) + 1;
      console.log(
        '    ',
        Object.entries(c)
          .sort((p, q) => q[1] - p[1])
          .slice(0, 8)
          .map(([k, v]) => `${k} ${v}`)
          .join(', '),
      );
    }
  }
}
