import { expect, test } from 'vitest';
import { fresh, repair } from '../../src/game/save.ts';
import { threat } from '../../src/rules/ai.ts';
import { ITEMS } from '../../src/rules/data.ts';
import { hero, start } from '../../src/rules/setup.ts';
import { buy, change, move, piles, sell, snapshot, takeUp, worth } from '../../src/rules/supplies.ts';
import { armed, fight, item, key } from '../../src/rules/battle.ts';
import { ones, PLACES, WHOLE } from '../../src/story/route.ts';

const c = (id: string, uses = item(id).uses) => ({ id, uses });
test('things go from bag to bag, and nothing gets lost', () => {
  const a = [c('ironsword'), c('vulnerary')],
    b = [c('ironlance')],
    [s, t] = a,
    l = b[0]!;
  move(a, t!, b);
  expect(a).toEqual([s]);
  expect(b).toEqual([l, t]);
  move(a, s!, b, l);
  expect(a).toEqual([l]);
  expect(b).toEqual([s, t]);
  move(a, s!, b);
  expect(a.length + b.length).toBe(3); // it isn't there any more
  move(b, s!, b);
  expect(b).toEqual([s, t]);
});
test('taking something in hand puts it first', () => {
  const u = hero('garrick'),
    j = u.items.find((i) => i.id === 'javelin')!;
  takeUp(u, j);
  expect(armed(u)).toBe(j);
  expect(u.items.length).toBe(hero('garrick').items.length);
});
test('buying, selling and taking it back', () => {
  const p = { gold: 500, convoy: [] as { id: string; uses: number }[] },
    bag = [c('ironsword', 23)],
    back = snapshot([bag, p.convoy], p);
  expect(buy(p, 'ironsword', p.convoy)).toBeTruthy();
  expect(p.gold).toBe(40);
  expect(buy(p, 'ironsword', p.convoy)).toBeNull();
  expect(p.convoy.length).toBe(1);
  expect(worth(bag[0]!)).toBe(115);
  sell(p, bag[0]!, bag);
  expect(p.gold).toBe(155);
  expect(bag).toEqual([]);
  back();
  expect(p.gold).toBe(500);
  expect(p.convoy).toEqual([]);
  expect(bag).toEqual([c('ironsword', 23)]);
});
test('what a weapon would change', () => {
  const u = hero('hob'),
    w = item(armed(u)!);
  expect(change(u, armed(u)!.id)).toEqual({ atk: 0, spd: 0, bare: false });
  expect(change(u, 'javelin')!.atk).toBe(item('javelin').mt! - w.mt!);
  expect(change(u, 'ironbow')).toBeNull();
  expect(change(u, 'vulnerary')).toBeNull();
  u.items = [];
  expect(change(u, 'ironlance')!.bare).toBe(true);
});
test('the wagon lies in piles', () => {
  const p = piles([c('vulnerary'), c('ironsword'), c('vulnerary'), c('ironsword', 3)]);
  expect(p.map((q) => [q[0]!.id, q[0]!.uses, q.length])).toEqual([
    ['ironsword', 46, 1],
    ['ironsword', 3, 1],
    ['vulnerary', 3, 2],
  ]);
});
test('every town has one thing nobody else sells', () => {
  const all = PLACES.flatMap((p) => p.special ?? []);
  expect(new Set(all).size).toBe(all.length);
  expect(all.length).toBe(PLACES.filter((p) => p.goods).length);
  for (const id of all) {
    expect(ITEMS[id]!.price, id).toBeGreaterThan(1000);
    for (const p of PLACES) expect(p.goods ?? [], p.id).not.toContain(id);
  }
});
test('what a shop has only one of is written down one by one, and late in the game there is something to save up for', () => {
  const marks = PLACES.flatMap((p) => ones(p).map(([, m]) => m));
  expect(new Set(marks).size).toBe(marks.length);
  // (the mark of the first thing is the one that older games have)
  for (const p of PLACES) if (p.special) expect(ones(p)[0]).toEqual([p.special, `sold:${p.id}`]);
  const rare = PLACES.filter((p) => p.rare);
  expect(rare.length).toBeGreaterThan(0);
  for (const p of rare) {
    expect(WHOLE.indexOf(p.battle!)).toBeGreaterThan(WHOLE.indexOf('c20'));
    expect(p.rare!.reduce((n, i) => n + ITEMS[i]!.price, 0)).toBeGreaterThan(20000);
    for (const i of p.rare!) expect(p.goods).not.toContain(i);
  }
});
test("Tamsin's own sword never wears out, and an old game gets it back", () => {
  const g = fresh(1, true),
    t = g.co.units[0]!,
    w = t.items.find((c) => c.id === 'pennon')!,
    b = start('p0', g.co, null, 3),
    foe = b.units.find((u) => u.side === 'enemy')!,
    me = b.units.find((u) => u.lead)!,
    own = me.items.find((c) => c.id === 'pennon')!;
  own.uses = 1;
  me.x = foe.x;
  me.y = foe.y + 1;
  foe.stats.hp = foe.hp = 60;
  for (let i = 0; i < 5; i++) {
    me.hp = me.stats.hp;
    fight(b, me, own, foe);
  }
  expect(me.items).toContain(own);
  expect(own.uses).toBe(item(w).uses);
  w.uses = 3;
  expect(repair(JSON.parse(JSON.stringify(g)), 1)!.co.units[0]!.items.find((c) => c.id === 'pennon')!.uses).toBe(item(w).uses);
  t.items = t.items.filter((c) => c !== w);
  expect(repair(JSON.parse(JSON.stringify(g)), 1)!.co.convoy.filter((c) => c.id === 'pennon').length).toBe(1);
});
test('nobody frail can be brought down before the first turn, wherever the game puts them', () => {
  const g = fresh(1, true);
  g.co.units = ['tamsin', 'edda', 'hob', 'corbin', 'wystan', 'finch', 'linnet', 'magnus', 'lucan'].map(hero);
  const b = start('c4', g.co, null, 1),
    at = (id: string) => b.units.find((u) => u.id === id)!,
    foes = b.units.filter((u) => u.side === 'enemy').map((u) => threat(b, u)),
    n = (id: string) => foes.filter((t) => t.has(key(b, at(id).x, at(id).y))).length;
  for (const id of ['edda', 'finch', 'linnet']) expect(n(id), id).toBeLessThanOrEqual(n('magnus'));
});
