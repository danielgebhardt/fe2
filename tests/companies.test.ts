/** What this game has and the first one hadn't: two companies that take turns, evenings in camp, ice that goes under, and battles in which people sit down instead of dying. */
import { beforeEach, describe, expect, it } from 'vitest';
import { MOST_EVENINGS, talked, talksAhead, talksOpen } from '../src/game/between.ts';
import { everybody, home, repair, turnTo, type Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { terrain, unitAt, verdict } from '../src/rules/battle.ts';
import { shift } from '../src/rules/ground.ts';
import { start } from '../src/rules/setup.ts';
import { needed, neededNames, stoolsLeft } from '../src/rules/stools.ts';
import { cls } from '../src/rules/battle.ts';
import { BATTLES } from '../src/story/battles.ts';
import { CAST } from '../src/story/cast.ts';
import { byBattle, TROOPS, WHOLE } from '../src/story/route.ts';
import { party } from './parties.ts';

const copy = <T>(q: T): T => structuredClone(q);
const begin = (id: string, kind = 'plain') => {
  const g = party(id, kind);
  return { g, b: start(id, g.co, null, 7, undefined, g.lost) };
};

describe('two companies', () => {
  let g: Game;
  beforeEach(() => {
    g = trial(WHOLE);
  });
  it('going over and back again changes nothing, and nobody and nothing is there twice', () => {
    const was = copy(g),
      all = everybody(g)
        .map((u) => u.id)
        .sort(),
      [one, two] = [g.troop!, Object.keys(TROOPS).find((t) => t !== g.troop)!];
    turnTo(g, two);
    expect(g.co.units.map((u) => u.id)).toEqual(was.other!.units.map((u) => u.id));
    expect([g.co.gold, g.at, g.evenings, g.co.convoy]).toEqual([was.other!.gold, was.other!.at, was.other!.evenings, was.other!.convoy]);
    expect(
      everybody(g)
        .map((u) => u.id)
        .sort(),
    ).toEqual(all);
    expect(new Set(all).size).toBe(all.length);
    turnTo(g, one);
    expect(g).toEqual(was);
  });
  it('to where they are already, or to nobody, is no step at all', () => {
    const was = copy(g);
    for (const t of [g.troop, undefined, 'nobody']) turnTo(g, t);
    expect(g).toEqual(was);
  });
  it('friends are friends in either company', () => {
    g.co.ranks = { 'siv+tilda': 1 };
    turnTo(
      g,
      Object.keys(TROOPS).find((t) => t !== g.troop),
    );
    expect(g.co.ranks).toEqual({ 'siv+tilda': 1 });
  });
  it('a kept game with something wrong in the other company is read all the same, and with nobody twice', () => {
    const them = g.other!.units.map((u) => u.id);
    for (const hurt of [
      (q: Record<string, unknown>) => delete q.convoy,
      (q: Record<string, unknown>) => (q.gold = NaN),
      (q: Record<string, unknown>) => (q.evenings = -2),
      (q: Record<string, unknown>) => (q.at = 'nowhere'),
      (q: Record<string, unknown>) => delete q.last,
      (q: Record<string, unknown>) => (q.fought = 3),
    ]) {
      const k = copy(g);
      hurt(k.other as never);
      const r = repair(JSON.parse(JSON.stringify(k)), 1)!;
      expect(r.other!.units.map((u) => u.id)).toEqual(them);
      turnTo(
        r,
        Object.keys(TROOPS).find((t) => t !== r.troop),
      );
      expect(r.co.gold).toBeGreaterThanOrEqual(0);
      expect(r.evenings).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(r.co.convoy) && Array.isArray(r.last) && Array.isArray(r.fought)).toBe(true);
    }
    const double = copy(g);
    double.other!.units.push(copy(double.co.units.find((u) => !u.lead)!));
    const ids = everybody(repair(double, 1)!).map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('whoever has fallen in one of them stays gone after going over and back', () => {
    const gone = g.co.units.find((u) => !u.lead)!.id;
    g.co.units = g.co.units.filter((u) => u.id !== gone);
    g.lost.push(gone);
    const [one, two] = [g.troop!, Object.keys(TROOPS).find((t) => t !== g.troop)!];
    turnTo(g, two);
    turnTo(g, one);
    expect(everybody(repair(copy(g), 1)!).some((u) => u.id === gone)).toBe(false);
  });
});

describe('evenings', () => {
  it('each battle brings one, three at the most wait, and each company has its own', () => {
    for (const had of [0, 1, MOST_EVENINGS]) {
      const { g, b } = begin('b2');
      g.evenings = had;
      home(g, b);
      expect(g.evenings).toBe(Math.min(MOST_EVENINGS, had + 1));
    }
    const g = trial(WHOLE);
    g.evenings = 2;
    g.other!.evenings = 1;
    turnTo(
      g,
      Object.keys(TROOPS).find((t) => t !== g.troop),
    );
    expect([g.evenings, g.other!.evenings]).toEqual([1, 2]);
  });
  it('one talk costs one evening, and without one nobody can be asked', () => {
    const g = trial(WHOLE.slice(0, 3));
    g.evenings = 1;
    const l = talksOpen(g);
    expect(l.length).toBeGreaterThan(1);
    talked(g, l[0]!);
    expect(g.evenings).toBe(0);
    expect(g.co.ranks[l[0]!.key]).toBe(l[0]!.rank);
    expect(talksOpen(g)).toEqual([]);
    // (whoever wasn't asked can be asked on another evening)
    expect(talksAhead(g).map((t) => t.key)).toContain(l[1]!.key);
  });
  it('there is somebody to spend each evening with, in every company that arrives with everybody', () => {
    for (let n = 2; n <= WHOLE.length; n++) expect(talksAhead(trial(WHOLE.slice(0, n))).length, WHOLE[n - 1]).toBeGreaterThan(0);
  });
});

describe('ice that goes under', () => {
  const ids = WHOLE.filter((id) => BATTLES[id]!.sinks);
  it('there is some', () => expect(ids.length).toBeGreaterThan(0));
  for (const id of ids)
    it(`${id}: every tile is under water once its turn has come, not before, and nobody is left standing in it`, () => {
      const { b } = begin(id),
        s = BATTLES[id]!.sinks!,
        was = [...b.rows];
      for (b.turn = 1; b.turn < 10; b.turn++) {
        shift(b);
        s.forEach((r, y) =>
          [...r].forEach((c, x) => {
            if (c === ' ') expect(b.rows[y]![x], `${x},${y}`).toBe(was[y]![x]);
            // (the ice of the next turn has cracks)
            else if (Number(c) === b.turn + 1 && '*@/'.includes(was[y]![x]!)) expect(b.rows[y]![x], `${x},${y} in turn ${b.turn}`).toBe('/');
            else if (Number(c) === b.turn + 1 && '.,:sz'.includes(was[y]![x]!)) expect(b.rows[y]![x], `${x},${y} in turn ${b.turn}`).toBe('z');
            else if (Number(c) > b.turn) expect(b.rows[y]![x], `${x},${y} in turn ${b.turn}`).toBe(was[y]![x]);
            else expect(terrain(b, x, y).cost.foot, `${x},${y} in turn ${b.turn}`).toBeGreaterThan(90);
          }),
        );
        for (const u of b.units.filter((v) => v.hp > 0 && !v.carriedBy)) {
          expect(terrain(b, u.x, u.y).cost[cls(u).type], `${u.id} in turn ${b.turn}`).toBeLessThan(90);
          expect(unitAt(b, u.x, u.y)).toBe(u);
        }
      }
    });
});

describe('without whom it is lost', () => {
  for (const id of WHOLE)
    it(`${id}: the page before the battle names those the verdict goes by`, () => {
      const { b } = begin(id),
        d = BATTLES[id]!,
        ids = needed(b);
      expect(new Set(neededNames(d, CAST[byBattle(id).troop!]!.name))).toEqual(new Set(ids.map((q) => b.units.find((u) => u.id === q)!.name)));
      expect(verdict(b)).not.toBe('lost');
      for (const q of ids) {
        const c = copy(b);
        c.units.find((u) => u.id === q)!.hp = 0;
        expect(verdict(c), `${q} has fallen`).toBe('lost');
      }
    });
  it('as many may sit down as is said, and one more ends it', () => {
    let some = 0;
    for (const id of WHOLE)
      for (const kind of ['plain', 'half', 'alone']) {
        const { b } = begin(id, kind);
        if (b.stools === undefined) continue;
        some++;
        const others = b.units.filter((u) => u.side === 'player' && !needed(b).includes(u.id));
        for (const u of others.slice(0, b.stools)) u.hp = 0;
        expect(verdict(b), `${id} ${kind}`).not.toBe('lost');
        const next = others[b.stools];
        if (!next) continue;
        next.hp = 0;
        expect(stoolsLeft(b)).toBe(-1);
        expect(verdict(b), `${id} ${kind}, one more`).toBe('lost');
      }
    expect(some).toBeGreaterThan(3);
  });
  it('and all of them are still there afterwards', () => {
    for (const id of WHOLE.filter((q) => BATTLES[q]!.blunt)) {
      const { g, b } = begin(id),
        was = g.co.units.map((u) => u.id);
      g.co.casual = false;
      for (const u of b.units) if (u.side === 'player' && !u.lead) u.hp = 0;
      home(g, b);
      expect(g.co.units.map((u) => u.id)).toEqual(expect.arrayContaining(was));
      expect(g.lost).toEqual([]);
    }
  });
});
