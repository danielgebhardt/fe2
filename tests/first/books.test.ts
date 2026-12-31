/** What is kept and what is never lost: slots that can't be read, a second window, the replaced game, a defeat, a game as text. */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  aside,
  damaged,
  elsewhere,
  erase,
  fresh,
  left,
  insist,
  keep,
  load,
  newest,
  onClash,
  onTrouble,
  plays,
  raw,
  repair,
  retry,
  settle,
  unsaved,
  type Game,
} from '../../src/game/save.ts';
import { NOTICES } from '../../src/game/due.ts';
import { hear, keepSaid, recall, said } from '../../src/game/said.ts';
import { pack, unpack } from '../../src/game/transfer.ts';
import { trial } from '../../src/game/trial.ts';
import { KEY } from '../../src/name.ts';
import { start } from '../../src/rules/setup.ts';
import { open, PLACES } from '../../src/story/route.ts';

const box = new Map<string, string>();
let full: (k: string) => boolean = () => false,
  /** what another window does right after (or instead of) a write that is refused */ then: (k: string) => void = () => {};
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const no = full(k);
      if (!no) box.set(k, v);
      then(k);
      if (no) throw new Error('QuotaExceededError');
    },
    removeItem: (k: string) => void box.delete(k),
  },
});
const key = (n: number) => `${KEY}.save${n}.v1`,
  game = (...done: string[]): Game => ({ ...trial(done), slot: 1 });
const plain = <T>(x: T) => JSON.parse(JSON.stringify(x)) as T,
  again = (g: unknown) => repair(plain(g), 1)!;
