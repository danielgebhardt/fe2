/** The three test battles: that their rules do what the screen says. */
import { describe, expect, it } from 'vitest';
import { think, threat } from '../../src/rules/ai.ts';
import {
  begin,
  byId,
  canRescue,
  dist,
  drop,
  endTurn,
  fight,
  key,
  movement,
  reach,
  rescue,
  terrain,
  turnLine,
  unitAt,
  unkey,
  verdict,
} from '../../src/rules/battle.ts';
import { coming } from '../../src/rules/ground.ts';
import { expected, start } from '../../src/rules/setup.ts';
import * as T from '../../src/rules/trials.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { TRIALS } from './story/trials.ts';
import { game, KINDS, NOBODY, rest } from './trialplay.ts';

const fresh = (id: string, seed = 1): Battle => {
    const b = start(id, NOBODY, null, seed);
    begin(b, 'player');
    return b;
  },
  u = (b: Battle, id: string): Unit => byId(b, id)!,
  put = (v: Unit, x: number, y: number) => Object.assign(v, { x, y }),
  /** nobody else is on the field */
  only = (b: Battle, ...ids: string[]) => {
    b.units = b.units.filter((v) => ids.includes(v.id));
    return b;
  };

describe('plates and gates', () => {
  it('holds a gate up as long as one of ours stands on its plate, and never drops it on anybody', () => {
    const b = fresh('x4'),
      cora = u(b, 'x4e'),
      ada = u(b, 'x4a'),
      gate = () => b.rows[9]![2];
    expect(gate()).toBe('G');
    put(cora, 8, 11);
    expect(T.swing(b)).toEqual([[2, 9]]);
    expect(gate()).toBe('O');
    put(ada, 2, 9);
    put(cora, 8, 12);
    expect(T.swing(b)).toEqual([]);
    expect(gate()).toBe('O');
    put(ada, 2, 8);
    expect(T.swing(b)).toEqual([[2, 9]]);
    expect(gate()).toBe('G');
  });
  it('does nothing for a foe, for somebody who is down or for somebody who is carried', () => {
    const b = fresh('x4'),
      f = b.units.find((v) => v.side === 'enemy')!;
    put(f, 8, 11);
    expect(T.swing(b)).toEqual([]);
    b.units = b.units.filter((v) => v !== f);
    const c = put(u(b, 'x4e'), 8, 11);
    c.hp = 0;
    expect(T.swing(b)).toEqual([]);
  });
  it('shuts everybody in until a plate is held: each plate can be reached before the gate it opens has to be passed', () => {
    const b = fresh('x4');
    b.units = b.units.filter((v) => v.side === 'player');
    // (in the order in which they open)
    for (const [who, n] of [
      ['x4f', '1'],
      ['x4b', '2'],
      ['x4c', '4'],
      ['x4g', '3'],
    ] as const) {
      const v = u(b, who),
        P = T.plates(b).find((q) => q.n === n)!;
      for (let i = 0; i < 6 && !(v.x === P.at[0] && v.y === P.at[1]); i++) {
        v.spent = 0;
        const m = [...reach(b, v).stop.keys()].map((k) => unkey(b, k)),
          far = (x: number, y: number) => {
            const seen = new Map([[`${x},${y}`, 0]]),
              q = [[x, y]];
            while (q.length) {
              const [a, c] = q.shift()!;
              if (a === P.at[0] && c === P.at[1]) return seen.get(`${a},${c}`)!;
              for (const [i, j] of [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ] as const) {
                const l = b.rows[c! + j]?.[a! + i],
                  k = `${a! + i},${c! + j}`;
                if (!l || '~#G'.includes(l) || seen.has(k)) continue;
                seen.set(k, seen.get(`${a},${c}`)! + 1);
                q.push([a! + i, c! + j]);
              }
            }
            return 99;
          };
        const [x, y] = m.sort((p, q) => far(...p) - far(...q))[0]!;
        put(v, x, y);
      }
      expect([v.x, v.y], `plate ${n}`).toEqual(P.at);
      T.swing(b);
      expect(T.plates(b).find((q) => q.n === n)!.open).toBe(true);
    }
  });
  it('is won when the two leads stand side by side, and not over the stream', () => {
    const b = fresh('x4');
    put(u(b, 'x4a'), 4, 12);
    put(u(b, 'x4e'), 6, 12);
    expect(verdict(b)).toBeUndefined();
    put(u(b, 'x4a'), 4, 1);
    put(u(b, 'x4e'), 5, 1);
    expect(verdict(b)).toBe('won');
    const c = fresh('x4');
    c.turn = 11;
    expect(verdict(c)).toBe('lost');
  });
});
describe('the sand', () => {
  it('never leaves a piece out there that nobody can walk to', () => {
    const b = fresh('x3');
    b.units = [];
    for (b.turn = 1; b.turn < 9; b.turn++) {
      T.sink(b);
      const dry = new Set<string>(),
        go = (x: number, y: number) => {
          const k = `${x},${y}`,
            c = b.rows[y]?.[x];
          if (!c || c === '~' || dry.has(k)) return;
          dry.add(k);
          for (const [i, j] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const)
            go(x + i, y + j);
        };
      go(6, 12);
      b.rows.forEach((r, y) => [...r].forEach((c, x) => expect(c === '~' || dry.has(`${x},${y}`), `turn ${b.turn}: ${x},${y}`).toBe(true)));
    }
  });
});
describe('the maps', () => {
  it.each(TRIALS.map((d) => [d.id, d] as const))('%s: everybody stands on ground of their own', (id, d) => {
    const b = fresh(id),
      at = b.units.map((v) => `${v.x},${v.y}`);
    expect(new Set(at).size).toBe(at.length);
    for (const v of b.units) expect(terrain(b, v.x, v.y).cost.foot, `${v.id} ${v.x},${v.y}`).toBeLessThan(90);
    for (const m of [d.marks, d.sinks ?? d.rows]) {
      expect(m.length).toBe(d.rows.length);
      for (const r of m) expect(r.length).toBe(d.rows[0]!.length);
    }
    for (const w of d.waves!) for (const [, x, y] of w.who) expect(terrain(b, x, y).cost.foot).toBeLessThan(90);
    expect(d.ask!.length).toBeGreaterThan(0);
    expect(verdict(b)).toBeUndefined();
  });
  it('none of them is among the battles of the first game, and nobody has a name from it', () => {
    for (const d of TRIALS) {
      expect(Object.keys(BATTLES)).not.toContain(d.id);
      expect(BATTLES[d.id]).toBe(d);
      for (const [id, g] of Object.entries(d.guests!)) {
        expect(CAST[id]).toBeUndefined();
        expect(Object.values(CAST).map((c) => c.name)).not.toContain(g.name);
      }
    }
  });
});

