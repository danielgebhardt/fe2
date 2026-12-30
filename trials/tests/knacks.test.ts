/** Personal rules (`rules/knacks.ts`): each does what `plan/rule-pages.md` says, the forecast says the same, and whoever has none notices nothing. */
import { describe, expect, it } from 'vitest';
import { begin, byId, fight, forecast, heals, key, movement, reach, rescue, verdict, weapons } from '../src/rules/battle.ts';
import { cost, helped, KNACKS, mayRide, partners, swapPlaces, unswapped, worn, type Knack } from '../src/rules/knacks.ts';
import { start } from '../src/rules/setup.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
import { TRIALS } from '../src/story/trials.ts';
import { choose, game, KINDS, NOBODY, perform, rest } from './trialplay.ts';

const [ROLF, INES, COLIN, PETRA, ALMA] = ['x5a', 'x5b', 'x5c', 'x5d', 'x5e'] as const;
const fresh = (seed = 1): Battle => {
    const b = start('x5', NOBODY, null, seed);
    begin(b, 'player');
    return b;
  },
  u = (b: Battle, id: string): Unit => byId(b, id)!,
  put = (v: Unit, x: number, y: number) => Object.assign(v, { x, y }),
  foe = (b: Battle, n = 0) => b.units.filter((v) => v.side === 'enemy' && v.cls !== 'archer')[n]!;

