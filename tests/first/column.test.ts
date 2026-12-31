import { describe, expect, it } from 'vitest';
import { begin, byId, fight, forecast, perfect, tally, unitAt, weapons, witnessed } from '../../src/rules/battle.ts';
import { asleep, march, struckDown } from '../../src/rules/column.ts';
import { arrivals, expected, hero, start } from '../../src/rules/setup.ts';
import { think, threat } from '../../src/rules/ai.ts';
import type { Company } from '../../src/rules/setup.ts';

const co = (...ids: string[]): Company => ({ units: ['tamsin', 'edda', 'hob', ...ids].map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true }),
  road = () => start('c11', co(), null, 3);
describe('a column that marches in its sleep', () => {
  it('nobody in it strikes, threatens or walks by themselves', () => {
    const b = road(),
      z = b.units.filter(asleep);
    expect(z.length).toBeGreaterThan(20);
    for (const u of z) {
      expect(threat(b, u).size).toBe(0);
      expect(think(b, u)).toMatchObject({ path: [[u.x, u.y]], act: { kind: 'wait' } });
    }
  });
  it('goes west two steps a turn, for as long as anybody likes, and no two stand on one tile', () => {
    const b = road();
    for (b.turn = 1; b.turn < 60; b.turn++) {
      const was = new Map(b.units.filter(asleep).map((u) => [u.id, u.x]));
      begin(b, 'enemy');
      const [a] = arrivals(b, 'enemy');
      for (const w of a!.ways!) if (!w.off) expect(byId(b, w.id)!.x).toBe(was.get(w.id)! - 2);
      const live = b.units.filter((u) => u.hp > 0 && !u.carriedBy);
      expect(new Set(live.map((u) => `${u.x},${u.y}`)).size).toBe(live.length);
      expect(new Set(b.units.map((u) => u.id)).size).toBe(b.units.length);
      expect(b.units.filter(asleep).length).toBeLessThan(40);
    }
  });
  it('is not announced as an attack', () => expect(expected(road())).toEqual([]));
  it('goes around whoever stands in the way, or waits, and nobody is walked over', () => {
    const b = road(),
      hob = byId(b, 'hob')!,
      edda = byId(b, 'edda')!,
      gap = [8, 9, 10, 11, 12, 13].find((x) => !unitAt(b, x, 11) && !unitAt(b, x, 12)) ?? 8;
    for (const y of [11, 12]) b.units = b.units.filter((u) => !(u.x === gap && u.y === y));
    [hob.x, hob.y] = [gap, 11];
    for (let i = 0; i < 4; i++) march(b);
    expect([hob.x, hob.y]).toEqual([gap, 11]);
    expect(b.units.filter(asleep).some((u) => u.x < gap)).toBe(true);
    b.units = b.units.filter((u) => !(u.x <= gap && asleep(u)));
    [edda.x, edda.y] = [gap, 12];
    for (let i = 0; i < 4; i++) march(b);
    expect(b.units.filter(asleep).some((u) => u.x < gap)).toBe(false);
  });
  it('a blow beside them wakes those next to it, a sleeper is hit for certain and teaches nothing, and the count goes up', () => {
    const b = road(),
      hob = byId(b, 'hob')!,
      z = b.units.filter(asleep)[3]!;
    [hob.x, hob.y] = [z.x, z.y - 1];
    z.hp = 1;
    const w = weapons(hob)[0]!,
      f = forecast(b, hob, w, z);
    expect(f.a.hit).toBe(100);
    expect(f.d.can).toBe(false);
    expect(tally(b)).toMatch(/^\d+ still to cross, no sleepers struck down$/);
    const skill = { ...hob.wexp };
    const near = b.units.filter((u) => u !== z && asleep(u) && Math.abs(u.x - z.x) + Math.abs(u.y - z.y) <= 1),
      r = fight(b, hob, w, z);
    expect(r.exp).toEqual([]);
    expect(hob.wexp).toEqual(skill);
    expect(r.roused ?? []).toEqual(expect.arrayContaining(near.map((u) => u.id)));
    for (const u of near) expect(asleep(u)).toBe(false);
    expect(struckDown(b)).toBe(1);
    for (const u of b.units) if (u.side === 'player') u.y = 14;
    expect(tally(b)).toBe('1 sleeper struck down');
    expect(witnessed(b)).toContain('struck:1');
  });
  it('those near their captain are free once he falls', () => {
    const b = road(),
      hob = byId(b, 'hob')!,
      s = byId(b, 'sorrel')!;
    [s.x, s.y] = [10, 10];
    [hob.x, hob.y] = [10, 9];
    s.hp = 1;
    hob.stats.skl = 60;
    const f = fight(b, hob, weapons(hob)[0]!, s);
    expect(f.woke!.length).toBeGreaterThan(4);
    for (const id of f.woke!) expect(byId(b, id)!.carriedBy).toBeTruthy();
  });
  it('unseen to the end is thanked, and seen is not', () => {
    const b = road();
    expect(perfect(b)).toBe(true);
    b.flags.alarm = true;
    expect(perfect(b)).toBe(false);
  });
});
describe('the wagon with the candles', () => {
  it('foes come when it has got that far, once each', () => {
    const b = start('s7', co(), null, 3),
      c = byId(b, 'candles')!;
    arrivals(b, 'enemy');
    expect(expected(b)).toEqual([]);
    for (const [y, n] of [
      [20, 3],
      [12, 3],
      [8, 3],
      [5, 3],
    ] as const) {
      b.turn++;
      c.y = y;
      expect(expected(b).length).toBe(n);
      expect(arrivals(b, 'enemy').flatMap((a) => a.units).length).toBe(n);
      expect(arrivals(b, 'enemy').flatMap((a) => a.units).length).toBe(0);
    }
    expect(b.flags.more).toBe(false);
  });
  it('arrows do nothing to whoever carries the door', () => {
    const b = start('s7', co(), null, 3),
      hob = byId(b, 'hob')!,
      a = b.units.find((u) => u.cls === 'archer')!;
    a.stats.pow = 40;
    expect(forecast(b, a, a.items[0]!, hob, hob.x, hob.y - 2).a.dmg).toBeGreaterThan(0);
    hob.items = [...hob.items, { id: 'thedoor', uses: 1 }];
    expect(forecast(b, a, a.items[0]!, hob, hob.x, hob.y - 2).a.dmg).toBe(0);
  });
});
