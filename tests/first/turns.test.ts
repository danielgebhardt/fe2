import { describe, expect, it } from 'vitest';
import { begin, byId, depart, dist, fight, forecast, gone, pens, perfect, reach, rescue, shut, tally, unitAt, verdict } from '../../src/rules/battle.ts';
import { think } from '../../src/rules/ai.ts';
import { coming, ebb, floods, lasts, shift, smash, stateOn } from '../../src/rules/ground.ts';
import { foe, hero, start } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES, type Def } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';

const field = (units: Unit[], rows = Array(9).fill('.........')): Battle => ({
  id: 'p0',
  rows: [...rows],
  turn: 1,
  phase: 'player',
  units,
  gone: [],
  gold: 0,
  seed: 5,
  goal: { kind: 'rout' },
  flags: {},
  bonds: {},
  ranks: {},
  convoy: [],
  casual: false,
  found: [],
});
const at = (u: Unit, x: number, y: number) => Object.assign(u, { x, y });
const bad = (cls: string, items: string[], x: number, y: number, more = {}) => foe({ cls, lv: 3, items, ...more } as never, x, y, `${cls}${x}`);
/** a small battle of its own, for as long as a check takes */
const lend = (d: Partial<Def>, f: () => void) => {
  BATTLES.zz = { ...BATTLES.p0!, id: 'zz', marks: [], start: {}, foes: {}, houses: {}, ...d } as Def;
  try {
    f();
  } finally {
    delete BATTLES.zz;
  }
};