describe('smoke', () => {
  it('covers five by five tiles, and is gone when the turn after the one in which it was put out is over', () => {
    const b = only(fresh('x1'), 'x1a', 'x1e');
    put(u(b, 'x1a'), 8, 6);
    expect(T.smoky(b).has(key(b, 11, 4))).toBe(true);
    expect(T.smoky(b).has(key(b, 11, 3))).toBe(false);
    expect(T.stamp(b)).toEqual([[9, 6]]);
    const edge = key(b, 11, 5);
    expect([1, 2, 3].map((t) => T.smoky(b, t).has(edge))).toEqual([true, true, false]);
  });
  it('one of the two sides is clear when both of its stacks are out, and no column is when one on each side is', () => {
    const columns = (out: [number, number][]) => {
      const b = fresh('x1');
      for (const [x, y] of out) b.rows[y] = b.rows[y]!.slice(0, x) + 'R' + b.rows[y]!.slice(x + 1);
      const s = T.smoky(b, 9);
      return Array.from({ length: 9 }, (_, i) => i + 3).filter((x) => !b.rows.some((_, y) => s.has(key(b, x, y)))).length;
    };
    expect(
      columns([
        [9, 6],
        [9, 9],
      ]),
    ).toBe(4);
    expect(
      columns([
        [5, 6],
        [5, 9],
      ]),
    ).toBeGreaterThanOrEqual(3);
    expect(columns([[9, 6]])).toBe(0);
    expect(
      columns([
        [5, 6],
        [9, 9],
      ]),
    ).toBe(0);
  });
  it('whoever stands in it goes for the nearest outline that isn’t of their own group, friend or foe', () => {
    const b = only(fresh('x1'), 'x1a', 'x1b', 'x1e', 'x1h');
    put(u(b, 'x1a'), 9, 7);
    put(u(b, 'x1b'), 9, 8); // of the same group, and right beside
    put(u(b, 'x1e'), 11, 8);
    put(u(b, 'x1h'), 4, 13); // a healer outside of it
    expect(T.blows(b).map((q) => [q.id, q.target])).toEqual([
      ['x1a', 'x1e'],
      ['x1b', 'x1e'],
      ['x1e', 'x1b'],
    ]);
    put(u(b, 'x1h'), 10, 7);
    expect(T.blows(b).find((q) => q.id === 'x1h')).toMatchObject({ target: 'x1a', shove: true });
  });
  it('a push never sends anybody into the water, into a wall or onto somebody else', () => {
    const b = only(fresh('x1'), 'x1a', 'x1b', 'x1h'),
      a = put(u(b, 'x1a'), 3, 8),
      h = put(u(b, 'x1h'), 4, 8);
    expect(T.shove(b, h, a)).toBe(false);
    put(a, 5, 8);
    expect(T.shove(b, h, a)).toBe(true);
    expect([a.x, a.y]).toEqual([6, 8]);
    put(u(b, 'x1b'), 7, 8);
    put(h, 5, 8);
    expect(T.shove(b, h, a)).toBe(false);
  });
  it('the two leads see each other only without smoke, without a wall and near enough', () => {
    const b = only(fresh('x1'), 'x1a', 'x1e');
    put(u(b, 'x1a'), 11, 2);
    put(u(b, 'x1e'), 11, 13);
    expect(T.look(b)!.why).toBe('smoke');
    b.rows = b.rows.map((r) => r.replaceAll('U', 'R'));
    b.turn = 5;
    expect(T.look(b)!.why).toBeUndefined();
    expect(verdict(b)).toBe('won');
    put(u(b, 'x1e'), 10, 13);
    expect(T.look(b)!.why).toBe('far');
    expect(verdict(b)).toBeUndefined();
  });
  it('the fourth who is down loses it, and so does either lead, and the end of the last turn', () => {
    const b = fresh('x1');
    u(b, 'x1b').hp = u(b, 'x1c').hp = u(b, 'x1d').hp = 0;
    expect(verdict(b)).toBeUndefined();
    u(b, 'x1f').hp = 0;
    expect(verdict(b)).toBe('lost');
    const c = fresh('x1');
    u(c, 'x1e').hp = 0;
    expect(verdict(c)).toBe('lost');
    const d = fresh('x1');
    d.turn = 8;
    expect(verdict(d)).toBeUndefined();
    d.turn = 9;
    expect(verdict(d)).toBe('lost');
  });
  it('the two groups can’t carry each other', () => {
    const b = fresh('x1');
    expect(canRescue(b, u(b, 'x1c'), u(b, 'x1d'))).toBe(true);
    expect(canRescue(b, u(b, 'x1c'), u(b, 'x1f'))).toBe(false);
  });
  it('what the lines show is what happens, in sixty games', () => {
    let lines = 0,
      games = 0,
      gone = 0;
    for (let seed = 1; seed <= 60; seed++) {
      let any = false;
      game('x1', seed % 2 ? KINDS.fair! : KINDS.plain!, seed * 97, {
        blind: (b, plan, done) => {
          lines += plan.length;
          any ||= plan.length > 0;
          // nobody strikes who had no line, nobody strikes somebody else than shown, and the order is the one of the numbers
          expect(done.length).toBeLessThanOrEqual(plan.length);
          let i = -1;
          for (const q of done) {
            const n = plan.findIndex((p) => p.id === q.id);
            expect(plan[n]!.target).toBe(q.target);
            expect(n).toBeGreaterThan(i);
            i = n;
          }
          // whoever had a line and did nothing: it was over, they were down, the outline was, or there was no way left
          for (const p of plan) if (!done.some((q) => q.id === p.id) && !verdict(b) && byId(b, p.id)!.hp > 0 && byId(b, p.target)!.hp > 0) gone++;
        },
      });
      if (any) games++;
    }
    expect(games).toBeGreaterThan(57);
    expect(lines).toBeGreaterThan(200);
    expect(gone).toBeLessThan(lines / 10);
  }, 120_000);
});

