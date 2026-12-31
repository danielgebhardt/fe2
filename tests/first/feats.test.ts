/** What single battles ask for that no other one does, one rule at a time: people are put where it matters, the turn ends, and the numbers are looked at. */
import { describe, expect, it } from 'vitest';
import { fresh, homecoming, ways } from '../../src/game/save.ts';
import { think } from '../../src/rules/ai.ts';
import { begin, byId, dist, endTurn, fight, forecast, item, OUT, perfect, rescue, spots, tally, verdict, witnessed } from '../../src/rules/battle.ts';
import {
  again,
  away,
  boatsNext,
  called,
  callsLeft,
  canDismiss,
  canSway,
  drift,
  escape,
  goodbye,
  hurry,
  listening,
  moor,
  payday,
  perform,
  relief,
  ringing,
  runners,
  struckHome,
  sway,
  tillers,
  winds,
  wonOver,
} from '../../src/rules/feats.ts';
import { aboard, arrivals, expected, hero, joined, start, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES, howOf } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { latest, PLACES } from '../../src/story/route.ts';

const all = Object.keys(CAST),
  co = (ids = all): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  /** those who only join in the battle itself, or are somebody else in it, stay at home */
  field = (id: string, ids = ['tamsin', 'edda', 'hob', 'corbin', 'linnet', 'magnus', 'lucan', 'signe']): Battle => start(id, co(ids), null, 1),
  put = (u: Unit, x: number, y: number) => {
    u.x = x;
    u.y = y;
    return u;
  },
  mine = (b: Battle) => b.units.filter((u) => u.side === 'player'),
  foes = (b: Battle) => b.units.filter((u) => u.side === 'enemy'),
  /** nobody of theirs but these */
  only = (b: Battle, ...us: Unit[]) => (b.units = b.units.filter((u) => u.side === 'player' || us.includes(u)));

describe('bells', () => {
  it('call on every second turn from the second one on, each time somebody else, and only while they ring', () => {
    const b = field('c14'),
      d = BATTLES.c14!.bells!,
      plan = (t: number) => called(b, t).map((c) => c.who.map((q) => q[0]).join(''));
    expect([1, 2, 3, 4, 5, 6].map((t) => called(b, t).length)).toEqual([0, 3, 0, 3, 0, 3]);
    for (const [n, t] of [2, 4, 6, 8].entries()) expect(plan(t)).toEqual(Object.values(d.calls).map((q) => q[n]!.map((w) => w[0]).join('')));
    expect(called(b, 10)).toEqual([]);
    // the goal says how many times they will still call, this turn included
    for (let t = 1, left = 4; t < 14; t++) {
      b.turn = t;
      expect(callsLeft(b), `turn ${t}`).toBe(left);
      expect(tally(b)).toContain(left > 1 ? `${left} more times` : left ? 'once more' : 'nobody is left');
      if (called(b, t).length) left--;
    }
    b.flags['seen:11,2'] = true;
    expect(called(b, 2).map((c) => c.at)).toEqual([
      [1, 11],
      [22, 12],
    ]);
  });
  it('those who are called really come, where it was shown, and act from the next turn on', () => {
    const b = field('c14');
    b.turn = 2;
    const shown = expected(b).map(String),
      came = arrivals(b, 'enemy').filter((a) => a.bell);
    expect(came.length).toBe(3);
    const men = came.flatMap((a) => a.units);
    expect(men.map((u) => String([u.x, u.y])).sort()).toEqual(shown.sort());
    for (const u of men) {
      expect(b.units).toContain(u);
      expect(u.done).toBe(true);
    }
    b.turn = 3;
    expect(arrivals(b, 'enemy').flatMap((a) => a.units)).toEqual([]);
  });
  it('are silent for good once somebody has seen to them, and the third one wins', () => {
    const b = field('c14'),
      t = byId(b, 'tamsin')!;
    for (const [n, [x, y]] of ringing(b).entries()) {
      expect(verdict(b)).toBeUndefined();
      put(t, x, y);
      perform(b, t, { k: 'silence' });
      expect(ringing(b).length).toBe(2 - n);
    }
    expect(verdict(b)).toBe('won');
  });
});

