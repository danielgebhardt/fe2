/** What the screen says can hit somebody is never less than what does, in every battle. */
import { afterAll, describe, expect, it } from 'vitest';
import { forecast, RAGE, weapons } from '../src/rules/battle.ts';
import { foreseen } from '../src/rules/foresee.ts';
import { reunited, repair } from '../src/game/save.ts';
import { WHOLE } from '../src/story/route.ts';
import { foretold } from './foretold.ts';
import { field, forget } from './field.ts';
import { party } from './parties.ts';

afterAll(forget);
const PLAIN = Array(8).fill('.'.repeat(10));
describe('What can hit me here?', () => {
  it('names everybody who then strikes, and never less than they take', { timeout: 120_000 }, () => {
    let blows = 0,
      full = 0;
    for (const id of WHOLE)
      for (const [i, kind] of ['plain', 'half'].entries()) {
        const g = repair(JSON.parse(JSON.stringify(party(id, kind))), 1)!,
          r = foretold(id, reunited(g, id), i + 1);
        blows += r.blows;
        full += r.full;
      }
    expect(blows).toBeGreaterThan(30);
    expect(full).toBeGreaterThan(5);
  });
  it('knows how strong somebody will be who is left of two friends', () => {
    const f = field(PLAIN, { a: { at: [2, 2] } }, { p: { at: [2, 4], ai: 'charge' }, q: { at: [9, 7], ai: 'hold' } }, { twins: ['p', 'q'] }),
      before = foreseen(f.b, 'a').n;
    f.u('q').hp = 0;
    expect(foreseen(f.b, 'a').n).toBeGreaterThanOrEqual(before + RAGE.pow);
    // and asking changes nothing
    expect([f.u('p').rage, f.b.phase]).toEqual([undefined, 'player']);
  });
  it('counts a pair of weapons side by side and alone where standing together halves a blow', () => {
    const f = field(
      PLAIN,
      { a: { at: [2, 2] } },
      {
        p: { at: [2, 4], ai: 'charge', cls: 'soldier', items: ['nearside'] },
        q: { at: [3, 4], ai: 'charge', cls: 'soldier', items: ['offside'] },
      },
    );
    const together = foreseen(f.b, 'a').n;
    f.b.rule = 'apart';
    const [p, a] = [f.u('p'), f.u('a')],
      alone = forecast({ ...f.b, units: [p, a] }, p, weapons(p)[0]!, a, 2, 3).a;
    expect(foreseen(f.b, 'a').n).toBe(2 * alone.dmg * alone.times);
    expect(together).toBeGreaterThan(2 * alone.dmg * alone.times);
  });
  it('says who could come, leaves out whoever the player can’t see, and says when a critical hit is possible', () => {
    const f = field(PLAIN, { a: { at: [2, 2] } }, { p: { at: [2, 4], ai: 'charge' }, q: { at: [9, 7], ai: 'hold' }, r: { at: [2, 5], ai: 'charge' } });
    expect(foreseen(f.b, 'a').who).toEqual(['p', 'r']);
    expect(foreseen(f.b, 'a', (u) => u.id !== 'r').who).toEqual(['p']);
    f.u('r').stats.skl = 0;
    f.u('p').stats.skl = 0;
    f.u('a').stats.lck = 20;
    expect(foreseen(f.b, 'a').crit).toBe(false);
    f.u('p').stats.skl = 60;
    expect(foreseen(f.b, 'a').crit).toBe(true);
  });
});
