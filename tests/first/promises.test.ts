/**
 * What the screen promises, held against what the rules do. A goal is told in five places (the line at the top, the page before a battle, how it is lost, the lesson, the words after a defeat):
 * whatever `verdict` asks for has to stand in all that somebody reads before they begin, and no line may say that everything is done as long as the battle can still be lost that way.
 */
import { describe, expect, it } from 'vitest';
import { byId, forecast, OUT, take, tally, turnLine, verdict, weapons, whyLost } from '../../src/rules/battle.ts';
import { ITEMS } from '../../src/rules/data.ts';
import { canName, meeting, musts, pairs } from '../../src/rules/names.ts';
import { best, MOST_AHEAD, might, STEP } from '../../src/rules/pace.ts';
import { PACE } from '../../src/story/pacing.ts';
import { worries } from '../../src/rules/ready.ts';
import { worth } from '../../src/rules/supplies.ts';
import { carried, hero, howAhead, joined, reads, returning, start, stowed, type Company } from '../../src/rules/setup.ts';
import type { Battle, Goal, Unit } from '../../src/rules/types.ts';
import { COUNT } from '../../src/rules/words.ts';
import { fresh, homecoming, repair } from '../../src/game/save.ts';
import { BATTLES, howOf, type Def } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { losing } from '../../src/ui/battlemenu.ts';
import { LESSONS } from '../../src/ui/teach.ts';

