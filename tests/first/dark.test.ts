/** Battles in the dark, levers, rising water and what the lead has come to read. */
import { describe, expect, it } from 'vitest';
import { begin, byId, canDrink, dist, drink, item, key, reach, terrain, verdict } from '../../src/rules/battle.ts';
import { think } from '../../src/rules/ai.ts';
import { gloomed, lamplit, lights, unseen } from '../../src/rules/dark.ts';
import { coming, pull, shift, turns } from '../../src/rules/ground.ts';
import { arrivals, carried, expected, hero, start, type Company } from '../../src/rules/setup.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
const co = (): Company => ({ units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  tomb = () => start('c10', co(), null, 1),
  go = (b: ReturnType<typeof tomb>, x: number, y: number) => Object.assign(byId(b, 'tamsin')!, { x, y });
describe('the dark', () => {
  it('is only where a battle says so', () => {
    expect(lights(start('c9', co(), null, 1))).toBeNull();
    expect(unseen(start('c9', co(), null, 1)).size).toBe(0);
  });
  it('hides foes who are far off, and not whoever stands by a fire', () => {
    const b = tomb(),
      hid = unseen(b);
    expect(hid.has(b.units.find((u) => u.cls === 'cleric' && u.side === 'enemy')!.id)).toBe(true);
    expect(hid.has('kerr')).toBe(false);
    for (const u of b.units) if (u.side === 'player') expect(hid.has(u.id)).toBe(false);
  });
  it('gives way to a torch, and a torch helps only there', () => {
    const b = tomb(),
      t = byId(b, 'tamsin')!,
      n = lights(b)!.size,
      c = t.items.find((q) => q.id === 'torch')!;
    expect(c, 'she carries one').toBeTruthy();
    expect(canDrink(t, item(c), start('c9', co(), null, 1))).toBe(false);
    expect(canDrink(t, item(c), b)).toBe(true);
    drink(b, t, c);
    expect(lights(b)!.size).toBeGreaterThan(n);
    expect(canDrink(t, item(c), b)).toBe(false);
  });
  it('is where the provost strikes, never in the light, never through a wall, and never the last of anybody', () => {
    const b = tomb(),
      at = gloomed(b)!,
      k = byId(b, 'kerr')!,
      lit = lamplit(b);
    for (const q of at) expect(lit.has(q)).toBe(false);
    expect(at.has(key(b, 9, 14)), 'behind the wall').toBe(false);
    const [q] = [...at].filter((z) => terrain(b, z % 20, (z / 20) | 0).cost.foot < 9),
      t = go(b, q! % 20, (q! / 20) | 0);
    expect(dist(t, k)).toBeLessThanOrEqual(BATTLES.c10!.gloom!.range);
    t.hp = 9;
    begin(b, 'enemy');
    expect(t.hp).toBe(3);
    begin(b, 'enemy');
    expect(t.hp).toBe(1);
    k.hp = 0;
    expect(gloomed(b)).toBeNull();
  });
  it('lets an ally be heard who has been hurt', () => {
    const b = start('s6', co(), null, 1),
      y = byId(b, 'ysmay')!;
    expect(unseen(b).has('ysmay')).toBe(true);
    y.hp--;
    expect(unseen(b).has('ysmay')).toBe(false);
  });
  it('keeps the witch hidden from all who only stand about, until those who know the way are there', () => {
    const { id, until } = BATTLES.s6!.hidden!,
      b = start('s6', co(), null, 1),
      y = byId(b, id)!,
      t = byId(b, 'tamsin')!,
      f = byId(b, 'tranter')!;
    b.units = [y, t, f];
    expect(until).toBe(Math.max(...BATTLES.s6!.waves!.map((w) => w.turn)));
    // he stands right beside her, and Tamsin is as far away as he can see
    Object.assign(f, { x: y.x, y: y.y + 1 });
    Object.assign(t, { x: f.x - f.sight!, y: f.y });
    for (let n = 1; n <= until; n++) {
      b.turn = n;
      const o = think(b, f);
      if (n < until) {
        expect(o.act.kind, `turn ${n}`).toBe('wait');
        expect(dist({ x: o.path.at(-1)![0], y: o.path.at(-1)![1] }, t), `turn ${n}`).toBeLessThan(dist(f, t));
      } else expect(o.act, `turn ${n}`).toMatchObject({ kind: 'attack', target: id });
    }
    // whoever is sent for her finds her at any time
    b.turn = 1;
    expect(think(b, { ...f, ai: 'seek', to: [y.x, y.y] }).act).toMatchObject({ kind: 'attack', target: id });
  });
});
describe('the wheels', () => {
  const way = (b: ReturnType<typeof tomb>, x: number, y: number) => {
    const t = byId(b, 'tamsin')!;
    return reach({ ...b, units: [t] }, t, { steps: 98, ignore: true }).all.has(key(b, x, y));
  };
  it('turn the water from one gallery into the other, and back', () => {
    const b = tomb();
    expect([way(b, 1, 10), way(b, 17, 12)]).toEqual([false, true]);
    expect(turns(b, 9, 16).length).toBeGreaterThan(20);
    pull(b, 9, 16);
    expect([way(b, 1, 10), way(b, 17, 12)]).toEqual([true, false]);
    expect(b.rows[16]![9]).toBe('y');
    pull(b, 15, 10);
    expect(b.rows).toEqual(tomb().rows.map((r, y) => (y === 16 ? r.replace('Y', 'y') : y === 10 ? r.replace('Y', 'y') : r)));
  });
  it('wash whoever stands there ashore', () => {
    const b = tomb(),
      t = go(b, 17, 12);
    pull(b, 9, 16);
    expect(terrain(b, t.x, t.y).cost.foot).toBeLessThan(9);
  });
});
describe('reading the wall', () => {
  it('the water rises afterwards, is shown a turn ahead, and never shuts anybody in', () => {
    const b = tomb();
    expect(coming(b)).toEqual([]);
    b.turn = 8;
    go(b, 9, 1);
    b.read = 8;
    expect(verdict(b)).toBeUndefined();
    let dry = b.rows.join('').split('i').length;
    for (let n = 1; n < 8; n++) {
      const soon = coming(b);
      b.turn++;
      const { tiles } = shift(b);
      expect(tiles.map((q) => q.join()).sort()).toEqual(soon.map((q) => q.join()).sort());
      const now = b.rows.join('').split('i').length;
      expect(now).toBeLessThanOrEqual(dry);
      dry = now;
      for (const u of b.units.filter((q) => q.hp > 0 && q.side === 'player'))
        expect(reach({ ...b, units: [u] }, u, { steps: 98 }).all.has(key(b, 16, 7)), `${u.id} on turn ${b.turn} at ${u.x},${u.y}`).toBe(true);
    }
    b.flags.escaped = true;
    expect(verdict(b)).toBe('won');
  });
  it('calls others down the stair, two one turn later and two more after three, whenever it is', () => {
    // (and for a company that is two steps ahead of the story two more each time, and two more in between, so that the way out isn't empty)
    for (const [ahead, come] of [
      [undefined, [2, 0, 2, 0]],
      [2, [4, 2, 4, 0]],
    ] as const) {
      const b = Object.assign(tomb(), { ahead });
      for (b.turn = 1; b.turn < 20; b.turn++) expect(arrivals(b, 'enemy').length).toBe(0);
      b.read = b.turn;
      for (const n of come) {
        b.turn++;
        expect(expected(b).length).toBe(n);
        const all = arrivals(b, 'enemy');
        expect(all.flatMap((a) => a.units).length).toBe(n);
        // nothing is told about people who don't come
        expect(all.every((a) => a.units.length > 0)).toBe(true);
      }
    }
  });
  it('nobody has more than five things in their hands, whatever the battle gives out', () => {
    const c = co();
    c.units.find((u) => u.id === 'edda')!.items = Array.from({ length: 5 }, () => carried('ironbow'));
    expect(start('c10', c, null, 1).units.find((u) => u.id === 'edda')!.items.length).toBe(5);
  });
});
