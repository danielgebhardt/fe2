import { describe, expect, it } from 'vitest';
import { homecoming, repair } from '../../src/game/save.ts';
import { trial } from '../../src/game/trial.ts';
import { byId, cls, fight, forecast, item, key, reach, terrain, verdict, whyLost, witnessed } from '../../src/rules/battle.ts';
import { coming, shift } from '../../src/rules/ground.ts';
import { lookOf } from '../../src/story/looks.ts';
import { hero, start } from '../../src/rules/setup.ts';
import { brings, useful } from '../../src/rules/tower.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { FLOORS } from './story/tower.ts';
import { PLACES, byBattle } from '../../src/story/route.ts';
import { battle, KIND } from '../../tools/person.ts';
import { play } from '../sim.ts';
const WAY = ['p0', 'c1', 'c2', 'c3', 's2', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'],
  HIGH = [...WAY, 'c10', 'c11', 'c12', 'c13', 'c14', 'c15'],
  TOP = [...HIGH, 'c16', 'c17', 'c18', 'c19', 'c20', 'c21'],
  game = (floor = 1) => ({ ...trial([...(floor > 8 ? TOP : floor > 4 ? HIGH : WAY)]), slot: 1 });
const ids = (l: { id: string }[]) => l.map((c) => c.id);

describe('the tower', () => {
  it('has a place on the map, and every floor belongs to it', () => {
    const p = PLACES.find((q) => q.floors)!;
    expect(p.floors).toEqual(FLOORS.map((d) => d.id));
    for (const d of FLOORS) {
      expect(byBattle(d.id)).toBe(p);
      expect(d.rule).toBeTruthy();
      expect(d.friendly).toBe(true);
    }
  });
  it('lets people bring only what the sign allows, and never what is for good', () => {
    const u = hero('emeric');
    u.items = ['crest', 'heal', 'ironsword', 'ember', 'vulnerary'].map((id) => ({ id, uses: 9 }));
    u.wexp.staff = 1;
    for (const r of ['far', 'bare', 'turned', 'one'] as const) expect(ids(brings(r, u))).not.toContain('crest');
    expect(ids(brings('bare', u))).not.toContain('vulnerary');
    expect(ids(brings('bare', u))).not.toContain('heal');
    expect(brings('one', u).length).toBe(1);
    const w = hero('wystan');
    w.items = [
      { id: 'ironsword', uses: 5 },
      { id: 'javelin', uses: 5 },
    ];
    expect(ids(brings('far', w))).toEqual(['javelin']);
    w.items.pop();
    expect(useful('far', w)).toBe(false);
  });
  it('sends those along who can do something there', () => {
    const g = game(),
      b = start('t1', g.co, null, 1),
      mine = b.units.filter((u) => u.side === 'player' && !u.lead);
    expect(mine.length).toBe(5);
    for (const u of mine) expect(useful('far', u), u.id).toBe(true);
  });
  it('turns the triangle around, for the forecast and for the blow', () => {
    const g = game(),
      b = start('t3', g.co, null, 1),
      t = byId(b, 'tamsin')!,
      l = b.units.find((u) => u.cls === 'soldier')!;
    t.items = [{ id: 'ironsword', uses: 9 }];
    l.x = t.x + 1;
    l.y = t.y;
    const f = forecast(b, t, t.items[0]!, l);
    expect([f.a.tri, f.d.tri]).toEqual([1, -1]);
    b.rule = undefined;
    const q = forecast(b, t, t.items[0]!, l);
    expect([q.a.tri, q.d.tri]).toEqual([-1, 1]);
    expect(f.a.dmg).toBe(q.a.dmg + 2);
  });
  for (const d of FLOORS)
    it(`gives everything back after ${d.id}, the prize once and experience every time`, () => {
      const g = game(FLOORS.indexOf(d) + 1),
        before = new Map(g.co.units.map((u) => [u.id, JSON.stringify(u.items)])),
        wagon = JSON.stringify(g.co.convoy),
        gold = g.co.gold;
      // (the simple player hardly ever wins the ninth floor: one that thinks a little tries as well)
      let r: { won: boolean; b: Battle } = play(d.id, structuredClone(g.co), 7);
      for (let seed = 8; !r.won && seed < 27; seed++)
        r = seed % 2 ? play(d.id, structuredClone(g.co), seed) : battle(d.id, structuredClone(g.co), KIND.careful!, seed);
      expect(r.won).toBe(true);
      expect(repair({ ...g, battle: structuredClone(r.b) }, 1)!.battle?.id).toBe(d.id);
      for (const u of r.b.units) if (u.side === 'player' && !u.lead && u.id === 'edda') u.hp = 0;
      const { fell } = homecoming(g, r.b);
      expect(fell).toEqual([]);
      expect(g.co.units.length).toBe(before.size);
      for (const u of g.co.units) {
        expect(JSON.stringify(u.items), u.id).toBe(before.get(u.id));
        expect(u.hp).toBe(u.stats.hp);
      }
      expect(g.co.gold).toBe(gold + d.gold!);
      expect(ids(g.co.convoy)).toEqual([...ids(JSON.parse(wagon)), d.prize!.item, ...(d.prize!.also ? [d.prize!.also] : [])]);
      expect(item({ id: d.prize!.item, uses: 1 })).toBeTruthy();
      g.done.push(d.id);
      const again = start(d.id, g.co, null, 9),
        h = repair({ ...structuredClone(g), battle: again }, 1)!;
      expect(h.battle?.id).toBe(d.id);
      homecoming(g, again);
      expect(g.co.gold).toBe(gold + d.gold!);
      expect(g.co.convoy.length).toBe(JSON.parse(wagon).length + (d.prize!.also ? 2 : 1));
    });
  it('lets nobody strike back on the fifth floor, on either side', () => {
    const b = start('t5', game(5).co, null, 1),
      t = byId(b, 'tamsin')!,
      f = b.units.find((u) => u.cls === 'champion')!;
    f.x = t.x + 1;
    f.y = t.y;
    for (const [a, d] of [
      [t, f],
      [f, t],
    ] as const) {
      const q = forecast(b, a, a.items[0]!, d);
      expect([q.a.can, q.d.can]).toEqual([true, false]);
      b.rule = undefined;
      expect(forecast(b, a, a.items[0]!, d).d.can).toBe(true);
      b.rule = 'polite';
    }
  });
  it('lets every blow land on the ninth, counts neighbors on the tenth and the triangle threefold on the eleventh', () => {
    const two = (floor: number) => {
      const g = game(floor),
        b = start(`t${floor}`, g.co, null, 3),
        u = b.units.find((q) => q.side === 'player' && q.items.some((c) => item(c).kind === 'sword' && !item(c).range?.includes(2)))!,
        v = b.units.find((q) => q.side === 'enemy' && q.items[0] && item(q.items[0]).range?.[0] === 1)!,
        w = u.items.find((c) => item(c).kind === 'sword')!;
      b.units = b.units.filter((q) => q === u || q === v || q === mate);
      Object.assign(u, { x: 8, y: 8 });
      Object.assign(v, { x: 8, y: 7 });
      return { b, u, v, w };
    };
    let mate: Unit | undefined;
    // the ninth: whatever could land at all, lands
    const a = two(9);
    a.v.stats.spd = 25;
    const plain = { ...a.b, rule: undefined };
    expect(forecast(plain, a.u, a.w, a.v).a.hit).toBeLessThan(100);
    expect(forecast(a.b, a.u, a.w, a.v).a.hit).toBe(100);
    expect(forecast(a.b, a.u, a.w, a.v).d.hit).toBe(100);
    // the tenth: with a friend beside them they do half of it, whoever attacks
    const c = two(10);
    c.u.stats.pow = 40;
    c.v.stats.pow = 40;
    const full = forecast(c.b, c.u, c.w, c.v);
    mate = { ...structuredClone(c.u), id: 'mate', x: 7, y: 8 };
    c.b.units.push(mate);
    const beside = forecast(c.b, c.u, c.w, c.v);
    expect([beside.a.dmg, beside.d.dmg]).toEqual([Math.ceil(full.a.dmg / 2), full.d.dmg]);
    mate.x = 6;
    expect(forecast(c.b, c.u, c.w, c.v).a.dmg).toBe(full.a.dmg);
    Object.assign(mate, { side: 'enemy', x: 7, y: 7 });
    expect(forecast(c.b, c.u, c.w, c.v).d.dmg).toBe(Math.ceil(full.d.dmg / 2));
    // the eleventh
    const e = two(11);
    e.v.items = [{ id: 'ironaxe', uses: 40 }];
    Object.assign(e.v.stats, { spd: 20, def: 0 });
    e.u.stats.skl = 0;
    const once = forecast({ ...e.b, rule: undefined }, e.u, e.w, e.v).a,
      thrice = forecast(e.b, e.u, e.w, e.v).a;
    expect(once.tri).toBe(1);
    expect(thrice.dmg - once.dmg).toBe(2);
    expect(thrice.hit - once.hit).toBeGreaterThan(0);
  });
  it('takes the floor away from the edges on the sixth: shown a turn before, never under anybody for good, and enough of it stays', () => {
    const b = start('t6', game(6).co, null, 1);
    const all = () => b.rows.join('').split('Z').length - 1;
    let was = all();
    expect(was).toBe(0);
    for (let turn = 1; turn < 12; turn++) {
      const next = coming(b).filter(([x, y]) => b.rows[y]![x] !== 'Z');
      b.turn = turn + 1;
      shift(b);
      expect(all()).toBe(was + next.length);
      was = all();
      for (const u of b.units.filter((v) => v.hp > 0 && !v.carriedBy)) expect(b.rows[u.y]![u.x], `${u.id}, turn ${turn}`).not.toBe('Z');
    }
    expect(was).toBeGreaterThan(50);
    expect(b.rows.join('').split(/[ip]/).length - 1).toBeGreaterThanOrEqual(24);
    // what is left is one piece: nobody may stand safe on the stairs while the others wait in the middle
    const u = b.units.find((v) => v.lead)!,
      ground = b.rows.flatMap((r, y) => [...r].flatMap((_, x) => (terrain(b, x, y).cost[cls(u).type] < 90 ? [key(b, x, y)] : [])));
    expect(ground.filter((k) => !reach(b, u, { steps: 98, ignore: true }).all.has(k))).toEqual([]);
  });
  it('has a double for everybody on the seventh, with the same weapons but nothing that belongs to one person alone', () => {
    const { co } = game(7);
    co.units.find((u) => u.lead)!.stored = 230;
    const b = start('t7', co, null, 1),
      mine = b.units.filter((u) => u.side === 'player'),
      foes = b.units.filter((u) => u.side === 'enemy');
    expect(foes.map((u) => u.id)).toEqual(mine.map((u) => `double:${u.id}`));
    for (const u of foes) {
      expect(u.lead).toBeFalsy();
      expect(u.stored).toBeUndefined();
      expect(u.items.some((c) => item(c).only)).toBe(false);
      expect(lookOf(u).hair).toBe(lookOf(byId(b, u.id.slice(7))!).hair);
    }
  });
  it('lets everybody attack the host once, and the host whomever he likes', () => {
    const b = start('t8', game(8).co, null, 1),
      t = byId(b, 'tamsin')!,
      h = byId(b, 'host')!;
    h.x = t.x + 1;
    h.y = t.y;
    h.hp = h.stats.hp = 500;
    b.units = [t, h];
    expect(forecast(b, t, t.items[0]!, h).a.dmg).toBeGreaterThan(0);
    fight(b, t, t.items[0]!, h);
    t.hp = t.stats.hp;
    expect(forecast(b, t, t.items[0]!, h).a.dmg).toBe(0);
    const before = h.hp;
    for (let i = 0; i < 12; i++) {
      t.hp = t.stats.hp;
      fight(b, t, t.items[0]!, h);
    }
    expect(h.hp).toBe(before);
    // (whoever is attacked by him still strikes back)
    expect(forecast(b, h, h.items[0]!, t).d.dmg).toBeGreaterThan(0);
  });
  it('fewer than could come meet some of those as well who stayed downstairs, as far as there are any', () => {
    const g = game(7),
      n = BATTLES.t7!.slots!;
    for (const picked of [['tamsin'], ['tamsin', 'edda', 'hob']]) {
      const b = start('t7', g.co, picked, 1),
        two = b.units.filter((u) => u.side === 'enemy');
      expect(b.units.filter((u) => u.side === 'player').length).toBe(picked.length);
      expect(two.length).toBe(n);
      for (const id of picked) expect(two.some((u) => u.id === `double:${id}`)).toBe(true);
      expect(new Set(two.map((u) => u.id)).size).toBe(n);
    }
    const few = { ...g.co, units: g.co.units.slice(0, 3) };
    expect(start('t7', few, null, 1).units.filter((u) => u.side === 'enemy').length).toBe(3);
  });
  it('is over on the eighth once nobody is left who could still hurt the host, and not a moment before', () => {
    const b = start('t8', game(8).co, null, 1),
      h = byId(b, 'host')!,
      [t, e, m] = b.units.filter((u) => u.side === 'player') as [Unit, Unit, Unit];
    b.units = [t, e, m, h];
    for (const u of [t, e, m]) {
      u.items = [{ id: 'steelbow', uses: 20 }];
      u.cls = 'marksman';
      u.wexp = { bow: 251 };
    }
    expect(verdict(b)).toBeUndefined();
    for (const u of [t, e]) b.flags[`met:${u.id}`] = true;
    expect(verdict(b)).toBeUndefined(); // one more try
    b.flags[`met:${m.id}`] = true;
    expect(verdict(b)).toBe('lost');
    expect(whyLost(b)).toBe(BATTLES.t8!.spentText);
    h.hp = 0;
    expect(verdict(b)).toBe('won');
    h.hp = 9;
    // a lance in anybody's bag can still be handed to somebody who can use it
    t.items.push({ id: 'steellance', uses: 20 });
    expect(verdict(b)).toBe('lost');
    [e.cls, e.wexp] = ['halberdier', { lance: 251 }];
    expect(verdict(b)).toBeUndefined();
    e.hp = 0;
    expect(verdict(b)).toBe('lost');
    t.hp = 0;
    expect(whyLost(b)).toBe(BATTLES.t8!.lostText);
  });
  it('is the host of the top floor who comes along, but only once, and never while he is up there himself', () => {
    const g = game(8);
    expect(g.co.units.some((u) => u.id === 'percival')).toBe(false);
    const c = trial([...HIGH, 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8']);
    expect(c.co.units.filter((u) => u.id === 'percival').length).toBe(1);
    const b = start('t8', c.co, ['percival', 'edda'], 3);
    expect(b.units.some((u) => u.id === 'percival')).toBe(false);
    expect(b.units.filter((u) => u.name === 'Sir Percival').length).toBe(1);
    // to have beaten him with blunted weapons isn't to have struck him down
    byId(b, 'host')!.hp = 0;
    expect(witnessed(b).filter((q) => q.startsWith('fell:'))).toEqual([]);
    const s = start('s2', game().co, null, 3);
    byId(s, 'percival')!.hp = 0;
    expect(witnessed(s).filter((q) => q.startsWith('fell:'))).toEqual([]);
  });
  it('is the only thing that can be fought again', () => {
    const g = game();
    expect(repair({ ...g, battle: start('c9', g.co, null) }, 1)!.battle).toBeUndefined();
  });
});
