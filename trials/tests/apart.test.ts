/** Two banks, two sworn friends, a piper, a company that parts and comes together again, a trail of blood, and a paper that passes from hand to hand. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SONGS } from '../src/audio/songs.ts';
import { homecoming, part, raise, repair, reunited, told, ways, type Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { begin, byId, canPlay, witnessed, cls, dist, perfect, pipe, RAGE, reach, terrain, verdict } from '../src/rules/battle.ts';
import { call, heir, marked, pull, scent, shift, snatch } from '../src/rules/ground.ts';
import { TERRAIN } from '../src/rules/data.ts';
import { arrivals, foe, hero, joined, start } from '../src/rules/setup.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
import { BATTLES, howOf } from '../src/story/battles.ts';
import { PLACES, WHOLE } from '../src/story/route.ts';

const upTo = (id: string) => trial(WHOLE.slice(0, WHOLE.indexOf(id))),
  open = (g: Game, id: string) => start(id, reunited(g, id), null, 7),
  ours = (b: Battle) => b.units.filter((u) => u.side === 'player' && u.hp > 0),
  place = (id: string) => PLACES.find((p) => p.battle === id)!;

it('every battle has a song that exists', () => {
  for (const [id, d] of Object.entries(BATTLES)) expect(SONGS[d.song], `${id}: ${d.song}`).toBeTruthy();
});

describe('a battle on two banks', () => {
  const d = BATTLES['c12']!;
  it('leaves out the first of those who could have been hurt, and only that one', () => {
    const g = upTo('c12');
    expect(ours(open(g, 'c12')).some((u) => u.id === d.absent![0])).toBe(false);
    g.co.units = g.co.units.filter((u) => u.id !== d.absent![0]);
    expect(ours(open(g, 'c12')).some((u) => u.id === d.absent![1])).toBe(false);
  });
  it('has as many people on one bank as on the other, a healer on each, and no way across', () => {
    const g = upTo('c12'),
      healers = g.co.units.filter((u) => cls(u).kinds.staff).slice(0, 2),
      who = [...g.co.units.filter((u) => !healers.includes(u) && u.id !== d.absent![0]).slice(0, 10), ...healers],
      b = start(
        'c12',
        g.co,
        who.map((u) => u.id),
        7,
      ),
      north = ours(b).filter((u) => u.y < d.split!),
      south = ours(b).filter((u) => u.y >= d.split!);
    expect(Math.abs(north.length - south.length)).toBeLessThanOrEqual(1);
    for (const bank of [north, south]) expect(bank.some((u) => cls(u).kinds.staff)).toBe(true);
  });
  it('a lever opens the gate on the other bank for good, and both open by themselves in the end', () => {
    const gates = (b: Battle) => b.rows.join('').split('G').length - 1,
      b = open(upTo('c12'), 'c12'),
      n = gates(b);
    expect(n).toBeGreaterThan(1);
    const [x, y] = Object.keys(d.works!.levers)[0]!.split(',').map(Number) as [number, number];
    pull(b, x, y);
    const left = gates(b);
    expect(left).toBeLessThan(n);
    expect(left).toBeGreaterThan(0);
    b.turn = d.works!.itself!.turn - 1;
    shift(b);
    expect(gates(b)).toBe(left);
    b.turn++;
    shift(b);
    expect(gates(b)).toBe(0);
  });
  it('the one who is left of the two grows stronger every turn, up to a limit, and not while both stand', () => {
    const b = open(upTo('c12'), 'c12'),
      [p, q] = d.twins!.map((id) => byId(b, id)!) as [Unit, Unit],
      pow = q.stats.pow;
    begin(b, 'enemy');
    expect(q.rage).toBeUndefined();
    p.hp = 0;
    for (let i = 0; i < RAGE.most + 3; i++) begin(b, 'enemy');
    expect(q.stats.pow).toBe(pow + RAGE.pow * RAGE.most);
  });
});

describe('a piper', () => {
  it('lets somebody beside them act again, but nobody who has yet to act, stands farther off or fights for the others', () => {
    const b = open(upTo('c12'), 'c12'),
      v = ours(b)[0]!,
      piper = { ...hero('jory'), x: 0, y: 0 };
    b.units.push(piper);
    [v.x, v.y] = [piper.x + 1, piper.y];
    expect(canPlay(piper, v)).toBe(false);
    v.done = true;
    expect(canPlay(piper, v)).toBe(true);
    expect(canPlay(v, piper)).toBe(false);
    v.x++;
    expect(canPlay(piper, v)).toBe(false);
    v.x--;
    expect(pipe(b, piper, v).exp).toBeGreaterThan(0);
    expect([v.done, v.spent, v.past]).toEqual([false, 0, undefined]);
  });
});

describe('a company that parts', () => {
  const parted = () => {
    const g = upTo('c12');
    g.co.units[0]!.items[0]!.uses = 3;
    const all = g.co.units.map((u) => u.id),
      gone = part(g, place('c12'));
    return { g, all, gone };
  };
  it('loses nobody and nothing: whoever goes is kept with what they carry, also when the game is closed', () => {
    const { g, all, gone } = parted();
    expect(gone.length).toBeGreaterThan(3);
    expect([...g.co.units, ...g.away].map((u) => u.id).sort()).toEqual([...all].sort());
    const h = repair(JSON.parse(JSON.stringify(g)), 1)!;
    expect(h.away).toEqual(JSON.parse(JSON.stringify(g.away)));
    expect(h.co.units.map((u) => u.id)).toEqual(g.co.units.map((u) => u.id));
  });
  it('an old game without anybody away opens, and nobody is ever in two places', () => {
    const { g } = parted(),
      old = JSON.parse(JSON.stringify(g)) as Partial<Game>;
    delete old.away;
    expect(repair(old, 1)!.away).toEqual([]);
    const twice = JSON.parse(JSON.stringify(g)) as Game;
    twice.co.units.push(structuredClone(twice.away[0]!));
    expect(repair(twice, 1)!.away.length).toBe(g.away.length - 1);
  });
  it('is not whole at the start of the next battle, but once they have come', () => {
    const { g, gone } = parted(),
      b = open(g, 'c13');
    for (const id of gone) expect(byId(b, id)).toBeUndefined();
    b.turn = BATTLES['c13']!.waves!.find((w) => w.side === 'player')!.turn!;
    arrivals(b, 'player', reunited(g, 'c13'));
    const back = gone.filter((id) => byId(b, id));
    expect(back.length).toBeGreaterThan(3);
    for (const id of back) expect(byId(b, id)!.items).toEqual(g.away.find((u) => u.id === id)!.items);
  });
  it('is whole after it, whether they came in time or not, and nobody counts as new', () => {
    for (const intime of [true, false]) {
      const { g, all } = parted(),
        b = open(g, 'c13');
      if (intime) {
        b.turn = BATTLES['c13']!.waves!.find((w) => w.side === 'player')!.turn!;
        arrivals(b, 'player', reunited(g, 'c13'));
      }
      const { came, fell } = homecoming(g, b);
      expect([came, fell, g.away]).toEqual([[], [], []]);
      expect(g.co.units.map((u) => u.id).sort()).toEqual([...all].sort());
    }
  });
  it('somebody who fell for good does not come back with them', () => {
    const { g, gone } = parted();
    g.away = g.away.filter((u) => u.id !== gone[0]);
    const b = open(g, 'c13');
    b.turn = BATTLES['c13']!.waves!.find((w) => w.side === 'player')!.turn!;
    arrivals(b, 'player', reunited(g, 'c13'));
    expect(byId(b, gone[0]!)).toBeUndefined();
  });
});

it('somebody is promoted by the story, once, and not if a crest did it before', () => {
  const g = upTo('c13'),
    p = place('c13'),
    u = g.co.units.find((v) => v.id === p.raises)!;
  expect(cls(u).tier).not.toBe(2);
  Object.assign(u, { level: 20, exp: 0, stored: 230 });
  expect(raise(g, p)).toBe(p.raises);
  expect(cls(u).tier).toBe(2);
  expect([u.level, u.exp, u.stored, u.hp]).toEqual([3, 30, undefined, u.stats.hp]);
  const kept = structuredClone(u);
  expect(raise(g, p)).toBeUndefined();
  expect(u).toEqual(kept);
});

describe('hounds', () => {
  const field = () => {
    const g = upTo('c13');
    part(g, place('c12'));
    return open(g, 'c13');
  };
  it('run through woods as if over grass, and not over water or walls', () => {
    const b = field(),
      dog = b.units.find((u) => u.cls === 'hound') ?? { ...structuredClone(ours(b)[0]!), id: 'dog', cls: 'hound', side: 'enemy' as const },
      r = reach(b, dog);
    for (const k of r.all.keys()) {
      const x = k % b.rows[0]!.length,
        y = Math.floor(k / b.rows[0]!.length);
      expect(terrain(b, x, y).cost.hound).toBeLessThan(99);
    }
  });
  it('and are as quick there as nobody else on foot', () => {
    const { F, f, '~': water } = TERRAIN as Record<string, (typeof TERRAIN)[string]>;
    for (const wood of [F, f]) if (wood && wood.cost.foot > 1 && wood.cost.foot < 99) expect(wood.cost.hound).toBeLessThan(wood.cost.foot);
    expect(water!.cost.hound).toBe(99);
  });
  it('go for the one who is hurt worst by share of health; a scratch leaves no trail', () => {
    const b = field(),
      [p, q] = ours(b) as [Unit, Unit];
    expect(scent(b)).toBeUndefined();
    p.hp = Math.ceil(p.stats.hp * 0.9);
    expect(scent(b)).toBeUndefined();
    p.hp = Math.floor(p.stats.hp * 0.7);
    q.hp = Math.floor(q.stats.hp * 0.4);
    expect(scent(b)).toBe(q);
    expect(marked(b)).toBe(q.id);
    q.hp = q.stats.hp;
    expect(marked(b)).toBe(p.id);
    begin(b, 'enemy');
    expect(b.mark).toBe(p.id);
  });
  it('have nobody to follow once their master has fallen', () => {
    const b = field();
    ours(b)[0]!.hp = 1;
    byId(b, BATTLES['c13']!.scent!)!.hp = 0;
    expect(scent(b)).toBeUndefined();
    begin(b, 'enemy');
    expect(marked(b)).toBeUndefined();
    expect(call(b)).toBeUndefined();
  });
});

describe('a paper that passes from hand to hand', () => {
  it('goes to whoever is farthest from the company, never to one who can be talked to, and moves every turn', () => {
    const b = open(upTo('s8'), 's8'),
      near = (u: Unit) => Math.min(...ours(b).map((v) => dist(u, v))),
      h = heir(b)!;
    expect(b.paper).toEqual({ by: 'orrin', got: [] });
    expect(BATTLES['s8']!.talks!.map((t) => t.b)).not.toContain(h.id);
    for (const u of b.units.filter((v) => v.side === 'enemy' && v.id !== 'orrin'))
      if (!BATTLES['s8']!.talks!.some((t) => t.b === u.id)) expect(near(u)).toBeLessThanOrEqual(near(h));
    begin(b, 'player');
    expect(b.paper!.by).toBe('orrin');
    b.turn = 2;
    begin(b, 'player');
    expect(b.paper!.by).toBe(h.id);
  });
  it('is won page by page from those who hold it, and nobody else has to fall', () => {
    const b = open(upTo('s8'), 's8'),
      n = b.goal.kind === 'paper' ? b.goal.pages : 0,
      other = b.units.find((u) => u.side === 'enemy' && u.id !== b.paper!.by)!;
    other.hp = 0;
    expect(snatch(b)).toBeUndefined();
    expect(b.paper!.got).toEqual([]);
    other.hp = 1;
    for (let i = 0; i < n; i++) {
      expect(verdict(b)).toBeUndefined();
      byId(b, b.paper!.by)!.hp = 0;
      snatch(b);
    }
    expect(b.paper!.got.length).toBe(n);
    expect(new Set(b.paper!.got).size).toBe(n);
    expect(verdict(b)).toBe('won');
    expect(perfect(b)).toBe(true);
  });
});

describe('nothing of an old turn is left', () => {
  const tired = (u: Unit) => Object.assign(u, { done: true, spent: 3, past: 'ride' as const });
  it('when somebody comes home from a battle, or from their own way', () => {
    const g = upTo('c12'),
      b = open(g, 'c12');
    ours(b).forEach(tired);
    homecoming(g, b);
    part(g, place('c12'));
    expect(g.away.length).toBeGreaterThan(0);
    for (const u of [...g.co.units, ...g.away]) expect([u.done, u.spent, u.past], u.id).toEqual([false, 0, undefined]);
  });
  it('also in a game that an older version kept', () => {
    const g = upTo('c13');
    g.away.forEach(tired);
    const old = repair(structuredClone(g), 0)!;
    for (const u of old.away) expect([u.done, u.spent, u.past], u.id).toEqual([false, 0, undefined]);
    g.away.forEach(tired);
    const b = open(g, 'c13');
    b.turn = 5;
    const back = arrivals(b, 'player', reunited(g, 'c13')).flatMap((a) => a.units);
    expect(back.length).toBeGreaterThan(0);
    for (const u of back) expect([u.done, u.spent, u.past], u.id).toEqual([false, 0, undefined]);
  });
});
it('a side battle about somebody waits while they have gone their own way', () => {
  const g = upTo('c13'),
    p = place('s4');
  g.done = g.done.filter((id) => id !== 's4');
  expect(g.away.some((u) => u.id === p.who)).toBe(true);
  expect(ways(g)).not.toContain(p);
  g.away = [];
  expect(ways(g)).toContain(p);
});

describe('whoever was a foe before and comes along', () => {
  const marks = (u: Unit) => [u.side, u.ai, u.sight, u.to, u.iron, u.mild, u.sworn, u.mov];
  it('keeps nothing of what they only had for that battle', () => {
    for (const d of Object.values(BATTLES))
      for (const f of Object.values(d.foes))
        if (f.hero && f.side !== 'ally') {
          const u = foe(f, 1, 1, 'x');
          joined(u);
          expect(marks(u), f.hero).toEqual(['player', ...Array(7).fill(undefined)]);
        }
  });
  it('is put right in a game that an older version kept, and keeps what they have learned to walk since', () => {
    const g = upTo('c11'),
      f = Object.values(BATTLES['s5']!.foes).find((q) => q.hero === 'wren')!,
      w = { ...foe(f, 1, 1, 'x'), side: 'player' as const, ai: undefined };
    w.mov = -1 + 2;
    g.co.units = [...g.co.units.filter((u) => u.id !== 'wren'), w];
    g.battle = open(g, 'c11');
    g.battle.units.push({ ...structuredClone(w), id: 'wren', x: 0, y: 0 });
    g.battle.units = g.battle.units.filter((u, i, l) => u.id !== 'wren' || i === l.length - 1);
    const out = repair(structuredClone(g), 0)!;
    for (const u of [out.co.units.find((q) => q.id === 'wren')!, byId(out.battle!, 'wren')!])
      expect(marks(u)).toEqual(['player', ...Array(6).fill(undefined), 2]);
  });
});
it('the save knows whom the company struck down before they could come along', () => {
  const b = start('c3', upTo('c3').co, null, 1);
  expect(witnessed(b)).toEqual([]);
  byId(b, 'nadira')!.hp = 0;
  expect(witnessed(b)).toContain('fell:nadira');
  const g = upTo('c3');
  expect(told(g)[0]).toContain('new:nadira');
  homecoming(g, b);
  g.co.units = g.co.units.filter((u) => u.id !== 'nadira');
  expect(told(g)[0]).not.toContain('new:nadira');
});

it('a game kept after side battle 5 by the version of 2026-12-26 heals the one who joined there, wherever they are written down', () => {
  const old = JSON.parse(readFileSync(new URL('kept/after-s5-in-c10.json', import.meta.url), 'utf8')) as Game,
    g = repair(structuredClone(old), 1)!;
  expect(old.co.units.find((u) => u.id === 'wren')!.iron).toBe(true);
  for (const units of [g.co.units, g.battle!.units, g.round!.units, g.before!.units]) {
    const w = units.find((u) => u.id === 'wren')!;
    expect([w.iron, w.to, w.mov]).toEqual([undefined, undefined, undefined]);
  }
});
it('a battle kept after they came back, by a version that did not write that down, still knows it', () => {
  const g = upTo('c13'),
    b = open(g, 'c13');
  b.turn = 5;
  arrivals(b, 'player', reunited(g, 'c13'));
  expect(witnessed(b)).toContain('back');
  g.battle = structuredClone(b);
  for (const u of g.battle.units) delete u.back;
  expect(witnessed(g.battle)).not.toContain('back');
  expect(witnessed(repair(structuredClone(g), 0)!.battle!).sort()).toEqual(witnessed(b).sort());
  // and nobody is back who hasn't come yet
  g.battle = open(g, 'c13');
  expect(witnessed(repair(structuredClone(g), 0)!.battle!)).not.toContain('back');
});
it('what a battle says about how fast somebody goes is so in a battle that an older version kept, too', () => {
  for (const d of Object.values(BATTLES))
    for (const [, id] of (d.how ?? '').matchAll(/\{steps:(\w+)\}/g)) {
      const b = open(upTo(d.id), d.id),
        u = byId(b, id!)!;
      expect(howOf(d, b)).toBe(howOf(d));
      expect(howOf(d)).not.toContain('{');
      u.mov = (u.mov ?? 0) - 1;
      expect(howOf(d, b)).not.toBe(howOf(d));
    }
  // a pace that is written out would be wrong as soon as it changes
  for (const d of Object.values(BATTLES)) expect(d.how ?? '', d.id).not.toMatch(/(two|three|four|five|six|seven|\d) tiles (at a time|a turn|each turn)/);
});
it('a battle kept before the stair of the tomb was moved has it where the goal is', () => {
  const g = upTo('c10');
  g.battle = open(g, 'c10');
  g.battle.rows = g.battle.rows.map((r, y) => (y === 7 ? '#~~#i##iiiii##iiiiu#' : r));
  const b = repair(structuredClone(g), 0)!.battle!;
  for (const [x, y] of (b.goal as { tiles: [number, number][] }).tiles) expect(b.rows[y]![x]).toBe('u');
  expect(b.rows[7]!.length).toBe(20);
});
it('whoever left the night before says nothing until they are back on the field', () => {
  const g = upTo('c13');
  g.next = { id: 'c13', part: 'before', picked: null };
  const away = g.away.map((u) => u.id);
  expect(told(g)[1]).toEqual(expect.arrayContaining(away));
  expect(told(g, true)[0]).toEqual(expect.arrayContaining(away));
  const b = open(g, 'c13');
  b.turn = 5;
  expect(witnessed(b)).not.toContain('back');
  arrivals(b, 'player', reunited(g, 'c13'));
  expect(witnessed(b)).toContain('back');
  homecoming(g, b);
  expect(g.co.units.every((u) => !u.back)).toBe(true);
});
it('comes home clean from the battle in which they were won over, also if they still had it all when it ended', () => {
  const g = upTo('s5'),
    b = start('s5', g.co, null, 3),
    w = byId(b, 'wren')!;
  w.side = 'player';
  expect([w.iron, w.mov]).toEqual([true, -1]);
  homecoming(g, b);
  const u = g.co.units.find((q) => q.id === 'wren')!;
  expect([u.iron, u.to, u.mov, u.ai]).toEqual([undefined, undefined, undefined, undefined]);
});
