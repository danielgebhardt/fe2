/** The number on the screen ("What can hit me here?") against what the foes then do, in whole battles. */
import { expect } from 'vitest';
import { byId } from '../src/rules/battle.ts';
import { foreseen, type Foreseen } from '../src/rules/foresee.ts';
import type { Company } from '../src/rules/setup.ts';
import { play } from './sim.ts';

/** plays a battle and looks at every blow of the foes; answers how many there were, how many of them were critical hits, and how often somebody lost all that was said */
export function foretold(id: string, co: Company, seed: number, max = 25) {
  let said = new Map<string, Foreseen>(),
    took = new Map<string, { plain: number; all: number }>(),
    blows = 0,
    full = 0,
    lucky = 0;
  play(id, co, seed, max, {
    eve(b) {
      said = new Map(b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy).map((u) => [u.id, foreseen(b, u.id)]));
      took = new Map();
    },
    hit(b, f) {
      const at = `${id} seed ${seed} turn ${b.turn}: ${f.a} strikes ${f.d}`,
        s = said.get(f.d);
      if (!s || byId(b, f.a)!.side !== 'enemy') return;
      blows++;
      expect(s.who, at).toContain(f.a);
      // every blow counts twice: as if it had been an ordinary one, against the number at the top, and as it was, against the one with critical hits
      const theirs = f.blows.filter((q) => q.by === 'a'),
        n = took.get(f.d) ?? { plain: 0, all: 0 };
      for (const q of theirs) {
        n.plain += q.crit ? q.dmg / 3 : q.dmg;
        n.all += q.dmg;
        if (q.crit) {
          lucky++;
          // (three times nothing is nothing, and nothing is said about it)
          if (q.dmg) expect(s.crit, at).toBe(true);
        }
      }
      took.set(f.d, n);
      expect(n.plain, at).toBeLessThanOrEqual(s.n);
      expect(n.all, at).toBeLessThanOrEqual(s.top);
      if (n.plain === s.n && n.plain > 0) full++;
    },
  });
  return { blows, full, lucky };
}
