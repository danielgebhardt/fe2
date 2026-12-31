/** Who comes along, whether they are ready, and what those who stay at home get out of it. */
import { describe, expect, it } from 'vitest';
import { hero, start } from '../../src/rules/setup.ts';
import { equip, makesRoom, remedies, worry } from '../../src/rules/ready.ts';
import { catchUp, fresh, homecoming, repair } from '../../src/game/save.ts';
import { rank } from '../../src/rules/pace.ts';
import { carried } from '../../src/rules/setup.ts';
import { chance } from '../../src/ui/odds.ts';
import { suggest } from '../../src/rules/suggest.ts';

describe('ready for a battle', () => {
  it('nobody has to worry with a fresh weapon', () => {
    for (const id of ['tamsin', 'garrick', 'edda', 'linnet']) expect(worry(hero(id)), id).toBeNull();
  });
  it('a weapon that is nearly worn out, or none at all', () => {
    const e = hero('edda');
    for (const c of e.items) c.uses = 2;
    expect(worry(e)).toMatch(/uses left/);
    e.items = [];
    expect(worry(e)).toMatch(/nothing to fight with/);
    const l = hero('linnet');
    l.items = l.items.filter((c) => c.id !== 'heal');
    expect(worry(l)).toMatch(/no staff/);
  });
  it('what helps comes out of the wagon, and only what they can use', () => {
    const e = hero('edda');
    e.items = [];
    const wagon = ['ironsword', 'ironbow', 'steelbow', 'heal'].map(carried);
    expect(
      remedies(e, wagon)
        .map((c) => c.id)
        .every((id) => id.endsWith('bow')),
    ).toBe(true);
    expect(remedies(e, wagon).length).toBeGreaterThan(0);
    equip(e, wagon, wagon[1]!);
    expect(e.items[0]!.id).toBe('ironbow');
    expect(wagon.length).toBe(3);
    expect(worry(e)).toBeNull();
  });
  it('full hands give back what is most worn, never what is theirs alone', () => {
    const t = hero('tamsin');
    t.items = ['pennon', 'ironsword', 'vulnerary', 'vulnerary', 'vulnerary'].map(carried);
    t.items[1]!.uses = 1;
    t.items[0]!.uses = 1;
    const wagon = [carried('slimsword')];
    expect(makesRoom(t, wagon[0]!)!.id).toBe('ironsword');
    equip(t, wagon, wagon[0]!);
    expect(t.items.length).toBe(5);
    expect(wagon[0]!.id).toBe('ironsword');
  });
  it('the tower has rules of its own', () => {
    const g = hero('garrick');
    g.items = [carried('ironlance')];
    expect(worry(g, 'far')).toMatch(/allowed up there/);
    expect(remedies(g, ['ironlance', 'javelin'].map(carried), 'far').map((c) => c.id)).toEqual(['javelin']);
  });
});
describe('who comes along', () => {
  const g = fresh(1, false);
  g.co.units = ['tamsin', 'garrick', 'edda', 'hob', 'corbin'].map(hero);
  it('those who came the last time, and whoever is new', () => {
    g.known = ['tamsin', 'garrick', 'edda', 'hob'];
    g.last = ['tamsin', 'edda'];
    expect([...suggest(g, g.co.units, new Set(['tamsin']), 3)].sort()).toEqual(['corbin', 'edda', 'tamsin']);
  });
  it('those who stay at home keep up', () => {
    const h = structuredClone(g);
    for (const u of h.co.units) u.level = 9;
    const hob = h.co.units[3]!;
    hob.level = 3;
    hob.exp = 40;
    const was = { ...hob.stats };
    const b = start('c1', h.co, null),
      went = new Set(['tamsin', 'garrick']);
    catchUp(h, went, b);
    expect(rank(hob)).toBe(5); // (two levels a battle at the most)
    catchUp(h, went, b);
    catchUp(h, went, b);
    expect(rank(hob)).toBe(7);
    expect(hob.exp).toBe(40);
    expect(hob.stats.hp).toBeGreaterThan(was.hp);
    expect(h.co.units[0]!.level).toBe(9);
  });
  it('friends who come through a battle together get closer', () => {
    const h = structuredClone(g);
    homecoming(h, start('p0', h.co, null));
    expect(h.co.bonds['edda+tamsin']).toBe(1);
  });
  it('an older game without the new fields opens', () => {
    const { last: _l, known: _k, news: _n, ...old } = JSON.parse(JSON.stringify(g));
    void _l;
    void _k;
    void _n;
    const r = repair(old, 1)!;
    expect([r.last, r.known]).toEqual([[], []]);
  });
});
describe('two dice', () => {
  it('says how often a blow really lands', () => {
    expect([chance(0), chance(100)]).toEqual([0, 100]);
    expect(chance(50)).toBeCloseTo(50.5, 1);
    expect(chance(80)).toBeCloseTo(92.2, 1);
    expect(chance(20)).toBeCloseTo(8.2, 1);
  });
});
