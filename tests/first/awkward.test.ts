/**
 * What has to be true for any company, any bag and any trouble with the storage, tried with many of them instead of one that was thought of.
 * A bug that was reported once belongs here as the rule it broke, not only as the one case that showed it.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aside, erase, fresh, homecoming, keep, load, repair, reunited, settle, type Game } from '../../src/game/save.ts';
import { KEY } from '../../src/name.ts';
import { ground, threat } from '../../src/rules/ai.ts';
import { canUse, cls, dist, fight, forecast, inRange, item, key, staves, toll, verdict, weapons } from '../../src/rules/battle.ts';
import { ITEMS } from '../../src/rules/data.ts';
import { payday } from '../../src/rules/feats.ts';
import { equip, makesRoom, remedies, worries } from '../../src/rules/ready.ts';
import { arrivals, carried, expected, foe, hero, joined, start } from '../../src/rules/setup.ts';
import { full, ROOM } from '../../src/rules/supplies.ts';
import type { Battle, Carried, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { byBattle, open, WHOLE } from '../../src/story/route.ts';
import { FLOORS } from './story/tower.ts';
import { marks } from '../../src/rules/notches.ts';
import { CASES } from './cases.ts';
import { ofTheirOwn, party, PARTIES } from '../parties.ts';
import { play } from '../sim.ts';

const ALL = [...WHOLE, ...FLOORS.map((f) => f.id)],
  KINDS = Object.keys(PARTIES),
  plain = <T>(x: T) => JSON.parse(JSON.stringify(x)) as T;
/** luck that is the same every time */
function dice(seed: number) {
  let s = seed >>> 0;
  const roll = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { roll, one: <T>(l: T[]): T => l[Math.floor(roll() * l.length)]! };
}
vi.setConfig({ testTimeout: 60_000 }); // thousands of cases, on a machine that may be busy
const battleOf = (id: string, kind: string, seed = 3): { g: Game; b: Battle } => {
  const g = repair(plain(party(id, kind)), 1)!;
  return { g, b: start(id, reunited(g, id), null, seed, undefined, g.lost) };
};