describe('barges', () => {
  const river = () => {
    const b = field('c15'),
      first = b.boats![0]!;
    only(b);
    return { b, first };
  };
  it('drift three tiles a turn with everybody aboard, also those who are carried', () => {
    const { b, first } = river(),
      [t, e, h] = ['tamsin', 'edda', 'hob'].map((id) => byId(b, id)!) as [Unit, Unit, Unit];
    put(t, 6, 6);
    put(e, 7, 7);
    rescue(e, h);
    const ashore = put(byId(b, 'corbin')!, 3, 12);
    expect(first.y).toBe(5);
    const shown = boatsNext(b).map(String),
      d = drift(b);
    expect(first.y).toBe(8);
    expect([t.x, t.y, e.x, e.y, h.x, h.y]).toEqual([6, 9, 7, 10, 7, 10]);
    expect([ashore.x, ashore.y]).toEqual([3, 12]);
    expect(d.moved).toEqual([{ i: 0, from: 5 }]);
    expect(d.ways.map((w) => w.id).sort()).toEqual(['edda', 'tamsin']);
    b.rows.forEach((r, y) => [...r].forEach((c, x) => expect(c === 'E', `${x},${y}`).toBe((x === 6 || x === 7) && y >= 8 && y < 12)));
    for (const q of ['6,9', '7,11']) expect(shown).toContain(q);
  });
  it('drift more slowly for a company that has lost too many people to be on both banks, and the goal says so', () => {
    const d = BATTLES.c15!,
      far = [0, 3, 4, 5, 6, 7].map((few) => {
        const { b, first } = river();
        if (few) b.few = few;
        const left = hurry(b)!;
        drift(b);
        expect(howOf(d, b)).toContain(['', 'drifts one tile further', 'drifts two tiles further', 'drifts three tiles further'][first.y! - 5]!);
        return [first.y! - 5, left];
      });
    expect(far.map((q) => q[0])).toEqual([3, 2, 2, 1, 1, 1]);
    expect(far[5]![1]).toBeGreaterThan(2 * far[0]![1]!);
  });
  it('lie still once somebody has the tiller, and only then', () => {
    const { b, first } = river();
    moor(b, 6, 5); // (not the tiller)
    expect(first.still).toBeFalsy();
    expect(tillers(b)).toEqual([[7, 5]]);
    moor(b, 7, 5);
    expect(first.still).toBe(true);
    expect(tillers(b)).toEqual([]);
    drift(b);
    expect(first.y).toBe(5);
  });
  it('push nobody under: whoever hovers in their way makes room, and so does whoever is where a new one comes in', () => {
    const { b, first } = river(),
      [t, e] = [byId(b, 'tamsin')!, byId(b, 'edda')!];
    put(t, 6, 10);
    put(e, 7, 6);
    drift(b);
    expect(first.y).toBe(8);
    expect([e.x, e.y]).toEqual([7, 9]);
    expect([t.x, t.y]).not.toEqual([6, 10]);
    expect(dist(t, { x: 6, y: 10 })).toBeLessThan(5);
    const h = put(byId(b, 'hob')!, 10, 1);
    b.turn = 2;
    const d = drift(b);
    expect(d.came).toEqual([1]);
    expect(b.rows[h.y]![h.x]).not.toBe('E');
    const at = b.units.filter((u) => u.hp > 0 && !u.carriedBy).map((u) => `${u.x},${u.y}`);
    expect(new Set(at).size).toBe(at.length);
  });
  it('one that gets away loses the battle, on the turn that was announced', () => {
    const { b, first } = river();
    for (let n = hurry(b)!; n > 1; n--) {
      expect(hurry(b)).toBe(n);
      drift(b);
      expect(verdict(b)).toBeUndefined();
    }
    expect(tally(b)).toContain('One is gone when this turn ends!');
    drift(b);
    expect(first.off).toBe(true);
    expect(verdict(b)).toBe('lost');
  });
  it('one that lies still holds up the one behind it, and nobody counts turns for that one any more', () => {
    const { b } = river();
    const [front, , back] = b.boats!;
    drift(b);
    moor(b, 7, 8);
    b.turn = 4;
    b.boats![1]!.still = true;
    b.boats![1]!.y ??= 0;
    drift(b);
    expect(back!.y).toBe(0);
    for (let n = 0; n < 12; n++) {
      expect(hurry(b), `after ${n} turns`).toBeUndefined();
      expect(tally(b)).toBe('2 of 3 made fast');
      drift(b);
      expect([front!.y, back!.y]).toEqual([8, n ? 4 : 3]);
    }
    expect(verdict(b)).toBeUndefined();
    moor(b, 7, 4);
    expect(verdict(b)).toBe('won');
  });
  it('the count is right at every moment, whichever of them lie still', () => {
    let gone = 0,
      held = 0;
    for (let m = 0; m < 125; m++) {
      const { b } = river(),
        at = [m % 5, Math.floor(m / 5) % 5, Math.floor(m / 25)].map((q) => q * 2); // the turn on which each is stopped, 8 = never
      for (let t = 1; t < 30 && !b.flags.lost; t++) {
        b.turn = t;
        b.boats!.forEach((s, i) => s.y !== undefined && at[i]! < 8 && t >= at[i]! && (s.still = true));
        const n = hurry(b),
          c = structuredClone(b);
        c.turn = 0; // (nothing new comes in)
        for (let k = 1; k < 30 && !c.flags.lost; k++) {
          drift(c);
          if (c.flags.lost) expect(n, `${at} on turn ${t}`).toBe(k);
        }
        if (c.flags.lost) gone++;
        else {
          expect(n, `${at} on turn ${t}`).toBeUndefined();
          held++;
        }
        drift(b);
      }
    }
    expect(gone).toBeGreaterThan(50);
    expect(held).toBeGreaterThan(50);
  });
});

