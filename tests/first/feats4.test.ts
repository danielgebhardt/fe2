/** The rules of chapters 18 to 20 and the side battles beside them, one at a time, like `feats.test.ts`. */
import { describe, expect, it } from 'vitest';
import { convinced, fresh, homecoming, newcomers } from '../../src/game/save.ts';
import { think, threat } from '../../src/rules/ai.ts';
import { begin, byId, canRescue, dist, endTurn, key, perfect, unitAt, verdict, witnessed } from '../../src/rules/battle.ts';
import { bruise, again, burned, dive, featsAt, payday, perform, piles, release, rolls, struckOf } from '../../src/rules/feats.ts';
import { aided, arrivals, few, hero, standing, seats, start, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { PLACES } from '../../src/story/route.ts';

const FEW = ['tamsin', 'edda', 'hob', 'corbin', 'linnet', 'magnus', 'lucan', 'signe', 'rhosyn'],
  co = (ids = FEW): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  field = (id: string): Battle => start(id, co(), null, 1),
  put = (u: Unit, x: number, y: number) => {
    u.x = x;
    u.y = y;
    return u;
  },
  foes = (b: Battle) => b.units.filter((u) => u.side === 'enemy'),
  /** a row of open ground where nobody stands, for a small scene of its own */
  alone = (b: Battle, ...us: Unit[]) => (b.units = us);

describe('the one whose life a battle is about', () => {
  const hall = () => {
    const b = field('c18'),
      v = byId(b, 'veyne')!;
    return { b, v, t: byId(b, 'tamsin')! };
  };
  it('is only struck at by those who came for them, and the others go for the company', () => {
    const { b, v, t } = hall(),
      f = foes(b).find((u) => !u.hunts)!,
      r = foes(b).find((u) => u.hunts)!;
    put(v, 7, 5);
    put(t, 9, 5);
    alone(b, v, t, f);
    put(f, 8, 5);
    const a = think(b, f).act;
    expect(a.kind === 'attack' && a.target).toBe('tamsin');
    alone(b, v, r);
    put(r, 8, 5);
    const o = think(b, r).act;
    expect(o.kind === 'attack' && o.target).toBe('veyne');
    alone(b, v, f);
    expect(think(b, f).act.kind).toBe('wait');
  });
  it('those who came for them walk past the company to get there', () => {
    const { b, v, t } = hall(),
      r = foes(b).find((u) => u.hunts)!;
    r.ai = 'charge';
    alone(b, put(v, 13, 7), put(t, 1, 14), put(r, 3, 6));
    const to = think(b, r).path.at(-1)!;
    expect(Math.abs(to[0] - v.x) + Math.abs(to[1] - v.y)).toBeLessThan(dist(r, v));
    const o = think(b, r).act;
    expect(o.kind === 'attack' && o.target === 'tamsin').toBe(false);
  });
  it('nobody strikes at a thing that nothing hurts', () => {
    const b = field('s12'),
      cart = byId(b, 'firewood')!,
      f = foes(b).find((u) => !u.boss)!;
    alone(b, put(cart, 7, 9), put(f, 8, 9));
    expect(think(b, f).act.kind).toBe('wait');
  });
  it('loses the battle by falling, and is not carried away from it', () => {
    const { b, v, t } = hall();
    t.stats.con = 40;
    expect(canRescue(b, t, v)).toBe(false);
    expect(verdict(b)).toBeUndefined();
    v.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
});

describe('those who step in where hardly anybody is left', () => {
  it('come only for a company that can not fill its places, the more the fewer are left, and stand on free ground', () => {
    let n = 0;
    for (const d of Object.values(BATTLES).filter((q) => q.aid)) {
      n++;
      const names = new Set(d.aid!.who.map(([c]) => (d.along?.[c] ?? d.foes[c])!.name)),
        there = (ids: string[], lost: string[] = []) => {
          const b = start(d.id, co(ids), null, 1, undefined, lost);
          expect(
            b.units.filter((u) => b.units.some((v) => v !== u && v.x === u.x && v.y === u.y)).map((u) => u.id),
            d.id,
          ).toEqual([]);
          // (and nobody of the company can be put where one of them stands)
          expect(
            standing(b).filter(([x, y]) => b.units.some((u) => names.has(u.name) && u.x === x && u.y === y)),
            d.id,
          ).toEqual([]);
          const come = b.units.filter((u) => names.has(u.name) && (u.guest || u.side === 'ally')).length;
          expect(aided(d, b), d.id).toBe(come ? d.aid!.note[come > 1 ? 1 : 0] : undefined);
          // (one that was kept before anybody stepped in here says nothing about them, however few there are)
          expect(aided(d, { ...b, units: b.units.filter((u) => !names.has(u.name)) }), d.id).toBeUndefined();
          return come;
        },
        all = [...FEW, 'finch', 'wystan', 'garrick', 'perpetua', 'emeric', 'nadira'];
      expect(there(all), d.id).toBe(0);
      // one after the other falls, and it is said how many step in, for as long as the battle lasts, and nothing where nobody came
      let last = 0;
      for (let left = Math.min(all.length, d.slots!); left > 0; left--) {
        const lost = all.slice(left),
          short = few(d, co(all.slice(0, left)).units, lost),
          come = there(all.slice(0, left), lost);
        expect(come, `${d.id}, ${short} short`).toBe(
          // (chapter 8: one for five or four people, two for three, three for two and four for somebody alone)
          Math.min(d.aid!.who.length, d.id === 'c8' ? [0, 0, 0, 0, 0, 1, 1, 2, 3, 4][short]! : Math.ceil(short / 2)),
        );
        expect(come).toBeGreaterThanOrEqual(last);
        last = come;
      }
      expect(last, d.id).toBeGreaterThan(3);
    }
    expect(n).toBeGreaterThan(1);
  });
});

describe('a line that breaks', () => {
  it('stands until its turn, and walks for the edge from then on', () => {
    const b = field('c19'),
      line = b.units.filter((u) => u.side === 'ally' && u.to),
      at = BATTLES.c19!.breaks!.turn;
    expect(line.length).toBeGreaterThanOrEqual(12);
    begin(b, 'player');
    expect(line.some((u) => u.ai === 'walk')).toBe(false);
    b.turn = at;
    begin(b, 'player');
    expect(line.every((u) => u.ai === 'walk')).toBe(true);
    const u = line[0]!,
      end = think(b, u).path.at(-1)!;
    expect(end[1]).toBeGreaterThan(u.y);
  });
});

describe('the general who can not be stopped', () => {
  it('stands still as long as somebody of the company is near enough, and never strikes at them', () => {
    const b = field('c19'),
      c = put(byId(b, 'crane')!, 8, 5),
      w = put(
        b.units.find((u) => u.side === 'ally')!,
        8,
        7,
      ),
      t = put(byId(b, 'tamsin')!, 10, 5); // (two tiles, as it says everywhere)
    alone(b, c, w, t);
    expect(think(b, c)).toMatchObject({ path: [[8, 5]], act: { kind: 'wait' } });
    expect(threat(b, c).size).toBe(0);
    put(t, 11, 5);
    const a = think(b, c).act;
    expect(a.kind === 'attack' && a.target).toBe(w.id);
    alone(b, c, put(t, 8, 12));
    expect(think(b, c).act.kind).toBe('wait');
  });
});

describe('orders', () => {
  it('two are named before the company moves, they act twice, and nobody does once the leader is down', () => {
    const b = field('c20'),
      n = BATTLES.c20!.orders!.n,
      by = byId(b, BATTLES.c20!.orders!.by)!;
    const dawn = begin(b, 'player');
    expect(dawn.filter((q) => q.told).map((q) => q.id)).toEqual(b.told);
    expect(b.told!.length).toBe(n);
    expect(b.told).not.toContain(by.id);
    // they are the nearest of those who come
    const ours = b.units.filter((u) => u.side !== 'enemy'),
      near = (u: Unit) => Math.min(...ours.map((v) => dist(u, v))),
      farthest = Math.max(...b.told!.map((id) => near(byId(b, id)!)));
    for (const u of foes(b).filter((q) => q !== by && !['hold', 'heal', 'raze'].includes(q.ai ?? '') && !b.told!.includes(q.id)))
      expect(near(u)).toBeGreaterThanOrEqual(farthest);
    expect([...payday(b)].sort()).toEqual([...b.told!].sort());
    // nobody is told to who stays where they are, only heals, or has come to burn houses
    const calm = structuredClone(b);
    for (const ai of ['hold', 'heal', 'raze'] as const) {
      for (const id of b.told!) byId(calm, id)!.ai = ai;
      begin(calm, 'player');
      for (const id of b.told!) expect(calm.told, ai).not.toContain(id);
    }
    begin(b, 'enemy');
    const [one] = b.told!,
      u = byId(b, one!)!;
    expect(again(u)).toBe(true);
    expect(again(u)).toBe(false);
    begin(b, 'player');
    by.hp = 0;
    expect(payday(b).size).toBe(0);
    begin(b, 'enemy');
    expect(b.units.some((q) => q.paid)).toBe(false);
  });
});

describe('a village with torches in it', () => {
  const burn = (b: Battle, n: number) => {
    const at = Object.keys(BATTLES.c20!.villages!).slice(0, n);
    for (const k of at) {
      const [x, y] = k.split(',').map(Number) as [number, number];
      b.rows[y] = b.rows[y]!.slice(0, x) + 'r' + b.rows[y]!.slice(x + 1);
    }
  };
  it('is lost with the third house, and won when the leader falls before that', () => {
    const b = field('c20');
    expect([burned(b), perfect(b)]).toEqual([0, true]);
    burn(b, 2);
    expect([burned(b), perfect(b), verdict(b)]).toEqual([2, false, undefined]);
    expect(witnessed(b)).toContain('broken');
    const won = structuredClone(b);
    byId(won, 'trent')!.hp = 0;
    expect(verdict(won)).toBe('won');
    burn(b, 3);
    expect(verdict(b)).toBe('lost');
  });
  it('counts how many of its own garrison were struck down, and only those', () => {
    const b = field('c20'),
      own = foes(b).filter((u) => u.name === BATTLES.c20!.spare!.name),
      other = foes(b).find((u) => !own.includes(u) && !u.boss)!;
    expect(own.length).toBeGreaterThan(4);
    other.hp = 0;
    expect(struckOf(b)).toBe(0);
    own[0]!.hp = own[1]!.hp = 0;
    expect(struckOf(b)).toBe(2);
    expect(witnessed(b)).toContain('struck:2');
  });
  it('and whether their captain or a friend beside them fell, which the scene afterwards asks', () => {
    const b = field('c20');
    expect(witnessed(b).some((w) => w.startsWith('fell:'))).toBe(false);
    byId(b, 'fennimore')!.hp = 0;
    expect(witnessed(b)).toContain('fell:fennimore');
    byId(b, 'crane')!.hp = 0;
    expect(witnessed(b)).toContain('fell:crane');
  });
  it('somebody comes along afterwards only if few enough were struck down, in one of the two battles that count', () => {
    const p = PLACES.find((q) => q.trusts)!,
      { who, most, of } = p.trusts!,
      g = (...seen: string[]) => ({ ...fresh(1, true), co: co(), seen });
    expect(convinced(g(), p.battle!)).toEqual([]);
    for (const c of of) {
      expect(newcomers(g(`saw:${c}:struck:${most}`), p.battle!)).toContain(who);
      expect(newcomers(g(`saw:${c}:struck:${most + 1}`), p.battle!)).not.toContain(who);
    }
    expect(convinced({ ...g(`saw:${of[0]}:struck:0`), lost: [who] }, p.battle!)).toEqual([]);
  });
});

describe('piles of logs', () => {
  it('strike everybody in their way, spare the last health of the company, and are gone after that', () => {
    const b = field('s12'),
      y = b.rows.findIndex((r) => r.includes('&')),
      x = b.rows[y]!.indexOf('&'),
      r = byId(b, 'rosamund')!,
      own = byId(b, 'dagny')!,
      [p, q] = foes(b) as [Unit, Unit];
    alone(b, put(r, x - 1, y), put(p, x, y + 2), put(own, x, y + 3), put(q, x, y + 5));
    p.hp = 60;
    q.hp = 1;
    own.hp = 5;
    expect(piles(b, r.x, r.y)).toContainEqual([x, y]);
    expect(rolls(b, x, y).hits.map((u) => u.id)).toEqual([p.id, own.id, q.id]);
    expect(bruise(b, own)).toBe(4);
    const f = featsAt(b, r, r.x, r.y).find((k) => k.k === 'roll')!;
    perform(b, r, f);
    expect([p.hp, own.hp, q.hp]).toEqual([60 - BATTLES.s12!.logs!.hurt, 1, 0]);
    expect(b.rows[y]![x]).toBe('.');
    expect(piles(b, r.x, r.y)).toEqual([]);
  });
  it('stop at the first thing that nobody could walk through, are only let go at somebody, and drop whoever was carried', () => {
    const b = field('s12'),
      y = b.rows.findIndex((r) => r.includes('&')),
      x = b.rows[y]!.indexOf('&'),
      r = byId(b, 'rosamund')!,
      own = byId(b, 'dagny')!,
      [p] = foes(b) as [Unit],
      can = () => featsAt(b, r, r.x, r.y).some((k) => k.k === 'roll');
    alone(b, put(r, x - 1, y), put(own, x, y + 2));
    expect(can()).toBe(false);
    alone(b, r, put(p, x, y + 4), own);
    expect(can()).toBe(true);
    own.carriedBy = p.id;
    p.carries = own.id;
    p.hp = 1;
    const wall = structuredClone(b);
    wall.rows[y + 2] = '#'.repeat(wall.rows[y + 2]!.length);
    expect(rolls(wall, x, y).way).toEqual([[x, y + 1]]);
    expect(rolls(wall, x, y).hits).toEqual([]);
    release(b, x, y);
    expect([p.hp, own.carriedBy]).toEqual([0, undefined]);
  });
});

describe('a tale', () => {
  it('is played by the people in it, and brings nobody home but its prize', () => {
    const g = fresh(1, false);
    g.co = { ...co(), gold: 700, convoy: [{ id: 'elixir', uses: 3 }] };
    const before = structuredClone(g.co),
      b = start('s12', g.co, null, 1);
    expect(b.units.filter((u) => u.side === 'player').every((u) => !FEW.includes(u.id))).toBe(true);
    expect(seats(BATTLES.s12!, [])).toBe(0);
    expect(b.convoy).toEqual([]);
    for (const u of b.units) if (u.side === 'player' && !u.lead) u.hp = 0;
    b.gold = 5;
    for (let i = 0; i < 3; i++) endTurn(b);
    b.bonds['garrick+tamsin'] = 40;
    homecoming(g, b);
    expect(g.lost).toEqual([]);
    expect(g.co.units.map((u) => [u.id, u.level, u.exp, u.items])).toEqual(before.units.map((u) => [u.id, u.level, u.exp, u.items]));
    expect(g.co.gold).toBe(700 + BATTLES.s12!.gold!);
    expect(g.co.convoy.map((c) => c.id)).toEqual(['elixir', 'rosamund']);
    expect([g.co.bonds, g.co.ranks]).toEqual([before.bonds, before.ranks]);
  });
});

describe('the old wing', () => {
  it('is taken home by its own captain, and by nobody else', () => {
    const b = field('s13'),
      w = foes(b).find((u) => u.home)!,
      k = (id: string) => featsAt(b, put(byId(b, id)!, w.x + 1, w.y), w.x + 1, w.y).map((q) => q.k);
    expect(k('tamsin')).not.toContain('dismiss');
    put(byId(b, 'tamsin')!, 0, 0);
    expect(k('rhosyn')).toContain('dismiss');
  });
  it('one who has yet to come has not been beaten', () => {
    const b = field('s13');
    expect(b.units.some((u) => u.boss)).toBe(false);
    for (b.turn = 1; !b.units.some((u) => u.boss); b.turn++) {
      expect(b.turn).toBeLessThan(6);
      expect(verdict(b)).toBeUndefined();
      arrivals(b, 'enemy');
    }
    expect(verdict(b)).toBeUndefined();
    b.units.find((u) => u.boss)!.hp = 0;
    expect(verdict(b)).toBe('won');
  });
});

describe('the one who dives', () => {
  it('comes up where it was shown, never where it was, and beside it if somebody stands there', () => {
    const b = field('s14'),
      g = byId(b, 'goose')!,
      been = new Set<string>();
    // in the first turn she is where the map has her, and the rings already show where she will come up
    const first = [g.x, g.y];
    begin(b, 'player');
    expect([g.x, g.y]).toEqual(first);
    for (b.turn = 2; b.turn < 12; b.turn++) {
      const [x, y] = b.dive!,
        old = key(b, g.x, g.y);
      begin(b, 'player');
      expect([g.x, g.y]).toEqual([x, y]);
      expect(key(b, g.x, g.y)).not.toBe(old);
      been.add(key(b, x, y) + '');
    }
    expect(been.size).toBeGreaterThan(2);
    const [x, y] = b.dive!,
      t = byId(b, 'tamsin')!;
    for (const u of b.units) if (u !== g && unitAt(b, x, y) === u) put(u, 0, 0);
    put(t, x, y);
    dive(b);
    expect([g.x, g.y]).not.toEqual([x, y]);
    expect(BATTLES.s14!.dives!.spots).toContainEqual([g.x, g.y]);
  });
});