describe('every company in every battle', () => {
  for (const kind of KINDS)
    it(`${kind}: it can begin, it comes back after closing the game, and everybody comes home as themselves`, () => {
      const shut: string[] = [];
      for (const id of ALL) {
        const { g, b } = battleOf(id, kind),
          at = `${id} ${kind}`;
        // a battle that is lost before it has begun, because nobody is left who could do what it asks for, can't be gone to
        if (verdict(b) === 'lost') {
          expect(
            open(
              byBattle(id),
              g.done.filter((q) => q !== id),
              g.lost,
            ),
            at,
          ).toBe(false);
          shut.push(at);
          continue;
        }
        const ours = b.units.filter((u) => u.side === 'player');
        expect(ours.filter((u) => u.lead).length, at).toBe(1);
        for (const u of ours) if (!u.guest) expect(g.lost, `${at} ${u.id}`).not.toContain(u.id);
        const spots = b.units.filter((u) => !u.carriedBy).map((u) => `${u.x},${u.y}`);
        expect(new Set(spots).size, `${at}: one to a tile`).toBe(spots.length);
        // closed and opened again
        g.next = undefined;
        g.battle = b;
        const h = repair(plain(g), 1)!;
        expect(plain(h.battle), at).toEqual(plain(b));
        // whatever a battle can do to somebody, only what they learned and what they carry comes home
        for (const u of ours)
          Object.assign(u, {
            done: true,
            spent: 4,
            past: 'ride',
            status: [{ kind: 'poison', turns: 3 }],
            bonus: [{ stat: 'pow', n: 2 }],
            ai: 'hold',
            sight: 3,
            hp: 1,
            braced: 3,
            swapped: 3,
          } satisfies Partial<Unit>);
        const people = [...g.co.units, ...g.away].map((u) => u.id),
          // (nobody of the company is in a tale, and nothing that happens in it reaches the one at home)
          lead = (BATTLES[id]!.guests ? g.co : b).units.find((u) => u.lead)!;
        lead.stored = 230;
        g.battle = undefined;
        homecoming(g, b);
        for (const u of [...g.co.units, ...g.away]) {
          const over = Object.entries(u).filter(([k, v]) => v !== undefined && !ofTheirOwn(k));
          expect(over, `${at}: ${u.id} brings home what belongs to one battle`).toEqual([]);
          expect([u.done, u.spent, u.hp, u.side], `${at} ${u.id}`).toEqual([false, 0, u.stats.hp, 'player']);
          expect(u.items.length, `${at} ${u.id}`).toBeLessThanOrEqual(ROOM);
        }
        expect(g.co.units.find((u) => u.lead)!.stored, `${at}: what was put aside`).toBe(230);
        expect(repair(plain(g), 1)!.co.units.find((u) => u.lead)!.stored, `${at}: and in the kept game`).toBe(230);
        for (const no of [null, -5, 0, 'x', {}]) {
          const h = plain(g);
          Object.assign(
            h.co.units.find((u) => u.lead)!,
            { stored: no },
          );
          expect(repair(h, 1)!.co.units.find((u) => u.lead)!.stored, `${at}: ${JSON.stringify(no)} put aside`).toBeUndefined();
        }
        for (const id2 of people) expect([...g.co.units, ...g.away].filter((u) => u.id === id2).length, `${at}: ${id2} is home once`).toBe(1);
      }
      expect(shut.length, `can't be begun at all: ${shut.join(', ')}`).toBeLessThan(2);
    });
  it('whoever is talked into coming along is like everybody else from then on, also in a game that was kept before that was so', () => {
    let n = 0;
    for (const d of Object.values(BATTLES))
      for (const id of new Set((d.talks ?? []).filter((t) => t.join).map((t) => t.b))) {
        const { g, b } = battleOf(d.id, 'plain');
        if (!b.units.some((u) => u.id === id)) {
          const f = Object.values(d.foes).find((q) => q.hero === id)!;
          b.units.push(foe(f, 0, 0, id));
        }
        const u = b.units.find((v) => v.id === id)!,
          old = structuredClone(g);
        old.next = old.battle = undefined;
        old.co.units = [...old.co.units.filter((v) => v.id !== id), { ...structuredClone(u), side: 'player', ai: undefined, hp: u.stats.hp }];
        joined(u);
        g.battle = undefined;
        homecoming(g, b);
        for (const [when, h] of [
          ['now', g],
          ['kept before', repair(plain(old), 1)!],
        ] as const) {
          const v = h.co.units.find((q) => q.id === id)!;
          expect(
            Object.entries(v).filter(([k, x]) => x !== undefined && (k === 'mov' || !ofTheirOwn(k))),
            `${d.id}: ${id} ${when}`,
          ).toEqual([]);
          n++;
        }
      }
    expect(n).toBeGreaterThan(8);
  });
  it('no battle is won while more foes are announced', () => {
    for (const id of ALL) {
      const last = Math.max(0, ...(BATTLES[id]!.waves ?? []).filter((w) => (w.side ?? 'enemy') === 'enemy').map((w) => w.turn ?? 0));
      if (!['rout', 'hold', 'guard', 'bring'].includes(BATTLES[id]!.goal.kind)) continue;
      const { g, b } = battleOf(id, 'plain');
      for (b.turn = 1; b.turn <= last; b.turn++) {
        arrivals(b, 'player', reunited(g, id));
        for (const u of b.units) if (u.side === 'enemy') u.hp = 0;
        if (expected(b).length) expect(verdict(b), `${id} on turn ${b.turn}`).not.toBe('won');
        arrivals(b, 'enemy');
      }
    }
  });
});

