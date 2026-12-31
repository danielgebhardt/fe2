/** What four outside reviewers found on 2026-12-28, each as the rule behind it and not as the one case they had seen. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { due, NOTICES, notices } from '../../src/game/due.ts';
import { after as targets } from '../../src/rules/ai.ts';
import { begin, byId, cls, forecast, item, OUT, perfect, tally, turnLine, unitAt, verdict, whyLost, witnessed } from '../../src/rules/battle.ts';
import { rises } from '../../src/rules/feats.ts';
import { sightOf } from '../../src/rules/dark.ts';
import { meeting, pairs, tooLate } from '../../src/rules/names.ts';
import { shift } from '../../src/rules/ground.ts';
import { arrivals, hero, start, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { COUNT } from '../../src/rules/words.ts';
import { BATTLES, type Wave } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { fresh, homecoming, repair } from '../../src/game/save.ts';
import { recap } from '../../src/story/recap.ts';
import { WHOLE } from '../../src/story/route.ts';
import { SCENES } from '../../src/story/scenes.ts';
import { atHome, linesFor, onField } from '../../src/story/script.ts';
import { TRIALS } from './story/trials.ts';
import { LESSONS } from '../../src/ui/teach.ts';
import { party } from '../parties.ts';

const ALL = Object.keys(CAST),
  co = (ids = ALL): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  field = (id: string, ids = ALL): Battle => start(id, co(ids), null, 1),
  put = (u: Unit, x: number, y: number) => Object.assign(u, { x, y }),
  /** the lesson as it is written (there is no page here to show it on) */
  words = (id: string) => LESSONS[id]!.text.toString();

describe('what is told before the company moves', () => {
  it('is worked out from the battle, so that whoever closes the game in the middle of it hears the rest', () => {
    const come = new Set<string>();
    for (const id of [...Object.keys(BATTLES), ...TRIALS.map((d) => d.id)])
      for (const turn of [1, 2, 3]) {
        const b = field(id, BATTLES[id]!.guests ? [] : ALL);
        b.turn = turn;
        b.untold = notices(b);
        const l = due(b);
        for (const k of l) expect(LESSONS[k] ?? NOTICES[k.split(':')[0]!], `${id}: ${k}`).toBeTruthy();
        expect(new Set(l).size, id).toBe(l.length);
        // opened again from what is kept, exactly the same comes up
        expect(due(JSON.parse(JSON.stringify(b)) as Battle)).toEqual(l);
        l.forEach((k) => come.add(k));
      }
    // every lesson there is comes up: here, or where the fight, the map or a page asks for it by name
    const asked = ['src/game', 'src/ui']
      .flatMap((d) => readdirSync(d).map((f) => `${d}/${f}`))
      .filter((f) => !/\/(due|teach)\.ts$/.test(f))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    // (these go by what happens in the battle, and are looked for by hand)
    const later = ['hunter', 'orders', 'pays', 'stored', 'rising', 'scent'];
    for (const k of Object.keys(LESSONS)) expect(come.has(k) || later.includes(k) || asked.includes(`'${k}'`), k).toBe(true);
  });
  it('tells a notice until it has been read, and never again', () => {
    const g = party('c10', 'full'),
      b = start('c10', g.co, null, 1);
    b.untold = notices(b)!;
    expect(due(b)).toContain(b.untold![0]);
    delete b.untold;
    expect(due(b).some((k) => k.startsWith('aid') || k.startsWith('gave'))).toBe(false);
  });
});

describe('the marker of somebody who dives', () => {
  it('shows where they come up as things stand now, whoever stands on which of the places', () => {
    let moved = 0;
    for (let n = 0; n < 1 << 6; n++) {
      const b = field('s14'),
        g = byId(b, 'goose')!,
        spots = BATTLES.s14!.dives!.spots,
        ours = b.units.filter((u) => u.side === 'player');
      begin(b, 'player');
      b.turn = 2;
      const was = [g.x, g.y] as [number, number];
      for (const u of b.units) if (u !== g) put(u, 0, 0);
      spots.forEach(([x, y], i) => {
        if (n & (1 << i) && (x !== g.x || y !== g.y) && ours[i]) put(ours[i]!, x, y);
      });
      const to = rises(b),
        first = b.dive!;
      begin(b, 'player');
      expect([g.x, g.y]).toEqual(to ?? was);
      if (to && (to[0] !== first[0] || to[1] !== first[1])) {
        moved++;
        // and it is the nearest one that is free
        const far = ([x, y]: [number, number]) => Math.abs(x - first[0]) + Math.abs(y - first[1]);
        for (const s of spots) if (!unitAt(b, ...s) && (s[0] !== was[0] || s[1] !== was[1])) expect(far(s)).toBeGreaterThanOrEqual(far(to));
      }
    }
    expect(moved).toBeGreaterThan(10);
  });
});