const ALL = Object.keys(CAST),
  co = (ids = ALL): Company => ({ units: ids.map(returning), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  field = (id: string, ids = ALL, lost: string[] = []): Battle => start(id, co(ids), null, 1, undefined, lost);

describe('a goal says everything it asks for', () => {
  const said = (d: Def) => `${d.goalText} ${d.thenText ?? ''} ${howOf(d)} ${losing(d)}`.toLowerCase(),
    name = (d: Def, id: string) => (Object.values(d.foes).find((f) => f.id === id)?.name ?? d.along?.[id]?.name ?? CAST[id]?.name ?? id).toLowerCase(),
    n = (k: number) => new RegExp(`\\b(${k}|${COUNT[k]}|${COUNT[k]}th|twelfth|${k === 1 ? 'the' : k})\\b`);
  /** what has to be read somewhere, by kind of goal: a new kind needs a line here */
  const asks: { [K in Goal['kind']]: (g: Extract<Goal, { kind: K }>, d: Def) => (RegExp | string)[] } = {
    rout: () => [],
    boss: () => [],
    seize: (g) => (g.turns ? [n(g.turns)] : []),
    hold: (g) => [n(g.turns)],
    escape: () => [],
    leave: (g) => (g.wall === undefined ? [] : ['wall|road']).map((q) => new RegExp(q)),
    bring: (g) => (g.need > 1 ? [n(g.need)] : []),
    free: (g) => [n(g.need)],
    guard: (g) => [n(g.turns)],
    fetch: (g, d) => (g.who ? [name(d, g.who)] : []),
    catch: () => ['lost if'],
    paper: (g) => [n(g.pages)],
    bells: (g) => [n(g.tiles.length)],
    boats: () => ['lost if one of the barges'],
    moot: (g) => [n(g.need)],
    herd: (g) => [n(g.spare), n(g.spare + 1)],
    winch: (g) => [n(g.need)],
    save: (g, d) => [n(g.most), name(d, g.id).split(' ').at(-1)!],
    meet: (g, d) => [n(g.need), n(g.turns), ...g.must.map((id) => name(d, id))],
    wake: (g) => [n(g.turns)],
    corners: () => ['four'],
    sight: (g) => [n(g.turns), n(g.far)],
    join: (g) => [n(g.turns)],
    clear: (g) => [n(g.turns)],
    keep: () => ['lost if'],
    ferry: (g) => [n(g.need), n(g.boats)],
  };
  it.each(Object.values(BATTLES).map((d) => [d.id, d] as const))('%s', (_, d) => {
    const t = said(d);
    for (const q of (asks[d.goal.kind] as (g: Goal, d: Def) => (RegExp | string)[])(d.goal, d)) expect(t).toMatch(q);
    // and whatever else loses a battle, whatever its goal is
    const lost = losing(d).toLowerCase();
    if (d.life) expect(lost).toContain(d.life === 'veyne' ? 'the regent' : name(d, d.life));
    if (d.house) expect(lost).toMatch(n(d.house.most));
    if (d.goal.kind === 'meet') for (const id of d.goal.must) for (const s of [d.goalText, d.lose!]) expect(s.toLowerCase()).toContain(name(d, id));
    // turns that are counted stand at the top of the screen
    const b = field(d.id, d.guests ? [] : ALL);
    if ('turns' in d.goal && d.goal.turns) expect(`${turnLine(b)} ${tally(b)}`).toContain(String(d.goal.turns));
  });
});

describe('a crowd that looks for its own', () => {
  const g = BATTLES.c22!.goal as Extract<Goal, { kind: 'meet' }>,
    fieldOf = () => {
      const b = field('c22');
      return { b, all: pairs(b).map((p) => p.of.id) };
    };
  it('never says that it is enough while it can still be lost, whoever has been found and whoever is too late', () => {
    const { b, all } = fieldOf(),
      seen = { enough: 0, short: 0, must: 0 };
    for (let m = 0; m < 1 << all.length; m++) {
      const met = all.filter((_, i) => m & (1 << i));
      b.flags = Object.fromEntries(met.map((id) => [`found:${id}`, true]));
      b.turn = g.turns;
      const now = tally(b).startsWith('That is enough'),
        marks = musts(b);
      b.turn++;
      const end = verdict(b);
      // (all of them found: over at once, and there is nothing left to say)
      if (met.length < all.length) expect(now, met.join()).toBe(end === 'won');
      expect(marks.every((q) => q.state === 'met')).toBe(g.must.every((id) => met.includes(id)));
      if (end === 'won') seen.enough++;
      else {
        const why = whyLost(b)!;
        if (met.length < g.need) expect(why).toContain(`of the ${COUNT[g.need]}`);
        for (const id of g.must) expect(why.includes(`${byId(b, id)!.name} `), why).toBe(!met.includes(id) || why.split(byId(b, id)!.name).length > 1);
        met.length < g.need ? seen.short++ : seen.must++;
      }
    }
    for (const v of Object.values(seen)) expect(v).toBeGreaterThan(50);
  });
  it('says who can call somebody nobody has come for: the one who is heeded, or anybody once that one is gone', () => {
    const { b } = fieldOf(),
      v = b.units.find((u) => u.heeds)!,
      own = byId(b, v.heeds!)!,
      t = byId(b, 'tamsin')!,
      by = () => musts(b).find((q) => q.name === v.name)!.by;
    expect([by(), canName(b, t, v)]).toEqual([own.name, false]);
    expect(howOf(BATTLES.c22!, b)).toContain(`${own.name} has to go there`);
    for (const out of [{ hp: 0 }, { carriedBy: OUT }]) {
      const was = { hp: own.hp, carriedBy: own.carriedBy };
      Object.assign(own, out);
      expect([by(), canName(b, t, v)]).toEqual(['anybody', true]);
      expect(howOf(BATTLES.c22!, b)).toContain('Anybody can.');
      Object.assign(own, was);
    }
    const ids = ALL.filter((id) => id !== own.id);
    expect(howAhead(BATTLES.c22!, co(ids).units, [own.id])).toContain('Anybody can.');
    expect(howAhead(BATTLES.c22!, co().units, [])).toContain(`${own.name} has to go there`);
    b.flags[`found:${v.id}`] = true;
    expect(by()).toBeUndefined();
  });
  it('explains itself with the numbers of the battle', () => {
    expect(meeting(field('c1'))).toBeUndefined();
    expect(LESSONS.meet!.text.toString()).toContain('meets(b)');
  });
});

describe('whoever has to be protected', () => {
  /** a company so many steps ahead of what the story expects */
  const at = (id: string, steps: number) => {
    const c = co(),
      want = PACE[id]![0] + (steps * STEP) / (PACE[id]![1] ?? 1);
    for (const u of c.units) u.stats.skl += want - might(u);
    expect(best(c.units, might)).toBeCloseTo(want);
    const b = start(id, c, null, 1);
    if (BATTLES[id]!.finds) reads(b);
    return b;
  };
  /** those whose fall loses the battle, or one of whom so many may be lost, and who can be hurt */
  const dear = (b: Battle): Unit[] => {
    const g = b.goal,
      d = BATTLES[b.id]!;
    return b.units.filter(
      (u) =>
        !u.iron &&
        (u.id === d.life ||
          u.guest ||
          u.lord ||
          (g.kind === 'fetch' && u.id === g.who) ||
          (g.kind === 'bring' && u.side === 'ally' && u.to) ||
          (g.kind === 'catch' && u.id === g.id) ||
          (g.kind === 'meet' && (u.seeks || g.must.includes(u.id)))),
    );
  };
  const ids = Object.keys(PACE).filter((id) => dear(at(id, 0)).length);
  it('are there in a good many battles', () => {
    expect(ids).toEqual(expect.arrayContaining(['s6', 'c16', 'c18', 'c19', 'c22', 'c23', 'c25', 'c26']));
  });
  it.each(ids)('%s: takes as many blows from the same foe however far the company is ahead', (id) => {
    let hurt = 0;
    const count = (steps: number) => {
      const b = at(id, steps);
      expect(b.ahead ?? 0).toBe(steps);
      const them = b.units.filter((u) => u.side === 'enemy' && weapons(u).length);
      return dear(b).map((v) => ({
        id: v.id,
        // blows of a full round of everybody, one after the other
        n: them.map((u) => {
          const w = weapons(u)[0]!,
            o = forecast(b, u, w, v, v.x + ITEMS[w.id]!.range![0], v.y).a; // (from as near as this weapon needs)
          expect(o.can).toBe(true);
          if (o.dmg) hurt++;
          return { foe: u.id, blows: o.dmg ? Math.ceil(v.stats.hp / o.dmg) : 99, times: o.times, hit: o.hit };
        }),
      }));
    };
    const calm = count(0);
    for (const steps of [3, MOST_AHEAD]) {
      const now = count(steps);
      expect(now.map((q) => q.id)).toEqual(calm.map((q) => q.id));
      for (const [i, q] of now.entries())
        for (const o of q.n) {
          const j = o.foe,
            was = calm[i]!.n.find((k) => k.foe === j);
          if (!was) {
            // (only one who has come because the company is ahead, `Def.keen`, may be new)
            expect(BATTLES[id]!.keen?.length, `${id}: ${j}`).toBeTruthy();
            continue;
          }
          expect(o.blows, `${q.id} ${steps} steps, foe ${j}`).toBeGreaterThanOrEqual(was.blows);
          expect(o.times, `${q.id} ${steps} steps, foe ${j}`).toBeLessThanOrEqual(was.times);
          expect(o.hit - was.hit).toBeLessThanOrEqual(steps + 1);
        }
    }
    expect(hurt).toBeGreaterThan(5);
  });
  it('is who they always were as soon as they are one of the company', () => {
    let n = 0;
    for (const id of Object.keys(PACE)) {
      const b = at(id, MOST_AHEAD),
        a = at(id, 0);
      for (const u of b.units.filter((q) => q.grown)) {
        n++;
        const was = byId(a, u.id)!;
        expect(u.stats.hp).toBeGreaterThan(was.stats.hp);
        joined(u);
        expect(u.stats).toEqual(was.stats);
        expect(u.hp).toBe(was.stats.hp);
        expect(u.grown).toBeUndefined();
      }
    }
    expect(n).toBeGreaterThanOrEqual(2);
  });
});

describe('with full hands', () => {
  const things = Object.values(ITEMS).filter((i) => !i.lasting),
    dear = things.filter((i) => i.only || i.use === 'door' || i.use === 'chest'), // (what nobody ever gives away)
    keys = ['doorkey', 'chestkey'];
  it('nobody is sent into a battle with less to fight or heal with than they need, whatever is in their bag and in whatever order', () => {
    // every bag of five out of a few things of every sort, for everybody
    let swapped = 0,
      kept = 0,
      seed = 7;
    const roll = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (const id of ALL)
      for (let i = 0; i < 400; i++) {
        const u = returning(id);
        u.level = 20;
        u.items = Array.from({ length: 5 }, () => {
          const from = roll(3) ? things : dear,
            c = carried(from[roll(from.length)]!.id);
          return roll(3) ? c : { ...c, uses: 1 + roll(c.uses) };
        });
        const b = { convoy: [] as Battle['convoy'] } as Battle,
          was = worries(u),
          first = u.items[0]!,
          bag = [...u.items],
          c = carried(roll(2) ? 'torch' : keys[roll(2)]!),
          out = take(b, u, c, true);
        expect(worries(u), `${id}: ${bag.map((q) => `${q.id} ${q.uses}`).join(', ')}`).toEqual(was);
        expect(u.items[0]).toBe(first);
        expect(b.convoy).toHaveLength(1);
        expect([...u.items, ...b.convoy].map((q) => q.id).sort()).toEqual([...bag, c].map((q) => q.id).sort());
        out === c.id && b.convoy[0] === c ? kept++ : swapped++;
      }
    expect(swapped).toBeGreaterThan(1000);
    expect(kept).toBeGreaterThan(20);
  });
  it('the torches of a dark place leave the only sword where it is', () => {
    for (const d of Object.values(BATTLES).filter((q) => q.gives))
      for (const [w, i] of d.gives!) {
        const c = co(),
          u = c.units.find((q) => q.id === w)!,
          own = u.items.find((q) => weapons(u).includes(q) || ITEMS[q.id]!.kind === 'staff') ?? carried('ironsword');
        u.items = [carried('elixir'), own, carried('crest'), carried('elixir'), carried('elixir')];
        const b = start(d.id, c, null, 1);
        expect(byId(b, w)!.items.map((q) => q.id)).toEqual(expect.arrayContaining([own.id, i]));
        expect(stowed(b).join()).not.toContain(ITEMS[own.id]!.name);
      }
  });
});

describe('what a guest came with', () => {
  const guests = Object.values(BATTLES).flatMap((d) => Object.keys(d.along ?? {}).map((id) => [d.id, id] as const));
  /** how many things are won there in any case (nothing extra: not everybody got away) */
  const prize = (id: string) => [BATTLES[id]!.prize?.item, BATTLES[id]!.prize?.also].filter((i) => i).length;
  const there = (id: string, who: string) => {
    const g = fresh(1, false);
    g.co.units = ALL.map(hero);
    g.done = [];
    // (some only come to a company that is short of people)
    let b = start(id, g.co, null, 1);
    if (!byId(b, who) && BATTLES[id]!.finds?.id === who) reads(b);
    if (!byId(b, who)) {
      g.co.units = [hero('tamsin')];
      g.lost = ALL.filter((h) => h !== 'tamsin');
      b = start(id, g.co, null, 1, undefined, g.lost);
    }
    g.battle = b;
    return { g, b, u: byId(b, who)! };
  };
  it('there are some in every kind of place', () => expect(guests.length).toBeGreaterThan(5));
  it.each(guests)('%s, %s: goes home with them, whoever carries it by then, and another one just like it goes into the wagon', (id, who) => {
    const { g, b, u } = there(id, who),
      t = byId(b, 'tamsin')!,
      full = [...u.items].map((c) => ({ id: c.id, uses: ITEMS[c.id]!.uses }));
    if (!full.length) return;
    // everything they brought is nearly used up and handed over for a new one
    const worn = u.items.splice(0);
    for (const c of worn) c.uses = 1;
    t.items = [t.items[0]!, ...worn];
    u.items.push(...full);
    const n = g.co.convoy.length;
    g.battle = JSON.parse(JSON.stringify(b)) as Battle;
    const again = repair(JSON.parse(JSON.stringify(g)), 1)!; // closed and opened in between
    homecoming(again, again.battle!);
    expect(again.co.convoy.slice(n).slice(0, full.length)).toEqual(full);
    expect(again.co.convoy).toHaveLength(n + full.length + prize(id));
    expect(again.co.units.find((q) => q.id === 'tamsin')!.items).toHaveLength(1); // (what was lent has gone home with its owner)
    // nor can it be sold, or left behind in the wagon
    const sly = there(id, who);
    for (const c of sly.u.items) expect(worth(c)).toBe(0);
    sly.b.convoy.push(...sly.u.items.splice(0));
    homecoming(sly.g, sly.b);
    expect(sly.g.co.convoy).toHaveLength(prize(id));
    // and what nobody touched stays with them
    const calm = there(id, who);
    homecoming(calm.g, calm.b);
    expect(calm.g.co.convoy).toHaveLength(prize(id));
  });
  it('is still theirs in a battle that an older version kept', () => {
    let n = 0;
    for (const [id, who] of guests) {
      const { g, b } = there(id, who);
      delete b.marked;
      for (const u of b.units) for (const c of u.items) delete c.of;
      const again = repair(JSON.parse(JSON.stringify(g)), 1)!;
      if (!again.battle) continue;
      n++;
      homecoming(again, again.battle);
      expect(again.co.convoy).toHaveLength(prize(id));
    }
    expect(n).toBe(guests.length);
  });
  it('no mark of a battle comes home on a thing', () => {
    const g = fresh(1, false);
    g.co.units = ALL.map(hero);
    const b = start('c25', g.co, null, 1);
    byId(b, 'tamsin')!.items.push({ id: 'elixir', uses: 2, of: 'osric', drop: true });
    b.convoy.push({ id: 'torch', uses: 1, of: 'osric' });
    homecoming(g, b);
    for (const c of [...g.co.convoy, ...g.co.units.flatMap((u) => u.items)]) expect(Object.keys(c).sort()).toEqual(['id', 'uses']);
  });
});