it('every battle is closed and opened again on every pull request', () => {
  expect([...new Set(CASES.map((c) => c.split(':')[0]))].sort()).toEqual([...ALL].sort());
  for (const c of CASES) expect([...Object.keys(PARTIES), 'kept', 'real']).toContain(c.split(':')[1]);
});
describe('what the forecast says is what happens', () => {
  it('with any weapon, worn or not, against anybody', () => {
    const d = dice(11),
      // how often each kind of fight came up: luck that never brings one of them up would say nothing about it
      came = { sure: 0, drain: 0, saved: 0, again: 0, broke: 0, notch: 0 };
    for (let i = 0; i < 12000; i++) {
      const { b } = CACHE(d.one(ALL), d.one(['plain', 'high', 'full'])),
        c = structuredClone(b),
        us = c.units.filter((u) => u.side === 'player' && u.hp > 0),
        them = c.units.filter((u) => u.side === 'enemy' && u.hp > 0 && !u.iron),
        [a, v] = d.roll() < 0.7 ? [d.one(us), d.one(them)] : [d.one(them), d.one(us)];
      if (!a || !v) continue;
      // now and then something rare: a weapon that heals whoever strikes, somebody who strikes twice
      if (d.roll() < 0.25) {
        const u = d.roll() < 0.7 ? a : v;
        Object.assign(u, { cls: 'hexer', wexp: { dark: 251 } });
        u.items.unshift(carried('leech'));
      }
      if (d.roll() < 0.3) d.one([a, v]).stats.spd = 40;
      const w = d.one(weapons(a));
      if (!w) continue;
      for (const q of [...a.items, ...v.items]) if (d.roll() < 0.4) q.uses = Math.min(q.uses, 1 + Math.floor(d.roll() * 3));
      for (const u of [a, v]) u.hp = 1 + Math.floor(d.roll() * u.stats.hp);
      // whoever is a leader has at most the notches that are still to come at this health (none is ever passed without being used up)
      for (const u of [a, v]) u.notches = u.notches?.filter((_, i) => marks(u)[i]! < u.hp);
      // side by side, or as far apart as the weapon goes
      const far = d.one(item(w).range!);
      [a.x, a.y, v.x, v.y] = [2, 2, 2 + far, 2];
      for (const u of c.units) if (u !== a && u !== v) u.hp = 0;
      // half of the time everything hits, so that there is only one way it can go
      if (d.roll() < 0.5)
        for (const u of [a, v]) {
          u.stats.skl = 90;
          u.stats.lck = 90;
        }
      // or somebody who misses a good deal with something that is nearly worn out
      else if (d.roll() < 0.4) {
        a.stats.skl = a.stats.lck = 0;
        w.uses = 1;
      }
      if (!inRange(item(w), dist(a, v))) continue;
      const f = forecast(c, a, w, v),
        t = toll(f, a, v),
        hp = [a.hp, v.hp],
        name = `${i}: ${a.id} with ${w.id} (${w.uses}) against ${v.id}, ${JSON.stringify([f.a.hit, f.a.dmg, f.a.times, f.d.hit, f.d.dmg, f.d.times, hp])}`,
        one = (o: typeof f.a) => !o.can || (o.hit >= 100 && o.crit === 0),
        r = fight(c, a, w, v),
        n = { a: r.blows.filter((x) => x.by === 'a').length, d: r.blows.filter((x) => x.by === 'd').length };
      expect(n.a, `${name}: more blows than announced`).toBeLessThanOrEqual(t.tries.a);
      expect(n.d, `${name}: more blows back than announced`).toBeLessThanOrEqual(t.tries.d);
      for (const k of ['a', 'd'] as const) {
        const mine = r.blows.filter((x) => x.by === k);
        expect(mine.filter((x) => x.hit).length, `${name}: more hits than announced`).toBeLessThanOrEqual(t.blows[k]);
        if (mine.length > t.blows[k]) came.again++;
      }
      if (r.blows.some((x) => x.heal)) came.drain++;
      if (r.stirred) came.notch++;
      if (r.blows.some((x) => x.broke)) came.broke++;
      if (!t.back) expect(n.d, `${name}: a counter that wasn't announced`).toBe(0);
      if (!one(f.a) || !one(f.d)) continue;
      came.sure++;
      if (r.blows.some((x) => x.heal) && t.a < 0) came.saved++;
      expect(n, `${name}: the blows`).toEqual(t.blows);
      const mild = (u: Unit, x: Unit) => u.mild && !x.lead;
      if (!mild(a, v)) expect(r.blows.at(-1)!.hpD, `${name}: what is left of the one attacked`).toBe(Math.max(0, hp[1]! - t.d));
      if (!mild(v, a)) expect(r.blows.at(-1)!.hpA, `${name}: what is left of the attacker`).toBe(Math.max(0, hp[0]! - t.a));
    }
    for (const [k, times] of Object.entries(came)) expect(times, `fights of the kind: ${k}`).toBeGreaterThan(30);
  });
});
const seen = new Map<string, { b: Battle }>();
function CACHE(id: string, kind: string) {
  const k = `${id}:${kind}`;
  if (!seen.has(k)) seen.set(k, battleOf(id, kind));
  return seen.get(k)!;
}