describe('leaving one by one', () => {
  it('is over when the last one is out, and whoever is carried goes along', () => {
    const t = at(hero('tamsin'), 1, 1),
      h = at(hero('hob'), 2, 1),
      c = at(hero('corbin'), 3, 1),
      b = field([t, h, c, bad('soldier', ['ironlance'], 8, 8)]);
    b.goal = { kind: 'leave', tiles: [[1, 1]] };
    rescue(c, t);
    expect(verdict(b)).toBeUndefined();
    depart(b, c);
    expect(gone(b, t)).toBe(true);
    expect(unitAt(b, 3, 1)).toBeUndefined();
    expect(verdict(b)).toBeUndefined();
    depart(b, h);
    expect(verdict(b)).toBe('won');
  });
  it('with a wall, the lead leaves and the others only have to be past it', () => {
    const t = at(hero('tamsin'), 1, 8),
      h = at(hero('hob'), 2, 3),
      c = at(hero('corbin'), 3, 6),
      b = field([t, h, c]);
    b.goal = { kind: 'leave', tiles: [[1, 8]], wall: 4 };
    expect(tally(b)).toBe('1 still north of the wall');
    depart(b, t);
    expect(verdict(b)).toBeUndefined();
    h.y = 5;
    expect(tally(b)).toBe('Everybody is past the wall');
    expect(verdict(b)).toBe('won');
  });
  it('is lost when the lead falls', () => {
    const t = at(hero('tamsin'), 1, 1),
      b = field([t]);
    b.goal = { kind: 'leave', tiles: [[1, 1]] };
    t.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
  it("puts everybody out of the foe's reach", () => {
    const h = at(hero('hob'), 2, 1),
      f = bad('soldier', ['ironlance'], 3, 1),
      b = field([h, f, at(hero('tamsin'), 8, 8)]);
    depart(b, h);
    expect(think(b, f).act.kind).toBe('wait');
  });
});
describe("somebody who can't be beaten", () => {
  it('takes no harm, and leaves the others a last point of health', () => {
    const g = bad('paladin', ['silverlance'], 4, 4, { iron: true, mild: true, mov: -4 }),
      h = at(hero('hob'), 4, 5),
      b = field([g, h]);
    expect(forecast(b, h, h.items[0]!, g).a.dmg).toBe(0);
    g.stats.pow = 60;
    g.stats.skl = 60;
    for (let i = 0; i < 5; i++) fight(b, g, g.items[0]!, h);
    expect(h.hp).toBe(1);
    expect(g.hp).toBe(g.stats.hp);
    expect(b.gone).toEqual([]);
    const t = at(hero('tamsin'), 5, 4);
    b.units.push(t);
    while (t.hp > 0) fight(b, g, g.items[0]!, t);
    expect(verdict(b)).toBe('lost');
  });
  it('comes on slowly', () => {
    const g = bad('paladin', ['silverlance'], 0, 0, { mov: -4 });
    expect(Math.max(...[...reach(field([g]), g).all.values()].map((q) => q.cost))).toBe(4);
  });
});
describe('ground that changes', () => {
  const flow = {
      kind: 'gate' as const,
      first: 3,
      stay: [2, 1] as [number, number],
      rows: ['..O..'],
      names: ['shut', 'open'] as [string, string],
      until: 'cap',
    },
    d = { rows: ['..G..'], flow };
  it('goes by the turn', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((t) => stateOn(flow, t))).toEqual([0, 0, 1, 0, 0, 1, 0]);
  });
  it('says a turn ahead what comes, opens, and waits for whoever stands in it', () =>
    lend(d, () => {
      const h = at(hero('hob'), 0, 0),
        cap = bad('warrior', ['handaxe'], 4, 0, { id: 'cap' }),
        b = { ...field([h, cap], ['..G..']), id: 'zz' };
      expect(lasts(b)).toBe(2);
      expect(coming(b)).toEqual([]);
      b.turn = 2;
      expect(coming(b)).toEqual([[2, 0]]);
      expect(shift(b).tiles).toEqual([]);
      b.turn = 3;
      shift(b);
      expect(b.rows).toEqual(['..O..']);
      h.x = 2;
      b.turn = 4;
      shift(b);
      expect(b.rows).toEqual(['..O..']);
      h.x = 1;
      shift(b);
      expect(b.rows).toEqual(['..G..']);
      cap.hp = 0;
      shift(b);
      expect(b.rows).toEqual(['..O..']);
      expect(lasts(b)).toBe(0);
      expect(coming(b)).toEqual([]);
    }));
  it('carries whoever the water catches ashore, and nobody drowns', () =>
    lend({ rows: ['.sss.'], flow: { ...flow, kind: 'tide', rows: ['.~~~.'], until: undefined } }, () => {
      const h = at(hero('hob'), 2, 0),
        s = at(hero('signe'), 3, 0),
        t = at(hero('tamsin'), 1, 0),
        b = { ...field([h, s, t], ['.sss.']), id: 'zz', turn: 3 };
      h.hp = 3;
      const full = s.hp;
      const r = shift(b);
      expect(b.rows).toEqual(['.~~~.']);
      expect(r.washed.map((w) => w.id).sort()).toEqual(['hob', 'tamsin']);
      expect(h.hp).toBe(1);
      expect(s.hp).toBe(full);
      expect([h.x, t.x].sort()).toEqual([0, 4]);
    }));
});
describe('those who have a place to go to', () => {
  const cart = (x: number, y: number, to: [number, number]) => bad('soldier', [], x, y, { side: 'ally', ai: 'walk', to });
  it('walk there, and wait while a foe is close', () => {
    const c = cart(0, 0, [8, 0]),
      f = bad('fighter', ['ironaxe'], 7, 3),
      b = field([c, f]);
    b.goal = { kind: 'bring', need: 1, tiles: [[8, 0]] };
    const o = think(b, c);
    expect(o.path.at(-1)![0]).toBeGreaterThan(2);
    expect(o.act.kind).toBe('wait');
    f.x = 3;
    f.y = 1;
    expect(dist(at(c, think(b, c).path.at(-1)![0], 0), f)).toBeGreaterThan(2);
    f.hp = 0;
    at(c, 5, 0);
    expect(think(b, c).act.kind).toBe('leave');
    depart(b, c);
    expect(verdict(b)).toBe('won');
  });
  it('are safe once no foe is left and none is still to come', () => {
    const c = cart(0, 0, [8, 0]),
      f = bad('fighter', ['ironaxe'], 7, 3),
      b = field([c, f]);
    b.goal = { kind: 'bring', need: 1, tiles: [[8, 0]] };
    f.hp = 0;
    b.flags.more = true;
    expect(verdict(b)).toBeUndefined();
    b.flags.more = false;
    expect(verdict(b)).toBe('won');
    expect(perfect(b)).toBe(true);
    c.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
  it('count as lost when too few are left', () => {
    const a = cart(0, 0, [8, 0]),
      c = cart(0, 1, [8, 0]),
      b = field([a, c]);
    b.goal = { kind: 'bring', need: 2, tiles: [[8, 0]] };
    b.flags.more = true;
    expect(verdict(b)).toBeUndefined();
    a.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
  it('break down what is in the way, in two blows', () =>
    lend({ rows: ['....#', '....#', '....#'] }, () => {
      const s = bad('fighter', ['ironaxe'], 0, 1, { ai: 'seek', to: [3, 1] }),
        b = { ...field([s], ['.#...', '.B...', '.#...']), id: 'zz' };
      b.goal = { kind: 'guard', x: 3, y: 1, turns: 5 };
      expect(think(b, s).act).toMatchObject({ kind: 'smash', x: 1, y: 1 });
      expect(smash(b, 1, 1)).toBe('cracked');
      expect(think(b, s).act.kind).toBe('smash');
      expect(smash(b, 1, 1)).toBe('broken');
      expect(b.rows[1]).toBe('.....');
      const o = think(b, s);
      expect(o.path.at(-1)).toEqual([3, 1]);
      s.x = 3;
      expect(verdict(b)).toBe('lost');
      s.x = 2;
      b.turn = 6;
      expect(verdict(b)).toBe('won');
    }));
  it('go past people to get there, and strike whoever stands beside the road', () => {
    const s = bad('fighter', ['ironaxe'], 0, 4, { ai: 'seek', to: [8, 4] }),
      h = at(hero('hob'), 3, 1),
      b = field([s, h]);
    expect(think(b, s).path.at(-1)![0]).toBe(5);
    at(h, 5, 3);
    const o = think(b, s);
    expect(o.path.at(-1)).toEqual([5, 4]);
    expect(o.act).toMatchObject({ kind: 'attack', target: 'hob' });
  });
});
it('a named one is whom every foe goes for', () => {
  const f = bad('fighter', ['ironaxe'], 4, 4),
    h = at(hero('hob'), 4, 3),
    l = at(hero('linnet'), 4, 5),
    b = field([f, h, l]);
  b.mark = 'hob';
  expect(think(b, f).act).toMatchObject({ target: 'hob' });
  b.mark = 'linnet';
  expect(think(b, f).act).toMatchObject({ target: 'linnet' });
});
it('the hunter comes on the fourth turn and follows', () => {
  const b = start('c7', { units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }, null);
  expect(byId(b, 'garrick')).toBeUndefined();
  expect(byId(b, 'rhosyn')).toBeUndefined();
  b.turn = 3;
  shift(b);
  expect(b.rows[24]).toContain('O');
  begin(b, 'enemy');
});
describe('pens to be opened', () => {
  const pen = (open: number, lost: number) => {
    const b = field([at(hero('tamsin'), 1, 1), bad('fighter', ['ironaxe'], 8, 8)], ['.........', '.........', 'QQQQ.....']);
    b.goal = { kind: 'free', need: 3 };
    b.rows[2] = 'q'.repeat(lost) + 'Q'.repeat(4 - lost) + '.....';
    for (let i = 0; i < open; i++) b.flags[`seen:${3 - i},2`] = true;
    return b;
  };
  it('are counted, and only the shut ones are marked', () => {
    const b = pen(1, 1);
    expect(pens(b)).toEqual({ open: 1, lost: 1, left: 2 });
    expect(shut(b)).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(tally(b)).toBe('1 open, 2 to go, 1 lost');
  });
  it('are won once none is shut, and lost as soon as too few can be opened', () => {
    expect(verdict(pen(1, 1))).toBeUndefined();
    expect(verdict(pen(3, 1))).toBe('won');
    expect(verdict(pen(1, 2))).toBe('lost');
    expect(verdict(pen(4, 0))).toBe('won');
    expect([perfect(pen(4, 0)), perfect(pen(3, 1))]).toEqual([true, false]);
  });
});
describe('the sands', () => {
  const sands: Partial<Def> = {
    rows: ['..zzzzzzz.', '..zzzzzzz.'],
    flow: { kind: 'tide', first: 4, stay: [3, 2], rows: ['..~~~~~~~.', '..~~~~~~~.'], names: ['Low water', 'High water'] },
    goal: { kind: 'bring', need: 1, tiles: [[9, 0]] },
  };
  const cart = (x: number, y: number) =>
    Object.assign(foe({ cls: 'cart', lv: 1, items: [] } as never, x, y, 'cart'), { side: 'ally', ai: 'walk', to: [9, 0] }) as Unit;
  const here = (u: Unit[], turn: number, wet = false): Battle => ({ ...field(u, wet ? sands.flow!.rows : sands.rows), id: 'zz', turn, goal: sands.goal! });
  it('are known as ground that floods only while they are dry', () =>
    lend(sands, () => {
      expect(floods(here([], 1)).size).toBe(14);
      expect(floods(here([], 4, true)).size).toBe(0);
      expect(ebb(here([], 4, true))).toEqual(sands.rows);
    }));
  it('are not walked on when the water would be back too soon', () =>
    lend(sands, () => {
      const c = cart(1, 0),
        ends = (turn: number, wet = false) => {
          const o = think(here([c], turn, wet), c);
          return o.path.at(-1)![0];
        };
      expect(ends(1)).toBeGreaterThan(1);
      expect(ends(3)).toBe(1);
      expect(ends(4, true)).toBe(1);
    }));
});