describe('somebody they carry off', () => {
  const near = (b: Battle) => {
    const k = b.units.find((v) => v.ai === 'grab')!;
    return { k, p: T.prey(b)! };
  };
  it('a carrier picks them up from beside, walks three tiles a turn, and it is lost at the edge', () => {
    const b = fresh('x2'),
      { k, p } = near(b);
    only(b, k.id, p.id);
    put(k, 6, 2);
    b.phase = 'enemy';
    const o = think(b, k);
    expect(o.act.kind).toBe('grab');
    [k.x, k.y] = o.path.at(-1)!;
    expect(dist(k, p)).toBe(1);
    rescue(k, p);
    let turns = 0;
    for (; turns < 9; turns++) {
      const q = think(b, k);
      expect(q.path.length).toBeLessThanOrEqual(T.LOADED + 1);
      [k.x, k.y] = q.path.at(-1)!;
      if (q.act.kind === 'gone') break;
    }
    expect(turns).toBeGreaterThanOrEqual(2);
    b.flags.taken = true;
    expect(verdict(b)).toBe('lost');
  });
  it('the pink tiles are exactly those where somebody can be picked up in the next turn', () => {
    const b = fresh('x2'),
      p = T.prey(b)!;
    only(b, p.id, ...b.units.filter((v) => v.ai === 'grab').map((v) => v.id));
    const pink = T.clutches(b);
    let yes = 0;
    for (const k of reach(b, p).stop.keys()) {
      const c = structuredClone(b),
        q = T.prey(c)!;
      put(q, k % 13, Math.floor(k / 13));
      const grabbed = c.units.some((v) => v.ai === 'grab' && think(c, v).act.kind === 'grab');
      expect(grabbed, `${q.x},${q.y}`).toBe(pink.has(k));
      if (grabbed) yes++;
    }
    expect(yes).toBeGreaterThan(0);
  });
  it('nobody hurts the one they have come for', () => {
    let grabs = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = game('x2', KINDS.fair!, seed * 31);
      const p = T.prey(s.b)!;
      expect(p.hp).toBe(p.stats.hp);
      grabs += s.grabs;
    }
    expect(grabs).toBeGreaterThan(3);
  }, 60_000);
  it('the company can’t pick them up, and whoever strikes the carrier down sets them free', () => {
    const b = fresh('x2'),
      { k, p } = near(b),
      c = u(b, 'x2c');
    expect(canRescue(b, c, p)).toBe(false);
    rescue(k, p);
    k.hp = 1;
    const a = u(b, 'x2a');
    put(k, 6, 9);
    put(p, 6, 9);
    put(a, 6, 10);
    b.units = [a, k, p];
    for (let i = 0; i < 20 && k.hp > 0; i++) {
      const c2 = structuredClone(b);
      c2.seed = i * 7919;
      fight(c2, u(c2, 'x2a'), u(c2, 'x2a').items[0]!, byId(c2, k.id)!);
      if (byId(c2, k.id)!.hp > 0) continue;
      const q = T.prey(c2)!;
      expect(q.carriedBy).toBeUndefined();
      expect(q.done).toBe(true);
      expect(unitAt(c2, 6, 9)).toBe(q);
      return;
    }
    throw new Error('the carrier never fell');
  });
  it('a ring makes it a turn shorter and brings the next group at once, twice at most, and never more foes in all', () => {
    const all = (rings: number) => {
      const b = fresh('x2'),
        p = T.prey(b)!;
      put(p, ...BATTLES.x2!.prey!.bell);
      expect(turnLine(b)).toBe('Turn 1 of 6');
      for (let i = 0; i < rings; i++) {
        expect(T.canRing(b, p)).toBe(true);
        T.ring(b);
      }
      expect(turnLine(b)).toBe(`Turn 1 of ${6 - rings}`);
      if (rings) expect(expected(b).length).toBeGreaterThan(0);
      if (rings === 2) expect(T.canRing(b, p)).toMatch(/twice/);
      // (nobody fights: only who comes counts)
      const c = new Set(b.units.filter((v) => v.side === 'enemy').map((v) => v.id));
      for (const v of b.units) v.iron = true;
      while (b.turn < 6 && !b.flags.taken) {
        rest(b);
        for (const v of b.units) if (v.side === 'enemy') c.add(v.id);
      }
      return c.size;
    };
    expect(all(0)).toBe(all(1));
    expect(all(2)).toBe(all(0));
  });
  it('can’t be rung any more once nobody is left to come, so ringing never wins by itself', () => {
    for (let turn = 1; turn <= 6; turn++) {
      const b = fresh('x2'),
        p = T.prey(b)!;
      put(p, ...BATTLES.x2!.prey!.bell);
      b.turn = turn;
      while (T.canRing(b, p) === true) {
        const n = T.waiting(b).length;
        T.ring(b);
        expect(T.waiting(b).length).toBe(n - 1);
      }
      expect(b.rung ?? 0).toBe(Math.min(2, BATTLES.x2!.waves!.filter((w) => w.turn > turn).length));
      if (turn > 3) expect(T.canRing(b, p)).toMatch(/already/);
      // (the turn in which it was rung is always played to its end)
      expect(T.limit(b)).toBeGreaterThanOrEqual(turn);
      expect(verdict(b)).toBeUndefined();
    }
  });
  it('only the one who knows how can ring, and only on the bell’s tile', () => {
    const b = fresh('x2');
    expect(T.canRing(b, u(b, 'x2p'))).toBeUndefined();
    put(u(b, 'x2a'), 8, 10);
    expect(T.canRing(b, u(b, 'x2a'))).toMatch(/Only Milo/);
  });
});

