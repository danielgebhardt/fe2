/** A company whose weapons have all broken can't win a battle by fighting: it is told so, once, and shown the way to other weapons. */
import { describe, expect, it } from 'vitest';
import { due, noticed, notices } from '../src/game/due.ts';
import { bare, weapons } from '../src/rules/battle.ts';
import { start } from '../src/rules/setup.ts';
import { byBattle, WHOLE } from '../src/story/route.ts';
import { CASES, LOSERS } from './cases.ts';
import { party } from './parties.ts';

describe('nobody has a weapon left', () => {
  for (const id of WHOLE)
    it(id, () => {
      const g = party(id, 'plain'),
        b = start(id, g.co, null, 5, undefined, g.lost),
        ours = b.units.filter((u) => u.side === 'player');
      b.turn = 6;
      expect(bare(b)).toBe(false);
      expect(notices(b)).toBeUndefined();
      const armed = ours.filter((u) => weapons(u).length);
      expect(armed.length).toBeGreaterThan(0);
      const last = armed.at(-1)!,
        kept = last.items;
      for (const u of armed) u.items = u.items.filter((c) => !weapons(u).includes(c));
      last.items = kept;
      // one is enough to go on, but not in the hands of somebody who has been struck down
      expect(bare(b)).toBe(false);
      last.hp = 0;
      expect(bare(b)).toBe(true);
      last.hp = 1;
      last.items = [];
      b.untold = notices(b);
      expect(b.untold).toEqual(['bare:0']);
      expect(due(b)).toContain('bare:0');
      // (the prologue has no map to go back to)
      expect(noticed(b, 'bare:0')).toContain(id === WHOLE[0] ? 'first turn of this battle' : 'back to the map');
      // once is enough, and nothing is said any more when somebody has found one
      b.flags.bare = true;
      expect(notices(b)).toBeUndefined();
      last.items = kept;
      expect(due(b)).not.toContain('bare:0');
    });
});

describe('the battles that are closed and opened at every moment', () => {
  it('are played by companies that can have come that far', () => {
    const first = new Set(WHOLE.filter((id, i) => !WHOLE.slice(0, i).some((q) => byBattle(q).troop === byBattle(id).troop)));
    expect(first).toEqual(new Set(['b0', 'b3']));
    for (const c of CASES) {
      const [id, kind] = c.split(':') as [string, string];
      expect(first.has(id) && LOSERS.includes(kind), c).toBe(false);
    }
  });
  it('and every battle is among them, also with worn weapons', () => {
    for (const id of WHOLE)
      expect(
        CASES.some((c) => c.startsWith(`${id}:`)),
        id,
      ).toBe(true);
    expect(CASES).toContain('b2:worn:6');
  });
});
