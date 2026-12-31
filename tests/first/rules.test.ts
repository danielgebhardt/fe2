import { describe, expect, it } from 'vitest';
import {
  aid,
  batter,
  begin,
  byId,
  canRescue,
  canRob,
  canSteal,
  doorLeft,
  drop,
  earn,
  expFor,
  fell,
  fight,
  forecast,
  gain,
  heals,
  item,
  landing,
  path,
  pipe,
  promote,
  reach,
  rescue,
  seen,
  take,
  terrain,
  trades,
  triangle,
  verdict,
  unstore,
} from '../../src/rules/battle.ts';
import { CLASSES, ITEMS } from '../../src/rules/data.ts';
import { aboard, arrivals, carried, expected, foe, hero, howAhead, joins, missing, places, standing, start, type Company } from '../../src/rules/setup.ts';
import { drift } from '../../src/rules/feats.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES, howOf } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { fresh, homecoming, repair } from '../../src/game/save.ts';
import { trial } from '../../src/game/trial.ts';
import { WHOLE } from '../../src/story/route.ts';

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
const at = (u: Unit, x: number, y: number) => Object.assign(u, { x, y, side: 'player' as const });
const bad = (cls: string, items: string[], x: number, y: number, lv = 3) => foe({ cls, lv, items } as never, x, y, `${cls}${x}`);
const give = (u: Unit, id: string) => {
  const c = { id, uses: ITEMS[id]!.uses };
  u.items.unshift(c);
  return c;
};

