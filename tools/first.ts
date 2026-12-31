/** Who can be reached in the first enemy turn if nobody but them moves up: every hero on every starting tile (`npx tsx tools/first.ts`). Nobody who is easily hurt may be in danger before the player has moved. */
import '../e2e/story.ts';
import { BATTLES } from '../src/story/battles.ts';
import { start } from '../src/rules/setup.ts';
import { menace, peril } from '../src/rules/ai.ts';
import { arrive } from './arrive.ts';
import { choose, KIND } from './person.ts';
for (const id of Object.keys(BATTLES)) {
  const g = arrive(id, !/^[pc]/.test(id), 1),
    b = start(id, g.co, choose(g, KIND.plain!, id), 1),
    out: string[] = [];
  const foes = b.units.filter((f) => f.side === 'enemy').map((u) => menace(b, u));
  for (const u of b.units.filter((q) => q.side === 'player')) {
    const { n, by } = peril(b, foes, u);
    if (by) out.push(`${n >= u.hp ? '!! ' : ''}${u.id} ${n}/${u.hp} by ${by}`);
  }
  console.log(id, out.length ? out.join(', ') : 'nobody');
}
