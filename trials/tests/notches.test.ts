/** Leaders with a notch in their health bar (`rules/notches.ts`): what every blow, every answer and every battle has to keep to. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drawable } from '../src/game/fx.ts';
import { fresh, repair, type Game } from '../src/game/save.ts';
import { STIR } from '../src/game/stir.ts';
import { CAST } from '../src/story/cast.ts';
import { think, threat } from '../src/rules/ai.ts';
import { begin, byId, dist, fight, forecast, heals, key, terrain, toll, unitAt, cls } from '../src/rules/battle.ts';
import { bruise, prey } from '../src/rules/feats.ts';
import { coming, shift } from '../src/rules/ground.ts';
import { floorOf, marks, scratch } from '../src/rules/notches.ts';
import { arrivals, carried, hero, joined, start, type Company } from '../src/rules/setup.ts';
import type { Answer, Battle, Unit } from '../src/rules/types.ts';
import { BATTLES } from '../src/story/battles.ts';
import { LEADERS } from '../src/story/leaders.ts';
import { byBattle, WHOLE } from '../src/story/route.ts';

const ALL = ['tamsin', 'edda', 'hob', 'corbin', 'linnet', 'magnus', 'lucan', 'signe', 'rhosyn', 'finch', 'wystan', 'perpetua', 'emeric', 'nadira'],
  co = (): Company => ({ units: ALL.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  /** a battle with its leaders on the field, also those who come later */
  field = (id: string, who?: string): Battle => {
    const b = start(id, co(), null, 1);
    while (b.turn < 9 && who && !byId(b, who)) {
      // (some only come once all the others have fallen)
      if (BATTLES[id]!.waves?.some((w) => w.next)) for (const u of b.units) if (u.side === 'enemy') u.hp = 0;
      b.turn++;
      shift(b);
      arrivals(b, 'enemy');
    }
    return b;
  },
  /** somebody whose every blow lands and would be the end of anybody */
  strong = (u: Unit) => {
    Object.assign(u.stats, { hp: 99, pow: 200, skl: 200, spd: 60, lck: 0, con: 30 });
    u.hp = 99;
    return u;
  },
  dice = (seed: number) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) >>> 8) / 0x7fffff,
  ours = (b: Battle) => b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy),
  /** the leader of a battle with these notches, and somebody beside them */
  duel = (does: [number, Answer][], id = 'c13', who = 'brannoc') => {
    const b = field(id, who),
      d = byId(b, who)!,
      a = strong(byId(b, 'magnus') ?? ours(b)[0]!);
    d.notches = does.map(([at, q]) => ({ at, does: q }));
    d.hp = d.stats.hp = 60;
    const at = (
      [
        [0, 1],
        [1, 0],
        [-1, 0],
        [0, -1],
      ] as const
    )
      .map(([i, j]): [number, number] => [d.x + i, d.y + j])
      .find(([x, y]) => terrain(b, x, y).cost[cls(a).type] < 90 && (!unitAt(b, x, y) || unitAt(b, x, y) === a))!;
    [a.x, a.y] = at;
    a.items = [{ ...carried('ironsword'), uses: 40 }];
    a.wexp = { ...a.wexp, sword: 251 };
    b.phase = 'player';
    return { b, a, d, w: a.items[0]! };
  };