describe('things in a fire', () => {
  const ready = () => {
    const b = field('s15');
    delete b.flags.more;
    return { b, crates: b.units.filter((u) => cls(u).thing), foes: b.units.filter((u) => u.side === 'enemy') };
  };
  it('are not saved by beating everybody: the battle, the count and the extra prize go by what is outside', () => {
    const { b, crates, foes } = ready();
    for (const f of foes) f.hp = 0;
    expect(verdict(b)).toBeUndefined();
    expect(tally(b)).toContain(`0 outside, ${crates.length} still inside`);
    for (const c of crates) c.carriedBy = OUT;
    expect(verdict(b)).toBe('won');
    expect(perfect(b)).toBe(true);
    crates[0]!.carriedBy = undefined;
    crates[0]!.hp = 0;
    expect([verdict(b), perfect(b)]).toEqual(['won', false]);
    expect(BATTLES.s15!.how).toContain('even if all the thieves are beaten');
  });
  it('never keep a battle going that nobody can finish', () => {
    const { b, crates, foes } = ready();
    for (const f of foes) f.hp = 0;
    for (const c of crates.slice(0, 4)) c.carriedBy = OUT;
    b.units = b.units.filter((u) => u.side !== 'player' || u.lead);
    byId(b, 'tamsin')!.stats.con = 1;
    expect([verdict(b), perfect(b)]).toEqual(['won', false]);
    crates[3]!.carriedBy = undefined;
    expect(verdict(b)).toBe('lost');
  });
  it('people who walk by themselves are as good as there once no foe is left, and the count says so', () => {
    for (const id of ['c8', 's7', 'c19']) {
      const b = field(id);
      delete b.flags.more;
      for (const f of b.units) if (f.side === 'enemy') f.hp = 0;
      expect(verdict(b), id).toBe('won');
      expect(tally(b)).toMatch(/, 0 on the way$/);
      // (where one of them can't be beaten it would be a promise nobody can keep: `tests/round2.test.ts`)
      const never = b.units.some((u) => u.side === 'enemy' && u.iron);
      if (!never) expect(BATTLES[id]!.how, id).toMatch(/no foe is left/);
      expect(never, id).toBe(id === 'c19');
    }
  });
});

describe('a floor on which nobody misses', () => {
  it('means it, however good somebody is at dodging', () => {
    const b = field('t9'),
      u = b.units.find((q) => q.side === 'player' && q.items.some((c) => item(c).range?.[0] === 1))!,
      v = b.units.find((q) => q.side === 'enemy' && q.items.some((c) => item(c).range?.[0] === 1))!,
      w = u.items.find((c) => item(c).range?.[0] === 1)!;
    b.units = [u, v];
    put(u, 8, 8);
    put(v, 8, 7);
    v.stats.spd = 60;
    u.stats.spd = 60;
    const plain = forecast({ ...b, rule: undefined }, u, w, v),
      sure = forecast(b, u, w, v);
    expect([plain.a.hit, plain.d.hit]).toEqual([0, 0]);
    expect([sure.a.hit, sure.d.hit]).toEqual([100, 100]);
  });
});

describe('what a lesson says about numbers and people', () => {
  it('how far somebody sees in the dark comes from the battle', () => {
    for (const d of Object.values(BATTLES)) {
      if (!d.dark || d.dark.fog) continue;
      const b = field(d.id);
      expect(words('dark')).toContain('sees(b)');
      expect(words('snuffs')).toContain('sees(b)');
      const u = b.units.find((q) => q.side === 'player' && !cls(q).steal)!,
        t = b.units.find((q) => q.side === 'player' && cls(q).steal);
      expect(COUNT[sightOf(b, u)]).toBe('four');
      if (t) expect(COUNT[sightOf(b, t)]).toBe('six');
    }
  });
  it('a leader who has come for one person strikes at nobody else, and the page before the battle says so', () => {
    for (const d of Object.values(BATTLES)) {
      if (!d.life || !Object.values(d.foes).some((f) => f.hunts && f.boss)) continue;
      const b = field(d.id);
      for (; !b.units.some((u) => u.hunts && u.boss) && b.turn < 12; b.turn++) arrivals(b, 'enemy');
      const boss = b.units.find((u) => u.hunts && u.boss)!,
        man = b.units.find((u) => u.hunts && !u.boss)!,
        t = byId(b, 'tamsin')!,
        life = byId(b, d.life)!;
      expect([d.id, !!boss, !!man, !!t, !!life]).toEqual([d.id, true, true, true, true]);
      expect(targets(b, boss, t)).toBe(false);
      expect(targets(b, boss, life)).toBe(true);
      expect(targets(b, man, t)).toBe(true);
      expect(d.how).toContain('Their leader strikes at nobody but');
      expect(words('life')).toContain('their leader strikes at nobody else');
    }
  });
});