describe('a fight', () => {
  it('goes by the weapon triangle, both ways', () => {
    const t = (a: string, d: string) => triangle(ITEMS[a], ITEMS[d]);
    for (const [a, d] of [
      ['ironsword', 'ironaxe'],
      ['ironaxe', 'ironlance'],
      ['ironlance', 'ironsword'],
      ['ember', 'gleam'],
      ['gleam', 'gloom'],
      ['gloom', 'ember'],
    ] as const) {
      expect(t(a, d)).toBe(1);
      expect(t(d, a)).toBe(-1);
    }
    expect(t('ironbow', 'ironsword')).toBe(0);
    expect(t('lancesword', 'ironlance')).toBe(1);
    expect(t('lancesword', 'ironaxe')).toBe(-1);
  });
  it('is worth 15 to hit and 1 damage', () => {
    const a = at(hero('corbin'), 4, 4),
      w = give(a, 'ironsword');
    a.stats.skl = 0;
    const f = (k: string) => forecast(field([a]), a, w, bad('fighter', [k], 4, 5)).a,
      axe = f('ironaxe');
    const bow = (() => {
      const d = bad('fighter', ['ironaxe'], 4, 5);
      d.items = [];
      return forecast(field([a, d]), a, w, d).a;
    })();
    expect(axe.dmg - bow.dmg).toBe(1);
    expect(axe.hit - bow.hit).toBe(15);
  });
  it('doubles from four speed on, and three times the might against what a weapon is made for', () => {
    const a = at(hero('tamsin'), 4, 4),
      w = a.items[0]!,
      d = bad('knight', ['ironlance'], 4, 5),
      b = field([a, d]);
    a.stats.spd = 9;
    d.stats.spd = 6;
    d.stats.con = 20;
    expect(forecast(b, a, w, d).a.times).toBe(1);
    a.stats.spd = 10;
    expect(forecast(b, a, w, d).a.times).toBe(2);
    const f = forecast(b, a, w, d).a;
    expect(f.eff).toBe(true);
    expect(f.dmg).toBe(Math.max(0, a.stats.pow + (7 - 1) * 3 - d.stats.def));
  });
  it('lets a bow strike from two tiles away only, without an answer from a sword', () => {
    const a = at(hero('edda'), 4, 4),
      near = bad('mercenary', ['ironsword'], 4, 5),
      far = bad('mercenary', ['ironsword'], 4, 6),
      b = field([a, near, far]);
    expect(forecast(b, a, a.items[0]!, near).a.can).toBe(false);
    const f = forecast(b, a, a.items[0]!, far);
    expect(f.a.can).toBe(true);
    expect(f.d.can).toBe(false);
  });
  it('plays out as the forecast says, and wears the weapon', () => {
    const a = at(hero('garrick'), 4, 4),
      d = bad('soldier', ['ironlance'], 4, 5, 1),
      b = field([a, d]),
      w = a.items[0]!,
      uses = w.uses,
      f = forecast(b, a, w, d),
      r = fight(b, a, w, d);
    for (const q of r.blows) if (q.hit) expect(q.dmg).toBe((q.by === 'a' ? f.a : f.d).dmg * (q.crit ? 3 : 1));
    expect(uses - w.uses).toBe(r.blows.filter((q) => q.by === 'a' && q.hit).length);
    expect(r.blows[0]!.by).toBe('a');
  });
  it('never promises more blows than the weapon has uses left', () => {
    for (let s = 1; s < 60; s++)
      for (const uses of [1, 2, 45]) {
        const a = at(hero('garrick'), 4, 4),
          d = bad('knight', ['ironlance'], 4, 5, 9),
          b = field([a, d]),
          w = a.items[0]!;
        a.stats.spd = 30;
        a.stats.skl = 60;
        d.stats.hp = d.hp = 200;
        w.uses = uses;
        b.seed = s;
        const f = forecast(b, a, w, d);
        expect(f.a.times).toBe(2);
        const n = landing(f.a),
          r = fight(b, a, w, d);
        expect(n).toBe(Math.min(2, uses));
        expect(r.blows.filter((q) => q.by === 'a' && q.hit).length).toBeLessThanOrEqual(n);
      }
  });
  it('ends for a weapon that breaks', () => {
    for (let s = 1; s < 40; s++) {
      const a = at(hero('garrick'), 4, 4),
        d = bad('knight', ['ironlance'], 4, 5, 9),
        b = field([a, d]),
        w = a.items[0]!;
      w.uses = 1;
      b.seed = s;
      const r = fight(b, a, w, d),
        mine = r.blows.filter((q) => q.by === 'a');
      if (mine[0]!.hit) {
        expect(mine.length).toBe(1);
        expect(a.items.includes(w)).toBe(false);
        expect(mine[0]!.broke).toBe(item(w).name);
        return;
      }
    }
    throw new Error('never hit');
  });
  it('lands about as often as two averaged dice say', () => {
    let n = 0;
    const N = 3000,
      a = at(hero('edda'), 4, 4),
      d = bad('soldier', ['ironlance'], 4, 6),
      b = field([a, d]),
      w = a.items[0]!;
    d.stats.hp = 9999;
    d.stats.spd = 20;
    d.stats.lck = 40 - 0;
    b.seed = 9;
    const odds = forecast(b, a, w, d).a.hit;
    expect(odds).toBeGreaterThan(5);
    expect(odds).toBeLessThan(95);
    for (let i = 0; i < N; i++) {
      a.level = 20;
      a.stats.skl = 7;
      w.uses = 45;
      d.hp = 9999;
      n += fight(b, a, w, d).blows[0]!.hit ? 1 : 0;
      if (!a.items.includes(w)) a.items.unshift(w);
    }
    const p = odds / 100,
      want = p <= 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2;
    expect(Math.abs(n / N - want)).toBeLessThan(0.04);
  });
});