describe('the purse', () => {
  it('lets those beside the purser act twice, never himself, and nobody once it is gone', () => {
    const b = field('c15');
    b.boats![2]!.y = 0;
    aboard(b, 2);
    const purser = put(byId(b, 'grool')!, 3, 3);
    const [near, far] = foes(b).filter((u) => u !== purser) as [Unit, Unit];
    only(b, purser, near, far);
    put(near, 3, 5);
    put(far, 3, 6);
    expect([...payday(b)]).toEqual([near.id]);
    begin(b, 'enemy');
    expect([near.paid, far.paid, purser.paid]).toEqual([true, undefined, undefined]);
    expect(again(near)).toBe(true);
    expect(again(near)).toBe(false); // a second go, not a third
    expect(again(far)).toBe(false);
    purser.items = [];
    expect(payday(b).size).toBe(0);
    begin(b, 'enemy');
    expect(near.paid).toBeUndefined();
  });
});

describe('lords', () => {
  const moot = () => field('c16', ['tamsin', 'edda', 'corbin', 'magnus', 'perpetua', 'ambrose']);
  it('listen to two people, or to the right one alone, and never twice to the same', () => {
    const b = moot(),
      v = byId(b, 'cecily')!,
      t = byId(b, 'tamsin')!,
      e = byId(b, 'edda')!,
      c = byId(b, 'corbin')!;
    expect(v.lord!.ear).toBe('tamsin');
    expect(sway(b, v, 'edda')).toBe(false);
    expect(canSway(b, e, v)).toBe(false);
    expect(canSway(b, c, v)).toBe(true);
    expect(sway(b, v, 'corbin')).toBe(true);
    expect(wonOver(b)).toEqual(['cecily']);
    expect(canSway(b, t, v)).toBe(false);
    const h = byId(b, 'hugo')!;
    expect(sway(b, h, h.lord!.ear)).toBe(true);
    expect(tally(b)).toBe('2 of 3 lords won over');
  });
  it('listen to the same person again when nobody else is left to ask, so that one alone can still win', () => {
    const b = moot(),
      v = byId(b, 'hugo')!,
      [t, e] = [byId(b, 'tamsin')!, byId(b, 'edda')!];
    for (const u of mine(b)) if (u !== t && u !== e) u.hp = 0;
    expect(sway(b, v, 'tamsin')).toBe(false);
    expect(canSway(b, t, v)).toBe(false); // there is still Edda
    e.hp = 0;
    expect(canSway(b, t, v)).toBe(true);
    expect(sway(b, v, 'tamsin')).toBe(true);
    expect(canSway(b, t, v)).toBe(false);
    // from the beginning, alone: enough lords can be won over, whatever the other side does
    const c = field('c16', ['tamsin']),
      only = byId(c, 'tamsin')!;
    for (const id of ['ottilie', 'osgood', 'hugo'])
      for (let i = 0; i < 2; i++) {
        expect(canSway(c, only, byId(c, id)!), id).toBe(true);
        sway(c, byId(c, id)!, 'tamsin');
      }
    expect(wonOver(c).length).toBe(3);
  });
  it('each has somebody they listen to, who can be there', () => {
    for (const u of moot().units.filter((q) => q.lord)) expect(CAST[u.lord!.ear], u.id).toBeTruthy();
  });
  it('a lord who falls is missed: the count says so, and too few of them lose the battle', () => {
    const b = moot();
    expect(tally(b)).toBe('0 of 3 lords won over');
    byId(b, 'cecily')!.hp = 0;
    expect(tally(b)).toBe('0 of 3 lords won over, 4 still to ask');
    sway(b, byId(b, 'hugo')!, 'corbin');
    byId(b, 'hugo')!.hp = 0; // a promise is a promise
    expect(wonOver(b)).toEqual(['hugo']);
    expect(listening(b)).toBe(4);
    byId(b, 'thora')!.hp = 0;
    expect(verdict(b)).toBeUndefined();
    byId(b, 'osgood')!.hp = 0;
    expect(verdict(b)).toBe('lost');
    expect(witnessed(b)).toEqual(expect.arrayContaining(['fell:cecily', 'fell:hugo', 'fell:thora', 'fell:osgood', 'lord:hugo']));
    expect(witnessed(b)).not.toContain('fell:ottilie');
  });
  it('one who was struck by the men in cloaks is easier to win over', () => {
    const b = moot(),
      v = byId(b, 'cecily')!,
      s = foes(b).find((u) => u.hunts)!;
    only(b, s);
    b.units.push(v);
    put(s, v.x + 1, v.y);
    s.stats.skl = 90;
    const f = fight(b, s, s.items[0]!, v);
    expect(f.stung).toEqual({ id: 'cecily', won: false });
    expect(sway(b, v, 'edda')).toBe(true);
  });
  it('the one who came for them rides off when he has had enough', () => {
    const b = moot();
    b.turn = 3;
    arrivals(b, 'enemy');
    const v = byId(b, 'trent')!,
      e = byId(b, 'edda')!;
    put(e, v.x, v.y + 1);
    v.items = [];
    v.stats.def = v.stats.spd = v.stats.lck = 0;
    e.stats.skl = 90;
    e.stats.pow = 0;
    e.items = [{ id: 'ironbow', uses: 30 }];
    put(e, v.x, v.y + 2);
    v.hp = v.stats.hp = 60;
    let n = 0;
    while (v.hp > 0 && !v.carriedBy && n++ < 30) {
      const f = fight(b, e, e.items[0]!, v);
      expect(f.left, `at ${v.hp} of 60`).toBe(v.hp <= 30 ? 'trent' : undefined);
    }
    expect(n).toBeGreaterThan(1);
    expect(v.hp).toBeGreaterThan(0);
    expect(v.carriedBy).toBe(OUT);
    expect(witnessed(b)).not.toContain('boss');
  });
});