describe('a goal of the kind meet that is lost before its time', () => {
  it('names whoever is out of reach, and nobody who could still have been found', () => {
    const must = BATTLES.c22!.goal.kind === 'meet' ? BATTLES.c22!.goal.must : [];
    for (const id of must) {
      const b = field('c22'),
        v = byId(b, id)!,
        others = must.filter((m) => m !== id).map((m) => byId(b, m)!.name);
      v.hp = 0;
      expect(verdict(b)).toBe('lost');
      const why = whyLost(b)!;
      expect(why).toContain(`${v.name} had to be among those who are found`);
      for (const o of others) expect(why).not.toContain(o);
      expect(why).not.toContain('Only');
      // the page before the battle says who has to be among them, and warns of being lost at once by whoever can fall, and by nobody whom nothing can hurt
      expect(BATTLES.c22!.lose).toContain(`${v.name}`);
      const atOnce = BATTLES.c22!.lose!.split('It is lost at once')[1]!;
      for (const u of [v, b.units.find((q) => q.seeks === id)]) if (u) expect(atOnce.includes(u.name), u.name).toBe(!u.iron);
    }
    expect(BATTLES.c22!.lose).toMatch(/at once when/);
    const b = field('c22');
    for (const p of pairs(b).filter((q) => !must.includes(q.of.id))) p.of.hp = 0;
    expect(whyLost(b)).toContain('can no longer be found');
  });
});

describe('a kept game', () => {
  it('forgets a level of promotion that nobody can have had, and a list of notices with nothing in it', () => {
    const g = party('c12', 'plain'),
      kept = (n: unknown) => {
        const q = structuredClone(g);
        q.next = undefined;
        q.battle = start('c12', q.co, null, 1);
        Object.assign(q.co.units[1]!, { trained: n });
        q.battle.untold = [];
        return repair(JSON.parse(JSON.stringify(q)), 1)!;
      };
    for (const n of [9, 21, 12.5, 'x', -1]) expect(kept(n).co.units[1]!.trained, String(n)).toBeUndefined();
    for (const n of [10, 14, 20]) expect(kept(n).co.units[1]!.trained).toBe(n);
    expect('untold' in kept(10).battle!).toBe(false);
  });
  it('knows of nobody as fallen who was only hurt', () => {
    let only = 0;
    for (const d of Object.values(BATTLES))
      for (const [id, q] of Object.entries(d.quotes ?? {})) {
        if (!q.hurts) continue;
        const b = field(d.id),
          u = byId(b, id);
        if (!u) continue;
        u.hp = 0;
        expect(witnessed(b), id).not.toContain(`fell:${id}`);
        only++;
      }
    expect(only).toBeGreaterThan(3);
  });
});

describe('what is told about a battle goes by how it went', () => {
  const g = (id: string, ...seen: string[]) => ({ ...fresh(1, false), done: WHOLE.slice(0, WHOLE.indexOf(id) + 1), seen });
  it('the story so far, also right after the battle, and in a game that has not kept it', () => {
    const said = (...seen: string[]) => recap(g('c20', ...seen))!;
    expect(said('saw:c20:struck:0')).toContain('one by one');
    for (const n of [1, 3, 5]) expect(said(`saw:c20:struck:${n}`)).toContain('whoever was left');
    expect(said('saw:c20:struck:6')).toContain('all six');
    expect(said()).not.toMatch(/one by one|whoever was left|all six/);
    const now = { ...g('c20'), next: { id: 'c20', part: 'after' as const, picked: null, saw: ['struck:6'] } };
    expect(recap(now)).toContain('all six');
    for (const id of WHOLE) expect(recap(g(id)) ?? '', id).not.toMatch(/\b(if|else|fi) ?(saw|$)/);
  });
  it('a scene about a corner says that somebody stands there only of whoever does', () => {
    for (const c of BATTLES.c26!.corners!) {
      expect(SCENES[c.scene]).not.toMatch(/\b(first|second|third|last) corner\b/);
      for (const id of c.who) {
        const read = (there: boolean) => {
          const b = field('c26'),
            u = byId(b, id) ?? (b.units.push({ ...hero(id), side: 'player' }), byId(b, id)!),
            t = byId(b, 'tamsin')!;
          for (const v of b.units) if (v.x === c.at[0] && v.y === c.at[1]) put(v, 0, 0);
          put(there ? u : t, ...c.at);
          put(there ? t : u, 8, 18);
          atHome(ALL, []);
          onField(b, ALL);
          return linesFor(SCENES[c.scene]!).join('\n');
        };
        const far = read(false);
        expect(far, id).not.toMatch(/sits down beside|right here|hold this for/);
        expect(read(true).length).toBeGreaterThan(40);
        if (SCENES[c.scene]!.includes(`at:${c.word}:${id}`)) expect(read(true)).not.toBe(far);
      }
    }
  });
  it('whoever is too badly hurt for the last battles is asked after', () => {
    const line = SCENES.c25c!.split('\n').find((l) => l.startsWith('if hurt:'))!;
    for (const h of Object.values(CAST)) if (h.plot && h.id !== BATTLES.c25!.held!.last) expect(line).toContain(`hurt:${h.id}`);
  });
});