describe('getting ready', () => {
  it('a thing out of the wagon always helps, and takes nothing away that was needed', () => {
    const d = dice(5),
      things = Object.values(ITEMS)
        .filter((i) => !i.only)
        .map((i) => i.id);
    let helped = 0;
    for (let i = 0; i < 6000; i++) {
      const u = hero(d.one(Object.keys(CAST))),
        some = (n: number): Carried[] =>
          Array.from({ length: n }, () => {
            const mine = things.filter((id) => canUse(u, ITEMS[id]!)),
              c = carried(d.roll() < 0.7 && mine.length ? d.one(mine) : d.one(things));
            c.uses = d.roll() < 0.6 ? 1 : c.uses;
            return c;
          });
      u.items = some(d.roll() < 0.7 ? ROOM : Math.floor(d.roll() * ROOM));
      const wagon = some(1 + Math.floor(d.roll() * 6)),
        all = () => [...u.items, ...wagon].map((c) => `${c.id}:${c.uses}`).sort();
      for (let step = 0; step < 4; step++) {
        const c = remedies(u, wagon)[0],
          was = { arms: weapons(u).length > 0, staff: staves(u).length > 0, worry: worries(u).length, all: all() },
          at = `${i}.${step} ${u.id} ${JSON.stringify(u.items)} takes ${JSON.stringify(c)}`;
        if (!c) break;
        const out = makesRoom(u, c);
        expect(!full(u) || !!out, at).toBe(true);
        equip(u, wagon, c);
        helped++;
        expect(u.items.length, at).toBeLessThanOrEqual(ROOM);
        expect(all(), `${at}: nothing is lost`).toEqual(was.all);
        if (was.arms) expect(weapons(u).length, `${at}: still armed`).toBeGreaterThan(0);
        if (was.staff) expect(staves(u).length, `${at}: still heals`).toBeGreaterThan(0);
        expect(worries(u).length, `${at}: one thing less is wrong`).toBeLessThan(was.worry);
      }
    }
    expect(helped).toBeGreaterThan(500);
  });
});

// ------------------------------------------------------------------ the storage
const box = new Map<string, string>();
/** the writes that fail, counted from one */ let fails: (n: number) => boolean = () => false;
let count = 0;
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (fails(++count)) throw new Error('QuotaExceededError');
      box.set(k, v);
    },
    removeItem: (k: string) => void box.delete(k),
  },
});
beforeEach(() => {
  box.clear();
  fails = () => false;
  count = 0;
});
describe('when the storage refuses', () => {
  const mine = () => ({ ...party('c2', 'plain'), slot: 1, born: 7, next: undefined });
  const there = () => [load(1), aside()].some((g) => g?.born === 7);
  for (const [how, f] of [
    ['one write', (n: number) => (k: number) => k === n],
    ['every write from then on', (n: number) => (k: number) => k >= n],
  ] as const)
    it(`${how}: the old game is still there, whichever write it is`, () => {
      for (let n = 1; n <= 8; n++) {
        for (const old of [null, party('p0', 'plain')]) {
          box.clear();
          fails = () => false;
          if (old) keep({ ...old, slot: 1, born: 3 });
          if (old) settle(mine(), 1);
          else keep(mine());
          expect(there()).toBe(true);
          count = 0;
          fails = f(n);
          const was = new Map(box),
            ok = settle({ ...fresh(1, false), born: 9 }, 1);
          fails = () => false;
          expect(there(), `write ${n} fails: the old game is in its slot or set aside`).toBe(true);
          if (ok) expect(load(1)?.born, `write ${n} fails, and it says the new game is kept`).toBe(9);
          else expect(box.get(`${KEY}.save1.v1`), `write ${n} fails, and it says nothing was replaced`).toBe(was.get(`${KEY}.save1.v1`));
          // and going on with the game that is there works as soon as there is room again
          const g = load(1)!;
          expect(keep(g), `write ${n}`).toBe(true);
        }
      }
    });
  it('an older copy in another window never takes the place of a newer game, whichever write failed', () => {
    for (let n = 1; n <= 3; n++) {
      box.clear();
      keep(mine());
      const old = load(1)!,
        now = load(1)!;
      now.turns = 77;
      count = 0;
      fails = (k) => k === n;
      const ok = keep(now);
      fails = () => false;
      const newer = load(1)!.turns === 77;
      expect(ok, `write ${n} fails: it says whether the game is kept`).toBe(newer);
      expect(keep(old), `write ${n} fails: the older window ${newer ? 'stops' : 'goes on'}`).toBe(!newer);
      expect(load(1)!.turns === 77).toBe(newer);
    }
    // one that was erased stays erased, too
    const g = mine();
    keep(g);
    erase(1);
    expect(keep(g)).toBe(false);
  });
  it('an erased game leaves the others alone', () => {
    keep(mine());
    keep({ ...mine(), slot: 2, born: 8 });
    erase(1);
    expect([load(1), load(2)?.born]).toEqual([null, 8]);
  });
});

