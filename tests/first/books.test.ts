/** What is kept and what is never lost: slots that can't be read, a second window, the replaced game, a defeat, a game as text. */
import { beforeEach, describe, expect, it } from 'vitest';
import { aside, damaged, erase, fresh, keep, load, newest, onClash, repair, settle, type Game } from '../../src/game/save.ts';
import { pack, unpack } from '../../src/game/transfer.ts';
import { trial } from '../../src/game/trial.ts';
import { KEY } from '../../src/name.ts';
import { start } from '../../src/rules/setup.ts';
import { open, PLACES } from '../../src/story/route.ts';

const box = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => void box.set(k, v),
    removeItem: (k: string) => void box.delete(k),
  },
});
const key = (n: number) => `${KEY}.save${n}.v1`,
  game = (...done: string[]): Game => ({ ...trial(done), slot: 1 });
const plain = <T>(x: T) => JSON.parse(JSON.stringify(x)) as T,
  again = (g: unknown) => repair(plain(g), 1)!;
beforeEach(() => {
  box.clear();
  onClash(() => {});
});

describe('the slots', () => {
  it("sets a game aside that can't be read, and says so", () => {
    box.set(key(1), '{"v":1,"co":{"uni');
    expect(load(1)).toBeNull();
    expect(damaged(1)).toBe(true);
    expect(damaged(2)).toBe(false);
    settle(fresh(1, true), 1);
    expect(damaged(1)).toBe(false);
    expect(box.get(`${KEY}.damaged.1.v1`)).toBe('{"v":1,"co":{"uni');
    expect(aside()).toBeNull();
  });
  it('keeps the one game that another took the place of', () => {
    const g = game('p0', 'c1');
    keep(g);
    settle(fresh(1, false), 1);
    expect(load(1)!.done).toEqual([]);
    expect(aside()!.done).toEqual(['p0', 'c1']);
    settle(aside()!, 2);
    expect(load(2)!.done).toEqual(['p0', 'c1']);
    expect(load(2)!.slot).toBe(2);
  });
  it("doesn't write an older game over what another window wrote", () => {
    const a = game('p0');
    keep(a);
    const b = load(1)!;
    b.done.push('c1');
    keep(b);
    let told = 0;
    onClash(() => told++);
    a.co.gold = 9;
    keep(a);
    keep(a);
    expect(told).toBe(1);
    expect(load(1)!.done).toEqual(['p0', 'c1']);
    keep(a, true);
    expect(load(1)!.co.gold).toBe(9);
    keep(a);
    expect(told).toBe(1);
  });
  it('erases for good, also for another window', () => {
    const a = game('p0');
    keep(a);
    erase(1);
    expect(newest()).toBeNull();
    keep(a);
    expect(load(1)).toBeNull();
  });
  it('turns a game into text and back', async () => {
    const g = game('p0', 'c1');
    g.battle = start('c2', g.co, null);
    const t = await pack(g);
    expect(plain(await unpack(`Here it is:\n${t.replace(/(.{70})/g, '$1\n')}\nBye`))).toEqual(plain(again(g)));
    expect(await unpack(t.slice(0, 200))).toBeNull();
    expect(await unpack('hello')).toBeNull();
    // the first game writes the same kind of text about other people
    expect(t).toContain('FE2GAME1.');
    expect(await unpack(t.replace('FE2GAME1.', 'BANNERET1.'))).toBeNull();
  });
});
describe('a game with a part missing', () => {
  const g = game('p0', 'c1', 'c2'),
    b = start('c3', g.co, null);
  for (const k of ['done', 'seen', 'lost'])
    for (const bad of [undefined, null, 7, {}])
      it(`plays on without its ${k} (${JSON.stringify(bad)})`, () => {
        const h = again({ ...g, [k]: bad });
        expect(h.co.units.length).toBe(g.co.units.length);
        expect([...h.done].sort()).toEqual([...g.done].sort());
      });
  for (const k of ['convoy', 'bonds', 'ranks', 'gold'])
    it(`plays on without the company's ${k}`, () => {
      const h = again({ ...g, co: { ...g.co, [k]: null } });
      expect(h.co[k as 'convoy']).toEqual(k === 'gold' ? 0 : k === 'convoy' ? [] : {});
    });
  for (const k of ['goal', 'rows', 'flags', 'bonds', 'ranks', 'turn', 'phase', 'gone', 'gold', 'seed', 'convoy', 'casual', 'found'])
    for (const bad of [undefined, null])
      it(`opens a battle without its ${k} (${bad})`, () => {
        const h = again({ ...g, battle: { ...b, [k]: bad } });
        expect(h.battle).toBeTruthy();
        for (const q of Object.keys(plain(b))) expect(h.battle![q as 'rows'], q).toBeDefined();
        expect(h.battle!.rows).toEqual(b.rows);
        expect(h.battle!.goal).toEqual(b.goal);
      });
});
describe('after a defeat', () => {
  it('still knows the way back when the game is opened again', () => {
    const g = game('p0', 'c1'),
      at = (turn: number) => ({ ...start('c2', g.co, null), turn }),
      h = again({ ...g, defeat: { id: 'c2', picked: null }, round: at(4), before: at(3) });
    expect(h.defeat).toEqual({ id: 'c2', picked: null });
    expect([h.round?.turn, h.before?.turn, h.next, h.battle]).toEqual([4, 3, undefined, undefined]);
    expect(again({ ...g, battle: at(4), round: at(4), before: at(2) }).before).toBeUndefined();
    expect(again({ ...g, defeat: { id: 'c2', picked: null }, battle: at(4), round: at(4) }).defeat).toBeUndefined();
  });
});
it('closes a battle that only one of two people can win once both are gone', () => {
  const p = PLACES.find((q) => q.any)!;
  expect([[], [p.any![0]!], p.any!].map((l) => open(p, p.needs, l))).toEqual([true, true, false]);
});
