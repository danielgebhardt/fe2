import { describe, expect, it } from 'vitest';
import { DIP, dip } from '../src/game/signs.ts';

const at = (x: number, y: number, hidden = false) => ({ x, y, hidden });
describe('signs over heads', () => {
  const me = at(5, 5);
  it('come down onto their own head when somebody stands right behind', () => expect(dip(me, [me, at(5, 4)])).toBe(DIP));
  it('stay up for everybody else, near and far', () => {
    for (let x = 0; x < 11; x++) for (let y = 0; y < 11; y++) if (x !== 5 || y !== 4) expect(dip(me, [me, at(x, y)]), `${x},${y}`).toBe(0);
  });
  it('stay up when whoever is behind has gone home or is in the dark', () => expect(dip(me, [me, at(5, 4, true)])).toBe(0));
  it('come down little by little while somebody walks past', () => {
    let was = 0;
    for (let x = 4; x <= 5; x += 0.02) {
      const n = dip(me, [me, at(x, 4)]);
      expect(n - was).toBeGreaterThanOrEqual(0);
      expect(n - was).toBeLessThanOrEqual(1);
      was = n;
    }
    expect(was).toBe(DIP);
  });
});
