/** What is new in chapters 21 to 26 and the last side battle: a small test for every rule, seen failing without it. */
import { describe, expect, it } from 'vitest';
import { think, threat } from '../../src/rules/ai.ts';
import {
  begin,
  byId,
  canPlay,
  dist,
  drop,
  fell,
  fight,
  forecast,
  key,
  letter,
  mayGo,
  movement,
  OUT,
  pair,
  perfect,
  reach,
  rescue,
  shielded,
  unitAt,
  tally,
  verdict,
} from '../../src/rules/battle.ts';
import { fresh, homecoming, repair, ways } from '../../src/game/save.ts';
import { ALONE, cornersOf, DOWN, holding, MENDS, owed, spread, vacant, zone } from '../../src/rules/corners.ts';
import { calls, featsAt, perform } from '../../src/rules/feats.ts';
import { coming, shift } from '../../src/rules/ground.ts';
import { canCall, canName, chill, close, freeze, reunions, snuffed, still } from '../../src/rules/names.ts';
import { arrivals, few, hero, missing, MOST_SHORT, reads, seats, spare, start, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { byBattle, open, PLACES } from '../../src/story/route.ts';

const ALL = [
    'tamsin',
    'edda',
    'hob',
    'corbin',
    'linnet',
    'magnus',
    'lucan',
    'signe',
    'rhosyn',
    'finch',
    'wystan',
    'garrick',
    'perpetua',
    'emeric',
    'nadira',
    'isaura',
    'jory',
  ],
  co = (ids = ALL): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  field = (id: string, ids = ALL, lost: string[] = []): Battle => start(id, co(ids), null, 1, undefined, lost),
  put = (u: Unit, x: number, y: number) => Object.assign(u, { x, y }),
  foes = (b: Battle) => b.units.filter((u) => u.side === 'enemy'),
  only = (b: Battle, ...us: Unit[]) => (b.units = us),
  /** takes everybody away who isn't named, so that the ground is free */
  without = (b: Battle, side: Unit['side']) => (b.units = b.units.filter((u) => u.side !== side));

describe('planks from boat to boat', () => {
  it('are taken in and put out at the start of a turn, as it was shown in the turn before, and whoever stands on one gets wet', () => {
    const b = field('c21'),
      d = BATTLES.c21!,
      t = byId(b, 'tamsin')!;
    only(b, t);
    b.turn = d.flow!.first - 1;
    const next = coming(b),
      gone = next.filter(([x, y]) => d.flow!.rows[y]![x] === '~'),
      come = next.filter(([x, y]) => d.flow!.rows[y]![x] !== '~');
    expect(gone.length).toBeGreaterThan(0);
    expect(come.length).toBeGreaterThan(0);
    const [x, y] = gone[0]!,
      hp = put(t, x, y).hp;
    b.turn++;
    const s = shift(b);
    expect(new Set(s.tiles.map(String))).toEqual(new Set(next.map(String)));
    expect(s.washed.map((w) => w.id)).toEqual(['tamsin']);
    expect(t.hp).toBeLessThan(hp);
    expect(letter(b, x, y)).toBe('~');
    expect(letter(b, t.x, t.y)).not.toBe('~');
  });
});

describe('those who have come for somebody', () => {
  const two = () => {
    const b = field('c22'),
      u = b.units.find((q) => q.seeks === 'salla')!,
      v = byId(b, 'salla')!;
    return { b, u, v };
  };
  it('walk there by themselves, and are found once they stand beside each other', () => {
    const { b, u, v } = two();
    only(b, put(u, 3, 14), put(v, 3, 4), byId(b, 'tamsin')!);
    expect(dist({ x: think(b, u).path.at(-1)![0], y: think(b, u).path.at(-1)![1] }, v)).toBeLessThan(dist(u, v));
    put(u, 3, 7);
    expect(think(b, u).act).toEqual({ kind: 'meet', target: 'salla' });
  });
  it('are never struck by the one they have come for, and that one never sees anything coming back from the company', () => {
    const { b, u, v } = two(),
      t = byId(b, 'tamsin')!;
    only(b, put(u, 8, 5), put(v, 8, 4));
    expect(think(b, v).act.kind).not.toBe('attack');
    only(b, put(t, 8, 5), put(v, 8, 4), u);
    put(u, 1, 14);
    expect(forecast(b, v, v.items[0]!, t).d.can).toBe(false);
    // … once nobody is looking for them any more, they are like all the others
    u.hp = 0;
    expect(forecast(b, v, v.items[0]!, t).d.can).toBe(true);
  });
  it('those who help never go for somebody who is being looked for', () => {
    const lost = ALL.filter((h) => h !== 'tamsin'),
      b = field('c22', ['tamsin'], lost),
      h = b.units.find((u) => u.side === 'ally' && !u.seeks && u.items.length)!,
      v = byId(b, 'salla')!,
      seeker = b.units.find((q) => q.seeks === 'salla')!,
      f = foes(b).find((u) => !u.sworn && !u.iron)!;
    only(b, put(h, 8, 5), put(v, 8, 4), put(seeker, 1, 14));
    expect(think(b, h).act.kind).not.toBe('attack');
    only(b, put(h, 8, 5), put(f, 8, 4));
    expect(think(b, h).act).toMatchObject({ kind: 'attack', target: f.id });
  });
  it('one who heeds a single voice can be called by that person, and by anybody once that person is gone', () => {
    const b = field('c22'),
      m = byId(b, 'mabyn')!,
      r = byId(b, 'rhosyn')!,
      t = byId(b, 'tamsin')!;
    expect([canName(b, r, m), canName(b, t, m)]).toEqual([true, false]);
    r.hp = 0;
    expect(canName(b, t, m)).toBe(true);
    r.hp = 1;
    put(r, m.x, m.y + 1);
    const f = featsAt(b, r, r.x, r.y).find((q) => q.k === 'name')!;
    perform(b, r, f);
    expect(reunions(b).met).toBe(1);
  });
  it('the battle is lost as soon as too few can find each other, or one who has to be found cannot be, and won when all have been', () => {
    const g = BATTLES.c22!.goal,
      b = field('c22');
    if (g.kind !== 'meet') throw new Error('another goal');
    expect(verdict(b)).toBeUndefined();
    const seekers = b.units.filter((u) => u.seeks && !g.must.includes(u.seeks)),
      spare = reunions(b).open - g.need;
    seekers.slice(0, spare).forEach((u) => (u.hp = 0));
    expect(verdict(b)).toBeUndefined();
    seekers[spare]!.hp = 0;
    expect(verdict(b)).toBe('lost');
    const c = field('c22');
    c.units.find((u) => u.seeks === 'maud')!.hp = 0;
    expect(verdict(c)).toBe('lost');
    const e = field('c22');
    for (const u of e.units) if (u.seeks || u.heeds) e.flags[`found:${u.seeks ?? u.id}`] = true;
    expect(verdict(e)).toBe('won');
    const late = field('c22');
    late.turn = g.turns + 1;
    expect(verdict(late)).toBe('lost');
  });
});

describe('those who have come for somebody, in smaller things', () => {
  const two = () => {
    const b = field('c22'),
      u = b.units.find((q) => q.seeks === 'salla')!,
      v = byId(b, 'salla')!;
    return { b, u, v };
  };
  it('go home once the one they came for has fallen, wherever they stand', () => {
    const { b, u, v } = two();
    expect(u.carriedBy).toBeUndefined();
    v.hp = 0;
    fell(b, v);
    expect(u.carriedBy).toBe(OUT);
    expect(b.units.filter((q) => q.seeks && q !== u).every((q) => !q.carriedBy)).toBe(true);
  });
  it('have found each other as well when somebody sets one of them down beside the other', () => {
    const { b, u, v } = two(),
      m = byId(b, 'magnus')!;
    put(v, 8, 4);
    put(m, 8, 6);
    rescue(m, u);
    drop(b, m, 8, 5);
    expect(reunions(b).met).toBe(1);
    expect([u.carriedBy, v.carriedBy]).toEqual([OUT, OUT]);
  });
  it('are the last a foe goes for when somebody of the company is as near', () => {
    const { b, u, v } = two(),
      t = byId(b, 'hob')!,
      f = foes(b).find((q) => q !== v && !q.sworn && !q.iron && q.cls === 'champion')!;
    // (as easy to hurt as can be, and the other one as hard)
    Object.assign(u.stats, { def: 0, res: 0, spd: 0 });
    Object.assign(t.stats, { def: 12, res: 12 });
    f.ai = 'charge';
    only(b, put(f, 8, 9), put(u, 8, 8), put(t, 8, 10));
    expect(think(b, f).act).toMatchObject({ kind: 'attack', target: 'hob' });
    only(b, f, u);
    expect(think(b, f).act).toMatchObject({ kind: 'attack', target: u.id });
  });
  it('the extra prize is only for whoever brings every single pair together', () => {
    const { b } = two(),
      all = b.units.filter((q) => q.seeks || q.heeds).map((q) => q.seeks ?? q.id);
    for (const id of all) b.flags[`found:${id}`] = true;
    expect(perfect(b)).toBe(true);
    delete b.flags[`found:${all[0]}`];
    expect(perfect(b)).toBe(false);
  });
});

describe('what guests were given', () => {
  it('comes home in the wagon, and what they brought goes home with them', () => {
    let n = 0;
    for (const d of Object.values(BATTLES))
      for (const id of Object.keys(d.along ?? {})) {
        const g = fresh(1, false);
        g.co.units = ALL.map(hero);
        const b = start(d.id, g.co, null, 1);
        if (!byId(b, id)) reads(b);
        const u = byId(b, id);
        if (!u) continue; // (only comes to a company that is short of people)
        n++;
        g.battle = b;
        const was = g.co.convoy.length;
        u.items.push({ id: 'silverlance', uses: 7 });
        homecoming(g, b);
        expect(
          g.co.convoy.slice(was).map((c) => [c.id, c.uses]),
          d.id,
        ).toEqual([['silverlance', 7]]);
        expect(g.co.units.some((q) => q.id === id)).toBe(false);
      }
    expect(n).toBeGreaterThanOrEqual(3);
  });
});

describe('the last place on the road', () => {
  it('leaves nowhere else to go between the last battles, and no side battle once the first of them is won', () => {
    const g = fresh(1, false),
      all = PLACES.filter((p) => p.battle && !p.side).map((p) => p.battle!),
      closing = PLACES.find((p) => p.closes)!;
    g.done = all.slice(0, all.indexOf(closing.battle!));
    const sides = () => ways(g).filter((p) => p.side && p.battle && !g.done.includes(p.battle));
    expect(sides().length).toBeGreaterThan(3);
    g.done.push(closing.battle!);
    expect(sides()).toEqual([]);
    for (const id of ['c25', 'c26']) {
      g.done = all.slice(0, all.indexOf(id));
      expect(ways(g)).toEqual([byBattle(id)]);
    }
    // what was won there can still be visited
    expect(open(byBattle('s1'), [...g.done, 's1'])).toBe(true);
  });
});

describe('somebody who puts out the lamps', () => {
  it('puts out the one nearest to the company, as it was shown, and stops once he has fallen', () => {
    const b = field('c23'),
      at = snuffed(b)!;
    expect(coming(b)).toEqual([at]);
    expect(letter(b, ...at)).toBe('U');
    const u = b.units.filter((q) => q.side === 'player'),
      near = Math.min(...u.map((q) => dist(q, { x: at[0], y: at[1] })));
    b.rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'U') expect(Math.min(...u.map((q) => dist(q, { x, y })))).toBeGreaterThanOrEqual(near);
      }),
    );
    begin(b, 'enemy');
    expect(letter(b, ...at)).toBe('R');
    byId(b, 'thrale')!.hp = 0;
    expect(snuffed(b)).toBeUndefined();
  });
  it('the one who is found comes along at once, and has to get out', () => {
    const b = field('c23'),
      u = reads(b)!;
    expect([u.id, u.side, u.guest, b.read]).toEqual(['osric', 'player', true, b.turn]);
    expect(verdict(b)).toBeUndefined();
    u.hp = 0;
    expect(verdict(b)).toBe('lost');
    // from now on the stairs are for him alone, and for nobody else
    const [x, y] = (b.goal as { tiles: [number, number][] }).tiles[0]!;
    expect(mayGo(b, { ...u, x, y })).toBe(true);
    expect(mayGo(b, u)).toBe(false);
    expect(mayGo(b, { ...byId(b, 'tamsin')!, x, y })).toBe(false);
  });
});

