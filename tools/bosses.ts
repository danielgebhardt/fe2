/**
 * How long leaders last: a company like the owner's (`tests/first/real/c10.json`) is played on to the end on paper, with everything there is on the side, and every
 * battle from chapter 13 on is fought a few times with it: `npx tsx tools/bosses.ts [games] [fights] [--without]` (without the notches of `story/leaders.ts`).
 * For every leader: turns from the first blow to the last, how many fell in the turn they were first hit, and how many to one person alone.
 * `SEE=1` = who struck whom when. SPOILERS: names.
 */
import '../e2e/story.ts';
import { fork } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mayFight } from '../src/game/between.ts';
import { repair, reunited } from '../src/game/save.ts';
import { BATTLES } from '../src/story/battles.ts';
import { after, battle, before, camp, choose, KIND, way, type Life } from './person.ts';

type Fell = { battle: string; id: string; turns: number; blows: number; alone: boolean };
type Done = { won: number; all: number; down: number; fell: Fell[]; lost?: string };
const [games, fights] = process.argv
    .slice(2)
    .filter((a) => !a.startsWith('--'))
    .map(Number),
  without = process.argv.includes('--without');
if (process.send) {
  const seed = Number(process.env.SEED),
    out: Done = { won: 0, all: 0, down: 0, fell: [] },
    g = {
      ...repair(JSON.parse(readFileSync(new URL('../tests/first/real/c10.json', import.meta.url), 'utf8')), 1)!,
      log: [],
      bought: {},
      spent: 0,
      earned: 0,
      promoted: {},
    } as Life,
    w = { ...KIND.careful!, crest: 20 };
  g.co.even = undefined;
  if (without) for (const d of Object.values(BATTLES)) for (const f of Object.values(d.foes)) delete f.notches;
  for (const id of way({ sides: true, tower: true })) {
    if (g.done.includes(id) || !mayFight(g, id)) continue;
    camp(g, w, id);
    before(g, id);
    const seen = g.done.includes('c12') && Object.values(BATTLES[id]!.foes).some((f) => f.boss);
    let ok = false;
    for (let n = 0; n < 20 && (!ok || (seen && n < fights!)); n++) {
      const r = battle(id, reunited(structuredClone(g), id), w, seed * 7919 + n * 104729 + id.charCodeAt(1) * 1013 + id.length, {
        picked: choose(g, w, id),
        lost: g.lost,
      });
      if (seen && n < fights!) {
        out.all++;
        out.won += +r.won;
        out.down += r.fallen.length;
        for (const k of new Set(r.bosses.map((q) => q.id))) {
          const l = r.bosses.filter((q) => q.id === k);
          if (process.env.SEE) console.log(id, k, l.map((q) => `${q.turn}:${q.by} ${q.from}>${q.to}`).join('  '));
          if (l.at(-1)!.to <= 0) out.fell.push({ battle: id, id: k, turns: l.at(-1)!.turn - l[0]!.turn + 1, blows: l.length, alone: l.length === 1 });
        }
      }
      if (!ok && r.won && (n >= 6 || !r.fallen.length)) {
        after(g, id, r);
        ok = true;
      }
    }
    if (!ok && id.startsWith('c')) {
      out.lost = id;
      break;
    }
  }
  process.send(out);
  process.disconnect!();
} else {
  const all = await Promise.all(
    Array.from(
      { length: games || 4 },
      (_, i) =>
        new Promise<Done>((r) =>
          fork(fileURLToPath(import.meta.url), [String(games || 4), String(fights || 3), ...(without ? ['--without'] : [])], {
            env: { ...process.env, SEED: String(i + 1) },
          }).on('message', (m) => r(m as Done)),
        ),
    ),
  );
  const fell = all.flatMap((d) => d.fell),
    mean = (l: number[]) => (l.reduce((s, n) => s + n, 0) / Math.max(1, l.length)).toFixed(1),
    share = (l: boolean[]) => `${Math.round((100 * l.filter(Boolean).length) / Math.max(1, l.length))}%`.padStart(4),
    line = (name: string, l: Fell[]) =>
      console.log(
        name.padEnd(18),
        `turns ${mean(l.map((q) => q.turns))}  in one turn ${share(l.map((q) => q.turns === 1))}  to one alone ${share(l.map((q) => q.alone))}  fights ${mean(l.map((q) => q.blows))}`,
      );
  for (const k of new Set(fell.map((q) => `${q.battle} ${q.id}`)))
    line(
      k,
      fell.filter((q) => `${q.battle} ${q.id}` === k),
    );
  line('all', fell);
  const n = all.reduce((s, d) => s + d.all, 0);
  console.log(
    `won ${Math.round((100 * all.reduce((s, d) => s + d.won, 0)) / n)}% of ${n}, ${(all.reduce((s, d) => s + d.down, 0) / n).toFixed(2)} down a battle`,
  );
  for (const d of all) if (d.lost) console.log('stuck in', d.lost);
}