describe('the ground and the waves', () => {
  it('lies before the first turn as it does in it, in every battle: nobody plans a way over what is gone when it begins', () => {
    let works = 0;
    for (const id of Object.keys(BATTLES)) {
      const b = field(id, BATTLES[id]!.guests ? [] : ALL),
        rows = [...b.rows];
      if (BATTLES[id]!.works?.itself) works++;
      expect(shift(b).tiles, id).toEqual([]);
      expect(b.rows, id).toEqual(rows);
    }
    expect(works).toBeGreaterThan(0);
  });
  it('a wave that waits for the one before it never comes by the number of the turn alone, however long that takes', () => {
    const waits = (w: Wave) => !!w.next || w.past !== undefined || !!w.read;
    let n = 0;
    for (const [id, d] of Object.entries(BATTLES)) {
      if (!d.waves?.some(waits)) continue;
      const b = field(id);
      // (nobody of theirs gets anywhere, and nobody has read anything)
      for (b.turn = 60; b.turn <= 130; b.turn++) {
        const come = arrivals(b, 'enemy').flatMap((a) => a.units),
          fixed = d.waves.some((w) => !waits(w) && w.turn === b.turn);
        if (!fixed && !d.rest) expect(come.length, `${id}, turn ${b.turn}`).toBe(0);
      }
      n++;
    }
    expect(n).toBeGreaterThan(2);
  });
});

describe('small promises of the last update', () => {
  it('the turn at the top never goes past the last one', () => {
    let n = 0;
    for (const id of Object.keys(BATTLES)) {
      const b = field(id, BATTLES[id]!.guests ? [] : ALL),
        g = b.goal;
      if (!('turns' in g) || !g.turns || g.kind === 'seize') continue;
      b.turn = g.turns + 1;
      expect(turnLine(b), id).toBe(`Turn ${g.turns} of ${g.turns}`);
      n++;
    }
    expect(n).toBeGreaterThan(2);
  });
  it('says that too many are out of reach, also when nobody who had to be there is', () => {
    const b = field('c22'),
      must = new Set(meeting(b)!.must.map((m) => m.of.id));
    for (const u of b.units) if (u.seeks && !must.has(u.id) && !must.has(u.seeks)) u.hp = 0;
    const m = meeting(b)!;
    expect(m.hopeless).toBe(true);
    expect(tooLate(m)).toContain('Too many of the others can no longer be found.');
    for (const q of m.must) expect(tooLate(m)).not.toContain(q.of.name);
  });
  it('a guest goes home with what they brought themselves, and with nothing that another guest had brought', () => {
    const g = fresh(1, false),
      b = start('c25', co(), null, 1);
    let n = 0;
    for (const u of b.units.filter((q) => q.guest && q.items.length)) {
      const own = u.items.length;
      u.items.push({ id: 'elixir', uses: 2, of: 'somebody' }, { id: 'tonic', uses: 1 });
      n++;
      const was = structuredClone(b);
      homecoming(g, was);
      expect(g.co.convoy.filter((c) => c.id === 'elixir' && c.uses === 2).length, u.id).toBe(1);
      expect(g.co.convoy.some((c) => c.uses === 1)).toBe(true);
      u.items.splice(own);
    }
    expect(n).toBeGreaterThan(0);
  });
  it('the last pages open where they were left, and from the first one if that can’t be read', () => {
    const at = (page: unknown) => repair(JSON.parse(JSON.stringify({ ...fresh(1, false), done: ['p0'], page })), 1)!.page;
    expect(at(7)).toBe(7);
    for (const q of [-1, 0, 2.5, 'x', null, {}]) expect(at(q), String(q)).toBeUndefined();
  });
});