describe('those who run', () => {
  const farm = () => {
    const b = field('s9');
    only(b, ...runners(b));
    for (const u of mine(b)) put(u, 0, 5 + mine(b).indexOf(u));
    return b;
  };
  /** the others' turn: everybody who runs goes as far as they get */
  const run = (b: Battle) => {
    for (const u of runners(b)) {
      if (u.hp <= 0 || u.carriedBy) continue;
      const o = think(b, u);
      put(u, ...o.path.at(-1)!);
      if (o.act.kind === 'leave') escape(b, u);
    }
  };
  it('one who gets away is gone, not beaten; three of them lose the battle', () => {
    const b = farm(),
      [p, q, r] = runners(b) as [Unit, Unit, Unit];
    escape(b, p);
    expect([p.hp > 0, p.carriedBy]).toEqual([true, OUT]);
    expect(perfect(b)).toBe(false);
    escape(b, q);
    expect(away(b)).toBe(2);
    expect(verdict(b)).toBeUndefined();
    escape(b, r);
    expect(verdict(b)).toBe('lost');
  });
  it('two may get away, if all the others are stopped', () => {
    const b = farm();
    runners(b).forEach((u, i) => (i < 2 ? escape(b, u) : (u.hp = 0)));
    expect(verdict(b)).toBe('won');
  });
  it('the whole gap is their way out: every tile of it can be reached, and it is all of the open ground there', () => {
    const b = farm(),
      open = [...b.rows[0]!].flatMap((c, x) => ('.:'.includes(c) ? [x] : []));
    expect(
      spots(b.goal)
        .map((p) => p[0])
        .sort((p, q) => p - q),
    ).toEqual(open);
  });
  it('one person on the bridge does not hold them up either: they take the ford', () => {
    const b = farm(),
      [x, y] = [8, 10];
    expect(b.rows[y + 1]![x]).toBe('|');
    put(mine(b)[0]!, x, y);
    for (let n = 0; n < 14 && verdict(b) !== 'lost'; n++) run(b);
    expect(verdict(b)).toBe('lost');
  });
  it('nobody holds them up for good by standing in the gap, wherever it is', () => {
    for (const at of [[7], [6, 8], [4, 7, 10], [5, 6, 7, 8, 9]]) {
      const b = farm();
      at.forEach((x, i) => put(mine(b)[i]!, x, 0));
      let n = 0;
      while (verdict(b) !== 'lost' && n < 14) {
        run(b);
        n++;
      }
      expect(verdict(b), `somebody at ${at}: ${away(b)} away`).toBe('lost');
    }
  });
});