describe('a kept game with something wrong in it', () => {
  it('a sound one stays exactly as it is, every battle of it', () => {
    for (const d of Object.values(BATTLES)) {
      const { g, b } = battleOf(d.id, 'plain');
      // foes who came later aren't in the battle as it begins, and one who woke up has no `ai` any more
      const late = { ...structuredClone(b.units.find((u) => u.side === 'enemy')!), id: 'late', ai: undefined };
      const was = plain({ ...g, next: undefined, battle: { ...b, units: [...b.units, late] } } as Game);
      expect(plain(repair(plain(was), 1)!).battle?.units, d.id).toEqual(was.battle!.units);
    }
  });
  const wrongs = [undefined, null, 'x', -1, 3.5, {}, []];
  /** every place in it, a few steps deep */
  const places = (o: unknown, deep: number, at: string[] = []): string[][] =>
    !o || typeof o !== 'object' || !deep
      ? []
      : Object.keys(o)
          .slice(0, 40)
          .flatMap((k) => [[...at, k], ...places((o as Record<string, unknown>)[k], deep - 1, [...at, k])]);
  for (const [what, g] of [
    ['on the map', { ...party('c5', 'half'), next: undefined }],
    [
      'in a battle',
      (() => {
        const { g, b } = battleOf('c5', 'half');
        return { ...g, next: undefined, battle: b, round: structuredClone(b) };
      })(),
    ],
  ] as [string, Game][])
    it(`${what}: it is read all the same, with everybody and everything that was won`, () => {
      const old = plain(g),
        // without these there is no game to go on with: it is set aside as unreadable and never written over
        needs = (p: string[]) =>
          p[0] === 'v' ||
          (p[0] === 'co' && (p.length === 1 || (p[1] === 'units' && (p.length < 4 || (p.length === 4 && ['cls', 'lead', 'id'].includes(p[3]!))))));
      let n = 0;
      const inside = [
        ['co', 'units', '1'],
        ['co', 'units', '1', 'items', '0'],
        ['co', 'units', '1', 'stats'],
        ['co', 'convoy', '0'],
        ['battle', 'units', '1'],
        ['battle', 'units', '1', 'stats'],
      ].flatMap((at) => {
        const o = at.reduce<unknown>((q, k) => (q as Record<string, unknown> | undefined)?.[k], old);
        return places(o, 1, at);
      });
      for (const p of [...places(old, 2), ...inside])
        for (const w of wrongs) {
          const q = plain(old) as unknown as Record<string, unknown>;
          let o = q;
          for (const k of p.slice(0, -1)) o = o[k] as Record<string, unknown>;
          o[p.at(-1)!] = w;
          const at = `${p.join('.')} = ${JSON.stringify(w)}`;
          let h: Game | null = null;
          expect(() => (h = repair(plain(q), 1)), `${at}: it may not throw`).not.toThrow();
          if (needs(p)) continue;
          expect(h, `${at}: the game is still there`).not.toBeNull();
          n++;
          h = h as unknown as Game;
          if (p[0] !== 'done') expect(h.done, at).toEqual(old.done);
          expect(
            h.co.units.map((u) => u.id),
            at,
          ).toEqual(old.co.units.map((u) => u.id));
          expect(() => start('c5', h!.co, null, 1, undefined, h!.lost), `${at}: and a battle can begin`).not.toThrow();
          for (const u of [...h.co.units, ...(h.battle?.units ?? [])]) {
            expect(Object.values(u.stats).length > 5 && Object.values(u.stats).every((q) => Number.isFinite(q)), `${at}: ${u.id} has numbers`).toBe(true);
            expect(Number.isFinite(u.hp) && Number.isFinite(u.exp) && Number.isFinite(u.level), `${at}: ${u.id} has numbers`).toBe(true);
          }
        }
      expect(n).toBeGreaterThan(100);
    });
});