beforeEach(() => {
  box.clear();
  full = () => false;
  then = () => {};
  left();
  onClash(() => {});
  onTrouble(() => {});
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
    expect(insist()).toBe(true);
    expect(load(1)!.co.gold).toBe(9);
    expect(aside()!.done, 'the other one can be brought back').toEqual(['p0', 'c1']);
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
describe('a game that cannot be kept', () => {
  it('stays unsaved until it is written, and says both', () => {
    const g = game('p0'),
      told: boolean[] = [];
    keep(g);
    const was = g.saved;
    onTrouble((bad) => told.push(bad));
    full = () => true;
    for (let i = 1; i <= 3; i++) {
      g.co.gold = i;
      expect(keep(g)).toBe(false);
      expect(unsaved()!.co.gold, 'the newest state is the one to be saved').toBe(i);
    }
    expect(told).toEqual([true]);
    expect(g.saved, 'it was not saved, so it does not say so').toBe(was);
    expect(retry()).toBe(false);
    full = () => false;
    g.co.gold = 99; // (in the middle of a step)
    expect(retry()).toBe(true);
    expect(load(1)!.co.gold).toBe(3);
    expect([unsaved(), told]).toEqual([null, [true, false]]);
    expect(keep(g)).toBe(true);
  });
  it('is never written over what another window has kept meanwhile', () => {
    const g = game('p0');
    keep(g);
    const other = load(1)!;
    let asked = 0;
    onClash(() => asked++);
    full = () => true;
    keep(g);
    full = () => false;
    other.done.push('c1');
    keep(other);
    keep(g);
    expect([asked, load(1)!.done]).toEqual([1, ['p0', 'c1']]);
    expect(retry()).toBe(false);
    full = (k) => k.includes('.before.');
    expect(insist(), 'no room to set the other one aside').toBe(false);
    expect(load(1)!.done).toEqual(['p0', 'c1']);
    expect(unsaved()).toBeTruthy();
    full = () => false;
    expect(insist()).toBe(true);
    expect([load(1)!.done, aside()!.done, unsaved()]).toEqual([['p0'], ['p0', 'c1'], null]);
  });
  it('is not written over a newer one by trying again either', () => {
    const g = game('p0');
    keep(g);
    let asked = 0;
    onClash(() => asked++);
    full = () => true;
    keep(g);
    full = () => false;
    box.set(key(1), JSON.stringify({ ...load(1)!, turns: 77, saved: g.saved + 5 }));
    expect(retry()).toBe(false);
    expect([load(1)!.turns, asked]).toEqual([77, 1]);
  });
  it('is asked about when two windows write in the same moment, and nothing is gone', () => {
    for (const tie of [false, true]) {
      box.clear();
      left();
      const g = game('p0');
      keep(g);
      let asked = 0;
      onClash(() => asked++);
      elsewhere();
      expect(asked, 'its own game is no news').toBe(0);
      // the other window had looked before this one wrote, and writes after it
      const other = { ...load(1)!, turns: 77, saved: tie ? g.saved : g.saved + 1 };
      box.set(key(1), JSON.stringify(other));
      g.turns = 5; // (in the middle of a step)
      elsewhere();
      expect(asked).toBe(1);
      expect(keep(g), 'nothing is written as long as the question stands').toBe(false);
      expect(load(1)!.turns).toBe(77);
      expect(insist()).toBe(true);
      expect([load(1)!.turns, aside()!.turns]).toEqual([5, 77]);
      elsewhere();
      expect(asked).toBe(1);
    }
    left();
    box.set(key(1), JSON.stringify({ ...game('p0'), turns: 78 }));
    elsewhere();
    expect(unsaved(), 'on the first page nobody is asked').toBeNull();
  });
  it('knows what it wrote itself, whatever another window writes a moment later', () => {
    for (const by of [0, 1])
      for (const how of ['keep', 'retry', 'insist', 'plays'] as const) {
        box.clear();
        left();
        const g = game('p0');
        keep(g);
        let asked = 0;
        if (how === 'retry' || how === 'insist') {
          full = () => true;
          keep(g);
          full = () => false;
        }
        onClash(() => asked++);
        const other = () => box.set(key(1), JSON.stringify({ ...(JSON.parse(box.get(key(1))!) as Game), turns: 77, saved: g.saved + by }));
        let q = g;
        if (how === 'plays') {
          left();
          q = load(1)!;
          other(); // (while the title fades)
          plays(q);
        } else {
          then = (k) => {
            if (k !== key(1)) return;
            then = () => {};
            other();
          };
          expect({ keep: () => keep(g), retry, insist }[how](), how).toBe(true);
          elsewhere();
        }
        expect(asked, `${how} ${by}`).toBe(1);
        expect(insist()).toBe(true);
        expect([load(1)!.turns, aside()!.turns]).toEqual([q.turns, 77]);
      }
  });
  it('leaves alone what another window writes while this one finds no room', () => {
    const g = game('p0');
    keep(g);
    const mine = { ...plain(g), turns: 5 };
    let once = true; // (there would be room to put the old one back)
    full = (k) => k === key(1) && once;
    then = (k) => {
      if (k === key(1) && once) box.set(k, JSON.stringify({ ...g, turns: 77, saved: g.saved + 1 }));
      if (k === key(1)) once = false;
    };
    expect(settle(mine, 1)).toBe(false);
    then = () => {};
    full = () => false;
    expect(load(1)!.turns).toBe(77);
    expect(aside()!.turns, 'what was there before is still set aside').toBe(g.turns);
  });
  it('can be begun in a slot that was erased, also without any room', () => {
    keep(game('p0'));
    erase(1);
    let asked = 0;
    onClash(() => asked++);
    full = () => true;
    const g = fresh(1, false);
    expect(settle(g, 1)).toBe(false);
    expect(keep(g)).toBe(false);
    expect(asked, 'there is no other window').toBe(0);
    full = () => false;
    expect(retry()).toBe(true);
    expect(load(1)!.done).toEqual([]);
  });
  it('is not brought into a slot that did not take it', () => {
    full = () => true;
    expect(settle(game('p0'), 2)).toBe(false);
    expect(raw(2)).toBeNull();
  });
});
describe('what was said', () => {
  it('is forgotten when an earlier copy, or another game, takes the slot', () => {
    for (const how of ['settle', 'erase'] as const) {
      box.clear();
      left();
      const g = game('p0'),
        copy = plain(g);
      keep(g);
      recall(g);
      hear('tamsin', 'Later.');
      keepSaid();
      recall(g);
      expect(said().length).toBe(1);
      full = (k) => k.includes('.save1.');
      expect(settle(plain(copy), 1)).toBe(false);
      full = () => false;
      recall(g);
      expect(said().length, 'nothing was replaced').toBe(1);
      if (how === 'settle') settle(copy, 1);
      else erase(1);
      recall(copy);
      expect(said()).toEqual([]);
    }
  });
});
it('what was said is never written beside a game that it does not belong to', () => {
  const g = game('p0'),
    copy = plain(g);
  keep(g);
  recall(g);
  hear('tamsin', 'Early.');
  keepSaid();
  // the game can't be kept any more, but there would be room for a few lines
  full = (k) => k.includes('.save1.');
  keep(g);
  hear('tamsin', 'Later.');
  keepSaid();
  recall(load(1)!);
  expect(said().map((l) => l.text)).toEqual(['Early.']);
  full = () => false;
  left();
  // another window brings an earlier copy back while this one goes on
  recall(g);
  settle(copy, 1);
  hear('tamsin', 'Later.');
  keepSaid();
  recall(load(1)!);
  expect(said()).toEqual([]);
});
it('nor when somebody leaves a game that could not be kept', () => {
  const g = game('p0');
  keep(g);
  recall(g);
  hear('tamsin', 'Early.');
  keepSaid();
  onTrouble((bad) => bad || keepSaid()); // (as `ui/keeping.ts` does)
  full = (k) => k.includes('.save1.');
  keep(g);
  hear('tamsin', 'Later.');
  left();
  keepSaid(); // (and once more as the page is closed)
  recall(load(1)!);
  expect(said().map((l) => l.text)).toEqual(['Early.']);
});
it('what was said is there again whenever a game is opened that was put into a slot, also after going on here', () => {
  const g = game('p0');
  expect(settle(g, 1)).toBe(true);
  expect(g.branch).toBeGreaterThan(0);
  recall(g);
  hear('tamsin', 'Early.');
  keepSaid();
  recall(load(1)!);
  expect(said()).toHaveLength(1);
  // another window goes on with the same game, and then this one does
  plays(g);
  const other = { ...load(1)!, turns: 77, saved: g.saved + 1 };
  box.set(key(1), JSON.stringify(other));
  elsewhere();
  expect(insist()).toBe(true);
  expect(g.branch, 'the game that goes on is the one in the slot').toBe(load(1)!.branch);
  expect(g.branch, 'and no longer the one of the other window').not.toBe(other.branch);
  recall(g);
  hear('tamsin', 'Later.');
  keepSaid();
  recall(load(1)!);
  expect(said().map((l) => l.text)).toEqual(['Later.']);
});
it('nor is it taken for the past of an earlier copy when it is written only after that one came back', () => {
  const g = game('p0');
  keep(g);
  recall(g);
  hear('tamsin', 'Later.');
  const copy = plain(g);
  // another window brings the copy back between the look at the slot and the write
  full = (k) => {
    if (k.includes('.said.')) {
      full = () => false;
      settle(copy, 1);
    }
    return false;
  };
  keepSaid();
  expect([...box.keys()].some((k) => k.includes('.said.'))).toBe(true);
  recall(load(1)!);
  expect(said()).toEqual([]);
  // while the lines of the game itself stay, also those of an older version, and after going on here
  const old = game('p0');
  box.set(`${KEY}.said.1.v1`, JSON.stringify({ born: old.born, list: [{ who: 'tamsin', text: 'Early.' }] }));
  recall(again({ ...old, branch: undefined }));
  expect(said()).toHaveLength(1);
});
it('a kept battle remembers every kind of notice that has not been read', () => {
  const g = game('p0', 'c1'),
    all = Object.keys(NOTICES).map((k) => `${k}:0`);
  g.battle = { ...start('c2', g.co, null), untold: [...all, 'nonsense:0'] };
  expect(again(g).battle!.untold).toEqual(all);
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