describe('the winch', () => {
  it('goes on by one for each of the company at a handle, back by one for each foe, and never below nothing', () => {
    const b = field('s10', ['tamsin', 'edda', 'hob', 'magnus']),
      [p, q] = spots(b.goal) as [[number, number], [number, number]],
      t = byId(b, 'tamsin')!,
      e = byId(b, 'edda')!,
      f = foes(b)[0]!,
      [h, m] = [byId(b, 'hob')!, byId(b, 'magnus')!];
    only(b, f);
    for (const [i, u] of [t, e, h, m, f].entries()) put(u, i, 16);
    expect(winds(b)).toBe(0);
    put(f, ...p);
    expect(winds(b)).toBe(0); // (there is nothing to turn back)
    expect(tally(b)).not.toContain('when this turn ends');
    endTurn(b);
    expect(b.wound).toBe(0);
    put(f, 9, 16);
    put(t, ...p);
    endTurn(b);
    expect(b.wound).toBe(1);
    put(e, ...q);
    endTurn(b);
    expect(b.wound).toBe(3);
    put(e, 1, 16);
    put(f, ...q);
    endTurn(b);
    expect(b.wound).toBe(3);
    put(t, 0, 16);
    endTurn(b);
    expect(b.wound).toBe(2);
    expect(verdict(b)).toBeUndefined();
    expect(winds(b)).toBe(-1);
    b.wound = 11;
    put(f, 9, 16);
    put(t, ...p);
    put(e, ...q);
    expect(tally(b)).toContain('(+1 when this turn ends)');
    endTurn(b);
    expect(b.wound).toBe(12);
    expect(verdict(b)).toBe('won');
  });
});