describe('who has which', () => {
  it('every one of the five has a rule, all different, and each says so in one sentence', () => {
    const l = fresh().units.filter((v) => v.side === 'player');
    expect(new Set(l.map((v) => v.knack)).size).toBe(5);
    for (const v of l) expect(KNACKS[v.knack!]).toMatch(/^[A-Z][^.]+\.$/);
    expect(TRIALS.filter((d) => Object.values(d.guests!).some((g) => g.knack)).map((d) => d.id)).toEqual(['x5']);
  });
});
describe('1: forests and hills', () => {
  it('cost one step for the one who has the rule, and as much as ever for anybody else', () => {
    const b = fresh(),
      c = u(b, COLIN);
    expect(b.rows[4]![0]).toBe('f');
    expect(cost(b, c, 0, 4)).toBe(1);
    expect(cost(b, { ...c, knack: undefined }, 0, 4)).toBe(3);
    expect(cost(b, c, 5, 10)).toBe(1);
    expect(cost(b, c, 3, 11)).toBe(1);
  });
  it('opens nothing that is shut to them, and a walk goes farther by it', () => {
    const b = fresh(),
      c = put(u(b, COLIN), 1, 9);
    expect(cost(b, c, 2, 6)).toBeGreaterThan(90);
    b.rows[9] = '^' + b.rows[9]!.slice(1);
    expect(cost(b, c, 0, 9)).toBeGreaterThan(90);
    b.units = [c];
    const far = reach(b, c).stop.size;
    c.knack = undefined;
    expect(reach(b, c).stop.size).toBeLessThan(far);
  });
});
describe('3: two steps after helping', () => {
  it('gives two steps after a staff, and only then', () => {
    const b = fresh(),
      a = u(b, ALMA),
      r = put(u(b, ROLF), 5, 12);
    b.units = [a, r];
    r.hp = 5;
    put(a, 5, 11);
    a.spent = movement(a);
    expect(mayRide(a)).toBe(false);
    heals(b, a, a.items[0]!, r);
    helped(a);
    expect(mayRide(a)).toBe(true);
    expect(Math.max(...[...reach(b, a).stop.values()].map((q) => q.cost))).toBe(2);
    for (const v of [u(b, ROLF)]) {
      helped(v);
      expect(mayRide(v)).toBe(false);
    }
    begin(b, 'player');
    expect(a.past).toBeUndefined();
    expect(a.spent).toBe(0);
  });
  it('a rider with it uses whatever is more', () => {
    const c = Object.assign(u(fresh(), COLIN), { knack: 3 as Knack });
    c.spent = 1;
    helped(c);
    expect(movement(c) - c.spent).toBe(movement(c) - 1);
    c.spent = movement(c) - 1;
    helped(c);
    expect(movement(c) - c.spent).toBe(2);
  });
});
describe('5: swapping places', () => {
  it('both stand on the other’s tile, with whoever they carry, and nobody loses a step or a turn', () => {
    const b = fresh(),
      i = put(u(b, INES), 5, 9),
      r = put(u(b, ROLF), 5, 8),
      a = u(b, ALMA);
    rescue(i, a);
    r.spent = 2;
    r.done = true;
    expect(partners(b, i)).toEqual([r]);
    const before = structuredClone(b);
    swapPlaces(b, i, r);
    expect([i.x, i.y, r.x, r.y, a.x, a.y]).toEqual([5, 8, 5, 9, 5, 8]);
    expect([i.spent, i.done, r.spent, r.done]).toEqual([0, before.units.find((q) => q.id === INES)!.done, 2, true]);
    swapPlaces(b, i, r);
    expect(b).toEqual(before);
  });
  it('never with a foe, with somebody farther away, or where one of the two couldn’t stand; and each time it is said why', () => {
    const b = fresh(),
      i = put(u(b, INES), 5, 9),
      f = put(foe(b), 5, 8),
      c = put(u(b, COLIN), 5, 11);
    put(u(b, ROLF), 9, 12);
    put(u(b, PETRA), 9, 13);
    put(u(b, ALMA), 10, 13);
    expect(partners(b, i)).toEqual([]);
    expect(unswapped(b, i, f)).toMatch(/foe/);
    expect(unswapped(b, i, c)).toMatch(/not right beside/);
    put(c, 5, 10);
    expect(partners(b, i)).toEqual([c]);
    b.rows[9] = b.rows[9]!.slice(0, 5) + '^' + b.rows[9]!.slice(6);
    expect(unswapped(b, i, c)).toMatch(/Colin can't stand/);
    expect(partners(b, c)).toEqual([]);
  });
});
describe('17: a third more', () => {
  it('against somebody unhurt only, for whoever begins the fight, and rounded down', () => {
    const b = fresh(),
      p = put(u(b, PETRA), 5, 10),
      f = put(foe(b), 5, 8),
      w = weapons(p)[0]!,
      now = forecast(b, p, w, f).a;
    f.hp--;
    const later = forecast(b, p, w, f).a;
    expect([now.why, later.why]).toEqual(['third', undefined]);
    expect(now.dmg).toBe(Math.floor((later.dmg * 4) / 3));
    f.hp++;
    // (struck by an archer, it answers without)
    const archer = b.units.find((q) => q.side === 'enemy' && q.cls === 'archer')!;
    put(archer, 5, 12);
    expect(forecast(b, archer, weapons(archer)[0]!, p).d.why).toBeUndefined();
  });
});
describe('18: the first attack does half', () => {
  const field = () => {
    const b = fresh(),
      r = put(u(b, ROLF), 5, 8),
      [f, g] = [put(foe(b), 5, 7), put(foe(b, 1), 5, 9)];
    return { b, r, f, g };
  };
  it('in the foes’ turn, once, even if it misses, and again a turn later', () => {
    const { b, r, f, g } = field(),
      hit = (v: Unit) => forecast(b, v, weapons(v)[0]!, r).a;
    const whole = hit(f).dmg;
    expect(whole).toBeGreaterThan(1);
    expect(hit(f).why).toBeUndefined(); // the company's own turn
    b.phase = 'enemy';
    expect(hit(f)).toMatchObject({ why: 'half', dmg: Math.ceil(whole / 2) });
    expect(worn(b, r)).toBe(false);
    const was = r.hp,
      o = fight(b, f, weapons(f)[0]!, r);
    expect(o.halved).toBe(true);
    for (const x of o.blows) if (x.by === 'a' && x.hit && !x.crit) expect(x.dmg).toBe(Math.ceil(whole / 2));
    expect(was - r.hp).toBeLessThanOrEqual(whole * 2);
    expect(worn(b, r)).toBe(true);
    if (g.hp > 0) expect(hit(g).why).toBeUndefined();
    b.turn++;
    expect(worn(b, r)).toBe(false);
    if (g.hp > 0) expect(hit(g).why).toBe('half');
  });
  it('isn’t used up by somebody who can do nothing to them', () => {
    const { b, r, f } = field();
    b.phase = 'enemy';
    r.stats.def = 60;
    expect(forecast(b, f, weapons(f)[0]!, r).a.why).toBeUndefined();
    fight(b, f, weapons(f)[0]!, r);
    expect(r.braced).toBeUndefined();
  });
});
describe('the battle', () => {
  it('is won when nobody is left and nobody is to come, and lost with two down or after turn 10', () => {
    const b = fresh();
    for (const v of b.units) if (v.side === 'enemy') v.hp = 0;
    expect(verdict(b)).toBeUndefined();
    b.flags.more = false;
    expect(verdict(b)).toBe('won');
    const c = fresh();
    u(c, ALMA).hp = 0;
    expect(verdict(c)).toBeUndefined();
    u(c, PETRA).hp = 0;
    expect(verdict(c)).toBe('lost');
    const d = fresh();
    d.turn = 10;
    expect(verdict(d)).toBeUndefined();
    d.turn = 11;
    expect(verdict(d)).toBe('lost');
  });
  it('every rule comes up in it, and the forecast is what happens', () => {
    const came: Record<string, number> = {};
    for (let n = 0; n < 12; n++) {
      const b = fresh(n * 77 + 5);
      for (;;) {
        for (let q = choose(b, KINDS.sharp!); q; q = choose(b, KINDS.sharp!)) {
          const { p } = q,
            add = (k: string) => (came[k] = (came[k] ?? 0) + 1);
          if (p.swap) add('swap');
          if (p.then) add('steps');
          if (q.u.id === COLIN && 'fh'.includes(b.rows[p.y]![p.x]!)) add('forest');
          if (p.act.k === 'attack' && p.act.v.hp === p.act.v.stats.hp && q.u.id === PETRA) add('third');
          const spots = b.units.filter((v) => v.hp > 0 && !v.carriedBy).length;
          perform(b, q.u, p);
          const at = b.units.filter((v) => v.hp > 0 && !v.carriedBy).map((v) => key(b, v.x, v.y));
          expect(new Set(at).size).toBe(at.length);
          expect(at.length).toBeLessThanOrEqual(spots);
        }
        const t = b.turn,
          over = verdict(b) ?? rest(b);
        if (u(b, ROLF).braced === t) came.half = (came.half ?? 0) + 1;
        if (over) break;
      }
    }
    for (const k of ['swap', 'steps', 'forest', 'third', 'half']) expect(came[k] ?? 0, k).toBeGreaterThan(0);
  });
  it('is won by somebody who uses the rules, and costs more people without them', () => {
    const play = (without?: number[]) => Array.from({ length: 24 }, (_, i) => game('x5', KINDS.fair!, i * 7919 + 11, { without })),
      [on, off] = [play(), play([1, 3, 5, 17, 18])],
      down = (l: typeof on) => l.reduce((n, q) => n + q.down, 0);
    expect(on.filter((q) => q.won).length).toBeGreaterThan(17);
    expect(down(on)).toBeLessThan(down(off));
  }, 60000);
});