describe('a goal with a last turn', () => {
  it('is lost when that turn is over', () => {
    const b = field('c24'),
      g = b.goal;
    if (g.kind !== 'seize') throw new Error('another goal');
    b.turn = g.turns!;
    expect(verdict(b)).toBeUndefined();
    b.turn++;
    expect(verdict(b)).toBe('lost');
  });
  it('whoever stands right beside the one with the shield takes half of every blow', () => {
    const b = field('c24'),
      by = byId(b, 'roake')!,
      v = foes(b).find((u) => !u.boss && u.cls === 'champion')!,
      t = byId(b, 'hob')!,
      w = t.items[0]!;
    t.stats.pow = 40;
    only(b, put(by, 2, 9), put(v, 8, 9), put(t, 8, 10));
    const full = forecast(b, t, w, v).a.dmg;
    expect(full).toBeGreaterThan(5);
    put(by, 7, 9);
    expect(shielded(b, v)).toBe(true);
    expect(shielded(b, { ...by })).toBe(false); // (nobody is a shield to themselves, also when it is asked of a copy)
    expect(forecast(b, t, w, v).a.dmg).toBe(Math.ceil(full / 2));
    by.hp = 0;
    expect(forecast(b, t, w, v).a.dmg).toBe(full);
  });
  it('the one who has only come for the lead goes for nobody else', () => {
    const b = field('c24'),
      by = byId(b, 'roake')!,
      t = byId(b, 'tamsin')!,
      e = byId(b, 'edda')!;
    only(b, put(by, 8, 9), put(e, 8, 10));
    expect(think(b, by).act.kind).toBe('wait');
    only(b, by, put(e, 8, 10), put(t, 8, 7));
    expect(think(b, by).act).toMatchObject({ kind: 'attack', target: 'tamsin' });
  });
});

