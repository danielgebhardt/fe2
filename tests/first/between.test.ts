/** What may be done between two battles: the buttons and the players on paper have to agree, or the difficulty is measured with a company nobody can have. */
import { describe, expect, it } from 'vitest';
import { mayClimb, mayFight, rarities, shops, talksOpen, wares } from '../../src/game/between.ts';
import { fresh, homecoming, lately } from '../../src/game/save.ts';
import { needy, worry } from '../../src/rules/ready.ts';
import { carried, start } from '../../src/rules/setup.ts';
import { trial } from '../../src/game/trial.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { BONDS } from '../../src/story/cast.ts';
import { place, pressing, WHOLE } from '../../src/story/route.ts';
import { FLOORS } from './story/tower.ts';
import { camp, KIND, way, type Life } from '../../tools/person.ts';
import { party } from '../parties.ts';

/** a rich company in which everybody has a lot to say to everybody else */
function rich(id: string): Life {
  const g = Object.assign(party(id, 'plain'), { log: [], bought: {}, spent: 0, earned: 0, promoted: {} }) as Life;
  g.co.gold = 200000;
  g.co.ranks = {};
  g.co.bonds = Object.fromEntries(Object.entries(BONDS).map(([k, at]) => [k, at[2]]));
  g.next = undefined;
  return g;
}
const late = WHOLE.slice(3);
describe('a player on paper between two battles', () => {
  it.each(late)('has the talks and the shops before %s that the screen offers, and no others', (id) => {
    const g = rich(id),
      talks = new Set(talksOpen(g).map((t) => t.key)),
      open = wares(g),
      ones = new Map(rarities(g));
    camp(g, KIND.careful!, id);
    expect(new Set(Object.keys(g.co.ranks).filter((k) => g.co.ranks[k]))).toEqual(talks);
    expect(talks.size > 0).toBe(!pressing(g.done));
    expect(Object.keys(g.bought).filter((i) => !open.has(i) && !ones.has(i))).toEqual([]);
    expect(Object.keys(g.bought).length).toBeGreaterThan(0);
  });
  it('sells and buys nothing where there is no shop', () => {
    const g = rich('c2');
    g.done = ['p0'];
    g.co.convoy.push(...['ironsword', 'steelsword', 'crest'].map(carried));
    expect(shops(g)).toEqual([]);
    camp(g, KIND.careful!, 'c1');
    expect([g.co.gold, g.bought]).toEqual([200000, {}]);
  });
  it('fights nothing whose place is shut, and everything whose place is open', () => {
    const route = way({ sides: true, tower: true }),
      g = fresh(1, false);
    for (const id of route) {
      expect(mayFight(g, id), id).toBe(true);
      g.done.push(id);
      // (a floor can be climbed to again, everything else is over)
      expect(mayFight(g, id), id).toBe(id.startsWith('t') && !pressing(g.done));
    }
    // after the last battle but two nothing at the side is left, not even the tower
    const end = { ...g, done: g.done.filter((q) => q !== 'c26' && q !== 's15' && q !== 't12') };
    expect(['s15', 't12', 'c26'].map((q) => mayFight(end, q))).toEqual([false, false, true]);
  });
  it('climbs one floor after the other, as far as the doors are open and somebody waits', () => {
    const g = fresh(1, false),
      p = place('tower'),
      open = () => FLOORS.map((f) => f.id).filter((id) => mayClimb(g, p, id));
    g.done = WHOLE.slice(0, WHOLE.indexOf('c9') + 1);
    expect(open()).toEqual(['t1']);
    g.done.push('t1', 't2', 't3', 't4');
    expect(open(), 'the fifth has to wait for chapter 15').toEqual(['t1', 't2', 't3', 't4']);
    g.done = [...WHOLE.slice(0, WHOLE.indexOf('c15') + 1), 't1', 't2', 't3', 't4', 't5', 't6', 't7'];
    expect(open().at(-1)).toBe('t8');
    g.lost = ['percival'];
    expect(open().at(-1)).toBe('t7');
  });
});
describe('who should be looked after (the number on the button of the company)', () => {
  const g = trial(['p0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6']),
    worn = (id: string) => g.co.units.find((u) => u.id === id)!.items.forEach((c) => (c.uses = 1));
  it('counts those who came along the last time, and nobody who waits at home', () => {
    const [, a, b] = g.co.units.map((u) => u.id) as [string, string, string];
    expect(needy(g.co.units, [a, b])).toEqual([]);
    worn(a);
    worn(b);
    expect(needy(g.co.units, [a]).map((q) => q.u.id)).toEqual([a]);
    expect(needy(g.co.units, []).map((q) => q.u.id)).toEqual([a, b]);
    // (whoever came along the last time and has fallen since doesn't make it stop counting)
    expect(needy(g.co.units, ['nobody']).map((q) => q.u.id)).toEqual([a, b]);
  });
  it('says the same as the page before a battle', () => {
    for (const q of needy(g.co.units, [])) expect(q.t).toBe(worry(q.u));
  });
  it('knows who was on the field, also where everybody could come along', () => {
    const q = trial(['p0', 'c1', 'c2', 'c3']),
      b = start('c4', q.co, null, 1);
    q.last = ['tamsin'];
    homecoming(q, b);
    const there = b.units.filter((u) => u.side === 'player' && !u.guest).map((u) => u.id);
    expect(there.length).toBeGreaterThan(4);
    expect(lately(q)).toEqual(there.filter((id) => q.co.units.some((u) => u.id === id)));
    // (what the player chose the last time there was a choice stays as it is)
    expect(q.last).toEqual(['tamsin']);
  });
  it('a tale played by other people changes nothing, and an older game goes by the last choice', () => {
    const q = trial(WHOLE.slice(0, WHOLE.indexOf('c12'))),
      tale = Object.values(BATTLES).find((d) => d.guests)!;
    q.last = [q.co.units[2]!.id, 'nobody'];
    homecoming(q, start(tale.id, q.co, null, 1));
    expect(q.fought).toEqual([]);
    expect(lately(q)).toEqual([q.co.units[2]!.id]);
  });
});
