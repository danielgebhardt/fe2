/** What two outside reviews of the opening found (2026-12-31), one test for each kind of mistake. What needs a screen is in `e2e/hands.ts` and `e2e/saving.ts`. */
import { readdirSync, readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { notices } from '../src/game/due.ts';
import { talked, talksOpen } from '../src/game/between.ts';
import { enter, home, repair, settled, type Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { begin, canRescue, endTurn, escaped, fight, forecast, gain, promote, rescue, risen, verdict, weapons } from '../src/rules/battle.ts';
import { TOP } from '../src/rules/book.ts';
import { capOf, CLASSES, STATS } from '../src/rules/data.ts';
import { foreseen, riskText } from '../src/rules/foresee.ts';
import { CRESTED, CRESTS, handy, laden, shoulder, unshoulder, usedUp, type Load } from '../src/rules/knacks.ts';
import { answer } from '../src/rules/notches.ts';
import { few, start } from '../src/rules/setup.ts';
import { closes } from '../src/rules/unwilling.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
import { BATTLES } from '../src/story/battles.ts';
import { CAST } from '../src/story/cast.ts';
import { finished, LAND, landNow, PLACES, season, SEASONS, TO_COME, WHOLE } from '../src/story/route.ts';
import { SCENES } from '../src/story/scenes.ts';
import { letterText } from '../src/ui/papers.ts';
import { field, forget } from './field.ts';
import { party } from './parties.ts';
import { enemyTurn } from './sim.ts';

afterAll(forget);
const PLAIN = Array(8).fill('.'.repeat(10));
const copy = <T>(q: T): T => structuredClone(q);

describe('leaders do what their battle has ready for them', () => {
  it('whoever has a place to jump to has the notch for it, and jumps', () => {
    const jumps = WHOLE.filter((id) => BATTLES[id]!.leap);
    expect(jumps.length).toBeGreaterThan(0);
    for (const id of jumps) {
      const g = party(id, 'plain'),
        b = start(id, g.co, null, 3, undefined, g.lost),
        u = b.units.find((v) => v.notches?.some((n) => n.does === 'leap'))!;
      expect(u, id).toBeDefined();
      const by = b.units.find((v) => v.side === 'player')!,
        was = [u.x, u.y];
      u.hp = Math.ceil(u.stats.hp / 2);
      expect(answer(b, u, by).does, id).toBe('leap');
      expect([u.x, u.y], id).not.toEqual(was);
      expect(weapons(u)[0]!.id, id).toBe(BATTLES[id]!.leap!.item);
    }
  });
});
describe('a company that is short of people', () => {
  it('can begin a battle with a crowd', () => {
    const f = field(PLAIN, { a: { at: [0, 0] } }, { p: { at: [5, 5] } }, { crowd: ['p'], slots: 4 } as never);
    expect(() => few(BATTLES[f.b.id]!, [], ['x', 'y'])).not.toThrow();
  });
  it('has two turns more in chapter 4 once somebody has fallen for good in the battle before it', () => {
    const last = (lose: boolean) => {
      const g = party('b3', 'plain');
      g.co.casual = false;
      g.next = { id: 'b3', part: 'before' } as never;
      const b = start('b3', g.co, null, 3, undefined, g.lost);
      if (lose) b.units.find((u) => u.side === 'player' && !u.lead && !CAST[u.id]?.plot)!.hp = 0;
      home(g, b);
      settled(g, 'b3');
      return { g, b: enter(g, 'b4', null, 5) as unknown as Battle };
    };
    const whole = last(false),
      one = last(true);
    expect(one.g.lost.length).toBe(1);
    expect([whole.b.few ?? 0, one.b.few]).toEqual([0, 1]);
    expect(closes(one.b)! - closes(whole.b)!).toBe(2);
    // and two foes fewer, since with three people only one may sit down: with the turns alone it was won half as often as with four
    const foes = (b: Battle) => b.units.filter((u) => u.side === 'enemy').length;
    expect(foes(whole.b) - foes(one.b)).toBe(2);
  });
  it('meets leaders with a notch less for every three, also where there is no crowd', () => {
    // (one person, for a battle with places for so many more)
    const notches = (short: number) => {
      const f = field(PLAIN, { a: { at: [0, 0] } }, { p: { at: [5, 5], boss: true, notches: [[0.5, 'guard']] } }, { slots: 1 + short } as never);
      expect([BATTLES[f.b.id]!.crowd, f.b.few ?? 0]).toEqual([undefined, short]);
      return f.u('p').notches?.length ?? 0;
    };
    expect([0, 1, 2, 3, 4].map(notches)).toEqual([1, 1, 1, 0, 0]);
  });
});
describe('who can be carried', () => {
  it('never the lead, however strong whoever would carry them is', () => {
    for (const id of WHOLE) {
      const g = party(id, 'plain'),
        b = start(id, g.co, null, 3, undefined, g.lost);
      for (const v of b.units.filter((u) => u.lead))
        for (const u of b.units) expect(canRescue(b, { ...u, stats: { ...u.stats, con: 30 } }, v), `${id}: ${u.id}`).toBe(false);
    }
  });
  it('is decided by this battle and by no other', () => {
    const f = field(PLAIN, { a: { at: [0, 0] }, c: { at: [1, 0] } }, { p: { at: [5, 5] } });
    f.u('a').stats.con = 20;
    expect(canRescue(f.b, f.u('a'), f.u('c'))).toBe(true);
    const q = field(PLAIN, { a: { at: [0, 0] }, c: { at: [1, 0] } }, { p: { at: [5, 5] } }, { prey: { id: 'c', to: [[9, 7]], bell: [0, 7] } });
    q.u('a').stats.con = 20;
    expect(canRescue(q.b, q.u('a'), q.u('c'))).toBe(false);
    expect(canRescue(f.b, f.u('a'), f.u('c'))).toBe(true);
  });
});
describe('picking somebody up without giving up the deed (rule 8)', () => {
  const make = () => {
    const f = field(PLAIN, { a: { at: [2, 2], knack: 8 }, c: { at: [3, 2] } }, { p: { at: [7, 7] } });
    f.u('a').stats.con = 20;
    return f;
  };
  it('goes back to how it was, up and down', () => {
    for (const [up, done] of [
      [true, false],
      [true, true],
      [false, false],
      [false, true],
    ] as const) {
      const f = make();
      if (!up) rescue(f.u('a'), f.u('c'));
      f.u('c').done = done;
      const was = copy(f.b),
        l: Load = { v: 'c', up, x: 3, y: 2 };
      shoulder(f.b, f.u('a'), l);
      expect([f.u('a').carries, f.u('c').carriedBy]).toEqual(up ? ['c', 'a'] : [undefined, undefined]);
      expect([handy(f.b, f.u('a')), laden(f.b, f.u('a'))]).toEqual([false, true]);
      unshoulder(f.b, f.u('a'), l);
      expect(JSON.parse(JSON.stringify(f.b))).toEqual(JSON.parse(JSON.stringify(was)));
    }
  });
  it('is up or down in one turn, and both again in the next', () => {
    const f = make(),
      a = f.u('a');
    expect(laden(f.b, a)).toBe(false);
    shoulder(f.b, a, { v: 'c', up: true, x: 3, y: 2 });
    f.b.turn++;
    expect([laden(f.b, a), handy(f.b, a), usedUp(f.b, a)]).toEqual([false, true, false]);
  });
  it('brings nobody to the end of their way before the deed is done', () => {
    const f = field(PLAIN, { a: { at: [2, 2], knack: 8 } }, { c: { at: [3, 2], side: 'ally', to: [3, 0], ai: 'walk' }, p: { at: [7, 7] } }, {
      goal: { kind: 'bring', need: 1, tiles: [[2, 1]], arrive: true },
    } as never);
    rescue(f.u('a'), f.u('c'));
    shoulder(f.b, f.u('a'), { v: 'c', up: false, x: 2, y: 1 });
    expect([escaped(f.b).out, verdict(f.b)]).toEqual([0, undefined]);
  });
});
describe('people who have to be seen across', () => {
  it('are across when they are there, and not when no foe is left', () => {
    const at = (arrive: boolean) => {
      const f = field(PLAIN, { a: { at: [2, 2] } }, { c: { at: [3, 5], side: 'ally', to: [3, 0], ai: 'walk' }, p: { at: [7, 7] } }, {
        goal: { kind: 'bring', need: 1, tiles: [[3, 0]], ...(arrive && { arrive }) },
      } as never);
      f.u('p').hp = 0;
      return escaped(f.b).out;
    };
    expect([at(false), at(true)]).toEqual([1, 0]);
    expect(BATTLES.b3!.goal).toMatchObject({ kind: 'bring', arrive: true });
  });
});
describe('40 levels', () => {
  const all = Object.values(CAST).filter((h) => h.level === 1 || !h.again);
  it('end with the same numbers whenever somebody is promoted', () => {
    const units = [...trial(WHOLE).co.units, ...(trial(WHOLE).other?.units ?? [])].filter((u) => CLASSES[u.cls]!.to?.length);
    expect(units.length).toBeGreaterThan(5);
    for (const base of units)
      for (let seed = 1; seed <= 15; seed++) {
        const run = (at: number) => {
          const u = copy(base),
            dice = { seed: seed * 7919 };
          while (u.level < TOP()) {
            if (u.level >= at && u.cls === base.cls) promote(u, CLASSES[u.cls]!.to![0]!);
            gain(dice, u, 100 - u.exp);
          }
          return u.stats;
        };
        expect(run(20), `${base.id}, seed ${seed}`).toEqual(run(32));
      }
  });
  it('leave room for what a promotion adds', () => {
    for (const h of all)
      for (const to of CLASSES[h.cls]!.to ?? [])
        for (const s of STATS) expect(capOf(CLASSES[to]!)[s] - capOf(CLASSES[h.cls]!)[s], `${h.id} ${s}`).toBe(CLASSES[to]!.gain?.[s] ?? 0);
  });
});
describe('what the story says when it promotes somebody', () => {
  it('fits everybody and this game’s rules', () => {
    for (const h of Object.values(CAST))
      for (const to of CLASSES[h.cls]!.to ?? []) {
        const t = risen({ name: h.name, cls: to, level: 13 }, h.cls);
        expect(t).toContain(CLASSES[to]!.name);
        expect(t).toContain('stays at level 13');
        expect(t).not.toMatch(/\b(she|he|her|his)\b|level 1\b/i);
        if (!CLASSES[to]!.traits?.includes('horse')) expect(t).not.toMatch(/ride/);
      }
  });
});
describe('one evening', () => {
  it('is one talk, whoever asks for more', () => {
    const g = trial(WHOLE);
    g.evenings = 1;
    const open = talksOpen(g);
    expect(open.length).toBeGreaterThan(1);
    expect(open.map((t) => talked(g, t)).filter(Boolean)).toHaveLength(1);
    expect([g.evenings, Object.values(g.co.ranks).reduce((n, r) => n + r, 0)]).toEqual([0, 1]);
  });
});
describe('a warning that was open when the game was closed', () => {
  it('is still there afterwards: nobody has a weapon left', () => {
    const g = party('b2', 'plain'),
      b = start('b2', g.co, null, 5, undefined, g.lost);
    for (const u of b.units) if (u.side === 'player') u.items = u.items.filter((c) => !weapons(u).includes(c));
    b.untold = notices(b);
    expect(b.untold).toContain('bare:0');
    b.flags.bare = true;
    g.battle = b;
    g.next = undefined;
    expect(repair(JSON.parse(JSON.stringify(g)), 1)!.battle!.untold).toContain('bare:0');
  });
});
describe('the world map', () => {
  it('has ice on the sea in the cold months, less of it after the first weeks, and on nothing but the sea', () => {
    const ice = (done: string[]) => {
      const { rows } = landNow(done);
      let n = 0;
      rows.forEach((r, y) =>
        [...r].forEach((c, x) => {
          if (c === LAND[y]![x]) return;
          expect([LAND[y]![x], c], `${x},${y}`).toEqual(['~', '*']);
          n++;
        }),
      );
      return n;
    };
    const [begin, later] = [ice([]), ice([SEASONS[0]![0]])];
    expect(season([])).not.toBe(season([SEASONS[0]![0]]));
    expect(begin).toBeGreaterThan(later);
    expect(later).toBeGreaterThan(0);
    expect(landNow([])).toEqual(landNow([]));
  });
});
describe('pages', () => {
  it('there is no last page before the story is told to its end', () => {
    expect(TO_COME.text).toBeTruthy();
    expect(finished(WHOLE)).toBe(false);
  });
  it('marks in a letter are still there when it is read again', () => {
    const letters = Object.values(SCENES)
      .join('\n')
      .split('\n')
      .filter((l) => /^\s*letter\b/.test(l));
    expect(letters.some((l) => l.includes('{'))).toBe(true);
    for (const l of letters) expect((letterText(l).match(/\{/g) ?? []).length).toBe((l.match(/\{/g) ?? []).length);
  });
  it('whoever can have a crest finds that it does what the card says', () => {
    const crests = /"crest"/.test(JSON.stringify([BATTLES, PLACES])) || PLACES.some((p) => p.raises);
    if (crests) for (const h of Object.values(CAST)) if (h.knack) expect(CRESTED, `${h.id}: ${CRESTS[h.knack]}`).toContain(h.knack);
  });
});
describe('What can hit me here?', () => {
  it('counts the foe who comes after a weapon has broken', () => {
    const f = field(PLAIN, { a: { at: [2, 2], items: ['ironsword'] } }, { p: { at: [2, 4], ai: 'charge' }, q: { at: [3, 4], ai: 'charge' } });
    const a = f.u('a');
    a.stats.con = 5;
    a.stats.skl = 0;
    for (const id of ['p', 'q']) f.u(id).stats.skl = 0;
    a.items[0]!.uses = 40;
    const whole = foreseen(f.b, 'a').n;
    a.items[0]!.uses = 1;
    // (the second one meets bare hands: an axe is no longer at a loss against a sword)
    const bare = { ...a, items: [] as Unit['items'] },
      p = f.u('p'),
      strikes = (d: Unit) => {
        const o = forecast({ ...f.b, units: [d, p] }, p, weapons(p)[0]!, d, 2, 3).a;
        return o.dmg * o.times;
      };
    expect(strikes(bare)).toBeGreaterThan(strikes(a));
    expect(foreseen(f.b, 'a').n).toBeGreaterThanOrEqual(strikes(a) + strikes(bare));
    expect(foreseen(f.b, 'a').n).toBeGreaterThan(whole);
    // a single foe finds the weapon whole
    f.u('q').hp = 0;
    expect(foreseen(f.b, 'a').n).toBe(strikes(a));
  });
  it('counts the blows of the weapon that takes the place of a broken one, also where the first could not reach', () => {
    // one foe right beside, where the lance strikes back and breaks; one who throws from two tiles away, where only the javelin does and breaks too; then a sword, which meets bare hands
    const f = field(
      PLAIN,
      { a: { at: [2, 2], cls: 'soldier', items: ['ironlance', 'javelin'] } },
      {
        p: { at: [2, 3], ai: 'hold', items: ['ironsword'], cls: 'mercenary' },
        q: { at: [4, 2], ai: 'hold', items: ['shortbow'], cls: 'archer' },
        r: { at: [3, 4], ai: 'charge', items: ['ironsword'], cls: 'mercenary' },
      },
    );
    const a = f.u('a');
    for (const id of ['a', 'p', 'q', 'r']) f.u(id).stats.skl = 0;
    for (const c of a.items) c.uses = 1;
    const strikes = (id: string, d: Unit, y = 3) => {
        const q = f.u(id),
          o = forecast({ ...f.b, units: [d, q] }, q, weapons(q)[0]!, d, id === 'q' ? 4 : 2, id === 'q' ? 2 : y).a;
        return o.dmg * o.times;
      },
      javelin = { ...a, items: [a.items[1]!] },
      bare = { ...a, items: [] as Unit['items'] };
    expect(strikes('r', bare)).toBeGreaterThan(Math.max(strikes('r', a), strikes('r', javelin)));
    a.done = true; // (or an attack of their own would break the first one as well)
    expect(foreseen(f.b, 'a').n).toBeGreaterThanOrEqual(strikes('p', a) + strikes('q', javelin) + strikes('r', bare));
  });
  it('allows for an attack first, which can leave another weapon in hand, or none', () => {
    const make = (items: string[]) => {
        const f = field(PLAIN, { a: { at: [2, 2], items } }, { p: { at: [2, 3], ai: 'charge', set: { hp: 60 } } }),
          a = f.u('a');
        for (const u of [a, f.u('p')]) u.stats.skl = u.stats.lck = 0;
        f.u('p').stats.hp = 60;
        a.stats.con = 5;
        f.u('p').stats.con = 20;
        f.u('p').stats.spd = a.stats.spd + 2;
        return f;
      },
      after = (f: ReturnType<typeof make>, w: number) => {
        const b = copy(f.b),
          a = b.units.find((u) => u.id === 'a')!;
        fight(
          b,
          a,
          a.items[w]!,
          b.units.find((u) => u.id === 'p')!,
        );
        a.done = true;
        return foreseen(b, 'a').n;
      };
    // a heavy second weapon: whoever strikes with it is slower when the foe comes
    const two = make(['ironsword', 'steelsword']),
      heavy = after(two, 1);
    expect(heavy).toBeGreaterThan(after(two, 0));
    expect(foreseen(two.b, 'a')).toMatchObject({ n: heavy, drawn: true });
    expect(riskText(two.u('a'), foreseen(two.b, 'a'), () => 'Somebody')).toMatch('after an attack from here');
    // (what else an attack can change isn't in the number, and the words say so)
    expect(riskText(two.u('a'), foreseen(two.b, 'a'), () => 'Somebody')).toMatch('as things stand now');
    expect(riskText(two.u('a'), foreseen(two.b, 'a'), () => 'Somebody')).toMatch('leaves room for the next one.');
    expect(riskText(two.u('a'), foreseen(two.b, 'a'), () => 'Somebody', true)).toMatch('doesn’t want to fight will once you hit them.');
    // the last use of the only one
    const last = make(['ironsword']);
    last.u('a').items[0]!.uses = 1;
    last.b.seed = 1;
    const said = foreseen(last.b, 'a').n;
    last.u('a').items = [];
    expect(said).toBeGreaterThanOrEqual(foreseen(last.b, 'a').n);
    // two uses left: one goes now, the other with the first answer, and the second foe meets bare hands
    const worn = field(PLAIN, { a: { at: [2, 2], items: ['ironsword'] } }, { p: { at: [2, 3], ai: 'charge' }, q: { at: [3, 4], ai: 'charge' } }),
      w = worn.u('a');
    // (nobody is quick enough to strike twice)
    for (const u of worn.b.units) Object.assign(u.stats, { skl: 0, con: 20, spd: 5 });
    for (const id of ['p', 'q']) worn.u(id).hp = worn.u(id).stats.hp = 60;
    w.items[0]!.uses = 1;
    w.done = true;
    const one = foreseen(worn.b, 'a').n;
    w.items[0]!.uses = 2;
    expect(foreseen(worn.b, 'a').n, 'whoever has finished has two answers left').toBeLessThan(one);
    w.done = false;
    expect(foreseen(worn.b, 'a')).toMatchObject({ n: one, drawn: true });
    // nobody to strike from here, or the turn is over: what is in hand stays there
    const far = make(['ironsword', 'steelsword']);
    far.u('p').y = 6;
    expect(foreseen(far.b, 'a').drawn).toBeUndefined();
    far.u('p').y = 3;
    far.u('a').done = true;
    expect(foreseen(far.b, 'a').drawn).toBeUndefined();
  });
  it('counts the foe behind one who stands still and may fall', () => {
    const f = field(
      ['##########', 'a.........', '##########'].map((r) => r.replace('a', '.')),
      { a: { at: [0, 1] } },
      { p: { at: [1, 1], ai: 'hold', set: { hp: 1 } }, q: { at: [3, 1], ai: 'charge' } },
    );
    expect(foreseen(f.b, 'a').who).toEqual(['p', 'q']);
    f.u('p').hp = f.u('p').stats.hp = 60;
    expect(foreseen(f.b, 'a').who).toEqual(['p']);
  });
  it('says beside the number what critical hits could do', () => {
    const f = field(PLAIN, { a: { at: [2, 2] } }, { p: { at: [2, 4], ai: 'charge' } }),
      a = f.u('a');
    f.u('p').stats.skl = 60;
    const s = foreseen(f.b, 'a');
    expect(s.top).toBe(3 * s.n);
    a.hp = s.n + 1;
    expect(riskText(a, s, () => 'Somebody')).toMatch(new RegExp(`${s.top}, enough to take`));
    f.u('p').stats.skl = 0;
    a.stats.lck = 40;
    expect(foreseen(f.b, 'a').top).toBe(foreseen(f.b, 'a').n);
  });
});

describe('games that an older version kept in the middle of a battle', () => {
  // written by `tools/keep.ts` in the version that was live before a part changed how battles are kept, never changed afterwards
  const at = new URL('kept/', import.meta.url);
  for (const f of readdirSync(at))
    it(`go on as they were (${f})`, () => {
      const old = JSON.parse(readFileSync(new URL(f, at), 'utf8')) as Game,
        g = repair(copy(old), 1)!,
        as = (b: Battle) => b.units.map((u) => [u.id, u.x, u.y, u.hp, !!u.done, u.notches?.length ?? 0]);
      expect([g.done, g.next]).toEqual([old.done, old.next]);
      expect([as(g.battle!), g.battle!.rows, g.battle!.turn]).toEqual([as(old.battle!), old.battle!.rows, 2]);
      const b = g.battle!;
      endTurn(b);
      begin(b, 'enemy');
      enemyTurn(b);
      home(g, b);
      expect(g.co.units.length).toBeGreaterThanOrEqual(old.co.units.length);
    });
});
