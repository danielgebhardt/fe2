/** What the second round of outside reviews found on 2026-12-29, each as the rule behind it and not as the one case they had seen. */
import { describe, expect, it } from 'vitest';
import { brings, RULES, type Rule } from '../../src/rules/tower.ts';
import { menace, peril, think } from '../../src/rules/ai.ts';
import {
  aid,
  byId,
  canDrink,
  climbs,
  dist,
  fight,
  forecast,
  item,
  letter,
  rob,
  seen,
  suits,
  tally,
  toll,
  turnLine,
  unlock,
  verdict,
  whyLost,
} from '../../src/rules/battle.ts';
import { CLASSES, ITEMS } from '../../src/rules/data.ts';
import { rank } from '../../src/rules/pace.ts';
import { remedies, worry } from '../../src/rules/ready.ts';
import { carried, hero, spareThem, standing, start, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { catchUp, enter, home, homecoming, repair, settled, type Game } from '../../src/game/save.ts';
import { FATES } from '../../src/story/after.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { why } from '../../src/ui/pages.ts';
import { LESSONS } from '../../src/ui/teach.ts';
import { byBattle, PLACES } from '../../src/story/route.ts';
import { FLOORS } from './story/tower.ts';
import { PARTIES, party } from '../parties.ts';

const ALL = Object.keys(CAST),
  co = (ids = ALL): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  field = (id: string, ids = ALL): Battle => start(id, co(ids), null, 1),
  again = (g: Game) => repair(JSON.parse(JSON.stringify(g)), 1)!;

describe('the tower', () => {
  it('warns of a weapon that is nearly worn out as well: it comes back, but up there it can break', () => {
    for (const r of Object.keys(RULES) as Rule[]) {
      const u = hero('wystan');
      u.items = [{ id: 'javelin', uses: 1 }];
      expect(worry(u, r), r).toMatch(/1 use left.*break up there/);
      expect(
        remedies(u, [carried('javelin')], r).map((c) => c.id),
        r,
      ).toEqual(['javelin']);
      u.items = [{ id: 'javelin', uses: 20 }];
      expect(worry(u, r), r).toBeNull();
    }
  });
  it('lets no weapon heal where nobody may heal, neither in the forecast nor in the fight', () => {
    const drains = Object.values(ITEMS).filter((i) => i.drain);
    expect(drains.length).toBeGreaterThan(1);
    for (const i of drains) {
      const b = field('t2'),
        a = byId(b, 'ysmay') ?? b.units.find((u) => u.side === 'player' && !u.lead)!,
        d = b.units.find((u) => u.side === 'enemy')!;
      a.items = [carried(i.id)];
      a.stats.hp = 40;
      a.hp = 5;
      a.stats.skl = 60;
      a.stats.pow = 20;
      Object.assign(a, { x: d.x, y: d.y + 1 });
      d.stats.hp = d.hp = 60;
      for (const u of b.units) if (u !== a && u !== d) u.hp = 0;
      const one = (rule: Rule | undefined) => {
        const c = structuredClone(b);
        c.rule = rule;
        const [p, q] = [byId(c, a.id)!, byId(c, d.id)!];
        q.items = [];
        const t = toll(forecast(c, p, p.items[0]!, q), p, q).a;
        fight(c, p, p.items[0]!, q);
        return { t, hp: p.hp };
      };
      expect(one(undefined).hp, i.id).toBeGreaterThan(5);
      expect(one(undefined).t, i.id).toBeLessThan(0);
      expect(one('bare'), i.id).toEqual({ t: 0, hp: 5 });
    }
  });
});

describe('what a foe carries', () => {
  const thief = (bag: string[]) => {
    const b = field('c3'),
      u = b.units.find((q) => q.side === 'enemy' && !q.boss)!,
      by = byId(b, 'tamsin')!,
      [at, what] = Object.entries(BATTLES.c3!.chests!).find(([, id]) => id === 'elixir')!,
      [x, y] = at.split(',').map(Number) as [number, number];
    u.items = bag.map(carried);
    rob(b, u, x, y);
    expect(b.flags[`seen:${at}`]).toBe(true);
    u.hp = 1;
    u.stats.def = 0;
    u.stats.spd = 0;
    u.stats.lck = 0;
    by.stats.skl = 60;
    by.items = [carried('ironsword')];
    Object.assign(by, { x: u.x, y: u.y + 1 });
    b.convoy = [];
    return { b, u, what, f: fight(b, by, by.items[0]!, u), by };
  };
  it('goes to whoever strikes them down, all of it that was marked: what a thief took out of a chest as well as the key they came with', () => {
    const { f, by, what } = thief(['ironsword', '!doorkey']);
    expect(f.dead.length).toBe(1);
    expect(f.drops!.map((d) => d.item).sort()).toEqual(['doorkey', what].sort());
    expect(by.items.map((c) => c.id)).toEqual(expect.arrayContaining(['doorkey', what]));
  });
  it('a thief with full hands loses nothing of it either', () => {
    const { f, what } = thief(['ironsword', 'ironsword', 'vulnerary', 'vulnerary', 'antitoxin']);
    expect(f.drops!.map((d) => d.item)).toEqual([what]);
  });
});

describe('a battle that can no longer be won', () => {
  it('is over as soon as nobody is left who could talk to the one who runs, and says why', () => {
    let seen = 0;
    for (const d of Object.values(BATTLES).filter((q) => q.goal.kind === 'catch')) {
      const can = [...new Set((d.talks ?? []).filter((t) => t.b === (d.goal as { id: string }).id).map((t) => t.a))];
      expect(can.length, d.id).toBeGreaterThan(0);
      const b = field(d.id);
      expect(verdict(b), d.id).toBeUndefined();
      can.forEach((id, i) => {
        const u = byId(b, id);
        if (u) u.hp = 0;
        expect(verdict(b), `${d.id}: ${i + 1} of ${can.length} down`).toBe(i === can.length - 1 ? 'lost' : undefined);
      });
      if (can.some((id) => CAST[id]!.lead)) continue; // (then it is lost with the banner anyway)
      expect(whyLost(b), d.id).toMatch(/Nobody is left/);
      for (const id of can) expect(d.lose, d.id).toContain(CAST[id]!.name);
      seen++;
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('counts no turn after the last one, and says that the time is up', () => {
    let seen = 0;
    for (const id of Object.keys(BATTLES)) {
      const b = field(id, BATTLES[id]!.guests ? [] : ALL),
        n = 'turns' in b.goal ? b.goal.turns : undefined;
      if (!n) continue;
      b.turn = n;
      const last = turnLine(b);
      b.turn = n + 1;
      expect(turnLine(b), id).toBe(last);
      if (b.goal.kind !== 'seize') continue;
      expect(tally(b), id).toBe('Time is up');
      seen++;
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('whom the foes go for', () => {
  it('is somebody else where they could not even scratch the one who was named, and the lesson says so', () => {
    const d = Object.values(BATTLES).find((q) => q.names)!,
      b = field(d.id),
      foe = b.units.find((u) => u.side === 'enemy' && !u.boss && item(u.items[0]!).range![0] === 1 && !item(u.items[0]!).magic)!,
      [named, other] = b.units.filter((u) => u.side === 'player') as [Unit, Unit];
    for (const u of b.units) if (![foe, named, other].includes(u)) u.hp = 0;
    byId(b, d.names!.by)!.hp = 1; // (still reading)
    named.lead = true;
    b.mark = named.id;
    Object.assign(foe, { ai: 'charge', sight: undefined });
    const spot = [...b.rows.keys()]
      .flatMap((y) => [...b.rows[y]!].map((_, x) => [x, y] as const))
      .find(([x, y]) => b.rows[y]!.slice(x, x + 3).match(/^([.i])\1\1$/))!;
    Object.assign(named, { x: spot[0], y: spot[1] });
    Object.assign(foe, { x: spot[0] + 1, y: spot[1] });
    Object.assign(other, { x: spot[0] + 2, y: spot[1] });
    const target = () => (think(b, foe).act as { target?: string }).target;
    other.stats.def = 0;
    named.stats.def = 0;
    named.stats.hp = named.hp = other.stats.hp = other.hp = 50;
    expect(target()).toBe(named.id);
    named.stats.def = 90;
    expect(target()).toBe(other.id);
    for (const k of ['names', 'scent']) {
      const t = LESSONS[k]!.text.toString();
      expect(t, k).toMatch(/choose somebody else/);
      expect(t, k).not.toMatch(/[Ee]very foe/);
    }
  });
});

describe('a thing there is only one of', () => {
  const mine = Object.values(ITEMS).filter((i) => i.lasting && i.only && CAST[i.only]?.items.some((c) => c.id === i.id)),
    count = (g: Game, id: string) =>
      (g.battle
        ? [...g.battle.units, ...[...g.co.units, ...g.away].filter((u) => !g.battle!.units.some((v) => v.id === u.id))]
            .flatMap((u) => u.items)
            .concat(g.battle.convoy)
        : [...g.co.units, ...g.away].flatMap((u) => u.items).concat(g.co.convoy)
      ).filter((c) => c.id === id).length;
  it('is not made a second time when the game is opened, whoever carries it and wherever they are', () => {
    expect(mine.length).toBeGreaterThan(0);
    let home = 0,
      away = 0;
    for (const i of mine)
      for (const id of ['c10', 'c13', 'c20']) {
        const first = party(id, 'plain'),
          everybody = [...first.co.units, ...first.away].map((u) => u.id);
        for (const who of [...everybody, 'wagon'])
          for (const inBattle of [false, true]) {
            const g = structuredClone(first);
            for (const u of [...g.co.units, ...g.away]) u.items = u.items.filter((c) => c.id !== i.id);
            const u = [...g.co.units, ...g.away].find((q) => q.id === who);
            if (u && u.items.length > 4) u.items.pop();
            (u ? u.items : g.co.convoy).push(carried(i.id));
            g.next = undefined;
            if (inBattle) g.battle = start(id, g.co, null, 1, undefined, g.lost);
            if (inBattle && !g.battle!.units.some((q) => q.id === who)) home++;
            if (g.away.includes(u!)) away++;
            const now = again(g);
            expect(!!now.battle).toBe(inBattle);
            expect(count(now, i.id), `${i.id} with ${who} before ${id}${inBattle ? ', in the battle' : ''}`).toBe(1);
          }
      }
    expect(Math.min(home, away)).toBeGreaterThan(3);
  });
  it('and a second one that an older version made is gone', () => {
    for (const i of mine) {
      const g = party('c10', 'plain');
      g.next = undefined;
      g.co.convoy.push(carried(i.id));
      expect(count(g, i.id)).toBe(2);
      expect(count(again(g), i.id)).toBe(1);
      g.co.convoy = g.co.convoy.filter((c) => c.id !== i.id);
      const other = g.co.units.find((u) => u.id !== i.only)!;
      other.items = [carried(i.id)];
      const now = again(g);
      expect(count(now, i.id)).toBe(1);
      expect(now.co.units.find((u) => u.id === i.only)!.items.some((c) => c.id === i.id)).toBe(true);
    }
  });
});

describe('practice at home', () => {
  /** eight who fought, and one who waited for level 20 before being promoted and stayed at home */
  const after = (level: number, own = 1) => {
    const g = party('c20', 'plain'),
      others = g.co.units.filter((u) => CLASSES[u.cls]!.to || CLASSES[u.cls]!.tier === 2),
      late = others.pop()!;
    for (const u of [...others, late]) {
      if (CLASSES[u.cls]!.tier === 1) u.cls = CLASSES[u.cls]!.to![0]!;
      u.trained = 20;
      u.exp = 0;
      u.level = u === late ? own : level;
    }
    g.co.units = [...others.slice(0, 8), late];
    catchUp(g, new Set(others.map((u) => u.id)), start('c20', g.co, null, 1));
    return late;
  };
  it('never brings more than two levels at once to somebody whose level says less than they are worth, and one level more among the others changes at most as much', () => {
    let up = 0;
    for (let l = 1; l < 20; l++) {
      const u = after(l);
      expect(u.level - 1, `the others at ${l}`).toBeLessThanOrEqual(2);
      expect(Math.abs(u.level - after(l + 1).level)).toBeLessThanOrEqual(2);
      if (u.level > 1) up++;
    }
    expect(up).toBeGreaterThan(3);
  });
  it('still goes on from battle to battle until they are where the others are', () => {
    let l = 1;
    for (let n = 0; n < 9; n++) l = after(18, l).level;
    expect(l).toBeGreaterThanOrEqual(15);
    expect(rank({ ...hero('edda'), cls: 'ranger', level: l, trained: 20 })).toBeGreaterThanOrEqual(25);
  });
});

describe('whoever the game places', () => {
  it('stands where they could fall before they have moved only if nobody could change places with them and no free tile is safe', () => {
    let tight = 0,
      safe = 0,
      room = 0;
    for (const [id, kind] of Object.keys(BATTLES)
      .filter((q) => byBattle(q) && !BATTLES[q]!.guests)
      .flatMap((q) => [
        [q, 'plain'],
        [q, 'half'],
      ])) {
      const g = party(id!, kind!),
        b = start(id!, g.co, null, 1, undefined, g.lost),
        d = BATTLES[id!]!,
        // (none where they stand around somebody, see below)
        free = d.life ? [] : standing(b).filter(([x, y]) => !b.units.some((u) => u.x === x && u.y === y)),
        bank = (y: number) => d.split !== undefined && y < d.split,
        foes = b.units.filter((u) => u.side === 'enemy'),
        fixed = Object.values(d.start),
        who = b.units.filter((u) => u.side === 'player' && !fixed.includes(u.id) && !u.guest),
        /** everybody the game has placed: what is wrong with where they stand, as the foes would really come */
        all = () => {
          const reach = foes.map((u) => menace(b, u));
          return who.map((u) => peril(b, reach, u).n - u.hp).reduce((n, q) => n + (q < 0 ? 0 : 20 + q), 0);
        },
        reach = foes.map((u) => menace(b, u)),
        now = all();
      for (const u of who) {
        if (peril(b, reach, u).n < u.hp) {
          safe++;
          continue;
        }
        tight++;
        const { x, y } = u;
        for (const v of who.filter((q) => q !== u && bank(q.y) === bank(y))) {
          [u.x, u.y, v.x, v.y] = [v.x, v.y, x, y];
          expect(all(), `${id} ${kind}: ${u.id} and ${v.id}`).toBeGreaterThanOrEqual(now);
          [v.x, v.y, u.x, u.y] = [u.x, u.y, x, y];
        }
        for (const p of free.filter((q) => bank(q[1]) === bank(y))) {
          [u.x, u.y] = p;
          expect(all(), `${id} ${kind}: ${u.id} at ${p}`).toBeGreaterThanOrEqual(now);
          [u.x, u.y] = [x, y];
          room++;
        }
      }
    }
    expect(tight).toBeLessThan(safe / 9);
    expect(room).toBeGreaterThan(0);
  });
  it('changes places before anybody leaves a gap in front, and never ends up in more danger than before', () => {
    let swapped = 0,
      seed = 7;
    const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const id of Object.keys(BATTLES).filter((q) => byBattle(q) && !BATTLES[q]!.guests && BATTLES[q]!.split === undefined))
      for (const kind of ['plain', 'half', 'others', 'high', 'full']) {
        const g = party(id, kind),
          b = start(id, g.co, null, 1, undefined, g.lost),
          fixed = Object.values(BATTLES[id]!.start),
          mine = (q: Battle) => q.units.filter((u) => u.side === 'player' && !fixed.includes(u.id) && !u.guest),
          free = standing(b).filter(([x, y]) => !b.units.some((u) => u.x === x && u.y === y)),
          wrong = (q: Battle) => {
            const reach = q.units.filter((u) => u.side === 'enemy').map((u) => menace(q, u));
            return mine(q)
              .map((u) => peril(q, reach, u).n - u.hp)
              .reduce((n, m) => n + (m < 0 ? 0 : 20 + m), 0);
          };
        // (anyhow at first, or there would be nothing to put right)
        const spots = mine(b).map((u) => [u.x, u.y] as const);
        for (const u of mine(b)) [u.x, u.y] = spots.splice(Math.floor(luck() * spots.length), 1)[0]!;
        const before = wrong(b),
          some = structuredClone(b),
          any = structuredClone(b),
          onFree = () => mine(any).filter((u) => free.some(([x, y]) => u.x === x && u.y === y)).length;
        spareThem(some, mine(some), []);
        spareThem(any, mine(any), free);
        expect(wrong(some), `${id} ${kind}`).toBeLessThanOrEqual(before);
        expect(wrong(any), `${id} ${kind}, with free tiles`).toBeLessThanOrEqual(wrong(some));
        if (!wrong(some)) expect(onFree(), `${id} ${kind}: nobody has to leave a gap`).toBe(0);
        if (before && !wrong(some)) swapped++;
      }
    expect(swapped).toBeGreaterThan(5);
  }, 60000);
  it('leaves no gap around somebody who must not fall: the tiles that stay free are always the last ones', () => {
    let gaps = 0;
    for (const id of Object.keys(BATTLES).filter((q) => BATTLES[q]!.life))
      for (const kind of Object.keys(PARTIES)) {
        const g = party(id, kind),
          b = start(id, g.co, null, 1, undefined, g.lost),
          taken = standing(b).map(([x, y]) => b.units.some((u) => u.x === x && u.y === y));
        expect(taken, `${id} ${kind}`).toEqual([...taken].sort((p, q) => Number(q) - Number(p)));
        gaps += taken.filter((t) => !t).length;
      }
    expect(gaps).toBeGreaterThan(0);
  });
  it('stays on the bank they were dealt to', () => {
    for (const id of Object.keys(BATTLES).filter((q) => BATTLES[q]!.split !== undefined))
      for (const kind of Object.keys(PARTIES))
        for (const seed of [1, 2, 3, 4]) {
          const g = party(id, kind),
            b = start(id, g.co, null, seed, undefined, g.lost),
            who = b.units.filter((u) => u.side === 'player' && !u.guest),
            north = (l: Unit[]) => l.filter((u) => u.y < BATTLES[id]!.split!).length,
            heal = who.filter((u) => CLASSES[u.cls]!.kinds.staff);
          expect(Math.abs(who.length - 2 * north(who)), `${id} ${kind}: as many on both`).toBeLessThanOrEqual(2);
          if (heal.length > 1) expect([0, heal.length], `${id} ${kind}: somebody who heals on both`).not.toContain(north(heal));
        }
  });
  it('is placed by what the foes will really do: nobody strikes who was thought to be too far away, and nobody strikes harder', () => {
    let strikes = 0,
      far = 0;
    for (const id of Object.keys(BATTLES))
      for (const kind of ['plain', 'high', 'others']) {
        const g = party(id, kind),
          b = start(id, g.co, null, 1, undefined, g.lost);
        for (const u of b.units.filter((q) => q.side === 'enemy')) {
          const o = think(b, u);
          if (o.act.kind !== 'attack') continue;
          const v = byId(b, o.act.target)!;
          if (v.side !== 'player') continue;
          const [x, y] = o.path[o.path.length - 1]!,
            a = forecast(b, u, o.act.weapon, v, x, y).a,
            p = peril(b, [menace(b, u)], v);
          expect(p.by, `${id} ${kind}: ${u.id} strikes at ${v.id}`).toBe(1);
          expect(p.n, `${id} ${kind}: ${u.id} strikes at ${v.id}`).toBeGreaterThanOrEqual(a.hit > 0 ? a.dmg * a.times : 0);
          strikes++;
          if (u.ai === 'wait' && dist(u, v) > (u.sight ?? 0)) far++;
        }
      }
    expect(strikes).toBeGreaterThan(200);
    // (the ones that were left out: they strike as far as they can reach, however far they look)
    expect(far).toBeGreaterThan(20);
  });
  it('gets no help from themselves when the game asks how they would fare on another tile', () => {
    const b = field('c5'),
      lead = b.units.find((u) => u.lead)!;
    expect(aid(b, { ...lead })).toEqual(aid(b, lead));
  });
});

it('nothing is sold or given away that cures what nobody in the game can do', () => {
  const poison = Object.values(ITEMS).some((i) => i.poison),
    cures = Object.values(ITEMS).filter((i) => i.use === 'cure' || i.staff === 'cure'),
    given = [
      ...PLACES.flatMap((p) => [...(p.goods ?? []), ...(p.rare ?? []), p.special]),
      ...Object.values(BATTLES).flatMap((d) => [
        ...Object.values(d.houses ?? {}).map((h) => h.item),
        ...Object.values(d.villages ?? {}).map((h) => h.item),
        ...Object.values(d.chests ?? {}),
        d.prize?.item,
        d.prize?.also,
        d.extra?.item,
        ...(d.gives ?? []).map((q) => q[1]),
        ...Object.values(d.foes).flatMap((f) => f.items.map((i) => (typeof i === 'string' ? i : i[0]))),
      ]),
    ];
  expect(cures.length).toBeGreaterThan(1);
  if (!poison) for (const i of cures) expect(given, i.id).not.toContain(i.id);
});
it('the notices of a battle are kept, however many there are', () => {
  const g = party('c10', 'full');
  g.next = undefined;
  g.battle = start('c10', g.co, null, 1, undefined, g.lost);
  g.battle.untold = ['gave:3', 'gave:12'];
  expect(again(g).battle!.untold).toEqual(['gave:3', 'gave:12']);
});
it('no title on the last pages counts people, since some of them may have fallen', () => {
  for (const [id, f] of Object.entries(FATES))
    expect(f.as, id).not.toMatch(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b(?! thousand)/);
});

describe('catching up', () => {
  /** eight who fought, promoted at level 20 and `level` in their new class, and one more who has just been promoted */
  const with8 = (level: number, at = 20) => {
    const g = party('c20', 'plain');
    g.co.units = [...new Set(['tamsin', ...g.co.units.map((u) => u.id)])].slice(0, 9).map(hero);
    for (const u of g.co.units) Object.assign(u, { cls: 'ranger', level, trained: 20 });
    const late = g.co.units[8]!;
    Object.assign(late, { level: 1, trained: at });
    return { g, late, others: new Set(g.co.units.slice(0, 8).map((u) => u.id)) };
  };
  it('goes on step by step for whoever waited for level 20, at home and in the battle alike', () => {
    for (const along of [false, true]) {
      const { g, late, others } = with8(1);
      let most = 0,
        still = 0;
      for (let l = 1; l <= 20; l++) {
        for (const u of g.co.units.slice(0, 8)) u.level = l;
        const was = late.level,
          told = catchUp(g, new Set([...others, ...(along ? [late.id] : [])]), { seed: l } as Battle);
        most = Math.max(most, late.level - was);
        still = late.level === was ? still + 1 : 0;
        expect(told).toEqual(late.level > was ? [[late.id, late.level]] : []);
        // (the first two levels of the others are the two that anybody may be behind)
        if (l > 3) expect(still, `at ${l}`).toBe(0);
        expect(late.level, `at ${l}, ${along ? 'taken along' : 'at home'}`).toBeGreaterThanOrEqual(Math.min(l - 2, 18));
      }
      expect(most).toBeLessThanOrEqual(2);
    }
  });
  it('takes whoever has not been promoted yet to level 20, wherever the others have been promoted', () => {
    for (const along of [false, true])
      for (const at of [10, 14, 20]) {
        const { g, late, others } = with8(1, at);
        Object.assign(late, { cls: hero(late.id).cls, level: at - 2, trained: undefined });
        expect(CLASSES[late.cls]!.tier).toBe(1);
        for (const u of g.co.units.slice(0, 8)) u.trained = at;
        let still = 0;
        for (let l = 1; l <= 20; l++) {
          for (const u of g.co.units.slice(0, 8)) u.level = l;
          const was = late.level;
          catchUp(g, new Set([...others, ...(along ? [late.id] : [])]), { seed: l } as Battle);
          still = late.level === was && was < 20 ? still + 1 : 0;
          // (promoted at 14, the others themselves stand for less until their new class has caught up)
          expect(still, `the others promoted at ${at}, now at ${l}`).toBeLessThanOrEqual(at === 14 ? 4 : 1);
          // never more than the rule asks for, and the last two levels as soon as the others have learned enough for them
          const far = Math.max(at, 10 + l) - 2;
          const due = Math.min(20, far < 18 ? far : at + l - 2);
          expect([due, Math.min(due, was + 2)]).toContain(late.level);
        }
      }
  });
  it('gives nobody more than two levels after one battle, however far behind they are', () => {
    for (const tier of [1, 2])
      for (const at of [10, 20])
        for (const l of [1, 6, 12, 18]) {
          const { g, late, others } = with8(l, at);
          for (const u of g.co.units.slice(0, 8)) u.trained = at;
          if (tier === 1) Object.assign(late, { cls: hero(late.id).cls, level: 1, trained: undefined });
          for (let n = 0; n < 12; n++) {
            const was = late.level;
            catchUp(g, others, { seed: n } as Battle);
            expect(late.level - was, `class ${tier}, the others at ${l} after ${at}`).toBeLessThanOrEqual(2);
          }
        }
  });
  it('is told after every battle, also on a floor of the tower that is fought again', () => {
    /** one far behind the others, who are all in the battle */
    const setup = (id: string) => {
      const g = party(id, 'plain'),
        b = start(id, g.co, null, 1, undefined, g.lost),
        home = g.co.units.find((u) => !b.units.some((v) => v.id === u.id)) ?? g.co.units.find((u) => !u.lead)!;
      for (const l of [g.co.units, b.units.filter((u) => u.side === 'player' && !u.guest)]) for (const u of l) if (u.id !== home.id) u.level = 20;
      for (const l of [g.co.units, b.units]) for (const u of l) if (u.id === home.id) Object.assign(u, { cls: hero(u.id).cls, level: 3, trained: undefined });
      return { g, b, id: home.id };
    };
    for (const id of ['c15', 's6', 't3']) {
      const { g, b, id: who } = setup(id);
      home(g, b);
      expect(again(g).next!.practiced, id).toContainEqual([who, 5]);
      settled(g, id);
      expect(again(g).news!.practiced, id).toContainEqual([who, 5]);
      expect(g.news!.again, id).toBeUndefined();
    }
    const { g, b, id: who } = setup('t3');
    g.done.push('t3');
    home(g, b);
    expect(g.next).toBeUndefined();
    expect(again(g).news).toEqual({ id: 't3', again: true, practiced: expect.arrayContaining([[who, 5]]) });
    // and nothing is said if nobody has
    const n = setup('t3');
    n.g.done.push('t3');
    for (const l of [n.g.co.units, n.b.units]) for (const u of l) if (u.id === n.id) u.level = 20;
    home(n.g, n.b);
    expect(n.g.news).toBeUndefined();
  });
  it('says nothing of a level that a promotion has just ended', () => {
    let raised = 0;
    for (const p of PLACES.filter((q) => q.raises)) {
      const g = party(p.battle!, 'plain'),
        u = g.co.units.find((q) => p.raises!.includes(q.id))!;
      Object.assign(u, { cls: hero(u.id).cls, level: 12, trained: undefined });
      g.next = {
        id: p.battle!,
        part: 'after',
        picked: null,
        practiced: [
          [u.id, 12],
          ['edda', 9],
        ],
      };
      settled(g, p.battle!);
      expect(g.news!.raised).toEqual([u.id]);
      // (everybody else with the level they have by then)
      expect(g.news!.practiced).toEqual([['edda', g.co.units.find((q) => q.id === 'edda')!.level]]);
      raised++;
    }
    expect(raised).toBeGreaterThan(0);
  });
  it('never takes anybody past those who fight', () => {
    for (const at of [10, 14, 20])
      for (const l of [1, 5, 9, 12, 16]) {
        const { g, late, others } = with8(l, at);
        for (let n = 0; n < 30; n++) catchUp(g, others, { seed: n } as Battle);
        expect(late.level + (late.trained ?? 10), `promoted at ${at}, the others at ${l}`).toBeLessThanOrEqual(Math.max(at + 1, 20 + l - 2));
      }
  });
  it('is kept until it has been told', () => {
    const g = party('c20', 'plain');
    const { level } = g.co.units.find((u) => u.id === 'edda')!;
    g.next = { id: 'c20', part: 'after', picked: null, practiced: [['edda', level]] };
    expect(again(g).next!.practiced).toEqual([['edda', level]]);
    for (const bad of [7, {}, [3], [['nobody', 3]], [['edda', 'x']]]) {
      Object.assign(g.next, { practiced: bad });
      expect(again(g).next!.practiced, JSON.stringify(bad)).toBeUndefined();
    }
  });
});

describe('a chest in the tower', () => {
  const floors = FLOORS.filter((d) => d.chests),
    elixirs = (g: Game, id: string) => [...g.co.convoy, ...g.co.units.flatMap((u) => u.items)].filter((c) => c.id === id).length;
  it('there is one', () => expect(floors.length).toBeGreaterThan(0));
  for (const d of floors)
    for (const [at, id] of Object.entries(d.chests!))
      it(`${d.id}: what is in it comes home, whoever opens it, and only once`, () => {
        const [x, y] = at.split(',').map(Number) as [number, number];
        for (const full of [false, true]) {
          const g = party(d.id, full ? 'full' : 'plain'),
            had = elixirs(g, id),
            b = start(d.id, g.co, null, 1, undefined, g.lost),
            u = b.units.find((q) => q.side === 'player')!;
          expect(unlock(b, u, x, y)).toEqual({ got: id, sent: id });
          expect(letter(b, x, y)).toBe('x');
          homecoming(g, b);
          expect(elixirs(g, id)).toBe(had + 1);
        }
        const g = party(d.id, 'plain'),
          first = enter(g, d.id, null, 1);
        expect(letter(first, x, y)).toBe('X');
        // won without a look into it: it is still there, however often that happens
        for (let n = 0; n < 2; n++) {
          home(g, enter(g, d.id, null, 1));
          if (g.next) settled(g, d.id);
          expect(g.done).toContain(d.id);
          expect(letter(enter(again(g), d.id, null, 1), x, y)).toBe('X');
        }
        const next = enter(g, d.id, null, 1),
          had = elixirs(g, id);
        unlock(
          next,
          next.units.find((q) => q.side === 'player')!,
          x,
          y,
        );
        home(g, next);
        expect(elixirs(g, id)).toBe(had + 1);
        const b = enter(again(g), d.id, null, 1);
        expect(letter(b, x, y)).toBe('x');
        expect([...seen(b)]).toContain(at);
      });
  it('can be opened with what its card names', () => {
    for (const d of floors) {
      const u = hero('finch');
      u.items = ['slimsword', 'lockpick', 'chestkey'].map((id) => ({ id, uses: 9 }));
      const ids = brings(d.rule!, u).map((c) => c.id);
      expect(ids).toContain('lockpick');
      expect(ids).toContain('chestkey');
    }
  });
});

it('no goal speaks of beating every foe where one of them can never be beaten', () => {
  let iron = 0;
  for (const [id, d] of Object.entries(BATTLES)) {
    if (!Object.entries(d.foes).some(([k, f]) => f.iron && (f.side ?? 'enemy') === 'enemy' && d.marks.join('').includes(k))) continue;
    iron++;
    expect(d.how, id).not.toMatch(/no foe is left|all (the )?foes are|every foe (is|has)/i);
  }
  expect(iron).toBeGreaterThan(0);
});

it('a crest is refused for the true reason, and only where it can never help it is marked as of no use', () => {
  const crest = carried('crest'),
    seen = new Set<string>();
  for (const c of Object.values(CLASSES))
    for (const lead of [undefined, true] as const)
      for (const level of [1, 9, 10, 20]) {
        const u = { ...hero('jory'), cls: c.id, level, lead },
          ok = canDrink(u, item(crest)),
          said = why(u, crest),
          at = `${c.id} ${level} ${lead}: ${said}`;
        expect(ok, at).toBe(c.tier === 1 && !!c.to?.length && level >= 10 && !lead);
        if (ok) continue;
        // (it asks for a level only if that level would really do it)
        expect(/has to reach level/.test(said), at).toBe(canDrink({ ...u, level: 20 }, item(crest)));
        expect(/promoted already/.test(said), at).toBe(c.tier === 2);
        expect(suits(u, item(crest)), at).toBe(/has to reach level/.test(said));
        seen.add(climbs(u));
      }
  expect([...seen].sort()).toEqual(['done', 'lead', 'level', 'never']);
  // whoever reads about it beforehand hears it, too
  for (const p of Object.values(CAST)) if (climbs({ ...hero(p.id), lead: undefined }) === 'never') expect(CLASSES[p.cls]!.text, p.id).toMatch(/never promoted/);
});
