import { describe, expect, it } from 'vitest';
import { BATTLES } from '../../src/story/battles.ts';
import { ITEMS, TERRAIN } from '../../src/rules/data.ts';
import { hero, start, type Company } from '../../src/rules/setup.ts';
import { CAST } from '../../src/story/cast.ts';
import { canUse, cls, isWeapon, item, key, reach, terrain, weapons } from '../../src/rules/battle.ts';
import { think } from '../../src/rules/ai.ts';

export const everyone = (): Company => ({ units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false });
describe('maps', () => {
  for (const d of Object.values(BATTLES))
    it(`${d.id} ${d.name}`, () => {
      const w = d.rows[0]!.length;
      d.rows.forEach((r, y) => expect(r.length, `row ${y} ${r}`).toBe(w));
      d.marks.forEach((r, y) => expect(r.length, `marks ${y}`).toBe(w));
      expect(d.marks.length).toBe(d.rows.length);
      for (const r of d.rows) for (const c of r) expect(TERRAIN[c], c).toBeTruthy();
      const b = start(d.id, everyone(), null),
        lead = b.units.find((u) => u.lead)!;
      for (const u of b.units) {
        expect(terrain(b, u.x, u.y).cost[cls(u).type], `${u.name} at ${u.x},${u.y} on ${d.rows[u.y]![u.x]}`).toBeLessThan(9);
        for (const c of u.items) if (isWeapon(item(c)) && !c.drop) expect(canUse(u, item(c)), `${u.name} ${c.id}`).toBe(true);
        think(b, u);
      }
      for (const u of b.units) if (u.side === 'enemy' && !['heal', 'none', 'flee'].includes(u.ai ?? '')) expect(weapons(u).length, u.name).toBeGreaterThan(0);
      // open every door: the leader must be able to get to everything
      // (and planks that lie now here, now there, lead on to the next ones)
      const lie = (r: string, y: number) => (d.flow?.kind === 'planks' ? [...r].map((c, x) => (c === '~' ? d.flow!.rows[y]![x]! : c)).join('') : r),
        open = { ...b, rows: b.rows.map((r, y) => lie(r, y).replaceAll('D', 'i').replaceAll('G', 'O')), units: [lead] },
        r = reach(open, { ...lead }, { steps: 98 }).all,
        get = (at: string) => {
          const [x, y] = at.split(',').map(Number) as [number, number];
          expect(r.has(key(b, x, y)), `${at} out of reach`).toBe(true);
          return d.rows[y]![x]!;
        };
      if ('x' in d.goal) get(`${d.goal.x},${d.goal.y}`);
      for (const k of Object.keys(d.houses ?? {})) expect('HQ').toContain(get(k));
      for (const k of Object.keys(d.villages ?? {})) expect(get(k)).toBe('V');
      for (const k of Object.keys(d.chests ?? {})) expect(get(k)).toBe('X');
      for (const k of Object.keys(d.shops ?? {})) expect('ao').toContain(get(k));
      d.rows.forEach((row, y) =>
        [...row].forEach((c, x) => {
          const k = `${x},${y}`;
          if (c === 'H') expect(d.houses?.[k], `house ${k}`).toBeTruthy();
          if (c === 'V') expect(d.villages?.[k], `village ${k}`).toBeTruthy();
          if (c === 'X') expect(d.chests?.[k], `chest ${k}`).toBeTruthy();
        }),
      );
      for (const id of [
        ...Object.values(d.chests ?? {}),
        ...Object.values(d.shops ?? {}).flat(),
        ...Object.values(d.houses ?? {}).map((h) => h.item),
        ...Object.values(d.villages ?? {}).map((h) => h.item),
      ])
        if (id) expect(ITEMS[id], id).toBeTruthy();
      for (const x of d.waves ?? []) for (const [k] of x.who) expect(x.side === 'player' ? CAST[k] : d.foes[k], k).toBeTruthy();
    });
  it('every ford and every bridge over a river leads to somewhere on both sides', () => {
    let n = 0;
    for (const d of Object.values(BATTLES))
      for (const rows of [d.rows, [...d.rows[0]!].map((_, x) => d.rows.map((r) => r[x]).join(''))]) {
        const at = (x: number, y: number) => rows[y]?.[x],
          way = (x: number, y: number) => 'w|'.includes(at(x, y) ?? ' '),
          /** water to the left and to the right of it */
          over = (x: number, y: number) =>
            [-1, 1].every((q) => {
              let i = x + q;
              while (way(i, y)) i += q;
              return '~' === (at(i, y) ?? '~');
            });
        for (let x = 0; x < rows[0]!.length; x++)
          for (let y = 0; y < rows.length; y++) {
            if (!way(x, y) || way(x, y - 1)) continue;
            let e = y;
            while (way(x, e + 1)) e++;
            if (!Array.from({ length: e - y + 1 }, (_, i) => over(x, y + i)).every(Boolean)) continue;
            n++;
            for (const k of [y - 1, e + 1]) if (at(x, k)) expect(TERRAIN[at(x, k)!]!.cost.foot, `${d.id}: the crossing at ${x},${y}`).toBeLessThan(90);
          }
      }
    expect(n).toBeGreaterThan(10);
  });
});
