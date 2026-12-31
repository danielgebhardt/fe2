/** Personal rules (`rules/knacks.ts`): each does what `plan/rule-pages.md` says, the forecast says the same, and whoever has none notices nothing. */
import { describe, expect, it } from 'vitest';
import { begin, byId, canPlay, fight, forecast, heals, key, landing, movement, pair, pipe, reach, rescue, verdict, weapons } from '../../src/rules/battle.ts';
import { harm, menace, peril } from '../../src/rules/ai.ts';
import { cost, helped, KNACKS, mayRide, partners, swapPlaces, unswapped, usedUp, type Knack } from '../../src/rules/knacks.ts';
import { start } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { TRIALS } from './story/trials.ts';
import { enemyTurn } from '../sim.ts';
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
    // (mountains aren't on the card: an archer on foot pays for them as always)
    const p = u(b, PETRA),
      full = cost(b, p, 0, 9);
    p.knack = 1;
    expect([full > 1 && full < 90, cost(b, p, 0, 9)]).toEqual([true, full]);
    expect(cost(b, p, 0, 4)).toBe(1);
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
describe('5: once a turn', () => {
  it('taking it back gives it back, and somebody who lets them act again doesn’t', () => {
    const b = fresh(),
      i = put(u(b, INES), 5, 9),
      r = put(u(b, ROLF), 5, 8);
    swapPlaces(b, i, r);
    expect(partners(b, i)).toEqual([]);
    swapPlaces(b, i, r);
    expect(partners(b, i)).toEqual([r]);
    swapPlaces(b, i, r);
    i.done = true;
    const a = Object.assign(put(u(b, ALMA), 4, 8), { cls: 'piper' });
    expect(canPlay(a, i)).toBe(true);
    pipe(b, a, i);
    expect([i.done, partners(b, i)]).toEqual([false, []]);
    b.turn++;
    expect(partners(b, i).map((v) => v.id)).toContain(ROLF);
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
    const whole = forecast(b, f, weapons(f)[0]!, { ...r, knack: undefined }).a.dmg;
    expect(whole).toBeGreaterThan(1);
    // (asked in the company's own turn, it says what the next foes' turn will bring)
    expect(hit(f)).toMatchObject({ why: 'half', dmg: Math.ceil(whole / 2) });
    b.phase = 'enemy';
    expect(hit(f)).toMatchObject({ why: 'half', dmg: Math.ceil(whole / 2) });
    expect(usedUp(b, r)).toBe(false);
    const was = r.hp,
      o = fight(b, f, weapons(f)[0]!, r);
    expect(o.halved).toBe(true);
    for (const x of o.blows) if (x.by === 'a' && x.hit && !x.crit) expect(x.dmg).toBe(Math.ceil(whole / 2));
    expect(was - r.hp).toBeLessThanOrEqual(whole * 2);
    expect(usedUp(b, r)).toBe(true);
    if (g.hp > 0) expect(hit(g).why).toBeUndefined();
    b.turn++;
    expect(usedUp(b, r)).toBe(false);
    if (g.hp > 0) expect(hit(g).why).toBe('half');
  });
  it('holds for a foe who has it in the same way: once in each turn of the company, whoever comes first', () => {
    const { b, r, f, g } = field();
    put(g, 1, 13);
    for (const v of [r, f]) v.stats.hp = v.hp = 99;
    r.knack = undefined;
    f.knack = 18;
    const i = put(u(b, INES), 5, 6),
      hit = (v: Unit) => forecast(b, v, weapons(v)[0]!, f).a,
      plain = forecast(b, r, weapons(r)[0]!, { ...f, knack: undefined }).a.dmg;
    expect(hit(r)).toMatchObject({ why: 'half', dmg: Math.ceil(plain / 2) });
    expect(fight(b, r, weapons(r)[0]!, f).halved).toBe(true);
    expect([usedUp(b, f), hit(i).why]).toEqual([true, undefined]);
    // (when f attacks in between, nothing of it is used or given back)
    b.phase = 'enemy';
    fight(b, f, weapons(f)[0]!, r);
    expect(usedUp(b, f)).toBe(true);
    b.turn++;
    begin(b, 'player');
    expect([usedUp(b, f), hit(i).why]).toEqual([false, 'half']);
  });
  /** what the foes could really do on this field, tried out: each from every tile it can stand on with everything it carries, one of them as the first */
  const tried = (b: Battle, all: Unit[], r: Unit) => {
    const W = b.rows[0]!.length,
      most = all.map((f) => {
        const { from } = menace(b, f),
          of = (then: Battle) =>
            Math.max(
              0,
              ...from.flatMap((k) =>
                weapons(f).map((w) => {
                  const [x, y] = [k % W, Math.floor(k / W)],
                    o = forecast(then, f, w, r, x, y).a;
                  return o.hit > 0 ? o.dmg * landing(o) : 0;
                }),
              ),
            );
        return { later: of({ ...b, used: { ...b.used, [r.id]: b.turn } }), first: of(b) };
      }),
      sum = most.reduce((n, q) => n + q.later, 0),
      can = most.filter((q) => q.later > 0);
    return { n: can.length ? Math.max(...can.map((q) => sum - q.later + q.first)) : 0, by: all.filter((f) => menace(b, f).t.has(key(b, r.x, r.y))).length };
  };
  it('the most that can hit somebody takes off one half only, from the attack that loses the least by it, and never leaves out a foe because a tile is taken', () => {
    const { b, r, f, g } = field(),
      h = put(foe(b, 2), 4, 8),
      all = [f, g, h],
      now = () =>
        peril(
          b,
          all.map((v) => menace(b, v)),
          r,
        );
    r.stats.def = 0;
    expect(now()).toMatchObject(tried(b, all, r));
    expect(now().by).toBe(3);
    const halved = now().n;
    // two walls leave two free tiles beside them, and three foes can still strike there, one after the other
    b.rows[8] = b.rows[8]!.slice(0, 4) + '#.#' + b.rows[8]!.slice(7);
    expect(now().by).toBe(3);
    r.knack = undefined;
    expect(now()).toMatchObject(tried(b, all, r));
    expect(now().n).toBeGreaterThan(halved);
  });
  it('the most that can hit somebody is what the foes could really do from where they can stand, on every tile of the map and at its edge', () => {
    let near = 0,
      edge = 0;
    for (const id of ['x5', 'x4', 'x2'] as const) {
      const b = start(id, NOBODY, null, 3);
      begin(b, 'player');
      const all = b.units.filter((v) => v.side === 'enemy' && v.hp > 0),
        r = b.units.find((v) => v.side === 'player')!;
      r.knack = 18;
      b.rows.forEach((row, y) =>
        [...row].forEach((_, x) => {
          if ((x + y) % 2) return;
          put(r, x, y);
          // (asked with them on that tile: whoever leaves a place opens a way, and whoever stands on one shuts it)
          const p = peril(
            b,
            all.map((v) => menace(b, v)),
            r,
          );
          expect(p.n, `${id} ${x},${y}`).toBe(tried(b, all, r).n);
          if (p.by) near++;
          if (p.by && (!x || !y || x === row.length - 1 || y === b.rows.length - 1)) edge++;
        }),
      );
    }
    expect(near).toBeGreaterThan(20);
    expect(edge).toBeGreaterThan(3);
  });
  it('the most that can hit somebody asks for a weapon that really reaches: the bow across the wall and not the sword', () => {
    const { b, r, f, g } = field();
    put(g, 0, 0);
    r.knack = undefined;
    b.rows = b.rows.map((row, y) => (y === 7 ? '#'.repeat(row.length) : y < 7 ? '.'.repeat(row.length) : row));
    Object.assign(put(f, 5, 6), {
      cls: 'ranger',
      items: [
        { id: 'silversword', uses: 9 },
        { id: 'ironbow', uses: 9 },
      ],
      wexp: { sword: 251, bow: 251 },
    });
    expect(
      weapons(f)
        .map((w) => w.id)
        .sort(),
    ).toEqual(['ironbow', 'silversword']);
    const bow = forecast(b, f, f.items[1]!, r, 5, 6).a,
      p = peril(b, [menace(b, f)], r);
    expect(bow.dmg).toBeGreaterThan(0);
    expect(p).toMatchObject({ n: bow.dmg * bow.times, by: 1 });
    expect(forecast(b, f, f.items[0]!, r, 5, 7).a.dmg).toBeGreaterThan(bow.dmg);
    // and never more blows than the weapon has left
    f.stats.spd = 40;
    f.items[1]!.uses = 1;
    expect(peril(b, [menace(b, f)], r).n).toBe(bow.dmg);
  });
  it('the most that can hit somebody counts who helps the foe, and no friend who could fall first', () => {
    const { b, r, f, g } = field(),
      i = put(u(b, INES), 4, 8);
    r.knack = undefined;
    r.stats.def = 0;
    const men = () => [menace(b, f)],
      plain = peril(b, men(), r).n;
    b.ranks[pair(r.id, i.id)] = 3;
    expect(forecast(b, f, weapons(f)[0]!, r).a.dmg).toBeLessThan(plain);
    expect(peril(b, men(), r).n).toBe(plain);
    b.ranks[pair(f.id, g.id)] = 3;
    expect(peril(b, men(), r).n).toBe(plain + 2 * landing(forecast(b, f, weapons(f)[0]!, r).a));
    g.hp = 0;
    expect(peril(b, men(), r).n).toBe(plain);
  });
  it('what can hit somebody counts the way that opens when a friend in front of them falls, and not a way that nobody could use', () => {
    // a gap one tile wide, a hurt friend in it and somebody right behind; the foes stand on the far side
    const set = (foes: [string, number, number][], front: number) => {
      const b = fresh();
      for (const y of [6, 7]) b.rows[y] = b.rows[y]!.slice(0, 5) + '#' + b.rows[y]!.slice(6);
      for (const [n, v] of b.units.entries()) if (v.side === 'player') put(v, 10 - n, 13);
      for (const v of b.units) if (v.side === 'enemy' && !foes.some(([id]) => id === v.id)) v.hp = 0;
      for (const [id, x, y] of foes) put(u(b, id), x, y);
      Object.assign(put(u(b, ALMA), 4, 6), { hp: front });
      return { b, me: Object.assign(put(u(b, INES), 4, 7), { hp: 20 }) };
    };
    const three: [string, number, number][] = [
        ['s4', 4, 4],
        ['l5', 5, 4],
        ['f6', 3, 4],
      ],
      plain = (b: Battle, v: Unit) =>
        peril(
          b,
          b.units.filter((q) => q.side === 'enemy' && q.hp > 0).map((q) => menace(b, q)),
          v,
        );
    const { b, me } = set(three, 3);
    expect(plain(b, me)).toMatchObject({ n: 0, by: 0 });
    const h = harm(b, me);
    expect([h.by, h.n > 0]).toEqual([3, true]);
    let lost = 0;
    for (let seed = 1; seed < 9; seed++) {
      const q = structuredClone(b);
      q.seed = seed;
      for (const v of q.units) v.done = true;
      begin(q, 'enemy');
      enemyTurn(q);
      lost = Math.max(lost, 20 - u(q, INES).hp);
    }
    expect(lost).toBeGreaterThan(0);
    expect(lost).toBeLessThanOrEqual(h.n);
    // the friend can't fall: nobody comes through
    const safe = set(three, 99);
    Object.assign(u(safe.b, ALMA).stats, { hp: 99, def: 60, res: 60 });
    expect(harm(safe.b, safe.me)).toMatchObject({ n: 0, by: 0, who: [] });
    // one foe alone has struck by the time the way is open, unless it acts twice
    const one = set(three.slice(0, 1), 1);
    expect(harm(one.b, one.me).by).toBe(0);
    u(one.b, 's4').paid = true;
    const twice = harm(one.b, one.me);
    expect(twice.by).toBe(1);
    u(one.b, 's4').paid = undefined;
    u(one.b, ALMA).hp = 0;
    expect(twice.n).toBe(2 * harm(one.b, one.me).n);
  });
  it('what can hit somebody knows who of the foes moves first and leaves a tile for the others', () => {
    // one tile to shoot from, and somebody who comes to carry people off stands on it, later in the list and first to move
    const { b, r, f, g } = field(),
      first = b.units.indexOf(f) < b.units.indexOf(g) ? f : g,
      last = first === f ? g : f;
    b.rows = b.rows.map((row, y) => (y >= 6 && y <= 8 ? '#'.repeat(5) + '.' + '#'.repeat(row.length - 6) : '.'.repeat(row.length)));
    put(r, 5, 8);
    put(last, 5, 7);
    put(first, 5, 5);
    last.ai = 'grab';
    expect(menace(b, first).from).toContain(key(b, 5, 7));
    last.ai = undefined;
    expect(menace(b, first).from).not.toContain(key(b, 5, 7));
  });
  it('nobody ever loses more in the foes’ turn than what can hit them, wherever everybody stands', () => {
    let hits = 0,
      through = 0,
      seed = 5;
    const luck = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
    for (let game = 0; game < 260; game++) {
      const b = start((['x5', 'x4', 'x2'] as const)[game % 3]!, NOBODY, null, game + 1);
      begin(b, 'player');
      // (every blow lands and none is critical, which is what the number means)
      Object.assign(b, { rule: 'sure' });
      const all = b.units.filter((v) => v.hp > 0 && !v.carriedBy),
        // (close together, so that people stand in each other's way)
        [cx, cy] = [2 + luck(b.rows[0]!.length - 4), 3 + luck(b.rows.length - 6)];
      // (in every second game a wall with one gap lies between the two sides, and somebody of ours stands in it)
      const wall = game % 2 ? cx : 0;
      if (wall) b.rows = b.rows.map((r, y) => (y === cy ? '#'.repeat(wall) + '.' + '#'.repeat(r.length - wall - 1) : r));
      for (const v of all) {
        v.stats.skl = 0;
        v.stats.lck = 40;
        put(v, -9, -9);
      }
      for (const v of all)
        for (let k = 0; v.x < 0 && k < 400; k++) {
          const [x, y] = [cx - 4 + luck(9), cy - 3 + luck(7)];
          if (wall && (v.side === 'player' ? y <= cy : y >= cy)) continue;
          if (b.rows[y]?.[x] && cost(b, v, x, y) < 90 && !b.units.some((q) => q.hp > 0 && q.x === x && q.y === y)) put(v, x, y);
        }
      if (all.some((v) => v.x < 0)) continue;
      const mine = all.filter((v) => v.side === 'player');
      if (wall) put(mine[0]!, cx, cy);
      for (const v of mine) {
        v.hp = 1 + luck(luck(2) ? 6 : v.stats.hp);
        if (!luck(3)) v.knack = 18;
      }
      const men = all.filter((v) => v.side === 'enemy').map((v) => menace(b, v)),
        said = mine.map((v) => ({ v, hp: v.hp, most: harm(b, v), old: peril(b, men, v).n }));
      for (const v of b.units) v.done = true;
      begin(b, 'enemy');
      enemyTurn(b);
      for (const { v, hp, most, old } of said) {
        if (hp - v.hp > 0) hits++;
        if (hp - v.hp > old) through++;
        expect(hp - v.hp, `game ${game}: ${v.id}`).toBeLessThanOrEqual(most.n);
      }
    }
    expect(hits).toBeGreaterThan(150);
    // (and the way that opens really matters)
    expect(through).toBeGreaterThan(10);
  });
  it('is used up by every attack that could do something, whatever else halves it, and by no other', () => {
    // [what is so, used up, halved by the rule]
    const cases: [string, (q: ReturnType<typeof field>) => void, boolean, boolean][] = [
      ['an ordinary one', () => {}, true, true],
      ['on guard: halved once and used up', ({ r }) => (r.guarded = true), true, false],
      ['one that misses', ({ r }) => (r.stats.lck = 60), true, true],
      ['one that can’t hit', ({ r }) => (r.stats.lck = 400), false, false],
      ['one that does nothing', ({ r }) => (r.stats.def = 60), false, false],
      ['somebody whom nothing hurts', ({ r }) => (r.iron = true), false, false],
      [
        'a bow against the door',
        ({ r, f }) => (
          r.items.push({ id: 'thedoor', uses: 1 }),
          Object.assign(f, { cls: 'archer', items: [{ id: 'ironbow', uses: 9 }], wexp: { bow: 251 } }),
          put(f, 5, 6)
        ),
        false,
        false,
      ],
    ];
    for (const back of [false, true])
      for (const [name, set, used, half] of cases) {
        const q = field();
        q.r.stats.hp = q.r.hp = 99;
        // (the same the other way round: a foe who has the rule)
        if (back) for (const v of q.b.units) v.side = v.side === 'enemy' ? 'player' : 'enemy';
        set(q);
        const o = forecast(q.b, q.f, weapons(q.f)[0]!, q.r).a,
          out = fight(q.b, q.f, weapons(q.f)[0]!, q.r);
        expect([!!o.spends, o.why === 'half'], name).toEqual([used, half]);
        expect([usedUp(q.b, q.r), !!out.halved], name).toEqual([used, half]);
        // whoever comes next finds it as the first one has left it
        const next = forecast(q.b, q.g, weapons(q.g)[0]!, Object.assign(q.r, { guarded: undefined })).a;
        if (next.dmg > 0 && next.hit > 0) expect(next.why === 'half', name).toBe(!used);
      }
  });
  it('isn’t used up by an attack that a floor of the tower leaves without effect', () => {
    const { b, r, f } = field();
    Object.assign(b, { rule: 'once' });
    Object.assign(f, { boss: true, knack: 18 });
    b.flags[`met:${r.id}`] = true;
    expect(forecast(b, r, weapons(r)[0]!, f).a).toMatchObject({ dmg: 0 });
    expect(forecast(b, r, weapons(r)[0]!, f).a.spends).toBeUndefined();
    b.flags[`met:${r.id}`] = false;
    expect(forecast(b, r, weapons(r)[0]!, f).a.spends).toBe(true);
  });
  it('isn’t used up by somebody who can do nothing to them', () => {
    const { b, r, f } = field();
    b.phase = 'enemy';
    r.stats.def = 60;
    expect(forecast(b, f, weapons(f)[0]!, r).a.why).toBeUndefined();
    fight(b, f, weapons(f)[0]!, r);
    expect(usedUp(b, r)).toBe(false);
  });
});
describe('the battle', () => {
  it('is won when nobody is left and nobody is to come, and lost with three down or after turn 10', () => {
    const b = fresh();
    for (const v of b.units) if (v.side === 'enemy') v.hp = 0;
    expect(verdict(b)).toBeUndefined();
    b.flags.more = false;
    expect(verdict(b)).toBe('won');
    const c = fresh();
    u(c, ALMA).hp = 0;
    expect(verdict(c)).toBeUndefined();
    u(c, PETRA).hp = 0;
    expect(verdict(c)).toBeUndefined();
    u(c, COLIN).hp = 0;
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
        if (b.used?.[ROLF] === t) came.half = (came.half ?? 0) + 1;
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
