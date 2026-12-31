/** Foes who would rather not fight, the roll, the one nobody strikes, how many may sit down, who follows blood, and ice that goes under. */
import { afterAll, describe, expect, it } from 'vitest';
import { after, harm, inOrder, meek, think } from '../src/rules/ai.ts';
import { begin, byId, fight, forecast, key, reach, talksOf, tally, verdict, weapons, whyLost, witnessed } from '../src/rules/battle.ts';
import { coming } from '../src/rules/ground.ts';
import { arrivals } from '../src/rules/setup.ts';
import { answer } from '../src/rules/notches.ts';
import { needed, stoolsLeft } from '../src/rules/stools.ts';
import { sink } from '../src/rules/trials.ts';
import { bleeding, canLift, closes, lift, nextUp, points } from '../src/rules/unwilling.ts';
import { ITEMS } from '../src/rules/data.ts';
import { foesTurn } from './play.ts';
import { field, forget } from './field.ts';

afterAll(forget);
const PLAIN = Array(8).fill('.'.repeat(10));
type F = ReturnType<typeof field>;
const strike = (f: F, a: string, d: string) => fight(f.b, f.u(a), weapons(f.u(a))[0]!, f.u(d));
const look = (f: F, a: string, d: string) => forecast(f.b, f.u(a), weapons(f.u(a))[0]!, f.u(d));
const strong = { stats: { hp: 30, pow: 20, skl: 30, spd: 8, lck: 0, def: 5, res: 0, con: 9 } } as never;
const next = (f: F) => {
  f.b.turn++;
  begin(f.b, 'player');
};