describe('a company that stands still', () => {
  it('one friend is enough to wake somebody, others need two calls, and the last one waits until the others are awake', () => {
    const b = field('c25'),
      t = byId(b, 'tamsin')!,
      h = byId(b, 'hob')!,
      e = byId(b, 'edda')!;
    expect(h.held).toBe(2);
    expect(t.held).toBeUndefined();
    expect(canCall(b, t, e)).toBe(false);
    perform(b, t, { k: 'call', v: h });
    expect(h.held).toBe(1);
    perform(b, t, { k: 'call', v: h });
    expect(h.held).toBeUndefined();
    const c = byId(b, 'corbin')!;
    b.ranks[pair('corbin', 'tamsin')] = 1;
    expect(close(b, t, c)).toBe(true);
    perform(b, t, { k: 'call', v: c });
    expect(c.held).toBeUndefined();
    for (const u of still(b)) if (u !== e) u.held = undefined;
    expect(canCall(b, t, e)).toBe(true);
    expect(verdict(b)).toBeUndefined();
    e.held = undefined;
    // at once, on the first turn as well: the line at the top says that everybody is awake
    expect([b.turn, tally(b), verdict(b)]).toEqual([1, 'Everybody is awake', 'won']);
  });
  it('whoever stays at home makes no battle shorter: where the company itself is counted, every place is filled', () => {
    let counted = 0;
    for (const d of Object.values(BATTLES)) {
      if (d.guests) continue;
      const co = { ...fresh(1, true).co, units: ALL.map(hero) },
        begun = (picked: string[] | null) => start(d.id, co, picked, 1),
        [all, none, some] = [begun(null), begun([]), begun(['magnus', 'signe'])];
      // (whoever has to walk off the field has it easier with fewer people, and is weaker for it on the way)
      if (d.goal.kind !== 'leave') expect(tally(none), d.id).toBe(tally(all));
      if (!still(all).length) continue;
      counted++;
      expect(none.units.filter((u) => u.side === 'player').length, d.id).toBe(d.slots!);
      expect(still(none).length).toBe(still(all).length);
      // and who comes is still the player's choice, as far as there are places: also those who would come last by themselves
      for (const id of ['magnus', 'signe']) expect(byId(some, id), id).toBeDefined();
      const last = ALL.filter((h) => !byId(all, h) && d.absent?.[0] !== h).slice(-3),
        late = begun(last);
      expect(last.length).toBe(3);
      for (const id of last) expect(byId(late, id), id).toBeDefined();
    }
    expect(counted).toBe(1);
  });
  it('no song wakes anybody', () => {
    const b = field('c25'),
      j = put({ ...hero('jory'), side: 'player' }, 8, 5),
      h = put(byId(b, 'hob')!, 8, 6);
    h.done = true;
    expect(canPlay(j, h)).toBe(false);
    h.held = undefined;
    expect(canPlay(j, h)).toBe(true);
  });
  it('whoever the story keeps, but who is too badly hurt to fight, stands there and is called last all the same', () => {
    const g = fresh(1, false);
    g.co.units = ALL.filter((h) => h !== 'edda').map(hero);
    g.lost = ['edda'];
    const b = start('c25', g.co, null, 1, undefined, g.lost),
      t = byId(b, 'tamsin')!,
      e = byId(b, 'edda')!;
    expect([e.side, e.guest, e.items.length, !!e.held]).toEqual(['player', true, 0, true]);
    // and nobody else is offered the place
    expect(spare(BATTLES.c25!, g.lost).map(String)).not.toContain(`${e.x},${e.y}`);
    for (const u of still(b)) if (u !== e) u.held = undefined;
    b.turn = 2;
    expect(verdict(b)).toBeUndefined();
    expect(canCall(b, t, e)).toBe(true);
    // closed and opened again, she is still there
    g.battle = b;
    expect(byId(repair(JSON.parse(JSON.stringify(g)), 1)!.battle!, 'edda')).toMatchObject({ guest: true, held: e.held });
    e.held = undefined;
    expect(verdict(b)).toBe('won');
    homecoming(g, b);
    // nobody is in the company twice, or well again by it
    expect([g.lost, g.co.units.some((u) => u.id === 'edda')]).toEqual([['edda'], false]);
  });
  it('whoever was never won over doesn’t stand there either: nobody waits for them, somebody else is awake first, and nobody comes home who never came along', () => {
    let kept = 0;
    for (const d of Object.values(BATTLES))
      for (const h of Object.values(d.start)) {
        const others = Object.values(BATTLES).some((q) => q !== d && Object.values(q.foes).some((f) => f.hero === h));
        if (!others || h === 'tamsin') continue;
        const g = fresh(1, true);
        g.co.units = ALL.filter((q) => q !== h).map(hero);
        const b = start(d.id, g.co, null, 1);
        kept++;
        expect(byId(b, h), `${h} in ${d.id}`).toBeUndefined();
        // their place is free for somebody else
        expect(seats(d, missing(d, g.co.units, []))).toBe(seats(d, []) + 1);
        // and they aren't counted among those who are there, on the page before it as little as in it
        const some = g.co.units.filter((u) => Object.values(d.start).includes(u.id)),
          there = new Set([...some.map((u) => u.id), ...Object.values(d.start).filter((q) => q !== h)]);
        if (d.crowd) expect(few(d, some, [])).toBe(Math.min(MOST_SHORT, (d.slots ?? 0) - there.size));
        homecoming(g, b);
        expect(
          g.co.units.some((u) => u.id === h),
          `${h} after ${d.id}`,
        ).toBe(false);
      }
    expect(kept).toBeGreaterThan(0);
    const b = start('c25', { ...fresh(1, true).co, units: ALL.filter((q) => q !== 'nadira').map(hero) }, null, 1);
    expect([byId(b, 'lucan')!.held, byId(b, 'hob')!.held]).toEqual([undefined, 2]);
  });
  it('nobody strikes those who stand still, and they do nothing in their turn', () => {
    const b = field('c25'),
      h = byId(b, 'hob')!,
      f = foes(b)[0]!;
    f.hunts = undefined;
    only(b, put(h, 8, 5), put(f, 8, 4));
    expect(think(b, f).act.kind).not.toBe('attack');
    begin(b, 'player');
    expect(h.done).toBe(true);
    h.held = undefined;
    expect(think(b, f).act).toMatchObject({ kind: 'attack', target: 'hob' });
  });
  it('the cold takes more every turn from whoever stays on one tile, nothing beside a fire, and never the last', () => {
    const b = field('c25'),
      h = put(byId(b, 'hob')!, 8, 5),
      w = put(byId(b, 'edda')!, 8, 9);
    only(b, h, w);
    const seen: number[] = [];
    for (b.turn = 2; b.turn < 8; b.turn++) {
      const said = chill(b, h),
        was = h.hp;
      freeze(b);
      expect(was - h.hp).toBe(said);
      seen.push(said);
    }
    const c = BATTLES.c25!.cold!;
    expect(seen.slice(0, 5)).toEqual([0, 0, c.hurt, 2 * c.hurt, 3 * c.hurt]);
    expect(w.hp).toBe(w.stats.hp);
    h.hp = 2;
    freeze(b);
    expect(h.hp).toBe(1);
    // a step to the side, and it begins again
    h.hp = 20;
    put(h, 9, 5);
    expect(chill(b, h)).toBe(0);
    // how long somebody has stood there is kept
    const g = fresh(1, false);
    g.co.units = ALL.map(hero);
    g.battle = field('c25');
    byId(g.battle, 'hob')!.frost = { n: 3, x: 9, y: 5 };
    expect(byId(repair(JSON.parse(JSON.stringify(g)), 1)!.battle!, 'hob')!.frost).toEqual({ n: 3, x: 9, y: 5 });
    // and beside a fire it takes nothing at all
    b.rows[5] = b.rows[5]!.slice(0, 10) + 'U' + b.rows[5]!.slice(11);
    h.frost = { n: 5, x: 9, y: 5 };
    expect(chill(b, h)).toBe(0);
    b.rows[5] = b.rows[5]!.replace('U', 'R');
    expect(chill(b, h)).toBeGreaterThan(0);
  });
});