describe('a notch', () => {
  it('stops a blow and the fight, twice, and the third one falls', () => {
    const { b, a, d, w } = duel([
        [0.67, 'guard'],
        [0.33, 'guard'],
      ]),
      left: number[] = [];
    for (let i = 0; i < 3; i++) {
      const uses = w.uses,
        r = fight(b, a, w, d);
      left.push(d.hp);
      expect(r.blows.length, 'one blow, and nobody strikes after it').toBe(1);
      expect(w.uses, 'blows that never came wear nothing out').toBe(uses - 1);
      expect(!!r.stirred).toBe(i < 2);
    }
    expect(left).toEqual([41, 20, 0]);
    expect(d.notches).toBeUndefined();
  });
  it('is where the forecast stops', () => {
    const { b, a, d, w } = duel([[0.5, 'guard']]),
      f = forecast(b, a, w, d);
    expect(d.hp - toll(f, a, d).d).toBe(30);
    expect(toll(f, a, d).back, 'the first blow is certain, so nothing comes back').toBe(false);
  });
  it('works when the leader strikes first as well, but then they only raise their guard', () => {
    for (const does of ['back', 'swap', 'rally'] as const) {
      const { b, a, d } = duel([[0.5, does]]);
      b.phase = 'enemy';
      a.stats.def = a.stats.res = 200;
      const at = b.units.map((u) => [u.x, u.y]),
        r = fight(b, d, d.items[0]!, a);
      expect(r.stirred?.does).toBe('guard');
      expect(d.hp).toBe(30);
      expect(b.units.map((u) => [u.x, u.y])).toEqual(at);
    }
  });
  it('is never brought back by healing', () => {
    const { b, a, d, w } = duel([[0.5, 'guard']]);
    fight(b, a, w, d);
    const healer = b.units.find((u) => u.side === 'enemy' && u !== d)!;
    Object.assign(healer, { cls: 'bishop', wexp: { staff: 251 }, items: [carried('mend')] });
    healer.stats.pow = 90;
    heals(b, healer, healer.items[0]!, d);
    expect(d.hp).toBe(60);
    expect(marks(d)).toEqual([]);
    d.guarded = undefined;
    fight(b, a, w, d);
    expect(d.hp).toBe(0);
  });
  it('is only reached by a blow in a fight: poison and logs stop before it', () => {
    const { b, d } = duel([[0.5, 'back']]);
    d.hp = 31;
    d.status = [{ kind: 'poison', turns: 3 }];
    begin(b, 'enemy');
    expect(d.hp).toBe(31);
    expect(scratch(d, 5)).toBe(0);
    d.hp = 33;
    expect(scratch(d, 5)).toBe(2);
    const c = start('s9', co(), null, 1),
      rudd = c.units.find((u) => u.boss && u.side === 'enemy');
    if (rudd && BATTLES.s9!.logs) expect(rudd.hp - bruise(c, rudd)).toBeGreaterThan(floorOf(rudd));
  });
  it('is not reached by water or a floor that gives way either', () => {
    // every battle whose ground changes: the leader stands on each tile that is about to change, one point above the notch
    let washed = 0;
    for (const [id, who] of Object.entries(LEADERS))
      for (const k of Object.keys(who)) {
        const base = field(id, k);
        if (!byId(base, k)) continue;
        for (let t = 0; t < 12; t++) {
          const next = coming(base);
          for (const [x, y] of next.slice(0, 6)) {
            const b = structuredClone(base),
              d = byId(b, k)!;
            for (const u of b.units) if (u !== d) u.hp = 0;
            d.notches = [{ at: 0.5, does: 'back' }];
            [d.x, d.y, d.hp] = [x, y, floorOf(d) + 1 + Math.ceil(d.stats.hp / 2)];
            d.hp = Math.ceil(d.stats.hp * 0.5) + 1;
            const was = d.hp;
            b.turn++;
            if (!shift(b).washed.some((q) => q.id === k)) continue;
            washed++;
            expect(d.hp, `${id} ${k}`).toBe(was);
          }
          base.turn++;
          shift(base);
        }
      }
    expect(washed).toBeGreaterThan(3);
  });
  it("is nothing that somebody of nobody's side takes for a leader who is about to fall", () => {
    const { b, a, d } = duel([[0.5, 'guard']]),
      v = b.units.find((u) => u.side === 'enemy' && u !== d)!;
    for (const u of b.units) if (![a, d, v].includes(u)) u.hp = 0;
    a.side = 'ally';
    a.ai = 'hold';
    Object.assign(a.stats, { pow: 45, skl: 200, spd: 0 });
    for (const u of [d, v]) {
      Object.assign(u.stats, { hp: 60, def: 0, spd: 0, lck: 0, pow: 0 });
      u.items = [];
    }
    // (a blow would take all 45 from the leader, but for the notch at 30, and about 25 from the other one)
    [d.hp, v.hp] = [45, 60];
    v.stats.def = 25;
    const [x, y] = ([[0, 1], [1, 0], [-1, 0], [0, -1]] as const) // prettier-ignore
      .map(([i, j]): [number, number] => [a.x + i, a.y + j])
      .find(([i, j]) => !(i === d.x && j === d.y) && terrain(b, i, j).cost.foot < 90)!;
    [v.x, v.y] = [x, y];
    const goes = () => (think(b, a).act as { target?: string }).target;
    expect(goes(), 'down to the notch is worth less than a whole blow').toBe(v.id);
    delete d.notches;
    expect(goes(), 'somebody who can fall is worth more').toBe(d.id);
  });
  it('that a damaged save has got wrong is left out, and the game opens', () => {
    const g = { ...fresh(1, true) } as unknown as Game,
      b = field('c13', 'brannoc');
    for (const bad of ['x', 7, [], [{}], [null], [{ at: 2, does: 'back' }], [{ at: 0.5, does: 'fly' }]]) {
      const kept = structuredClone({ ...g, battle: b });
      byId(kept.battle, 'brannoc')!.notches = bad as never;
      const back = repair(kept, 1)!.battle!;
      expect(byId(back, 'brannoc')!.notches, JSON.stringify(bad)).toBeUndefined();
    }
    expect(byId(repair(structuredClone({ ...g, battle: b }), 1)!.battle!, 'brannoc')!.notches).toEqual([{ at: 0.5, does: 'back' }]);
  });
  it('stays behind when somebody joins the company', () => {
    const { d } = duel([[0.5, 'back']]);
    d.guarded = true;
    joined(d);
    expect([d.notches, d.guarded]).toEqual([undefined, undefined]);
  });
});
describe('an answer', () => {
  it('guard: every blow does half until their next turn begins', () => {
    const { b, a, d, w } = duel([[0.5, 'guard']]),
      was = forecast(b, a, w, d).a.dmg;
    fight(b, a, w, d);
    expect(forecast(b, a, w, d).a.dmg).toBe(Math.ceil(was / 2));
    begin(b, 'player');
    expect(d.guarded, 'the company beginning a turn changes nothing').toBe(true);
    begin(b, 'enemy');
    expect(forecast(b, a, w, d).a.dmg).toBe(was);
  });
  it('back: farther away from everybody of the company', () => {
    const { b, a, d, w } = duel([[0.5, 'back']]),
      r = fight(b, a, w, d);
    expect(r.stirred?.does).toBe('back');
    expect(dist(a, d)).toBeGreaterThan(1);
    expect(r.stirred!.moved[0]!.way.at(-1)).toEqual([d.x, d.y]);
  });
  it('back: never to a tile that the goal is about', () => {
    const one = duel([[0.5, 'back']]);
    fight(one.b, one.a, one.w, one.d);
    const two = duel([[0.5, 'back']]);
    two.b.goal = { kind: 'seize', x: one.d.x, y: one.d.y };
    expect(fight(two.b, two.a, two.w, two.d).stirred?.does).toBe('back');
    expect([two.d.x, two.d.y]).not.toEqual([one.d.x, one.d.y]);
  });
  it('swap: one of theirs stands there instead', () => {
    const { b, a, d, w } = duel([[0.5, 'swap']]),
      [x, y] = [d.x, d.y],
      r = fight(b, a, w, d);
    expect(r.stirred?.does).toBe('swap');
    expect(unitAt(b, x, y)?.side).toBe('enemy');
    expect(unitAt(b, x, y)).not.toBe(d);
    expect(dist(a, d)).toBeGreaterThan(1);
  });
  it('rally: others stand beside them', () => {
    const { b, a, d, w } = duel([[0.5, 'rally']]),
      beside = () => b.units.filter((u) => u.side === 'enemy' && u.hp > 0 && dist(u, d) === 1).length,
      was = beside(),
      r = fight(b, a, w, d);
    expect(r.stirred?.does).toBe('rally');
    expect(beside()).toBe(was + r.stirred!.moved.length);
  });
  it('swap and rally: only by those who can be spared, never another leader, a man at a gate or whoever holds the paper', () => {
    const busy: [string, (b: Battle, v: Unit) => void][] = [
      ['a leader', (_, v) => (v.boss = true)],
      ['a man at a gate', (_, v) => (v.post = true)],
      ['who holds the paper', (b, v) => (b.paper = { by: v.id, got: [] })],
    ];
    for (const does of ['swap', 'rally'] as const) {
      const alone = (id: string, f?: (b: Battle, v: Unit) => void) => {
        const { b, a, d, w } = duel([[0.5, does]]),
          v = byId(b, id)!;
        // (one of theirs is left, and one who has fallen and was no leader)
        for (const u of b.units) if (u.side === 'enemy' && u !== d && u !== v) u.hp = 0;
        f?.(b, v);
        return fight(b, a, w, d).stirred!.does;
      };
      const one = duel([[0.5, does]]).b.units.filter((u) => u.side === 'enemy' && !u.boss && alone(u.id) === does);
      expect(one.length, 'some who can be spared').toBeGreaterThan(0);
      for (const v of one) for (const [who, f] of busy) expect(alone(v.id, f), `${does}: ${who}`).toBe('guard');
    }
  });
  it('a guard is raised where nothing else can be done', () => {
    for (const does of ['back', 'swap', 'rally'] as const) {
      const { b, a, d, w } = duel([[0.5, does]]);
      for (const u of b.units) if (u !== a && u !== d) u.hp = 0;
      d.cls = 'general';
      b.rows = b.rows.map((r, y) => [...r].map((c, x) => (dist({ x, y }, d) === 1 && !(x === a.x && y === a.y) ? '#' : c)).join(''));
      expect(fight(b, a, w, d).stirred?.does).toBe('guard');
      expect(d.guarded).toBe(true);
    }
  });
});
it('every word over a head can be drawn, and none of it as a question mark', () => {
  const code = readFileSync(new URL('../src/game/fight.ts', import.meta.url), 'utf8') + readFileSync(new URL('../src/game/duel.ts', import.meta.url), 'utf8'),
    said = [...code.matchAll(/fx\.number\([^;]*?'([^']+)', '(?:hurt|crit|heal|miss|exp)'\)/g)].map((m) => m[1]!);
  expect(said.length).toBeGreaterThan(4);
  const names = [...Object.values(CAST), ...Object.values(BATTLES).flatMap((d) => Object.values(d.foes))].flatMap((f) => (f.name ? [`${f.name}!`] : []));
  for (const t of [...said, ...Object.values(STIR), ...names, '+100 EXP', '0123456789']) expect(drawable(t) || drawable(t.toUpperCase()), t).toBe(true);
});
describe('the leaders of the story', () => {
  const late = WHOLE.slice(WHOLE.indexOf('c13')).concat(Object.keys(BATTLES).filter((id) => /^t([5-9]|1\d)$/.test(id)));
  it('from chapter 13 on every one of them has been thought about, and nobody before', () => {
    for (const id of Object.keys(BATTLES)) {
      const who = Object.values(BATTLES[id]!.foes).filter((f) => f.boss && f.side !== 'ally');
      if (late.includes(id)) expect([...new Set(who.map((f) => f.id))].sort(), id).toEqual(Object.keys(LEADERS[id] ?? {}).sort());
      else
        expect(
          who.every((f) => !f.notches),
          id,
        ).toBe(true);
    }
    for (const id of Object.keys(LEADERS)) expect(byBattle(id) ?? /^t\d+$/.test(id), id).toBeTruthy();
  });
  it('have one notch less for every three people the company is short of, or whoever is left alone would run out of turns', () => {
    const left = (n: number) => {
      const all = co(),
        b = start('c17', { ...all, units: all.units.slice(0, n) }, null, 1, undefined, []);
      return [b.few ?? 0, byId(b, 'garrick')?.notches?.length ?? 0];
    };
    expect(left(14)).toEqual([0, 2]);
    for (const n of [1, 2, 4, 6, 8]) {
      const [few, notches] = left(n) as [number, number];
      expect(notches, `${n} people, ${few} short`).toBe(Math.max(0, 2 - Math.floor(few / 3)));
    }
    expect(left(1)[1]).toBe(0);
  });
  it('have their notches in order, and no two chapters in a row the same two answers', () => {
    const lists = Object.entries(LEADERS).flatMap(([id, who]) => Object.entries(who).map(([k, l]) => ({ id, k, l })));
    for (const { id, k, l } of lists)
      expect(
        l.map((n) => n[0]),
        `${id} ${k}`,
      ).toEqual([...l.map((n) => n[0])].sort((p, q) => q - p));
    const big = lists.filter((q) => q.l.length > 1).map((q) => q.l.map((n) => n[1]).join('+'));
    for (let i = 1; i < big.length; i++) expect(big[i], `${i}`).not.toBe(big[i - 1]);
  });
  it('answer without breaking anything, wherever they are struck', () => {
    const came: Record<Answer, number> = { back: 0, swap: 0, rally: 0, guard: 0 },
      own = new Set<string>(),
      roll = dice(5);
    for (const [id, who] of Object.entries(LEADERS))
      for (const [k, l] of Object.entries(who)) {
        if (!l.length) continue;
        const base = field(id, k);
        expect(byId(base, k)?.notches?.length, `${id}: ${k} is on the field`).toBe(l.length);
        for (let i = 0; i < 25; i++) {
          const b = structuredClone(base),
            d = byId(b, k)!,
            team = ours(b);
          b.phase = 'player';
          b.seed = i;
          // everybody somewhere near, some of them finished
          for (const u of team) {
            for (let t = 0; t < 30; t++) {
              const x = d.x + Math.floor(roll() * 11) - 5,
                y = d.y + Math.floor(roll() * 11) - 5;
              if (!b.rows[y]?.[x] || unitAt(b, x, y) || terrain(b, x, y).cost[cls(u).type] >= 90) continue;
              [u.x, u.y] = [x, y];
              break;
            }
            u.done = roll() < 0.5;
          }
          const a = team.sort((p, q) => dist(p, d) - dist(q, d))[0]!;
          strong(a);
          a.items = [{ ...carried('ember'), uses: 40 }];
          Object.assign(a, { cls: 'sage', wexp: { anima: 251 } });
          for (let n = 0; n < l.length; n++) {
            // (the second time they have to be found first)
            const near = b.rows
              .flatMap((r, y) => [...r].map((_, x) => ({ x, y })))
              .filter((q) => [1, 2].includes(dist(q, d)) && terrain(b, q.x, q.y).cost.foot < 90 && [undefined, a].includes(unitAt(b, q.x, q.y)));
            if (!near.length) break;
            Object.assign(a, near[Math.floor(roll() * near.length)]);
            const name = `${id} ${k} ${i}.${n}`,
              foesAt = () => {
                const all = b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && !v.carriedBy).map((v) => threat(b, v));
                return ours(b)
                  .filter((v) => v.done || v === a)
                  .map((v) => all.filter((t) => t.has(key(b, v.x, v.y))).length);
              },
              was = foesAt(),
              far = new Map(b.units.map((v) => [v.id, dist(d, v)])),
              alive = b.units.filter((u) => u.hp > 0).length,
              still = new Map(b.units.map((u) => [u.id, `${u.x},${u.y}`])),
              r = fight(b, a, a.items[0]!, d);
            if (d.iron) break;
            expect(r.stirred?.id, name).toBe(k);
            came[r.stirred!.does]++;
            if (r.stirred!.does === l[n]![1]) own.add(`${id} ${k} ${n}`);
            for (const v of b.units)
              if (d.hunts && prey(b, v) && v.hp > 0) expect(dist(d, v), `${name}: no nearer to whom they have come for`).toBeGreaterThanOrEqual(far.get(v.id)!);
            const moved = new Set(r.stirred!.moved.map((m) => m.id)),
              here = b.units.filter((u) => u.hp > 0 && !u.carriedBy);
            for (const u of here) {
              if (!moved.has(u.id)) expect(`${u.x},${u.y}`, `${name}: ${u.id} stays`).toBe(still.get(u.id));
              else {
                expect(u.side, name).toBe('enemy');
                expect(terrain(b, u.x, u.y).cost[cls(u).type], `${name}: ${u.id} can stand there`).toBeLessThan(90);
              }
            }
            const g = b.goal,
              goal = [...('x' in g ? [[g.x, g.y]] : []), ...('tiles' in g ? g.tiles : []), ...coming(b)].map(String);
            if (r.stirred!.does !== 'swap')
              for (const m of r.stirred!.moved)
                expect(goal, `${name}: ${m.id} keeps off the tiles the goal is about and ground that is about to change`).not.toContain(String(m.way.at(-1)));
            expect(new Set(here.map((u) => key(b, u.x, u.y))).size, `${name}: one on every tile`).toBe(new Set(here.map((u) => u.id)).size);
            expect(b.units.filter((u) => u.hp > 0).length, name).toBe(alive);
            foesAt().forEach((n2, j) => expect(n2, `${name}: nobody who has finished can be struck by more foes than before`).toBeLessThanOrEqual(was[j]!));
          }
        }
      }
    for (const [k, n] of Object.entries(came)) expect(n, `answers of the kind: ${k}`).toBeGreaterThan(20);
    // (one that never comes would be a guard for ever, whatever the list says)
    const all = Object.entries(LEADERS).flatMap(([id, who]) => Object.entries(who).flatMap(([k, l]) => l.map((_, n) => `${id} ${k} ${n}`)));
    expect(
      all.filter((q) => !own.has(q)),
      'answers that nobody ever sees',
    ).toEqual([]);
  }, 60000);
});
