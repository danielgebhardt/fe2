/** What the full reviews found that no test had noticed: a small test for each, seen failing without the rule. */
import { describe, expect, it } from 'vitest';
import { begin, byId, canDrink, canPlay, cls, drink, item, movement, pipe, raises, reach, rescue } from '../../src/rules/battle.ts';
import { cornersOf, DOWN, forsaken } from '../../src/rules/corners.ts';
import { ITEMS, STATS } from '../../src/rules/data.ts';
import { chill, freeze, rouse } from '../../src/rules/names.ts';
import { carried, hero, start, stowed, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { open, PLACES, WHOLE } from '../../src/story/route.ts';
import { party } from '../parties.ts';

const co = (ids = Object.keys(CAST)): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  put = (u: Unit, x: number, y: number) => Object.assign(u, { x, y }),
  who = (b: Battle, id: string) => byId(b, id)!,
  charms = Object.values(ITEMS).filter((i) => i.use === 'boost');

describe('things that are used up', () => {
  it('a charm is never wasted: it raises what it says, or can’t be used', () => {
    expect(new Set(charms.map((i) => i.stat)).size).toBeGreaterThan(6);
    for (const i of charms)
      for (const missing of [0, 1, 5]) {
        const b = start('c9', co(), null, 1),
          u = who(b, 'edda'),
          s = STATS.find((k) => k === i.stat);
        if (!s) continue;
        const c = carried(i.id),
          n = Math.min(missing, i.amount!);
        u.items = [c];
        u.stats[s] = cls(u).cap[s] - missing;
        u.hp = u.stats.hp - 3;
        expect(canDrink(u, i), `${i.name}, ${missing} below the most`).toBe(missing > 0);
        expect(raises(u, i)).toBe(n);
        if (!missing) continue;
        const [was, hp] = [u.stats[s], u.hp],
          r = drink(b, u, c);
        expect([r.stat, r.n]).toEqual([s, n]);
        expect(u.stats[s]).toBe(was + n);
        expect(u.hp).toBe(hp + (s === 'hp' ? n : 0));
        expect(u.items).toEqual([]);
      }
  });
  it('a second pair of boots adds to the first', () => {
    const b = start('c9', co(), null, 1),
      u = who(b, 'edda'),
      m = movement(u);
    u.items = [carried('boots'), carried('boots')];
    for (const c of [...u.items]) drink(b, u, c);
    expect(movement(u)).toBe(m + 2 * ITEMS.boots!.amount!);
  });
  it('a cure takes the poison away and nothing else', () => {
    const b = start('c9', co(), null, 1),
      u = who(b, 'edda'),
      c = carried(Object.values(ITEMS).find((i) => i.use === 'cure')!.id);
    u.items = [c];
    expect(canDrink(u, item(c))).toBe(false);
    u.status = [
      { kind: 'poison', turns: 3 },
      { kind: 'ward', turns: 3 },
    ];
    expect(canDrink(u, item(c))).toBe(true);
    drink(b, u, c);
    expect(u.status).toEqual([{ kind: 'ward', turns: 3 }]);
  });
});

describe('what a battle hands out', () => {
  it('reaches everybody it is meant for, also with full hands, and nothing gets lost', () => {
    const all = Object.values(BATTLES).filter((d) => d.gives);
    expect(all.length).toBeGreaterThan(1);
    for (const d of all) {
      const c = party(d.id, 'full').co,
        had = (us: Unit[], w: { id: string }[]) => [...us.flatMap((u) => u.items), ...w].map((i) => i.id).sort(),
        b = start(d.id, c, null, 1),
        there = c.units.filter((u) => byId(b, u.id));
      let n = 0;
      for (const [w, i] of d.gives!) {
        if (!byId(b, w)) continue;
        n++;
        expect(
          who(b, w).items.some((q) => q.id === i),
          `${w} in ${d.id}`,
        ).toBe(true);
        expect(who(b, w).items[0]).toEqual(c.units.find((u) => u.id === w)!.items[0]);
      }
      expect(stowed(b)).toHaveLength(n);
      const now = had(
        b.units.filter((u) => there.some((t) => t.id === u.id)),
        b.convoy,
      );
      expect(now).toEqual([...had(there, c.convoy), ...d.gives!.filter(([w]) => byId(b, w)).map(([, i]) => i)].sort());
      // with a hand free nobody puts anything away
      for (const [w] of d.gives!) c.units.find((u) => u.id === w)?.items.pop();
      expect(stowed(start(d.id, c, null, 1))).toEqual([]);
      // and whoever has one already isn't given another
      for (const [w, i] of d.gives!) {
        const u = c.units.find((q) => q.id === w);
        if (!u) continue;
        u.items = [u.items[0]!, { id: i, uses: 3 }];
        expect(who(start(d.id, c, null, 1), w).items, `${w} in ${d.id}`).toEqual(u.items);
      }
    }
  });
});

describe('a piper', () => {
  const pipers = Object.keys(CAST).filter((id) => cls(hero(id)).plays);
  it('never plays for another piper, or two of them would go on for ever', () => {
    const b = start('c26', co(['tamsin', 'edda', pipers[0]!]), null, 1),
      p = who(b, pipers[0]!),
      q = { ...structuredClone(p), id: 'double', done: true },
      e = who(b, 'edda');
    b.units = [put(p, 5, 5), put(q, 6, 5), put(e, 5, 6)];
    e.done = true;
    expect([canPlay(p, e), canPlay(p, q)]).toEqual([true, false]);
  });
  it('can’t play anybody loose from a word that holds them to their tile', () => {
    const ours = ['tamsin', pipers[0]!, 'edda', 'hob', 'jory', 'linnet', 'garrick', 'magnus'],
      b = start('c26', co(ours), null, 1),
      c = cornersOf(b).find((q) => q.word === 'stand')!,
      p = who(b, pipers[0]!),
      e = b.units.find((u) => u.side === 'player' && u !== p && !u.lead && !c.who.includes(u.id))!,
      free = b.units.find((u) => u.side === 'player' && c.who.includes(u.id))!;
    for (const [u, held] of [
      [e, true],
      [free, false],
    ] as const) {
      const f = start('c26', co(ours), null, 1),
        [x, y] = c.at,
        v = who(f, u.id),
        side = [-1, 1].find((d) => reach(f, put(v, x + d, y)).stop.size > 1)!;
      f.units = [who(f, c.by), v, put(who(f, p.id), x + 2 * side, y)];
      put(v, x + side, y);
      begin(f, 'player');
      expect(reach(f, v).stop.size === 1, `${v.id} at the start`).toBe(held);
      v.done = true;
      pipe(f, who(f, p.id), v);
      expect(v.done).toBe(false);
      expect(reach(f, v).stop.size === 1, `${v.id} after the tune`).toBe(held);
    }
  });
});

describe('people who are called or carried', () => {
  it('whoever is woken needs a moment', () => {
    const b = start('c25', co(), null, 1),
      v = b.units.find((u) => u.held)!;
    v.held = 1;
    v.done = false;
    expect(rouse(b, who(b, 'tamsin'), v)).toBe(true);
    expect(v.done).toBe(true);
  });
  it('the cold takes nothing from somebody who is carried', () => {
    const id = Object.values(BATTLES).find((d) => d.cold)!.id,
      b = start(id, co(), null, 1),
      [u, v] = [who(b, 'tamsin'), who(b, 'edda')];
    b.units = [u, v];
    b.rows = b.rows.map((r) => r.replaceAll('U', 'R'));
    b.turn = 5;
    for (const q of [u, v]) q.frost = { n: 9, x: q.x, y: q.y };
    expect(chill(b, v)).toBeGreaterThan(0);
    rescue(u, v);
    v.frost = { n: 9, x: v.x, y: v.y };
    expect(chill(b, v)).toBe(0);
    expect(freeze(b).map((f) => f.id)).toEqual(['tamsin']);
    expect(v.frost.n).toBe(9);
  });
  it('nor does the word that hurts whoever is alone', () => {
    const b = start('c26', co(), null, 1),
      c = cornersOf(b).find((q) => q.word === 'swear')!,
      [u, v] = b.units.filter((q) => q.side === 'player' && !c.who.includes(q.id)) as [Unit, Unit];
    b.units = [who(b, c.by), put(u, c.at[0] + 1, c.at[1]), put(v, 0, 0)];
    expect(forsaken(b, u)).toBeGreaterThan(0);
    rescue(u, v);
    expect([forsaken(b, u) > 0, forsaken(b, v)]).toEqual([true, 0]);
  });
  it('those who guard the corners stay down as long as the page says', () => {
    const word = ['no', 'one', 'two', 'three', 'four'][DOWN]!;
    expect(BATTLES.c26!.how).toMatch(new RegExp(`${word} turns`));
  });
});

it('side battles that weren’t fought before the point of no return stay shut, and those that were stay open', () => {
  const last = PLACES.find((p) => p.closes)!.battle!,
    before = WHOLE.slice(0, WHOLE.indexOf(last)).filter((id) => id[0] !== 's'),
    sides = PLACES.filter((p) => p.side && p.battle && p.needs.every((n) => before.includes(n)));
  expect(sides.length).toBeGreaterThan(5);
  for (const p of sides) {
    expect(open(p, before), p.id).toBe(true);
    expect(open(p, [...before, last]), p.id).toBe(false);
    expect(open(p, [...before, last, p.battle!]), p.id).toBe(true);
  }
});