describe('what the danger shows', () => {
  it('nobody is ever struck on a tile that was not marked when the turn ended', () => {
    let blows = 0,
      paid = 0,
      opened = 0;
    for (const id of ALL)
      for (const seed of [1, 2]) {
        let marks = new Set<number>(),
          stood = new Map<string, string>();
        const place = (u: Unit) => (u.hp > 0 && !u.carriedBy ? `${u.x},${u.y}` : 'gone');
        play(id, battleOf(id, seed % 2 ? 'plain' : 'half').g.co, seed, 25, {
          eve(b) {
            marks = new Set(b.units.filter((u) => u.side === 'enemy' && u.hp > 0).flatMap((u) => [...threat(b, u)]));
            stood = new Map(b.units.map((u) => [u.id, place(u)]));
          },
          blow(b, u, v) {
            if (u.side !== 'enemy' || v.side !== 'player') return;
            blows++;
            if (BATTLES[id]!.pays && !u.paid && stood.get(u.id) !== place(u)) paid++;
            if (marks.has(key(b, v.x, v.y))) return;
            // (only somebody of ours who has fallen or been moved on since can have opened a way)
            expect(
              b.units.some((q) => q.side !== 'enemy' && stood.has(q.id) && stood.get(q.id) !== place(q)),
              `${id} seed ${seed} turn ${b.turn}: ${u.id} strikes ${v.id} at ${v.x},${v.y}`,
            ).toBe(true);
            opened++;
          },
        });
      }
    expect(blows).toBeGreaterThan(500);
    expect(paid).toBeGreaterThan(3);
    expect(opened).toBeLessThan(blows / 50);
  });
  it('somebody shut in on all sides still strikes from where they stand', () => {
    const { b } = battleOf('p0', 'plain'),
      f = b.units.find((u) => u.side === 'enemy' && u.ai !== 'hold')!,
      t = b.units.find((u) => u.lead)!;
    b.units = [f, t];
    [t.x, t.y] = [f.x, f.y + 1];
    for (const [i, [dx, dy]] of (
      [
        [1, 0],
        [-1, 0],
        [0, -1],
      ] as const
    ).entries())
      b.units.push({ ...structuredClone(t), id: `wall${i}`, lead: undefined, x: f.x + dx, y: f.y + dy });
    expect(threat(b, f).has(key(b, t.x, t.y))).toBe(true);
  });
  it('whoever only runs or walks is no danger, and one who has been paid is one for two goes', () => {
    const run = battleOf('s9', 'plain').b,
      r = run.units.find((u) => u.ai === 'flee')!;
    expect(threat(run, r).size).toBe(0);
    expect(ground(run, r).size).toBeGreaterThan(5);
    const { b } = battleOf('c15', 'plain'),
      f = b.units.find((u) => u.side === 'enemy' && u.ai !== 'hold' && !payday(b).has(u.id) && cls(u).type !== 'fly')!,
      once = ground(b, f);
    f.paid = true;
    const twice = ground(b, f);
    for (const k of once.keys()) expect(twice.has(k)).toBe(true);
    expect(twice.size).toBeGreaterThan(once.size);
  });
});

it('foes come exactly where the red corners are, also when somebody stands there', () => {
  let taken = 0;
  for (const id of ALL)
    for (let turn = 1; turn < 14; turn++) {
      const { b } = battleOf(id, 'plain');
      b.turn = turn;
      const plan = expected(b),
        ours = b.units.filter((u) => u.side === 'player');
      for (const [i, [x, y]] of plan.entries())
        if (ours[i] && !b.units.some((u) => u.x === x && u.y === y)) {
          [ours[i].x, ours[i].y] = [x, y];
          taken++;
        }
      const shown = expected(b).map(String),
        before = plain(b);
      expected(b);
      expect(plain(b), `${id} turn ${turn}: looking changes nothing`).toEqual(before);
      const came = arrivals(b, 'enemy').flatMap((a) => (a.ways ? [] : a.units.filter((u) => u.side === 'enemy').map((u) => `${u.x},${u.y}`)));
      expect(came, `${id} turn ${turn}`).toEqual(shown);
    }
  expect(taken).toBeGreaterThan(20);
});
