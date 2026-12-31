/** The number on the screen ("What can hit me here?") against what the foes then do, in whole battles. */
import { expect } from 'vitest';
import { byId } from '../src/rules/battle.ts';
import { foreseen, type Foreseen } from '../src/rules/foresee.ts';
import type { Company } from '../src/rules/setup.ts';
import { play } from './sim.ts';

/** plays a battle and looks at every blow of the foes; answers how many there were, and how often somebody lost all that was said */
export function foretold(id: string, co: Company, seed: number, max = 25) {
  let said = new Map<string, Foreseen>(),
    took = new Map<string, number>(),
    lucky = false,
    blows = 0,
    full = 0;
  play(id, co, seed, max, {
    eve(b) {
      said = new Map(b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy).map((u) => [u.id, foreseen(b, u.id)]));
      took = new Map();
      lucky = false;
    },
    hit(b, f) {
      const at = `${id} seed ${seed} turn ${b.turn}: ${f.a} strikes ${f.d}`,
        s = said.get(f.d);
      if (!s || byId(b, f.a)!.side !== 'enemy') return;
      blows++;
      expect(s.who, at).toContain(f.a);
      const theirs = f.blows.filter((q) => q.by === 'a');
      if (theirs.some((q) => q.crit)) {
        lucky = true;
        expect(s.crit, at).toBe(true);
      }
      const n = (took.get(f.d) ?? 0) + theirs.reduce((m, q) => m + q.dmg, 0);
      took.set(f.d, n);
      if (!lucky) {
        expect(n, at).toBeLessThanOrEqual(s.n);
        if (n === s.n && n > 0) full++;
      }
    },
  });
  return { blows, full };
}