describe('people', () => {
  it('fight better beside friends and near the banner', () => {
    const t = at(hero('tamsin'), 4, 4),
      e = at(hero('edda'), 4, 6),
      b = field([t, e]);
    expect(aid(b, e).hit).toBe(10);
    b.ranks['edda+tamsin'] = 1;
    expect(aid(b, e).hit).toBe(15);
    e.y = 8;
    expect(aid(b, e).hit).toBe(0);
  });
  it('carry each other, and put each other down', () => {
    const g = at(hero('garrick'), 4, 4),
      e = at(hero('edda'), 4, 5),
      b = field([g, e]);
    expect(canRescue({ id: 'c5' }, g, e)).toBe(true);
    expect(canRescue({ id: 'c5' }, e, g)).toBe(false);
    rescue(g, e);
    expect(reach(b, g).stop.has(4 * 9 + 5)).toBe(true);
    expect(e.carriedBy).toBe('garrick');
    drop(b, g, 5, 4);
    expect([e.x, e.y, e.carriedBy]).toEqual([5, 4, undefined]);
  });
  it('are let go when whoever carries them falls', () => {
    const g = at(hero('garrick'), 4, 4),
      e = at(hero('edda'), 4, 5),
      d = bad('fighter', ['ironaxe'], 4, 3, 9),
      b = field([g, e, d]);
    rescue(g, e);
    g.hp = 1;
    g.stats.spd = 0;
    g.stats.lck = 0;
    d.stats.skl = 60;
    fight(b, d, d.items[0]!, g);
    expect(g.hp).toBe(0);
    expect(e.carriedBy).toBeUndefined();
    expect([e.x, e.y]).toEqual([4, 4]);
  });
  it('gain a level at 100, and always something with it', () => {
    for (let s = 1; s < 60; s++) {
      const u = at(hero('hob'), 0, 0),
        b = field([u]);
      b.seed = s;
      const up = gain(b, u, 120)!;
      expect(up.level).toBe(hero('hob').level + 1);
      expect(u.exp).toBe(20);
      expect(Object.keys(up.gains).length).toBeGreaterThan(0);
    }
  });
  it('are told only what they really learned: nothing at level 20, and never from below zero', () => {
    for (const cls of ['soldier', 'general'])
      for (const [level, exp] of [
        [20, 0],
        [19, 99],
        [19, 5],
        [5, 40],
      ] as const) {
        const u = Object.assign(at(hero('hob'), 0, 0), { level, exp }),
          v = at(hero('edda'), 0, 1),
          foe = bad(cls, ['ironlance'], 1, 0, 12),
          b = field([u, v, foe]),
          staff = { id: 'heal', uses: 9 };
        foe.hp = 1;
        const told = [
          () => fight(b, u, u.items[0]!, foe).exp.map((e) => ({ exp: e.n, from: e.from })),
          () => [heals(b, u, staff, v)],
          () => [pipe(b, u, v)],
          () => [earn(b, u, 10)],
        ];
        for (const f of told) {
          Object.assign(u, { level, exp });
          for (const e of f()) {
            expect(e.from).toBe(level === 20 ? 0 : exp);
            if (level === 20) expect(e.exp).toBe(0);
            else expect((e.from + e.exp) % 100).toBe(u.exp);
          }
        }
      }
  });
  it('put aside what the lead learns at level 20, whatever she learns it from, and nobody else does', () => {
    for (const [who, level, cls, keeps] of [
      ['tamsin', 20, 'squire', true],
      ['tamsin', 19, 'squire', false],
      ['tamsin', 20, 'banneret', false],
      ['hob', 20, 'soldier', false],
    ] as const) {
      const u = Object.assign(at(hero(who), 0, 0), { level, cls, exp: 0 }),
        v = at(hero('edda'), 0, 1),
        foe = bad('soldier', ['ironlance'], 1, 0, 12),
        b = field([u, v, foe]);
      foe.hp = 1;
      const told = [() => fight(b, u, u.items[0]!, foe).exp, () => [heals(b, u, { id: 'heal', uses: 9 }, v)], () => [pipe(b, u, v)], () => [earn(b, u, 10)]];
      let all = 0;
      for (const f of told) {
        const e = f();
        if (keeps) {
          expect(e.length).toBe(1);
          expect(e[0]!.stored).toBeGreaterThan(0);
          all += e[0]!.stored!;
          expect([u.stored, u.level, u.exp]).toEqual([all, 20, 0]);
        } else {
          expect(e[0]?.stored).toBeUndefined();
          expect(u.stored).toBeUndefined();
        }
      }
    }
  });
  it('put aside what is left over from the blow that brings the last level, too', () => {
    for (const [who, exp, n, learned, stored] of [
      ['tamsin', 90, 60, 10, 20],
      ['tamsin', 90, 11, 10, 1],
      ['tamsin', 90, 10, 10, undefined],
      ['tamsin', 10, 60, 60, undefined],
      ['hob', 90, 60, 10, undefined],
    ] as const) {
      const u = Object.assign(at(hero(who), 0, 0), { level: 19, exp }),
        e = earn(field([u]), u, n);
      expect([e.from, e.exp, e.stored, u.stored]).toEqual([exp, learned, stored, stored]);
      expect(!!e.up).toBe(exp + n >= 100);
    }
  });
  it('get back what was put aside, a level at a time and with what is left over', () => {
    for (const [stored, level, exp] of [
      [30, 1, 30],
      [100, 2, 0],
      [444, 5, 44],
      [99999, 20, 0],
    ] as const) {
      const u = Object.assign(hero('tamsin'), { level: 20, exp: 0, stored });
      promote(u, 'banneret');
      const { pow } = u.stats;
      unstore(u);
      expect([u.level, u.exp, u.stored]).toEqual([level, exp, undefined]);
      expect(u.stats.pow).toBeGreaterThanOrEqual(pow);
      for (const [k, n] of Object.entries(u.stats)) expect(n).toBeLessThanOrEqual(CLASSES.banneret!.cap[k as 'pow']);
    }
  });
  it('learn less from weak foes, more from kills and from bosses', () => {
    const u = hero('edda'),
      weak = bad('soldier', ['ironlance'], 0, 0, 1),
      strong = bad('soldier', ['ironlance'], 0, 0, 12);
    expect(expFor(u, strong, true, false)).toBeGreaterThan(expFor(u, weak, true, false));
    expect(expFor(u, weak, true, true)).toBeGreaterThan(expFor(u, weak, true, false));
    u.level = 19;
    expect(expFor(u, weak, true, false)).toBeLessThan(10);
  });
  it('learn at two fifths of the pace once they are promoted, a quarter of it from level 10 on, whatever they do, and always something', () => {
    const b = start('c2', { units: [hero('tamsin'), hero('edda')], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true }, null, 1),
      u = hero('edda');
    for (const n of [1, 2, 12, 26, 60, 100]) {
      Object.assign(u, { cls: 'swordmaster', level: 5, exp: 0 });
      expect(CLASSES[u.cls]!.tier).toBe(2);
      expect(earn(b, u, n).exp).toBe(Math.ceil(n * 0.4));
      Object.assign(u, { level: 9, exp: 0 });
      expect(earn(b, u, n).exp).toBe(Math.ceil(n * 0.4));
      Object.assign(u, { level: 10, exp: 0 });
      expect(earn(b, u, n).exp).toBe(Math.ceil(n * 0.25));
      Object.assign(u, { cls: hero('edda').cls, level: 5, exp: 0 });
      expect(earn(b, u, n).exp).toBe(n);
    }
    expect(earn(b, u, 0).exp).toBe(0);
  });
  it('may choose between two classes, and never pass what a class allows', () => {
    for (const c of Object.values(CLASSES)) {
      if (c.tier === 1 && c.to) expect(c.to.length, c.id).toBeGreaterThanOrEqual(1);
      for (const t of c.to ?? []) {
        const u = hero('hob');
        u.cls = c.id;
        u.level = 10;
        u.stats = { ...c.cap };
        promote(u, t);
        expect(u.cls).toBe(t);
        for (const [k, v] of Object.entries(u.stats)) expect(v, `${t} ${k}`).toBeLessThanOrEqual(Math.max(CLASSES[t]!.cap[k as 'hp'], c.cap[k as 'hp']));
      }
    }
  });
  it("only steal what is not in somebody's hand, and only from the slower", () => {
    const f = at(hero('finch'), 4, 4),
      d = bad('fighter', ['ironaxe'], 4, 5);
    d.stats.spd = 1;
    expect(canSteal(f, d)).toBe(false);
    d.items.push({ id: 'vulnerary', uses: 3 });
    expect(canSteal(f, d)).toBe(true);
    d.stats.spd = 30;
    expect(canSteal(f, d)).toBe(false);
  });
});

