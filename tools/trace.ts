/** One battle on paper, move by move: `npx tsx tools/trace.ts b1 [seed] [kind]` (the company is the one that arrives there) */
import '../e2e/story.ts';
process.env.GO = '1';
import { reunited } from '../src/game/save.ts';
import { battle, choose, KIND, life, trace } from './person.ts';
const [id = 'b0', seed = '1', kind = 'careful'] = process.argv.slice(2),
  w = KIND[kind]!;
life(w, {
  sides: false,
  casual: true,
  seed: Number(seed),
  until: id,
  each: (g, at) => {
    if (at !== id) return;
    const c = structuredClone({ ...g, log: [] });
    console.log(
      c.co.units
        .map((u) => `${u.id} ${u.cls} ${u.level} hp${u.stats.hp} pow${u.stats.pow} def${u.stats.def} spd${u.stats.spd} [${u.items.map((i) => i.id)}]`)
        .join('\n'),
    );
    trace(true);
    const r = battle(id, reunited(c, id), w, Number(seed) * 911, { picked: choose(c, w, id), lost: c.lost });
    trace(false);
    console.log(r.won ? 'won' : `lost (${r.why})`, 'turn', r.turns, 'down', r.fallen.map((f) => `${f.id} T${f.turn} by ${f.by}`).join(', '));
    process.exit(0);
  },
});