describe('a household', () => {
  const hall = () => field('s11', ['tamsin', 'lucan', 'signe', 'edda']);
  it('can be sent home by the family, from beside them and by nobody else', () => {
    const b = hall(),
      f = foes(b).find((u) => u.home)!,
      other = foes(b).find((u) => !u.home)!,
      l = byId(b, 'lucan')!;
    for (const [id, can] of [
      ['lucan', true],
      ['signe', true],
      ['tamsin', false],
      ['edda', false],
    ] as const)
      expect(canDismiss(b, put(byId(b, id)!, f.x + 1, f.y), f), id).toBe(can);
    expect(canDismiss(b, put(l, f.x + 1, f.y + 1), f)).toBe(false);
    expect(canDismiss(b, put(l, other.x + 1, other.y), other)).toBe(false);
    put(l, f.x + 1, f.y);
    perform(b, l, { k: 'dismiss', v: f });
    expect(f.carriedBy).toBe(OUT);
    expect(struckHome(b)).toBe(0);
    expect(canDismiss(b, l, f)).toBe(false);
  });
  it('everybody says goodbye as who they are, and to whoever sent them', () => {
    const b = hall(),
      [l, s] = [byId(b, 'lucan')!, byId(b, 'signe')!],
      said = new Map<string, string[]>();
    for (const [i, v] of foes(b)
      .filter((u) => u.home)
      .entries()) {
      const t = goodbye(b, i % 2 ? s : l, v);
      expect(t).not.toContain('{');
      expect(t, v.name).not.toContain(i % 2 ? 'my lord' : 'my lady');
      if (/lance/.test(t)) expect(item(v.items[0]!).kind, t).toBe('lance');
      said.set(v.name, [...(said.get(v.name) ?? []), t.replace('my lady', 'my lord')]);
      perform(b, l, { k: 'dismiss', v });
    }
    for (const [name, all] of said) expect(new Set(all).size, name).toBe(all.length);
  });
  it('nobody of the company strikes back at them, but at everybody else', () => {
    const b = hall(),
      f = foes(b).find((u) => u.home && item(u.items[0]!).range![0] === 1)!,
      m = foes(b).find((u) => !u.home && item(u.items[0]!).range![0] === 1)!,
      e = byId(b, 'tamsin')!;
    put(e, f.x + 1, f.y);
    expect(forecast(b, f, f.items[0]!, e).d.can).toBe(false);
    expect(forecast(b, e, e.items[0]!, f).d.can).toBe(true); // they defend themselves
    put(e, m.x + 1, m.y);
    expect(forecast(b, m, m.items[0]!, e).d.can).toBe(true);
  });
  it('the third one struck down loses the battle, and not one of them is what the prize is for', () => {
    const b = hall(),
      home = b.units.filter((u) => u.home);
    expect(perfect(b)).toBe(true);
    home[0]!.hp = 0;
    expect(perfect(b)).toBe(false);
    home[1]!.hp = 0;
    expect(verdict(b)).toBeUndefined();
    home[2]!.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
});

describe('men at a gate', () => {
  it('take the empty places every second turn as long as their captain stands, and there are only so many of them', () => {
    const b = field('c17'),
      d = BATTLES.c17!.post!,
      men = () => b.units.filter((u) => u.post);
    expect(relief(b, BATTLES.c17!, 1)).toEqual([]);
    // the first ones hold their places like any others: nobody is sent while they stand
    let n = men().length;
    expect(n).toBe(d.who.length);
    b.turn = 2;
    expect(relief(b)).toEqual([]);
    expect(expected(b)).toEqual([]);
    for (const u of men()) u.hp = 0;
    for (b.turn = 2; b.turn < 20; b.turn++) {
      const free = b.turn % 2 ? 0 : Math.min(d.who.length, d.most - n),
        came = relief(b);
      expect(came.length, `turn ${b.turn}`).toBe(free);
      for (const u of foes(b)) if (!u.boss && d.who.some(([, x, y]) => u.x === x && u.y === y)) u.hp = 0;
      const shown = expected(b).map(String);
      expect(
        arrivals(b, 'enemy')
          .flatMap((a) => a.units)
          .map((u) => `${u.x},${u.y}`),
      ).toEqual(shown);
      n += free;
      expect(men().length).toBe(n);
    }
    expect(n).toBe(d.most);
  });
  it('it is said how many come', () => {
    for (const fallen of [1, 2]) {
      const b = field('c17');
      b.turn = 2;
      for (const u of b.units.filter((q) => q.post).slice(0, fallen)) u.hp = 0;
      const [a] = arrivals(b, 'enemy').filter((q) => q.units.some((u) => u.post));
      expect(a!.units.length).toBe(fallen);
      expect(a!.note).toMatch(fallen === 1 ? /^One man / : /^Two men /);
    }
  });
  it('nobody comes for one who has only been pushed off his place', () => {
    const b = field('c17');
    b.turn = 2;
    for (const u of foes(b)) if (!u.boss) u.hp = 0;
    arrivals(b, 'enemy');
    b.units.find((u) => u.post)!.y += 2;
    b.turn = 4;
    expect(relief(b)).toEqual([]);
  });
  it('their captain answers with whatever is better against what comes', () => {
    const b = field('c17'),
      g = byId(b, 'garrick')!,
      t = put(byId(b, 'tamsin')!, g.x, g.y + 1);
    for (const [mine, his] of [
      ['ironsword', 'lance'],
      ['ironaxe', 'sword'],
    ] as const) {
      t.items = [{ id: mine, uses: 9 }];
      for (const back of [false, true]) {
        const f = forecast(b, t, t.items[0]!, back ? { ...g, items: [...g.items].reverse() } : g);
        expect(item(f.d.weapon!).kind, mine).toBe(his);
      }
    }
  });
  it('one place is filled if one is empty, and none after the captain', () => {
    const b = field('c17');
    b.turn = 2;
    for (const u of foes(b)) if (!u.boss) u.hp = 0;
    arrivals(b, 'enemy');
    b.turn = 4;
    expect(relief(b)).toEqual([]);
    b.units.find((u) => u.post && u.hp > 0)!.hp = 0;
    expect(relief(b).length).toBe(1);
    byId(b, BATTLES.c17!.post!.by)!.hp = 0;
    expect(relief(b)).toEqual([]);
  });
});

describe('the doubles of the seventh floor', () => {
  it('are a little weaker than those they play', () => {
    const b = field('t7'),
      two = mine(b).flatMap((u) => byId(b, `double:${u.id}`) ?? []);
    expect(two.length).toBeGreaterThan(3);
    for (const v of two) {
      const u = byId(b, v.id.slice(7))!;
      expect([v.hp, v.stats.hp, v.stats.pow]).toEqual([Math.round(u.stats.hp * 0.75), Math.round(u.stats.hp * 0.75), Math.round(u.stats.pow * 0.9)]);
    }
  });
});

describe('what comes home from it', () => {
  it('nobody who joins keeps what they only had as a foe or a lord', () => {
    const u = hero('garrick'),
      plain = JSON.stringify({ ...u, side: 'player' });
    Object.assign(u, {
      side: 'enemy',
      ai: 'hold',
      lord: { ear: 'edda', words: 1, heard: [] },
      hunts: true,
      leaves: 0.5,
      clever: true,
      home: true,
      post: true,
      firm: true,
    });
    joined(u);
    expect(JSON.parse(JSON.stringify(u))).toEqual(JSON.parse(plain));
  });
  it('a prize of two things brings both, once', () => {
    const g = fresh(1, true),
      b = start('s9', co(['tamsin', 'edda']), null, 1),
      count = (id: string) => g.co.convoy.filter((c) => c.id === id).length;
    g.co = { ...co(['tamsin', 'edda']), casual: true };
    homecoming(g, b);
    expect([count('nearside'), count('offside')]).toEqual([1, 1]);
    g.done.push('s9');
    const next = { ...b, convoy: g.co.convoy };
    homecoming(g, next);
    expect([count('nearside'), count('offside')]).toEqual([1, 1]);
  });
  it('a place with a second battle offers only the one that comes next', () => {
    const old = PLACES.filter((p) => p.over).map((p) => p.over!);
    expect(old.length).toBeGreaterThan(0);
    const g = fresh(1, true);
    g.done = PLACES.flatMap((p) => (p.battle ? [p.battle] : []));
    g.co.units = all.map(hero);
    for (const id of old) {
      const p = PLACES.find((q) => q.id === id)!;
      expect(latest(p, g.done)).not.toBe(p);
      expect(ways(g)).not.toContain(p);
    }
  });
});