describe('how many may be out', () => {
  it('a third of the company, rounded up, and the page, the line under the goal and the verdict agree', () => {
    expect([3, 5, 6, 7, 8, 10, 12].map(T.mostDown)).toEqual([1, 2, 2, 3, 3, 4, 4]);
    const word = ['no', 'one', 'two', 'three', 'four', 'five'];
    for (const id of ['x5', 'x4', 'x2', 'x3']) {
      const b = fresh(id),
        l = b.units.filter((v) => v.side === 'player' && !v.lead),
        most = T.mostDown(b.units.filter((v) => v.side === 'player').length);
      expect(BATTLES[id]!.lose).toMatch(new RegExp(`${word[most + 1]} (of your )?people|if ${word[most + 1]} `));
      for (let n = 0; n < most; n++) {
        expect(T.spareDown(b)).toBe(most - n);
        l[n]!.hp = 0;
        expect(verdict(b)).toBeUndefined();
      }
      l[most]!.hp = 0;
      expect([T.spareDown(b), verdict(b)]).toEqual([-1, 'lost']);
    }
  });
});
describe('ground that goes under', () => {
  it('can go on any turn, also after the ninth', () => {
    expect(['1', '9', 'a', 'b', 'e', ' '].map(T.turnOf)).toEqual([1, 9, 10, 11, 14, Infinity]);
    const b = fresh('x3'),
      d = BATTLES.x3!,
      was = d.sinks!;
    try {
      d.sinks = was.map((r) => r.replace(/[4-9]/g, 'c'));
      for (b.turn = 1; b.turn < 14; b.turn++) {
        T.sink(b);
        expect(b.rows[0]!.includes('~')).toBe(b.turn >= 12);
      }
    } finally {
      d.sinks = was;
    }
  });
  it('what has blue corners in one turn is water in the next, and nothing else', () => {
    for (const id of ['x1', 'x3']) {
      const b = fresh(id);
      b.units = [];
      for (let t = 1; t < 9; t++) {
        const soon = coming(b).map(String).sort(),
          was = b.rows.slice();
        b.turn++;
        const got = T.sink(b).tiles.map(String).sort();
        expect(got).toEqual(soon);
        b.rows.forEach((r, y) => [...r].forEach((c, x) => c === '~' && was[y]![x] !== '~' && expect(soon).toContain(`${x},${y}`)));
      }
    }
  });
  it('one of the company who is caught loses a quarter of their health but never the last of it, and a turn', () => {
    const b = only(fresh('x3'), 'x3a', 'x3b'),
      a = put(u(b, 'x3a'), 0, 0),
      c = put(u(b, 'x3b'), 0, 2);
    c.hp = 2;
    b.turn = 4;
    b.turn++;
    T.sink(b);
    expect(a.hp).toBe(a.stats.hp - Math.ceil(a.stats.hp / 4));
    expect(c.hp).toBe(1);
    for (const v of [a, c]) expect(terrain(b, v.x, v.y).cost.foot).toBeLessThan(90);
    begin(b, 'player');
    expect([a.done, c.done]).toEqual([true, true]);
    endTurn(b);
    for (const v of b.units) v.done = false;
    begin(b, 'player');
    expect(a.done).toBeFalsy();
  });
  it('nobody is saved by waiting for the water with them on somebody’s back', () => {
    const b = fresh('x3'),
      p = b.units.find((v) => T.isFetched(b, v))!,
      a = u(b, 'x3a');
    put(a, 0, 0);
    rescue(a, p);
    b.turn = 5;
    T.sink(b);
    expect(p.carriedBy).toBe(T.BOAT);
    expect(a.carries).toBeUndefined();
  });
  it('is won as soon as enough are on the rock, also on somebody’s back, and lost by the first who finds the boats full', () => {
    const b = fresh('x3'),
      all = b.units.filter((v) => T.isFetched(b, v)),
      g = b.goal as { need: number; boats: number };
    expect(all.length).toBe(12);
    all.slice(0, g.boats).forEach((v) => (v.carriedBy = T.BOAT));
    expect(verdict(b)).toBeUndefined();
    all[g.boats]!.carriedBy = T.BOAT;
    expect(verdict(b)).toBe('lost');
    delete all[g.boats]!.carriedBy;
    all.slice(g.boats).forEach((v, i) => put(v, i, 12));
    expect(verdict(b)).toBe('won');
  });
  it('people wait until somebody has been beside them, and then walk two tiles a turn', () => {
    const b = only(
        fresh('x3'),
        'x3a',
        ...fresh('x3')
          .units.filter((v) => v.side === 'ally')
          .slice(0, 1)
          .map((v) => v.id),
      ),
      p = b.units.find((v) => v.side === 'ally')!;
    expect(movement(p)).toBe(2);
    put(p, 5, 5);
    endTurn(b);
    expect(think(b, p).path).toHaveLength(1);
    put(u(b, 'x3a'), 5, 4);
    endTurn(b);
    expect(think(b, p).path.at(-1)).toEqual([5, 7]);
  });
  it('a rope reaches three tiles in a line, over water, never through somebody, and needs a place to land', () => {
    const b = only(fresh('x3'), 'x3a', 'x3b', 'x3c'),
      a = put(u(b, 'x3a'), 5, 11),
      c = put(u(b, 'x3b'), 5, 8),
      d = put(u(b, 'x3c'), 0, 12);
    b.rows = b.rows.map((r, y) => (y === 9 || y === 10 ? '~'.repeat(13) : r));
    expect(T.roped(b, a).map((q) => q.v.id)).toEqual(['x3b']);
    T.haul(b, a, c);
    expect(dist(a, c)).toBe(1);
    expect(terrain(b, c.x, c.y).cost.foot).toBeLessThan(90);
    put(c, 5, 8);
    put(d, 5, 9);
    expect(T.roped(b, a).map((q) => q.v.id)).toEqual(['x3c']);
    put(d, 5, 10);
    expect(T.roped(b, a)).toEqual([]);
  });
  it('whoever the rope doesn’t reach has a reason that is true', () => {
    const b = only(fresh('x3'), 'x3a', 'x3b', 'x3c'),
      a = put(u(b, 'x3a'), 5, 8),
      c = u(b, 'x3b'),
      d = put(u(b, 'x3c'), 0, 12),
      why = (x: number, y: number) => T.unroped(b, a, put(c, x, y));
    expect(why(5, 5)).toBeNull();
    expect(why(7, 8)).toBeNull();
    expect(why(5, 7)).toMatch(/already right beside/);
    expect(why(6, 6)).toMatch(/not in a straight line/);
    expect(why(5, 4)).toMatch(/4 tiles away, and the rope reaches 3/);
    put(d, 5, 6);
    expect(why(5, 5)).toMatch(/stands between/);
    // and in the battle as it begins everybody has a reason or is reached, never both
    const f = fresh('x3');
    for (const p of f.units.filter((q) => q.side === 'player'))
      for (const q of f.units.filter((v) => v !== p)) expect(!T.unroped(f, p, q)).toBe(T.roped(f, p).some((r) => r.v === q));
  });
  it('foes don’t strike people who only want to get to the rock', () => {
    const b = fresh('x3'),
      p = b.units.find((v) => T.isFetched(b, v))!;
    for (let i = 0; i < 2; i++) rest(b);
    const f = b.units.find((v) => v.side === 'enemy')!;
    expect(f).toBeDefined();
    only(b, f.id, p.id);
    put(p, f.x, f.y - 1);
    expect(think(b, f).act.kind).toBe('wait');
    expect(threat(b, f).size).toBeGreaterThan(0);
  });
  it('whoever is set down may be handed on, and nothing is left on a back that isn’t there', () => {
    const b = fresh('x3'),
      p = b.units.find((v) => T.isFetched(b, v))!,
      a = u(b, 'x3a');
    put(a, p.x, p.y - 1);
    rescue(a, p);
    drop(b, a, p.x + 1, p.y);
    expect([a.carries, p.carriedBy]).toEqual([undefined, undefined]);
    expect(canRescue(b, u(b, 'x3b'), p)).toBe(true);
  });
});

describe('how hard they are', () => {
  const share = (id: string, k: keyof typeof KINDS, bell?: 'never' | 'once') => {
    const n = 16,
      g = Array.from({ length: n }, (_, i) => game(id, { ...KINDS[k]!, ...(bell && { bell }) }, i * 7919 + 11));
    return g.filter((q) => q.won).length / n;
  };
  it('somebody who looks at the lines wins in the smoke, and somebody who doesn’t loses', () => {
    expect(share('x4', 'sharp')).toBeGreaterThan(0.7);
    expect(share('x4', 'plain')).toBeLessThan(0.8);
  }, 90_000);
  it('with the bell and without it both ways can be won', () => {
    expect(share('x2', 'sharp', 'never')).toBeGreaterThan(0.4);
    expect(share('x2', 'sharp', 'once')).toBeGreaterThan(0.5);
  }, 90_000);
  it('with ropes and hands enough people are fetched, and without them they aren’t', () => {
    expect(share('x3', 'fair')).toBeGreaterThan(0.7);
    expect(share('x3', 'plain')).toBeLessThan(0.3);
  }, 90_000);
});