describe('four corners', () => {
  const square = () => {
    const b = field('c26'),
      at = Object.fromEntries(cornersOf(b).map((c) => [c.word, c]));
    return { b, at, t: byId(b, 'tamsin')! };
  };
  it('have to be held at the same time, by others than the one who pulls', () => {
    const { b, at, t } = square(),
      four = ['garrick', 'edda', 'tolly', 'osric'].map((id) => byId(b, id) ?? hero(id)),
      g = b.goal;
    if (g.kind !== 'corners') throw new Error('another goal');
    only(b, t, ...four);
    put(t, g.x, g.y);
    [at.stand!, at.stop!, at.swear!, at.stay!].forEach((c, i) => {
      expect(featsAt(b, t, g.x, g.y).some((f) => f.k === 'pull')).toBe(false);
      put(four[i]!, ...c.at);
      expect(holding(b)).toBe(i + 1);
    });
    expect(spread(b)).toBe(true);
    const f = featsAt(b, t, g.x, g.y).find((q) => q.k === 'pull')!;
    perform(b, t, f);
    expect(verdict(b)).toBe('won');
  });
  it('whoever guards one gets up again after two turns, but not where somebody stands', () => {
    const { b, at } = square(),
      u = byId(b, at.stop!.by)!,
      e = byId(b, 'edda')!;
    without(b, 'player');
    u.hp = 0;
    b.down = { [u.id]: b.turn };
    for (let i = 1; i < DOWN; i++) {
      b.turn++;
      expect(arrivals(b, 'enemy').flatMap((a) => a.units)).not.toContain(u);
    }
    b.turn++;
    b.units.push(put(e, ...at.stop!.at));
    expect(arrivals(b, 'enemy').flatMap((a) => a.units)).not.toContain(u);
    b.units = b.units.filter((q) => q !== e);
    expect(arrivals(b, 'enemy').flatMap((a) => a.units)).toContain(u);
    expect(u.hp).toBe(u.stats.hp);
  });
  it('one who gets up again and again teaches hardly anything', () => {
    const { b, at } = square(),
      u = byId(b, at.stop!.by)!,
      e = byId(b, 'edda')!,
      learned = () => {
        const c = structuredClone(b),
          [p, q] = [byId(c, 'edda')!, byId(c, u.id)!];
        p.exp = 0;
        q.hp = 1;
        const r = fight(c, p, p.items[0]!, q);
        expect(q.hp).toBe(0);
        return r.exp.find((q) => q.id === 'edda')!.n;
      };
    Object.assign(e.stats, { pow: 60, skl: 90 });
    only(b, put(e, u.x, u.y + 2), u);
    const once = learned();
    u.back = true;
    expect(learned()).toBe(1);
    expect(once).toBeGreaterThan(5);
  });
  it('nobody waits at a corner for a helper who only stands by the way', () => {
    // two are left of the company, and one of the helpers has no corner of their own
    const { b, t } = square(),
      n = b.units.find((u) => u.side === 'ally' && !u.to) ?? { ...structuredClone(hero('hob')), id: 'n1', side: 'ally' as const, x: 1, y: 1 };
    b.turn = (BATTLES.c26!.rest?.turn ?? 0) + 1;
    only(b, t);
    const alone = owed(b).length;
    only(b, t, n);
    expect(owed(b).length).toBe(alone);
    n.to = [...cornersOf(b)[0]!.at];
    expect(owed(b).length).toBe(alone - 1);
  });
  it('"stand" keeps whoever begins a turn there on the tile, unless they have an answer', () => {
    const { b, at } = square(),
      c = at.stand!,
      h = byId(b, 'hob')!,
      g = byId(b, 'garrick') ?? hero('garrick');
    only(b, byId(b, c.by)!, put(h, c.at[0] + 1, c.at[1] + 1), put(g, c.at[0] + 1, c.at[1] - 1));
    expect(zone(b, 'stand').has(key(b, h.x, h.y))).toBe(true);
    begin(b, 'player');
    expect(h.spent).toBe(movement(h));
    expect(g.spent).toBeFalsy();
    byId(b, c.by)!.hp = 0;
    begin(b, 'player');
    expect(h.spent).toBeFalsy();
  });
  it('"stop" leaves one more step to whoever comes near', () => {
    const { b, at } = square(),
      c = at.stop!,
      h = byId(b, 'hob')!,
      by = byId(b, c.by)!;
    only(b, by, put(h, c.at[0] - 4, c.at[1]));
    const near = zone(b, 'stop'),
      n = [...reach(b, h).stop.keys()].filter((k) => near.has(k)).length;
    by.hp = 0;
    const all = [...reach(b, h).stop.keys()].filter((k) => near.has(k)).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(all);
  });
  it('"swear" hurts whoever is alone there, and nobody who has somebody beside them', () => {
    const { b, at } = square(),
      c = at.swear!,
      h = put(byId(b, 'hob')!, c.at[0] + 1, c.at[1] + 1),
      e = put(byId(b, 'edda')!, 8, 18);
    only(b, byId(b, c.by)!, h, e);
    begin(b, 'enemy');
    expect(h.hp).toBe(h.stats.hp - ALONE);
    h.hp = h.stats.hp;
    put(e, h.x + 1, h.y);
    begin(b, 'enemy');
    expect(h.hp).toBe(h.stats.hp);
  });
  it('"stay" heals the other three as long as it stands', () => {
    const { b, at } = square(),
      u = byId(b, at.stand!.by)!;
    u.hp = 5;
    begin(b, 'enemy');
    expect(u.hp).toBe(5 + MENDS);
    byId(b, at.stay!.by)!.hp = 0;
    begin(b, 'enemy');
    expect(u.hp).toBe(5 + MENDS);
  });
  it('somebody comes out of the crowd for every corner that too few people are left for', () => {
    const { b, t } = square(),
      e = byId(b, 'edda')!,
      f = foes(b)[0]!;
    only(b, t, e, f);
    b.turn = BATTLES.c26!.rest!.turn;
    expect(owed(b)).toEqual([]);
    b.turn++;
    const come = arrivals(b, 'player').flatMap((a) => a.units);
    expect(come.length).toBe(3);
    expect(new Set(come.map((u) => String(u.to))).size).toBe(3);
    expect(owed(b)).toEqual([]);
    // each goes to a corner, and to another one if somebody is there already
    const u = come[0]!;
    expect(vacant(b, u)).toBeUndefined();
    put(e, ...u.to!);
    expect(String(vacant(b, u))).not.toBe(String(u.to));
    expect(cornersOf(b).some((c) => String(c.at) === String(vacant(b, u)))).toBe(true);
    const to = vacant(b, u)!;
    put(u, to[0], to[1] + (to[1] > 9 ? -2 : 2));
    expect(think(b, u).path.at(-1)).toEqual(to);
  });
  it('whoever holds one for the company strikes from there and does not leave it', () => {
    const { b, at, t } = square(),
      e = byId(b, 'edda')!,
      f = foes(b).find((u) => !u.boss)!;
    only(b, t, e, f);
    b.turn = 9;
    const u = arrivals(b, 'player').flatMap((a) => a.units)[0]!;
    put(u, ...u.to!);
    const [x, y] = u.to!;
    put(f, x + (x < 9 ? 1 : -1), y);
    expect(think(b, u)).toMatchObject({ path: [[x, y]], act: { kind: 'attack', target: f.id } });
    expect(Object.keys(at).length).toBe(4);
  });
  it('the boy is a target like everybody else here, and the battle is lost with him', () => {
    const { b, t } = square(),
      o = byId(b, 'osric')!,
      f = foes(b).find((u) => !u.boss && u.cls === 'halberdier')!;
    only(b, put(o, 8, 8), put(f, 8, 9), put(t, 1, 20));
    expect(think(b, f).act).toMatchObject({ kind: 'attack', target: 'osric' });
    o.hp = 0;
    expect(verdict(b)).toBe('lost');
  });
  it('the others arrive on their turn, everybody who was not there from the start', () => {
    const b = start('c26', co(), ['tamsin', 'edda'], 1),
      r = BATTLES.c26!.rest!;
    b.turn = r.turn;
    const n = b.units.filter((u) => u.side === 'player').length,
      [a] = arrivals(b, 'player', co());
    expect(a!.units.length).toBe(ALL.length + 1 - n);
    expect(new Set(b.units.filter((u) => u.hp > 0).map((u) => key(b, u.x, u.y))).size).toBe(b.units.filter((u) => u.hp > 0).length);
  });
});