describe('people who have turned their backs', () => {
  const make = () =>
    field(
      PLAIN,
      { a: { at: [0, 0], set: strong } },
      { p: { at: [1, 0], idle: 'back' }, near: { at: [4, 1], idle: 'back' }, far: { at: [6, 1], idle: 'back' }, spear: { at: [2, 1], idle: 'spear' } },
    );
  it('strike nobody, and nobody has to fear them', () => {
    const f = make();
    expect(think(f.b, f.u('p')).act.kind).toBe('wait');
    expect(meek(f.u('p'))).toBe(true);
    expect(harm(f.b, f.u('a')).n).toBe(0);
  });
  it('don’t strike back in the fight in which they are struck, and the forecast says so', () => {
    const f = make();
    expect(look(f, 'a', 'p').d.can).toBe(false);
    f.u('p').stats.hp = f.u('p').hp = 99;
    const w = strike(f, 'a', 'p');
    expect(w.blows.every((q) => q.by === 'a')).toBe(true);
    expect(look(f, 'a', 'p').d.can).toBe(true);
  });
  it('turn round as soon as one of them is struck, within four tiles, but nobody else does', () => {
    const f = make();
    expect(strike(f, 'a', 'p').turned).toContain('near');
    expect([f.u('near').idle, f.u('far').idle, f.u('spear').idle]).toEqual([undefined, 'back', 'spear']);
  });
  it('let one walk past, but not through somebody who fights', () => {
    const rows = ['#####', '.....', '#####'],
      f = field(rows, { a: { at: [0, 1] } }, { p: { at: [2, 1], idle: 'back' } });
    expect(reach(f.b, f.u('a')).stop.has(key(f.b, 3, 1))).toBe(true);
    expect(reach(f.b, f.u('a')).stop.has(key(f.b, 2, 1))).toBe(false);
    f.u('p').idle = 'spear';
    expect(reach(f.b, f.u('a')).stop.has(key(f.b, 3, 1))).toBe(false);
  });
  it('aren’t struck by helpers', () => {
    const f = make();
    const v = { ...f.u('a'), id: 'friend', side: 'ally' as const };
    expect(after(f.b, v, f.u('p'))).toBe(false);
  });
});
describe('those with lowered spears', () => {
  const make = (few = 0) => {
    const f = field(
      PLAIN,
      { a: { at: [0, 0], set: strong, lead: true }, w: { at: [5, 5] } },
      { r: { at: [5, 6], ai: 'none', tender: true }, p: { at: [1, 0], idle: 'spear' }, q: { at: [2, 5], idle: 'spear' } },
      { roll: { by: 'r', first: 2, closes: 5, lifts: { by: 'w', points: 1 } } },
    );
    if (few) f.b.few = few;
    return f;
  };
  it('are called up one a turn, in their order, and the next one is known before', () => {
    const f = make();
    expect(nextUp(f.b)?.id).toBe('p');
    next(f);
    expect([f.u('p').idle, f.u('p').called, f.u('q').idle]).toEqual([undefined, true, 'spear']);
    expect(nextUp(f.b)?.id).toBe('q');
  });
  it('can be spared a turn by a point of order: nobody is called, and the ring closes later', () => {
    const f = make(),
      w = f.u('w');
    expect([canLift(f.b, w), canLift(f.b, w, 5, 4), canLift(f.b, w, 0, 5), closes(f.b)]).toEqual([true, false, false, 5]); // (from beside the reader only)
    lift(f.b);
    expect([points(f.b), closes(f.b), nextUp(f.b), canLift(f.b, w)]).toEqual([0, 6, undefined, false]);
    next(f);
    expect(f.u('p').idle).toBe('spear');
    next(f);
    expect(f.u('p').idle).toBeUndefined();
  });
  it('are left alone once whoever reads is down, and the ring never closes', () => {
    const f = make();
    f.u('r').hp = 0;
    next(f);
    expect([f.u('p').idle, closes(f.b)]).toEqual(['spear', undefined]);
    f.b.turn = 99;
    expect(verdict(f.b)).toBeUndefined();
  });
  it('count when they are struck down, called up or not, and so does whoever reads', () => {
    const f = make();
    next(f);
    for (const id of ['p', 'q', 'r']) f.u(id).hp = 0;
    expect(witnessed(f.b)).toContain('struck:3');
    expect(tally(f.b)).toMatch(/^3 struck down/);
  });
  it('close the ring after the last turn, two turns later for a company that has lost people', () => {
    for (const [few, last] of [
      [0, 5],
      [3, 7],
    ] as const) {
      const f = make(few);
      f.b.turn = last;
      expect(verdict(f.b)).toBeUndefined();
      f.b.turn++;
      expect(verdict(f.b)).toBe('lost');
    }
  });
});
describe('somebody whom they don’t strike', () => {
  const make = (untouched?: string) =>
    field(PLAIN, { a: { at: [1, 1], lead: true, set: strong }, c: { at: [5, 1] } }, { p: { at: [2, 1], ai: 'charge' } }, { untouched });
  it('gets a dash in the forecast, no blow back and no danger, and they go for somebody else', () => {
    const f = make('a');
    f.u('p').stats.hp = f.u('p').hp = 99;
    expect(look(f, 'a', 'p').d.can).toBe(false);
    expect(harm(f.b, f.u('a'))).toMatchObject({ n: 0, by: 0, who: [] });
    const o = think(f.b, f.u('p'));
    expect(o.act).toMatchObject({ kind: 'attack', target: 'c' });
    const g = make();
    expect(look(g, 'a', 'p').d.can).toBe(true);
    expect(harm(g.b, g.u('a')).n).toBeGreaterThan(0);
  });
});
describe('blunted weapons', () => {
  const five = () => Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`o${i}`, { at: [i, 7] as [number, number], ...(i === 0 && { lead: true }) }])),
    make = (blunt?: true | 'free') => field(PLAIN, five(), { p: { at: [9, 0] } }, { blunt });
  it('let a third sit down, rounded up, and end it with the next one', () => {
    const f = make(true);
    expect(stoolsLeft(f.b)).toBe(2);
    f.u('o1').hp = f.u('o2').hp = 0;
    expect(verdict(f.b)).toBeUndefined();
    f.u('o3').hp = 0;
    expect(verdict(f.b)).toBe('lost');
    expect(whyLost(f.b)).toMatch(/Too many/);
  });
  it('end at once when the lead sits down, and never where nobody counts, but for the lead', () => {
    const f = make(true);
    expect(needed(f.b)).toEqual(['o0']);
    f.u('o0').hp = 0;
    expect(verdict(f.b)).toBe('lost');
    const g = make('free');
    for (const i of [1, 2, 3, 4]) g.u(`o${i}`).hp = 0;
    expect([stoolsLeft(g.b), verdict(g.b)]).toEqual([undefined, undefined]);
  });
});
describe('people of whom nobody may be missing', () => {
  it('lose it as soon as one of them has fallen', () => {
    const f = field(PLAIN, { a: { at: [0, 0], lead: true }, p: { at: [3, 3] }, q: { at: [4, 3] } }, { e: { at: [9, 0] } }, {
      goal: { kind: 'bring', tiles: [[9, 7]], need: 2 },
    } as never);
    for (const id of ['p', 'q']) Object.assign(f.u(id), { side: 'ally', to: [9, 7], ai: 'walk' });
    expect(needed(f.b)).toEqual(['a', 'p', 'q']);
    f.u('q').hp = 0;
    expect(verdict(f.b)).toBe('lost');
  });
});
describe('a hunter who follows blood', () => {
  const bow = Object.values(ITEMS).find((i) => i.trail)!;
  const make = () =>
    field(
      PLAIN,
      { a: { at: [0, 0] }, c: { at: [4, 4] } },
      { t: { at: [4, 0], cls: 'archer', items: [bow.id], nose: true, ai: 'hold', lv: 8, set: { knack: undefined } } },
      { leap: { to: [[9, 7]], item: 'ironaxe' } },
    );
  it('shoots further than others can, but only at whoever bleeds most', () => {
    const f = make(),
      t = f.u('t'),
      w = weapons(t)[0]!;
    expect(bleeding(f.b)).toBeUndefined();
    // two tiles away he strikes anybody, three tiles away only that one
    const far = [2, 3].map((d) => (Object.assign(f.u('c'), { y: d }), forecast(f.b, t, w, f.u('c')).a.can));
    expect(far).toEqual([true, false]);
    f.u('c').y = 4;
    expect([forecast(f.b, t, w, f.u('a')).a.can, forecast(f.b, t, w, f.u('c')).a.can]).toEqual([false, false]);
    f.u('c').hp -= 3;
    expect([forecast(f.b, t, w, f.u('a')).a.can, forecast(f.b, t, w, f.u('c')).a.can]).toEqual([false, true]);
    f.u('a').hp -= 9;
    expect(bleeding(f.b)?.id).toBe('a');
    expect(think(f.b, t).act).toMatchObject({ kind: 'attack', target: 'a' });
  });
  it('is counted by the danger mark also before anybody bleeds', () => {
    const f = make();
    expect(harm(f.b, f.u('c')).by).toBe(1);
  });
  it('waits until his turn, and comes then', () => {
    const f = make(),
      t = f.u('t');
    Object.assign(t, { stirs: 3 });
    next(f);
    expect([t.ai, t.stirs]).toEqual(['hold', 3]);
    next(f);
    expect([t.ai, t.stirs]).toEqual(['charge', undefined]);
  });
  it('jumps where the battle says when he has had half of it, and takes the other weapon', () => {
    const f = make(),
      t = f.u('t');
    t.items.push({ id: 'ironaxe', uses: 40 });
    t.notches = [{ at: 0.5, does: 'leap' }];
    t.stirs = 5;
    t.hp = Math.ceil(t.stats.hp / 2);
    expect(answer(f.b, t, f.u('a')).does).toBe('leap');
    expect([t.x, t.y, t.items[0]!.id, t.stirs, t.notches]).toEqual([9, 7, 'ironaxe', undefined, undefined]);
  });
});
describe('somebody who comes over', () => {
  const def = { talks: [{ a: '*', b: 'p', scene: 'word', from: 2 }], turns: { id: 'p', turn: 3, scene: 'word' } } as never;
  it('listens to anybody', () => {
    const f = field(PLAIN, { a: { at: [0, 0] }, c: { at: [1, 1] } }, { p: { at: [1, 0], ai: 'charge', idle: 'spear' } }, def);
    expect(talksOf(f.b, f.u('c')).map((t) => t.b)).toContain('p');
  });
  it('comes by themselves later, with nothing left of what they were as a foe', () => {
    const f = field(PLAIN, { a: { at: [0, 0] } }, { p: { at: [1, 0], idle: 'spear' } }, def);
    f.b.turn = 3;
    const got = arrivals(f.b, 'player');
    expect(got.some((a) => a.scene === 'word')).toBe(true);
    expect(f.u('p')).toMatchObject({ side: 'player', done: false });
    expect([f.u('p').idle, f.u('p').tender]).toEqual([undefined, undefined]);
    expect(f.b.flags.word).toBe(true);
  });
});
describe('ice', () => {
  const rows = ['.****', '.****', '.****'],
    make = () =>
      field(rows, { a: { at: [4, 0], set: { hp: 20 } } }, { p: { at: [0, 2] } }, { sinks: ['  321', '  321', '  321'].map((r) => r.replace(/ /g, ' ')) });
  it('cracks for a turn before it is gone, and the marks show which', () => {
    const f = make();
    f.b.turn = 1;
    f.b.rows = [...rows];
    sink(f.b);
    expect(f.b.rows[1]).toBe('.**/~');
    expect(coming(f.b)).toContainEqual([3, 1]);
    f.b.turn = 2;
    sink(f.b);
    expect(f.b.rows[1]).toBe('.*/~~');
  });
  it('takes a quarter of the health of whoever stands on it, puts them on the next dry tile, and never kills', () => {
    const f = make(),
      a = f.u('a');
    a.hp = 2;
    f.b.turn = 1;
    const s = sink(f.b);
    expect(s.wet.map((w) => w.id)).toEqual(['a']);
    expect(a.hp).toBe(1);
    expect(a.soaked).toBe(true);
    expect(f.b.rows[a.y]![a.x]).not.toBe('~');
  });
});
describe('a whole turn of theirs', () => {
  it('goes by without a blow while they look away', () => {
    const f = field(PLAIN, { a: { at: [0, 0] } }, { p: { at: [1, 0], idle: 'back' }, q: { at: [0, 1], idle: 'spear' } }),
      hp = f.u('a').hp;
    foesTurn(f.b);
    expect([byId(f.b, 'a')!.hp, inOrder(f.b).length]).toEqual([hp, 3]);
  });
});
