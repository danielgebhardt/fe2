/** The personal rules that came with the real game (`rules/knacks.ts`): each does what `plan/rule-pages.md` says, and the forecast says the same as the fight. The others (1, 3, 5, 17, 18) are checked in `tests/first`. */
import { afterAll, describe, expect, it } from 'vitest';
import { harm } from '../src/rules/ai.ts';
import { begin, fight, forecast, key, reach, rescue, strikes, weapons } from '../src/rules/battle.ts';
import { CRESTS, handy, KNACKS, sign, usedUp, useUp } from '../src/rules/knacks.ts';
import { foesTurn } from './play.ts';
import { field, forget } from './field.ts';

afterAll(forget);
const PLAIN = ['.......', '.......', '.......', '.......'];
const look = (f: ReturnType<typeof field>, a: string, d: string) => forecast(f.b, f.u(a), weapons(f.u(a))[0]!, f.u(d));

describe('the words', () => {
  it('fit the card and say something about every rule, with and without a crest', () => {
    for (const k of Object.keys(KNACKS) as unknown as (keyof typeof KNACKS)[]) {
      expect(KNACKS[k].length, `${k}`).toBeLessThanOrEqual(90);
      expect(CRESTS[k].length, `${k}`).toBeLessThanOrEqual(90);
    }
  });
});
describe('2: walks past foes', () => {
  const rows = ['#######', '.......', '.......', '#######'];
  const make = (knack?: 2) => field(rows, { a: { at: [0, 1], knack } }, { p: { at: [2, 1] }, q: { at: [2, 2] } });
  it('gets behind two foes who close a road, and never ends on one of them', () => {
    const f = make(2),
      { stop } = reach(f.b, f.u('a'));
    expect(stop.has(key(f.b, 4, 1))).toBe(true);
    expect(stop.has(key(f.b, 2, 1))).toBe(false);
    const g = make();
    expect(reach(g.b, g.u('a')).stop.has(key(g.b, 4, 1))).toBe(false);
  });
  it('isn’t there for somebody who is carried', () => {
    const f = make(2);
    f.u('a').carriedBy = 'x';
    expect(reach(f.b, f.u('a')).stop.has(key(f.b, 4, 1))).toBe(false);
  });
});
describe('8: up or down, and then a deed', () => {
  it('is there once a turn, and again in the next', () => {
    const f = field(PLAIN, { a: { at: [0, 1], knack: 8, cls: 'fighter' }, c: { at: [1, 1] } }, { p: { at: [6, 3] } }),
      a = f.u('a');
    expect(handy(f.b, a)).toBe(true);
    rescue(a, f.u('c'));
    useUp(f.b, a);
    expect([handy(f.b, a), sign(f.b, a)]).toEqual([false, 'hollow']);
    f.b.turn++;
    expect([handy(f.b, a), sign(f.b, a)]).toEqual([true, 'full']);
  });
});
describe('11: beside a surgeon', () => {
  const make = (rows = PLAIN) => field(rows, { s: { at: [1, 1], knack: 11 }, a: { at: [2, 1] }, far: { at: [3, 1] } }, { p: { at: [6, 3] } });
  it('gives a tenth of the full health back, rounded up, to whoever stands beside, and nothing to anybody else', () => {
    const f = make();
    for (const id of ['s', 'a', 'far']) Object.assign(f.u(id), { hp: 5 });
    f.u('a').stats.hp = 34;
    begin(f.b, 'player');
    expect([f.u('s').hp, f.u('a').hp, f.u('far').hp]).toEqual([5, 9, 5]);
  });
  it('gives nothing to the other side', () => {
    const f = make();
    Object.assign(f.u('p'), { x: 1, y: 2 });
    f.u('p').hp = 5;
    begin(f.b, 'enemy');
    expect(f.u('p').hp).toBe(5);
  });
  it('never adds to a fort: whichever is more counts', () => {
    const f = make(['.......', '..T....', '.......', '.......']);
    f.u('a').hp = 5;
    f.u('a').stats.hp = 34;
    begin(f.b, 'player');
    expect(f.u('a').hp - 5).toBe(6);
  });
  it('does nothing while they sleep, and does again in the turn they wake', () => {
    for (const [turns, n] of [
      [3, 0],
      [1, 4],
    ] as const) {
      const f = make();
      Object.assign(f.u('a'), { hp: 5 });
      f.u('a').stats.hp = 34;
      f.u('s').status = [{ kind: 'sleep', turns }];
      begin(f.b, 'player');
      expect(f.u('a').hp - 5, `${turns}`).toBe(n);
    }
  });
});
describe('14: no triangle against them', () => {
  // a sword against a lance: at a disadvantage
  const make = (knack?: 14, theirs?: 14) =>
    field(PLAIN, { a: { at: [1, 1], knack, items: ['ironsword'] } }, { p: { at: [2, 1], cls: 'soldier', items: ['ironlance'], knack: theirs } });
  it('takes the foe’s advantage and their own disadvantage, whoever attacks', () => {
    const was = make(),
      is = make(14);
    for (const f of [was, is]) for (const id of ['a', 'p']) Object.assign(f.u(id).stats, { skl: 0, lck: 0, spd: 5 });
    for (const [x, y] of [
      ['a', 'p'],
      ['p', 'a'],
    ] as const) {
      const p = look(was, x, y),
        q = look(is, x, y),
        [bad, good] = x === 'a' ? [p.a, p.d] : [p.d, p.a],
        [bad2, good2] = x === 'a' ? [q.a, q.d] : [q.d, q.a];
      expect([bad.tri, good.tri, bad2.tri, good2.tri]).toEqual([-1, 1, 0, 0]);
      expect([bad2.dmg - bad.dmg, bad2.hit - bad.hit]).toEqual([1, 15]);
      expect(good.dmg - good2.dmg).toBe(1);
    }
  });
  it('keeps the triangle where it is in their favor, unless the other one has the rule too', () => {
    const f = field(PLAIN, { a: { at: [1, 1], knack: 14, items: ['ironsword'] } }, { p: { at: [2, 1], items: ['ironaxe'] } });
    expect(look(f, 'a', 'p').a.tri).toBe(1);
    f.u('p').knack = 14;
    expect(look(f, 'a', 'p').a.tri).toBe(0);
  });
});
describe('15: never struck twice for being faster', () => {
  it('in both turns, and a weapon that always strikes twice still does', () => {
    const f = field(PLAIN, { a: { at: [1, 1], knack: 15 } }, { p: { at: [2, 1], cls: 'mercenary', items: ['ironsword'] } });
    f.u('p').stats.spd = 25;
    expect([look(f, 'p', 'a').a.times, look(f, 'a', 'p').d.times]).toEqual([1, 1]);
    delete f.u('a').knack;
    expect([look(f, 'p', 'a').a.times, look(f, 'a', 'p').d.times]).toEqual([2, 2]);
    f.u('a').knack = 15;
    f.u('p').items = [{ id: 'twicesigned', uses: 20 }];
    f.u('p').wexp.sword = 200;
    expect(look(f, 'p', 'a').a.times).toBe(2);
  });
});
describe('16: the ground doesn’t protect the foe', () => {
  it('when they attack, and not when they are attacked', () => {
    const rows = ['.......', '..f....', '.......', '.......'],
      make = (knack?: 16) => field(rows, { a: { at: [1, 1], knack } }, { p: { at: [2, 1] } });
    const was = look(make(), 'a', 'p').a,
      is = look(make(16), 'a', 'p').a;
    expect(is.dmg).toBe(was.dmg + 1);
    expect(is.hit).toBeGreaterThan(was.hit);
    expect(look(make(16), 'p', 'a').d).toEqual(look(make(), 'p', 'a').d);
  });
});
describe('19: strikes first when attacked', () => {
  const make = () => field(PLAIN, { a: { at: [1, 1], knack: 19 } }, { p: { at: [2, 1] }, q: { at: [1, 2] } });
  it('with the first blow only, once in each foes’ turn', () => {
    const f = make(),
      [a, p, q] = [f.u('a'), f.u('p'), f.u('q')];
    f.b.phase = 'enemy';
    a.stats.spd = 1;
    p.stats.spd = q.stats.spd = 1;
    expect(strikes(look(f, 'p', 'a'))).toEqual(['d', 'a']);
    const out = fight(f.b, p, weapons(p)[0]!, a);
    expect(out.blows[0]!.by).toBe('d');
    expect(usedUp(f.b, a)).toBe(true);
    a.hp = a.stats.hp;
    expect(strikes(look(f, 'q', 'a'))).toEqual(['a', 'd']);
    f.b.turn++;
    expect(strikes(look(f, 'q', 'a'))).toEqual(['d', 'a']);
  });
  it('strikes no more often than before, and a second blow keeps its place', () => {
    const f = make(),
      [a, p] = [f.u('a'), f.u('p')];
    f.b.phase = 'enemy';
    a.stats.spd = 20;
    p.stats.spd = 1;
    expect(strikes(look(f, 'p', 'a'))).toEqual(['d', 'a', 'd']);
  });
  it('isn’t used up by an attack from out of reach', () => {
    const f = field(PLAIN, { a: { at: [1, 1], knack: 19 } }, { p: { at: [3, 1], cls: 'archer', items: ['ironbow'] } }),
      p = f.u('p');
    f.b.phase = 'enemy';
    fight(f.b, p, weapons(p)[0]!, f.u('a'));
    expect(usedUp(f.b, f.u('a'))).toBe(false);
  });
  it('and a foe who falls to that blow never strikes', () => {
    const f = make(),
      p = f.u('p');
    f.b.phase = 'enemy';
    p.hp = 1;
    f.u('a').stats.skl = 90;
    const out = fight(f.b, p, weapons(p)[0]!, f.u('a'));
    expect(out.blows.map((x) => x.by)).toEqual(['d']);
  });
});
describe('What can hit me here?', () => {
  it('is never less than what a turn of theirs really takes, with any of these rules', () => {
    let came = 0;
    for (let s = 0; s < 400; s++) {
      const knacks = [undefined, 2, 8, 11, 14, 15, 16, 19] as const,
        at = (i: number): [number, number] => [(s * 5 + i * 3) % 7, (s + i) % 2],
        f = field(
          ['...f...', '..f....', '.......', '..h....'],
          { a: { at: at(0), knack: knacks[s % 8] }, c: { at: at(1), knack: knacks[(s >> 3) % 8] } },
          {
            p: { at: [1, 3], ai: 'charge' },
            q: { at: [5, 3], ai: 'charge', cls: 'soldier', items: ['javelin'] },
            r: { at: [3, 3], ai: 'charge', cls: 'mercenary', items: ['ironsword'] },
          },
        );
      f.b.seed = s * 77;
      const said = new Map(['a', 'c'].map((id) => [id, harm(f.b, f.u(id)).n])),
        had = new Map(['a', 'c'].map((id) => [id, f.u(id).hp])),
        crit = foesTurn(f.b);
      for (const id of ['a', 'c']) {
        const lost = had.get(id)! - f.u(id).hp;
        if (lost > 0) came++;
        if (!crit) expect(lost, `${s} ${id}`).toBeLessThanOrEqual(said.get(id)!);
      }
    }
    expect(came).toBeGreaterThan(100);
  });
});
