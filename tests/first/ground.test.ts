import { describe, expect, it } from 'vitest';
import { slowness } from '../../src/ui/cards.ts';
import { TERRAIN } from '../../src/rules/data.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { hero, start, type Company } from '../../src/rules/setup.ts';
import { key, reach } from '../../src/rules/battle.ts';

describe('slow ground', () => {
  it('says how much movement it takes', () => {
    expect(slowness(TERRAIN['.']!)).toBe('');
    expect(slowness(TERRAIN['~']!)).toBe('');
    expect(slowness(TERRAIN.w!)).toBe('Movement 2 on foot, 3 in armor or on a horse');
    expect(slowness(TERRAIN['^']!)).toBe('Movement 4 on foot. Nobody can cross in armor or on a horse');
    for (const t of Object.values(TERRAIN)) expect(slowness(t)).not.toMatch(/99|undefined|null/);
  });
  it('lets everybody step onto a ford from beside it, and walkers cross in two turns', () => {
    const co: Company = { units: ['tamsin', 'hob', 'corbin', 'edda', 'linnet', 'finch'].map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true };
    for (const h of co.units) {
      const b = start('c2', co, null),
        u = b.units.find((q) => q.id === h.id);
      if (!u) continue;
      b.units = [u];
      u.x = 12;
      u.y = 11;
      expect(BATTLES.c2!.rows[10]![12]).toBe('w');
      expect(reach(b, u).stop.has(key(b, 12, 10)), h.id).toBe(true);
      if (h.id === 'hob') continue;
      expect(reach(b, u).stop.has(key(b, 12, 9)), h.id).toBe(true);
      u.y = 9;
      expect(reach(b, u).stop.has(key(b, 12, 7)), h.id).toBe(true);
    }
  });
});
