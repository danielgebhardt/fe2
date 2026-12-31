/**
 * Whether a Classic game can get stuck: `npx tsx tools/classic.ts [games] [until]`. Whole games are played on paper with every loss accepted, by a careful and a plain player, with and without side battles.
 * Whoever loses people arrives with fewer and fewer of them, and no battle may become one that can't be won any more. Fails as soon as one can't be won in 38 tries. `measure.ts` doesn't show this, since nobody is lost there.
 */
import { first } from '../e2e/story.ts';
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { byBattle } from '../src/story/route.ts';
import { KIND, life, WHOLE } from './person.ts';

const games = Number(process.argv[2] ?? 24),
  until = process.argv[3] ?? WHOLE.filter((id) => (first ? id.startsWith('c') : !byBattle(id).side)).at(-1)!;
type Line = { who: string; stuck?: string; left: number; low: number; /** battles at the side that couldn't be won */ hard: string[] };
if (process.send) {
  const part = Number(process.env.PART),
    parts = Number(process.env.PARTS),
    out: Line[] = [];
  let n = 0;
  for (const kind of ['careful', 'plain'])
    for (const sides of [true, false])
      for (let seed = 1; seed <= games; seed++) {
        if (n++ % parts !== part) continue;
        let low = 99;
        const g = life(KIND[kind]!, { sides, casual: false, seed, until, each: (q) => (low = Math.min(low, q.co.units.length)) }),
          end = g.log.at(-1)!;
        out.push({
          who: `${kind}, ${sides ? 'with side battles' : 'story alone'}, game ${seed}`,
          stuck: end.dead ? end.id : undefined,
          left: g.co.units.length,
          low,
          hard: g.log.filter((q) => q.dead && q !== end).map((q) => q.id),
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
  const stuck = list.filter((q) => q.stuck),
    small = list.filter((q) => q.left <= 6).length;
  for (const q of list) if (q.hard.length) console.log(`${q.who}: gives up on ${q.hard.join(', ')} at the side`);
  for (const q of stuck) console.log(`${q.who}: ${q.stuck} can't be won any more, with ${q.left} people left`);
  console.log(`${list.length} Classic games up to ${until}, ${small} of them ended with six people or fewer, ${stuck.length} stuck`);
  // (without small companies nothing has been tried)
  if (stuck.length || small < list.length / 10 || list.length !== games * 4) process.exit(1);
}