describe('a turn', () => {
  it('heals on a fort, and poison never kills', () => {
    const u = at(hero('hob'), 1, 0),
      p = at(hero('edda'), 3, 0),
      b = field([u, p], ['.T.......', ...Array(8).fill('.........')]);
    u.hp = 1;
    p.hp = 1;
    p.status = [{ kind: 'poison', turns: 3 }];
    begin(b, 'player');
    expect(u.hp).toBeGreaterThan(1);
    expect(p.hp).toBe(1);
  });
  it('is won and lost by the right things', () => {
    const t = at(hero('tamsin'), 0, 0),
      d = bad('soldier', ['ironlance'], 4, 4),
      b = field([t, d]);
    expect(verdict(b)).toBeUndefined();
    d.hp = 0;
    expect(verdict(b)).toBe('won');
    b.flags.more = true;
    expect(verdict(b)).toBeUndefined();
    t.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
});

describe('from battle to battle', () => {
  const after = (casual: boolean) => {
    const g = fresh(1, casual),
      b = start('c1', g.co, null, 3);
    b.units.find((u) => u.id === 'edda')!.hp = 0;
    return { g, b, r: homecoming(g, b) };
  };
  it('Classic loses whoever fell and keeps what they carried', () => {
    const { g, r } = after(false);
    expect(r.fell).toEqual(['edda']);
    expect(g.lost).toEqual(['edda']);
    expect(g.co.units.some((u) => u.id === 'edda')).toBe(false);
    expect(g.co.convoy.some((c) => c.id === 'ironbow')).toBe(true);
  });
  it('Casual brings them back whole', () => {
    const { g, r } = after(true);
    expect(r.fell).toEqual([]);
    const e = g.co.units.find((u) => u.id === 'edda')!;
    expect(e.hp).toBe(e.stats.hp);
  });
  it('nobody who fell for good stands in a later battle, even with a place of their own', () => {
    const g = fresh(1, false);
    g.co.units = g.co.units.filter((u) => u.id !== 'garrick');
    g.lost = ['garrick'];
    for (const id of Object.keys(BATTLES))
      if (id !== 'p0')
        expect(
          start(id, g.co, null, 1, undefined, g.lost).units.some((u) => u.id === 'garrick' && u.side === 'player'), // (somebody the story can't lose may still be met on the other side)
          id,
        ).toBe(false);
  });
  it('everybody who was picked has a place', () => {
    const co: Company = {
      ...fresh(1, true).co,
      units: ['tamsin', 'garrick', 'edda', 'hob', 'corbin', 'wystan', 'finch', 'linnet', 'magnus', 'nadira', 'lucan', 'signe', 'emeric'].map(hero),
    };
    for (const d of Object.values(BATTLES)) {
      const b = start(d.id, co, null, 1),
        mine = b.units.filter((u) => u.side === 'player' && co.units.some((q) => q.id === u.id));
      // (a story that somebody tells is played by the people in it)
      if (d.guests) {
        expect(
          [
            mine,
            b.units
              .filter((u) => u.side === 'player')
              .map((u) => u.id)
              .sort(),
          ],
          d.id,
        ).toEqual([[], Object.values(d.start).sort()]);
        continue;
      }
      expect(mine.length, d.id).toBe(
        // (the place of whoever was never won over is free for somebody else)
        Math.min(
          (d.slots ?? 3) - Object.values(d.start).filter((q) => !co.units.some((u) => u.id === q) && !missing(d, co.units, []).includes(q)).length,
          co.units.length,
        ),
      );
    }
  });
  it('whoever comes back in the middle of a battle fills no place at its beginning', () => {
    const units = ['tamsin', 'edda', 'magnus', 'signe', 'wystan', 'rhosyn'].map((id) => hero(id)),
      gone = ['hob', 'finch', 'linnet'],
      back = ['magnus', 'signe', 'wystan', 'rhosyn'],
      co = { ...fresh(1, false).co, casual: false, units };
    const few = start('c13', { ...co, back }, null, 1, undefined, gone).few!;
    expect(few).toBe(start('c13', { ...co, units: units.slice(0, 2) }, null, 1, undefined, gone).few);
    expect(few).toBeGreaterThan(start('c13', co, null, 1, undefined, gone).few ?? 0);
  });
  it('a company that has lost too many people meets fewer and weaker foes, now and later, and nobody else does', () => {
    // (whoever marches in their sleep is no part of it)
    const foes = (b: Battle) => b.units.filter((u) => u.side === 'enemy' && !u.iron && !u.march),
      might = (l: Unit[]) => l.reduce((n, u) => n + u.level, 0) / l.length;
    let crowds = 0,
      slower = 0,
      waves = 0;
    for (const d of Object.values(BATTLES).filter((q) => q.crowd)) {
      crowds++;
      // as many as the story has brought together by then: nothing is held back, whoever is picked
      const g = trial(WHOLE.slice(0, WHOLE.indexOf(d.id)).filter((id) => /^[pc]/.test(id))),
        co = { ...g.co, casual: false },
        all = start(d.id, co, null, 1),
        picked = start(d.id, co, ['edda'], 1);
      expect(all.few, d.id).toBeUndefined();
      expect(foes(picked).length, `${d.id}: only two of many`).toBe(foes(all).length);
      const kept = co.units.filter((u) => ['tamsin', 'edda', 'corbin'].includes(u.id)),
        gone = co.units.filter((u) => !kept.includes(u)).map((u) => u.id),
        small = start(d.id, { ...co, units: kept }, null, 1, undefined, gone);
      expect(small.few, d.id).toBeGreaterThan(3);
      expect(foes(small).length, d.id).toBeLessThan(foes(all).length);
      expect(might(foes(small)), d.id).toBeLessThan(might(foes(all)) - 3);
      // whoever has something for the winner is always there, and the page before the battle tells how it works as it then is
      const extra = [d.crowd!, d.keen ?? [], ...(d.waves ?? []).flatMap((w) => [w.crowd ?? [], w.keen ?? []])].flat();
      expect(
        extra.filter(([c]) => d.foes[c]!.items.some((i) => i.startsWith('!'))),
        d.id,
      ).toEqual([]);
      expect(howAhead(d, co.units, []), d.id).toBe(howOf(d, all));
      expect(howAhead(d, kept, gone), d.id).toBe(howOf(d, small));
      if (howOf(d, small) !== howOf(d, all)) slower++;
      for (const w of d.waves ?? []) {
        if (!w.crowd || w.side) continue;
        waves++;
        const come = (b: Battle) => {
          if (w.past) byId(b, w.past.id)!.y = w.past.y;
          else b.turn = w.turn + (w.read ? (b.read = 4) : 0);
          return arrivals(b, 'enemy')
            .flatMap((q) => q.units)
            .filter((u) => !u.march);
        };
        const [m, f] = [come(all), come(small)];
        expect(m.length, `${d.id}, turn ${w.turn}`).toBe(w.who.length + w.crowd.length);
        expect(f.length, `${d.id}, turn ${w.turn}`).toBe(w.who.length);
        expect(might(f)).toBeLessThan(might(m) - 3);
      }
    }
    expect(crowds).toBeGreaterThan(18);
    expect(waves).toBeGreaterThan(12);
    expect(slower).toBeGreaterThan(0);
    // from chapter 5 on it is harder on purpose, so every battle of the story has to give way to a company that has lost many
    for (const id of WHOLE.slice(WHOLE.indexOf('c5')).filter((q) => q.startsWith('c'))) expect(BATTLES[id]!.crowd?.length, id).toBeGreaterThan(1);
  });
  it('and that goes for everybody who comes later, too: with a wave, to a bell, aboard a boat or to a gate', () => {
    const came = { wave: 0, bell: 0, boat: 0, gate: 0 };
    for (const d of Object.values(BATTLES).filter((q) => q.crowd)) {
      const g = trial(WHOLE.slice(0, WHOLE.indexOf(d.id)).filter((id) => /^[pc]/.test(id))),
        kept = g.co.units.filter((u) => ['tamsin', 'edda'].includes(u.id)),
        b = start(
          d.id,
          { ...g.co, casual: false, units: kept },
          null,
          1,
          undefined,
          g.co.units.filter((u) => !kept.includes(u)).map((u) => u.id),
        );
      const look = (l: Unit[]) => {
        for (const u of l.filter((q) => q.side === 'enemy' && !q.march && !CAST[q.id])) {
          const own = Object.values(d.foes).filter((f) => f.cls === u.cls && (f.name ?? '') === (f.name ? u.name : ''));
          expect(
            own.map((f) => Math.max(1, f.lv - b.few!)),
            `${d.id}: ${u.name}, ${u.cls}`,
          ).toContain(u.level);
        }
        return l.length;
      };
      look(b.units);
      for (b.turn = 1; b.turn < 12; b.turn++) {
        if (b.boats) for (const i of drift(b).came) came.boat += look(aboard(b, i));
        for (const u of b.units) if (u.post) u.hp = 0;
        for (const q of arrivals(b, 'enemy')) came[q.bell ? 'bell' : q.units.some((u) => u.post) ? 'gate' : 'wave'] += look(q.units);
      }
    }
    for (const [k, n] of Object.entries(came)) expect(n, k).toBeGreaterThan(3);
  });
  it('nobody is above the last level there is', () => {
    for (const d of Object.values(BATTLES)) for (const f of Object.values(d.foes)) expect(f.lv, `${d.id}: ${f.name ?? f.cls}`).toBeLessThanOrEqual(20);
  });
  it('whoever has to come along has a tile of their own on the map', () => {
    for (const d of Object.values(BATTLES)) expect(Object.keys(places(d).fixed).sort(), d.id).toEqual(Object.values(d.start).sort());
  });
  it('nobody who has fallen for good takes up a place: as many as ever can come along, each on a tile of their own', () => {
    let short = 0;
    for (const d of Object.values(BATTLES)) {
      // (somebody of another story who comes along in this one only is always there)
      const fixed = Object.values(d.start).filter((id) => !d.along?.[id]),
        who = Object.keys(CAST).filter((id) => id !== 'percival' && !joins(d).has(id) && !d.absent?.includes(id));
      for (const gone of fixed
        .filter((id) => id !== 'tamsin')
        .map((id) => [id])
        .concat([fixed.filter((id) => id !== 'tamsin')])) {
        if (!gone.length) continue;
        const co: Company = { ...fresh(1, false).co, units: who.filter((id) => !gone.includes(id)).map(hero) },
          // (who is only there to be called fills no place)
          n = (lost: string[], units = co.units) =>
            start(d.id, { ...co, units }, null, 1, undefined, lost).units.filter((u) => u.side === 'player' && !(u.guest && !d.along?.[u.id])).length;
        expect(n(gone), `${d.id} without ${gone.join()}`).toBe(Math.min(n([], who.map(hero)), co.units.length));
        // and whoever stands where one of them would have can be moved like anybody else
        const b = start(d.id, co, null, 1, undefined, gone),
          free = new Set(standing(b).map(String));
        if (d.split === undefined)
          for (const u of b.units.filter((q) => !d.along?.[q.id]))
            if (u.side === 'player' && !u.guest && !fixed.includes(u.id))
              expect(free.has(`${u.x},${u.y}`), `${d.id} without ${gone.join()}: ${u.id}`).toBe(true);
        short++;
      }
    }
    expect(short).toBeGreaterThan(20);
  });
  it('a game survives being written down, also in the middle of a battle', () => {
    const g = fresh(2, false);
    g.battle = start('p0', g.co, null, 3);
    g.next = undefined;
    const r = repair(JSON.parse(JSON.stringify(g)), 2)!;
    expect(r.battle!.units.length).toBe(g.battle.units.length);
    expect(r.co.units.length).toBe(3);
    for (const junk of [null, 3, {}, { v: 1 }, { v: 1, co: {} }, { v: 1, co: { units: [] } }]) expect(repair(junk, 1)).toBeNull();
    const odd = JSON.parse(JSON.stringify(g));
    odd.co.units[0].items.push({ id: 'nothing', uses: 1 });
    odd.battle.units[0].items.push({ id: 'nothing', uses: 1 });
    odd.at = 'nowhere';
    odd.next = { id: 'zz' };
    const m = repair(odd, 2)!;
    expect(m.at).toBe('larkmoor');
    expect(m.next).toBeUndefined();
    expect(m.battle!.units[0]!.items.every((i) => ITEMS[i.id])).toBe(true);
  });
});

describe('houses and villages', () => {
  it('remember who has been there, also in a kept battle', () => {
    const b = field([at(hero('edda'), 4, 4)]);
    expect(seen(b).size).toBe(0);
    b.flags['seen:4,15'] = true;
    b.flags['4,15'] = true;
    b.flags.razed = true;
    expect([...seen(JSON.parse(JSON.stringify(b)) as Battle)]).toEqual(['4,15']);
  });
});
describe('doors, keys and full hands', () => {
  const setup = () =>
    start('c3', { units: ['tamsin', 'garrick', 'edda', 'signe'].map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true }, null, 3);
  it('a door gives way to three blows', () => {
    const b = setup(),
      left = [doorLeft(b, 7, 8), batter(b, 7, 8), batter(b, 7, 8)];
    expect(left).toEqual([3, 2, 1]);
    expect(b.rows[8]![7]).toBe('D');
    expect(batter(b, 7, 8)).toBe(0);
    expect(b.rows[8]![7]).toBe('i');
    expect(doorLeft(b, 4, 5)).toBe(3);
  });
  it('a key stays in full hands, and what is needed least goes to the wagon', () => {
    const b = setup(),
      u = byId(b, 'tamsin')!;
    u.items = [u.items[0]!, ...['steelsword', 'vulnerary', 'elixir', 'ironsword'].map(carried)];
    const first = u.items[0];
    const gone = take(b, u, carried('doorkey'));
    expect(gone).toBe('vulnerary');
    expect(u.items.length).toBe(5);
    expect(u.items[0]).toBe(first);
    expect(u.items.some((c) => c.id === 'doorkey')).toBe(true);
    expect(b.convoy.map((c) => c.id)).toEqual(['vulnerary']);
    expect(take(b, u, carried('elixir'))).toBe('elixir');
    expect(b.convoy.length).toBe(2);
  });
  it('whoever a fallen flier carried is set down where they can stand and get away', () => {
    const b = setup(),
      f = byId(b, 'signe')!,
      t = byId(b, 'tamsin')!;
    rescue(f, t);
    f.x = t.x = 0;
    f.y = t.y = 0;
    f.hp = 0;
    fell(b, f);
    expect(t.carriedBy).toBeUndefined();
    expect(terrain(b, t.x, t.y).cost.foot).toBeLessThan(90);
    expect(reach(b, t, { steps: 98, ignore: true }).all.size).toBeGreaterThan(11);
  });
});

describe('walking and arriving', () => {
  it('the way past a friend goes over every tile, one after the other', () => {
    const a = at(hero('tamsin'), 0, 0),
      f = at(hero('garrick'), 1, 0),
      b = field([a, f], ['.....', '~~~~.', '.....']);
    const way = path(b, reach(b, a).stop, 3, 0);
    expect(way).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ]);
  });
  it('foes who arrive are announced, and act from the next turn on', () => {
    for (const d of Object.values(BATTLES))
      for (const w of (d.waves ?? []).filter((q) => (q.side ?? 'enemy') === 'enemy')) {
        const b = start(d.id, { units: [], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true }, null, 1);
        b.turn = w.turn;
        const said = expected(b).length,
          came = arrivals(b, 'enemy')
            .flatMap((x) => x.units)
            .filter((u) => u.side === 'enemy' && !u.march); // sleepers of a column come every turn, as the line under the goal says
        expect(said, d.id).toBeGreaterThanOrEqual(came.length);
        expect(
          came.every((u) => u.done),
          d.id,
        ).toBe(true);
        begin(b, 'enemy');
        expect(
          came.every((u) => !u.done),
          d.id,
        ).toBe(true);
      }
  });
  it('what somebody may still do is forgotten when a new turn begins', () => {
    const a = at(hero('tamsin'), 0, 0),
      b = field([a]);
    a.past = 'busy';
    begin(b, 'player');
    expect(a.past).toBeUndefined();
  });
});