describe('crates in a fire', () => {
  it('are picked up, carried and set down on the gold tiles, and count then', () => {
    const b = field('s15'),
      c = b.units.find((u) => u.cls === 'crate')!,
      s = byId(b, 'magnus')!,
      g = b.goal;
    if (g.kind !== 'bring') throw new Error('another goal');
    s.stats.con = 20;
    put(s, c.x, c.y + 1);
    const lift = featsAt(b, s, s.x, s.y).find((f) => f.k === 'lift')!;
    perform(b, s, lift);
    expect(s.carries).toBe(c.id);
    expect(calls(b, s)).toEqual(g.tiles);
    const [x, y] = g.tiles.find(([i, j]) => !unitAt(b, i, j) && !unitAt(b, i, j - 1))!;
    put(s, x, y - 1);
    const set = featsAt(b, s, s.x, s.y).find((f) => f.k === 'set')!;
    perform(b, s, set);
    expect([s.carries, c.x, c.y]).toEqual([undefined, x, y]);
    // and it is out of the fire for good
    expect(c.carriedBy).toBe(OUT);
  });
  it('burn when the fire gets to them, as it was shown, while people get away', () => {
    const b = field('s15'),
      c = b.units.find((u) => u.cls === 'crate')!,
      e = byId(b, 'edda')!;
    only(b, c, e);
    while (!coming(b).some(([x, y]) => x === c.x && y === c.y)) {
      b.turn++;
      shift(b);
      if (b.turn > 20) throw new Error('it never burns');
    }
    const other = coming(b).find(([x, y]) => x !== c.x || y !== c.y)!;
    put(e, ...other);
    b.turn++;
    const s = shift(b);
    expect(s.burnt).toEqual([c.id]);
    expect(c.hp).toBe(0);
    expect(s.washed.map((w) => w.id)).toEqual(['edda']);
    expect(e.hp).toBeGreaterThan(0);
  });
  it('nobody strikes at a crate', () => {
    const b = field('s15'),
      c = b.units.find((u) => u.cls === 'crate')!,
      f = foes(b).find((u) => !u.boss)!;
    only(b, put(c, 8, 9), put(f, 8, 8));
    expect(think(b, f).act.kind).toBe('wait');
    expect(threat(b, f).size).toBeGreaterThan(0);
  });
});
