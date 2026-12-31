/** A turn of the others, played by the rules alone. */
import { inOrder, think } from '../src/rules/ai.ts';
import { again } from '../src/rules/feats.ts';
import { begin, byId, fight } from '../src/rules/battle.ts';
import type { Battle } from '../src/rules/types.ts';

/** plays it and says whether any blow of theirs was a critical hit */
export function foesTurn(b: Battle): boolean {
  let crit = false;
  begin(b, 'enemy');
  for (const u of inOrder(b)) {
    if (u.side !== 'enemy' || u.hp <= 0 || u.done || u.carriedBy) continue;
    do {
      const o = think(b, u);
      [u.x, u.y] = o.path[o.path.length - 1]!;
      if (o.act.kind === 'attack') {
        const f = fight(b, u, o.act.weapon, byId(b, o.act.target)!);
        if (f.blows.some((q) => q.crit && q.by === 'a')) crit = true;
      }
    } while (again(u));
    u.done = true;
  }
  return crit;
}