it('before a promotion it is said what gets lost by it, and nothing that stays', () => {
  const seen = new Set<string>();
  for (const c of Object.values(CLASSES))
    for (const to of c.to ?? []) {
      const d = CLASSES[to]!,
        { less, more } = trades(c.id, to),
        says = (t: string) => less.some((q) => q.includes(t));
      expect(says('steal'), `${c.id} > ${to}`).toBe(!!c.steal && !d.steal);
      expect(says('lockpick'), `${c.id} > ${to}`).toBe(!!c.lock && !d.lock);
      expect(says('ride on'), `${c.id} > ${to}`).toBe(!!c.canto && !d.canto);
      expect(more.some((q) => q.includes('ride on'))).toBe(!c.canto && !!d.canto);
      for (const q of less) seen.add(q);
    }
  expect([...seen].some((q) => q.includes('steal')) && seen.size > 3).toBe(true);
  expect(trades('thief', 'rogue').less).toEqual([]);
});
it('a full bag is the one thing that a thief can put right on the spot', () => {
  const t = { ...hero('finch'), items: Array.from({ length: 4 }, () => carried('ironsword')) },
    v = { ...hero('hob'), side: 'enemy' as const, items: [carried('vulnerary')] };
  t.stats.spd = 30;
  expect([canRob(t, v), canSteal(t, v)]).toEqual([true, true]);
  t.items.push(carried('ironsword'));
  expect([canRob(t, v), canSteal(t, v)]).toEqual([true, false]);
  v.items = [carried('ironaxe')];
  expect(canRob(t, v)).toBe(false);
});
