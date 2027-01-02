/** Foes who keep up with a company that is ahead of the story, and people who join late. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { think } from '../../src/rules/ai.ts';
import { byId, dist, foes, promote, reach, unkey } from '../../src/rules/battle.ts';
import { ahead, behind, best, harden, harder, might, MOST_AHEAD, rank, STEP, stern } from '../../src/rules/pace.ts';
import { HARD, PACE } from '../../src/story/pacing.ts';
import { CLASSES } from '../../src/rules/data.ts';
import { arrivals, few, foe, hero, joined, outlook, returning, start, stiffer, type Company } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { arrive, catchUp, fresh, homecoming, repair, reunited, welcome, type Game } from '../../src/game/save.ts';
import { advice } from '../../src/ui/advice.ts';
import { COUNT } from '../../src/rules/words.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { WHOLE } from '../../src/story/route.ts';
import { FLOORS } from './story/tower.ts';
import { CASES } from './cases.ts';
import { party } from '../parties.ts';

/** a company that is so many steps ahead of what the story expects at a battle */
function strong(id: string, steps: number, ids = Object.keys(CAST)): Company {
  const co: Company = { units: ids.map(returning), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false },
    want = (PACE[id]?.[0] ?? 100) + steps * STEP;
  for (const u of co.units) u.stats.skl += want - might(u); // (only the sum counts)
  return co;
}
const theirs = (us: Unit[]) => us.filter((u) => u.side === 'enemy');

describe('foes who keep up', () => {
  const late = [...WHOLE.slice(WHOLE.indexOf('c10')), ...FLOORS.slice(4).map((f) => f.id)];
  it('every battle from chapter 10 on says where the story expects a company, and later ones expect more', () => {
    for (const id of late) expect(!!PACE[id], id).toBe(!BATTLES[id]!.guests && BATTLES[id]!.rule !== 'mirror');
    for (const id of Object.keys(PACE)) expect(late, id).toContain(id);
    const chapters = late.filter((id) => id.startsWith('c')).map((id) => PACE[id]![0]);
    expect(chapters).toEqual([...chapters].sort((p, q) => p - q));
  });
  it('the companies from whole games that the browser check plays with are ahead, or it would never see a foe who has grown', () => {
    const ids = CASES.filter((c) => c.split(':')[1] === 'real').map((c) => c.split(':')[0]!);
    expect(ids.length).toBeGreaterThan(2);
    for (const id of ids) {
      const g = repair(JSON.parse(readFileSync(new URL(`real/${id}.json`, import.meta.url), 'utf8')), 1)!;
      expect(start(id, reunited(g, id), null, 1, undefined, g.lost).ahead, id).toBeGreaterThan(1);
    }
  });
  it('nothing changes for a company that is where the story expects it, one that is behind, or a made-up one, and less for one that has lost many', () => {
    for (const id of Object.keys(PACE)) {
      expect(start(id, strong(id, 0), null, 1).ahead, id).toBeUndefined();
      expect(start(id, strong(id, -5), null, 1).ahead, id).toBeUndefined();
      expect(ahead(id, strong(id, 4).units), id).toBeGreaterThan(0);
      expect(start(id, { ...strong(id, 4), even: true }, null, 1).ahead, id).toBeUndefined();
      const few = ['tamsin', 'edda', 'hob', 'emeric', 'rhosyn'],
        lost = Object.keys(CAST).filter((h) => !few.includes(h));
      expect(start(id, strong(id, 4, few), null, 1, undefined, lost).ahead ?? 0, id).toBeLessThan(ahead(id, strong(id, 4).units));
    }
  });
  it("all of them are better by the same steps, whenever and however they come, and so are people of nobody's side who may have to be protected, and guests, but nobody of the company", () => {
    let later = 0,
      keen = 0,
      stood = 0,
      friends = 0;
    for (const id of Object.keys(PACE)) {
      const co = strong(id, 4),
        a = start(id, co, null, 1),
        b = start(id, { ...co, even: true }, null, 1),
        n = a.ahead!,
        // (whoever can be won over from the other side is who they are; one who has to be protected gets it for this battle)
        people = new Set(
          Object.values(BATTLES[id]!.foes)
            .filter((f) => f.side !== 'ally')
            .map((f) => f.hero),
        );
      expect(n, id).toBe(Math.min(MOST_AHEAD, Math.round(4 * (PACE[id]![1] ?? 1))));
      const same = (p: Unit[], q: Unit[], when: string) => {
        const kind = (u: Unit) => u.id.replace(/\d+$/, ''); // (they are numbered as they come)
        expect(p.map(kind)).toEqual(q.map(kind));
        for (const [i, u] of p.entries()) {
          const v = structuredClone(q[i]!),
            own = (v.side === 'player' && !v.guest) || v.iron || people.has(v.id) || v.march;
          const like = own ? v : harden(v, n);
          if (!own && Object.values(BATTLES[id]!.foes).some((f) => f.id === v.id && f.tougher)) {
            for (const s of ['def', 'res'] as const) like.stats[s] += stern(n);
            stood++;
          }
          expect(u.stats, `${id} ${when} ${u.id}`).toEqual(like.stats);
          if (!own) expect(u.hp).toBe(u.stats.hp);
          if (!own) expect(u.stats.hp - q[i]!.stats.hp, `${id} ${u.id}`).toBe(2 * n);
          if (!own && u.side === 'ally') friends++;
        }
      };
      // those who only come because the company is ahead (`Def.keen`), one for each step
      const extra = a.units.filter((u) => !byId(b, u.id));
      expect(extra.length, id).toBe(Math.min(n, BATTLES[id]!.keen?.length ?? 0));
      keen += extra.length;
      same(
        a.units.filter((u) => !extra.includes(u)),
        b.units,
        'at the start',
      );
      // (whoever only comes later because of it has a test of their own below: one more in a wave gives all the others another number)
      const waves = BATTLES[id]!.waves;
      BATTLES[id]!.waves = waves?.map((w) => ({ ...w, keen: undefined }));
      for (const q of [a, b]) q.read = 1;
      for (let t = 1; t < 14; t++) {
        for (const q of [a, b]) q.turn = t;
        const come = (q: Battle) => arrivals(q, 'enemy').flatMap((w) => w.units);
        const [p, q] = [come(a), come(b)];
        later += theirs(p).length;
        same(p, q, `on turn ${t}`);
      }
      BATTLES[id]!.waves = waves;
    }
    expect(later).toBeGreaterThan(100);
    expect(friends).toBeGreaterThan(20);
    expect(stood).toBeGreaterThan(10);
    expect(keen).toBeGreaterThan(1);
  });
  it('are exactly as much better, and as many more, as the page before the battle says', () => {
    let seen = 0,
      more = 0,
      leaders = 0,
      second = 0;
    for (const id of late.filter((q) => PACE[q])) {
      const d = BATTLES[id]!,
        g = party(id, 'plain');
      g.co.even = undefined;
      for (const lift of [0, 6, 14, 40]) {
        const co = structuredClone(g.co);
        for (const u of co.units) u.stats.skl += lift;
        const n = stiffer(d, co, g.lost),
          b = start(id, co, null, 1, undefined, g.lost),
          plain = start(id, { ...co, even: true }, null, 1, undefined, g.lost),
          extra = b.units.filter((u) => u.side === 'enemy').length - plain.units.filter((u) => u.side === 'enemy').length,
          { net, lead } = outlook(d, co, g.lost),
          text = harder(net(), Math.min(n, d.keen?.length ?? 0), lead());
        if (!n) continue;
        expect(text.includes('more of them'), id).toBe(extra > 0);
        if (extra > 0) {
          expect(text, id).toContain(extra > 1 ? `are ${COUNT[extra]} more of them` : 'is one more of them');
          more++;
        }
        const [hp, skl, rest, on = 0] = text.match(/\d+/g)!.map(Number),
          tough = Object.values(d.foes).filter((f) => f.tougher);
        // (most leaders with a notch have more defense and resistance on top of it, and the page says how much, and of how many)
        expect(on, `${id}: ${text}`).toBe(tough.length ? Math.min(3, n) : 0);
        expect(/one of their leaders/i.test(text), id).toBe(tough.length === 1 && Object.values(d.foes).filter((f) => f.boss).length > 1);
        for (const u of plain.units.filter((q) => q.side === 'enemy' && !q.iron)) {
          const v = b.units.find((q) => q.id === u.id);
          if (!v || u.id.startsWith('double:') || u.march || Object.values(d.foes).some((f) => f.hero && f.hero === u.id)) continue; // (somebody who can be won over is who they are)
          const own = tough.some((f) => f.id === u.id) ? on : 0,
            more = (['hp', 'skl', 'pow', 'spd', 'def', 'res'] as const).map((s) => v.stats[s] - u.stats[s]);
          if (own) {
            leaders++;
            const notch = (v.notches?.length ?? 0) - (u.notches?.length ?? 0);
            expect(notch, `${id}: ${u.id}`).toBe(/one more notch/.test(text) ? 1 : 0);
            second += notch;
          }
          expect(more, `${id}: ${u.id}`).toEqual([hp, skl, rest, rest, rest! + own, rest! + own]);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(300);
    expect(leaders).toBeGreaterThan(20);
    expect(second).toBeGreaterThan(5);
    expect(more).toBeGreaterThan(0);
  });
  it('a company that is ahead and short of people as well reads what comes of both together: how many fewer come in all, and what a foe has more than usual on average, which is nothing if missing people count for more', () => {
    const how = { more: 0, fewer: 0, both: 0, weaker: 0, leaders: 0 };
    for (const id of late.filter((q) => PACE[q] && !BATTLES[q]!.rule)) {
      const d = BATTLES[id]!,
        begun = (n: number, even = false) => {
          const ids = [...new Set([...Object.values(d.start), ...Object.keys(CAST)])].filter((h) => CAST[h]).slice(0, n),
            gone = Object.keys(CAST).filter((h) => !ids.includes(h)),
            co = { ...strong(id, n % 2 ? 2 : 7, ids), even };
          return { co, gone, b: start(id, co, null, 1, undefined, gone) };
        },
        /** everybody of theirs who stands there at first and comes with a turn, whatever the field looks like by then */
        count = (b: Battle) =>
          theirs(b.units).length +
          (d.waves ?? [])
            .filter((w) => (w.side ?? 'enemy') === 'enemy')
            .reduce((s, w) => s + w.who.length + Math.max(0, (w.crowd?.length ?? 0) - 2 * (b.few ?? 0)) + Math.min(b.ahead ?? 0, w.keen?.length ?? 0), 0),
        usual = count(begun(99, true).b);
      for (let n = 99; n > 5; n = n > 20 ? 20 : n - 1) {
        const { co, gone, b } = begun(n),
          { up, short, more, net, lead } = outlook(d, co, gone),
          text = up ? harder(net(), more, lead()) : '';
        expect([b.ahead ?? 0, b.few ?? 0], `${id} ${n}`).toEqual([up, short]);
        // (`Def.post`, boats and people who step in go by other rules, but none of them is one of the crowd)
        expect(more, `${id} ${n}`).toBe(count(b) - usual);
        if (!up) continue;
        if (more > 0) how.more++;
        else expect(text, id).not.toContain('more of them');
        // (where a foe is no better than usual there is nothing to tell)
        if (more < 0 && text) {
          expect(text, `${id} ${n}`).toContain(`${COUNT[-more] ?? -more} fewer of them`);
          how.fewer++;
        }
        if (!short) continue;
        // (what is said of their leaders is right as well, where the other foes have less than usual)
        const tough = b.units.filter((u) => u.side === 'enemy' && !CAST[u.id] && Object.values(d.foes).some((f) => f.id === u.id && f.tougher)),
          whole = begun(99, true).b,
          said = (/(\d+) more strength/.exec(text)?.[1] ?? 0) as number,
          onTop = (/(\d+) more defense/.exec(text)?.[1] ?? 0) as number;
        if (tough.length) {
          const has =
            tough.reduce((q, u) => q + (u.stats.def + u.stats.res - byId(whole, u.id)!.stats.def - byId(whole, u.id)!.stats.res) / 2, 0) / tough.length;
          expect(Math.abs(Math.max(0, has) - Number(said) - Number(onTop)), `${id} ${n}: ${has}, ${text}`).toBeLessThan(1.6);
          if (Number(said) === 0 && Number(onTop)) how.leaders++;
        }
        const pairs = begun(99, true).b.units.flatMap((u) => {
            const v = b.units.find((q) => q.x === u.x && q.y === u.y && q.side === 'enemy' && q.cls === u.cls && !CAST[q.id]);
            return u.side === 'enemy' && !u.iron && v ? [[u, v] as const] : [];
          }),
          mean = (of: (u: Unit) => number) => pairs.reduce((s, [u, v]) => s + of(v) - of(u), 0) / Math.max(1, pairs.length),
          hp = Number(/(\d+) more health/.exec(text)?.[1] ?? 0);
        if (pairs.length < 5) continue;
        // (the page goes by every kind of foe in the battle, the field by those who stand there now)
        expect(
          Math.abs(
            Math.max(
              0,
              mean((u) => u.stats.hp),
            ) - hp,
          ),
          `${id} ${n}: ${text}`,
        ).toBeLessThanOrEqual(1.5);
        if (mean(might) < -1) {
          expect(text, `${id} ${n}`).not.toMatch(/more (health|strength)/);
          how.weaker++;
        }
        how.both++;
      }
    }
    expect(Math.min(...Object.values(how)), JSON.stringify(how)).toBeGreaterThan(2);
  }, 60000);
  it('whoever comes back in the middle of a battle fills no place at the beginning of it', () => {
    const d = Object.values(BATTLES).find((q) => q.returns && PACE[q.id])!,
      ids = [...new Set([...Object.values(d.start), ...Object.keys(CAST)])].filter((h) => !d.absent?.includes(h)).slice(0, d.slots!),
      gone = Object.keys(CAST).filter((h) => !ids.includes(h)),
      co = strong(d.id, 14, ids),
      there = outlook(d, co, gone),
      later = outlook(d, { ...co, back: ids.slice(-2) }, gone);
    expect(there.up).toBeGreaterThan(3);
    expect(later.up).toBeLessThanOrEqual(there.up - 2);
    const without = outlook(d, { ...co, units: co.units.filter((u) => !ids.slice(-2).includes(u.id)) }, gone);
    expect([later.up, later.short, later.more]).toEqual([without.up, without.short, without.more]);
    if (d.crowd) expect(later.short).toBe(there.short + 2);
  });
  it('the page before a battle, the look at the field, the battle and the players on paper count the same people, also where some are away and come back', () => {
    let apart = 0;
    for (const d of Object.values(BATTLES).filter((q) => q.returns && PACE[q.id])) {
      const g = party(d.id, 'plain');
      g.co.even = undefined;
      for (const [i, u] of g.co.units.entries()) u.stats.skl += PACE[d.id]![0] + (i % 2 ? 40 : 4) - might(u);
      expect(g.away.length).toBeGreaterThan(2);
      for (const u of g.away) u.stats.skl += 60;
      const both = reunited(g, d.id);
      expect(both.back?.length).toBe(g.away.length);
      expect(start(d.id, g.co, null, 1, undefined, g.lost).ahead ?? 0).toBe(outlook(d, both, g.lost).up);
      expect(outlook(d, g.co, g.lost)).toMatchObject({
        up: outlook(d, both, g.lost).up,
        short: outlook(d, both, g.lost).short,
        more: outlook(d, both, g.lost).more,
      });
      if (stiffer(d, both, g.lost) !== stiffer(d, { ...both, back: undefined }, g.lost)) apart++;
    }
    expect(apart).toBeGreaterThan(0);
  });
  it('those who only come for a strong company stand where the plan puts them, each on a tile of their own', () => {
    let n = 0;
    for (const id of Object.keys(PACE)) {
      const d = BATTLES[id]!,
        waves = (d.waves ?? []).filter((w) => w.keen);
      if (!d.keen && !waves.length) continue;
      const b = start(id, strong(id, 30), null, 1);
      expect(b.ahead, id).toBe(MOST_AHEAD);
      const there = (l: [string, number, number][]) => {
        for (const [k, x, y] of l) {
          const u = b.units.filter((q) => q.x === x && q.y === y && q.cls === d.foes[k]!.cls && q.side === 'enemy');
          expect(u.length, `${id} ${k} at ${x},${y}`).toBe(1);
          expect(u[0]!.stats.hp, `${id} ${k}`).toBeGreaterThan(foe(d.foes[k]!, x, y, k).stats.hp + 2 * MOST_AHEAD - 5);
          n++;
        }
      };
      there(d.keen ?? []);
      for (const w of waves) {
        b.units = b.units.filter((u) => u.lead); // (as if everybody else had moved on)
        Object.assign(b.units[0]!, { x: 0, y: 0 });
        b.read = w.read ? 4 : undefined;
        b.turn = w.turn + (b.read ?? 0);
        arrivals(b, 'enemy');
        there([...w.who, ...(w.crowd ?? []), ...w.keen!]);
      }
    }
    expect(n).toBeGreaterThan(30);
  });
  it('a kept battle goes on with the foes it began with', () => {
    const g = party('c17', 'plain');
    g.co.even = undefined;
    for (const u of g.co.units) u.stats.skl += PACE.c17![0] + 3 * STEP - might(u);
    g.battle = start('c17', g.co, null, 1);
    g.next = undefined;
    expect(g.battle.ahead).toBe(3);
    const opened = (q: Game) => repair(JSON.parse(JSON.stringify(q)), 1)!.battle!;
    expect(opened(g).ahead).toBe(3);
    expect(opened(g).units.map((u) => u.stats)).toEqual(g.battle.units.map((u) => u.stats));
    // one that was kept by a version that didn't know about it stays as it was
    delete g.battle.ahead;
    expect(opened(g).ahead).toBeUndefined();
  });
});

describe('how much the foes make of it', () => {
  it('stays between two fifths and one and a half: above that a battle gets harder with more levels', () => {
    for (const [id, [, share]] of Object.entries(PACE)) {
      expect(share ?? 1, id).toBeGreaterThanOrEqual(0.4);
      expect(share ?? 1, id).toBeLessThanOrEqual(1.5);
    }
  });
});

describe('a company that is short of people', () => {
  it('is let off late in the game only when more than one of ten places or more stays empty, and loses nothing by the fifth', () => {
    for (const id of ['c10', 's8', 'c15', 'c18', 'c23', 'c16', 'c20', 'c26']) {
      const d = BATTLES[id]!,
        all = [...new Set([...Object.values(d.start), ...Object.keys(CAST)])].slice(0, d.slots),
        short = (n: number) =>
          few(
            d,
            all.slice(0, all.length - n).map((h) => ({ id: h })),
            all.slice(all.length - n),
          );
      expect([0, 1, 2, 3, 4, 5, 6].map(short), id).toEqual(['c10', 's8', 'c15', 'c18', 'c23'].includes(id) ? [0, 1, 2, 3, 4, 5, 6] : [0, 0, 1, 2, 3, 5, 6]);
    }
  });
  it('never meets another army because one more has survived: at most one step more, and nothing at all once hardly anybody is left', () => {
    // the best eight stay the same down to the last eight; whoever is lost after that was one of them
    let moved = 0;
    for (const id of Object.keys(PACE)) {
      const d = BATTLES[id]!,
        ids = [...new Set([...Object.values(d.start), ...Object.keys(CAST)])].filter((h) => CAST[h]).slice(0, Math.max(d.slots! + 2, 10)),
        up = (n: number) =>
          start(
            id,
            strong(id, 6, ids.slice(0, n)),
            null,
            1,
            undefined,
            Object.keys(CAST).filter((h) => !ids.slice(0, n).includes(h)),
          ).ahead ?? 0,
        steps = Array.from({ length: ids.length }, (_, i) => up(ids.length - i));
      expect(steps[0], id).toBe(up(ids.length - 1)); // (more people than places are no help and no hindrance)
      expect(steps[0], id).toBeGreaterThan(1);
      for (let i = 1; i < steps.length; i++) {
        const less = steps[i - 1]! - steps[i]!;
        expect(less, `${id}: ${steps.join(' ')}`).toBeGreaterThanOrEqual(0);
        expect(less, `${id}: ${steps.join(' ')}`).toBeLessThanOrEqual(ids.length - i >= 8 ? 1 : 3);
        if (less) moved++;
      }
      expect(steps.at(-1), id).toBe(0);
    }
    expect(moved).toBeGreaterThan(80);
  }, 60000);
});

describe('people who join late', () => {
  const game = (n: number, lv: number): Game => {
    const g = fresh(1, true);
    g.co.units = Object.keys(CAST)
      .slice(0, n)
      .map((id) => ({ ...hero(id), level: lv }));
    return g;
  };
  it('are at most two levels behind the best eight, and never worse than they are by themselves', () => {
    for (const id of ['ambrose', 'percival', 'wren', 'garrick']) {
      const base = returning(id),
        g = game(9, 18);
      g.co.units = g.co.units.filter((u) => u.id !== id);
      const u = arrive(g, returning(id));
      expect(rank(u), id).toBe(Math.max(rank(base), Math.min(Math.floor(best(g.co.units)) - 2, rank(base) - base.level + 20)));
      expect(rank(u)).toBeGreaterThan(id === 'garrick' ? 0 : 14);
      for (const [k, n] of Object.entries(base.stats)) expect(u.stats[k as 'hp'], `${id} ${k}`).toBeGreaterThanOrEqual(n);
      expect(u.hp).toBe(u.stats.hp);
      expect(arrive(g, returning(id)).stats, 'the same whenever it is asked').toEqual(u.stats);
      expect(arrive(game(9, 1), returning(id)).stats).toEqual(base.stats);
    }
  });
  it('have practiced however they come: at the side of the company, after a battle, or in the middle of one', () => {
    const lone = (id: string) => {
      const g = game(12, 18);
      g.co.units = g.co.units.filter((u) => u.id !== id);
      return g;
    };
    for (const as of [hero, returning]) {
      const g = lone('ambrose'),
        want = Math.floor(best(g.co.units)) - 2;
      expect(rank(as('ambrose'))).toBeLessThan(want);
      expect(welcome(g, ['ambrose', 'edda'], as)).toEqual(['ambrose']);
      expect(rank(g.co.units.find((u) => u.id === 'ambrose')!)).toBe(want);
      expect(welcome({ ...lone('ambrose'), lost: ['ambrose'] }, ['ambrose'])).toEqual([]);
    }
    const g = lone('nadira'),
      b = start('c3', g.co, null, 1),
      n = b.units.find((u) => u.id === 'nadira')!,
      want = Math.floor(best(g.co.units)) - 2;
    expect(rank(n)).toBeLessThan(want);
    joined(n);
    homecoming(g, b);
    expect(rank(g.co.units.find((u) => u.id === 'nadira')!)).toBeGreaterThanOrEqual(want);
  });
  it('whoever gets to level 20 by practice has nothing left over toward the next one, and is well', () => {
    const g = game(9, 20);
    for (const u of g.co.units) Object.assign(u, { cls: CLASSES[u.cls]!.to?.[0] ?? u.cls, level: 18 });
    g.co.units = g.co.units.filter((u) => u.id !== 'wren');
    const w = Object.assign(returning('wren'), { exp: 60, hp: 1 });
    arrive(g, w);
    expect([w.level, w.exp, w.hp]).toEqual([20, 0, w.stats.hp]);
    // somebody who isn't there yet keeps what they had
    const k = game(9, 17);
    k.co.units = k.co.units.filter((u) => u.id !== 'wren');
    expect(arrive(k, Object.assign(returning('wren'), { exp: 60 })).exp).toBe(60);
  });
  it('have practiced just as much when the best eight have been promoted since, at whatever level that was', () => {
    // (Daniel promotes nobody before level 20: a new class begins at level 1, but what they have learned is still there)
    const eight = Object.keys(CAST).filter((id) => id !== 'ambrose' && !CAST[id]!.lead && CLASSES[hero(id).cls]!.to?.length);
    let seen = 0;
    for (const lv of [10, 14, 20]) {
      const g = game(0, 1);
      g.co.units = eight.slice(0, 8).map((id) => ({ ...hero(id), level: lv }));
      const come = (q: Game) => rank(arrive(structuredClone(q), returning('ambrose'))),
        home = (q: Game) => {
          const h = structuredClone(q),
            stay = { ...hero(eight[8]!), level: 3 };
          h.co.units.push(stay);
          catchUp(h, new Set(eight.slice(0, 8)), start('c1', h.co, null));
          return rank(stay);
        },
        was = [come(g), home(g)];
      for (const u of g.co.units) {
        const r = rank(u);
        promote(u, CLASSES[u.cls]!.to![0]!);
        expect(rank(u), `${u.id} at ${lv}`).toBe(Math.max(r, 11));
        // (and nobody gets ahead of the others by it: a new class counts as ten levels and what was learned in it)
        expect(rank({ ...u, level: 12 })).toBe(22);
        const now = [come(g), home(g)];
        for (const i of [0, 1]) expect(now[i], `${lv}: ${u.id} promoted`).toBeGreaterThanOrEqual(was[i]!);
        seen++;
      }
      // what is kept says it too, and a game from before it was written down counts ten
      g.co.units.unshift({ ...hero('tamsin'), level: 20 });
      expect(repair(JSON.parse(JSON.stringify(g)), 1)!.co.units.map(rank)).toEqual(g.co.units.map(rank));
      g.co.units.shift();
      for (const u of g.co.units) delete u.trained;
      expect(new Set(g.co.units.map(rank))).toEqual(new Set([11]));
    }
    expect(seen).toBe(24);
  });
  it('nobody is lifted by a handful of veterans', () => {
    const g = game(5, 20);
    expect(arrive(g, returning('ambrose')).stats).toEqual(returning('ambrose').stats);
    expect(best(g.co.units)).toBeGreaterThanOrEqual(20);
  });
});

describe('good advice before a hard battle', () => {
  it('names what is open, and only where it helps', () => {
    let seen = 0;
    for (const id of Object.keys(HARD)) {
      const g = party(id, 'plain');
      g.done = g.done.filter((d) => !d.startsWith('s'));
      expect(advice(g, BATTLES[id]!), 'a made-up company').toEqual([]);
      g.co.even = undefined;
      for (const u of g.co.units) u.stats.skl += HARD[id]! + 1 - might(u);
      expect(behind(id, g.co.units)).toBe(false);
      expect(advice(g, BATTLES[id]!)).toEqual([]);
      for (const u of g.co.units) u.stats.skl -= 3;
      const t = advice(g, BATTLES[id]!);
      expect(t.length, id).toBe(1);
      expect(t[0]).toContain('still open');
      g.co.units[1]!.level = 12;
      g.co.convoy.push({ id: 'crest', uses: 1 });
      expect(advice(g, BATTLES[id]!)[1]).toContain('also have a Knight');
      // (and that is said as well where nothing is left to be done on the side)
      g.done = WHOLE.filter((q) => q.startsWith('s') || WHOLE.indexOf(q) < WHOLE.indexOf(id));
      expect(advice(g, BATTLES[id]!)).toEqual([expect.stringContaining('You have a Knight')]);
      seen++;
    }
    expect(seen).toBe(5);
  });
});

describe('nobody makes it too easy, or stands still for ever', () => {
  it('whoever ends a chapter by falling stays among their own and doesn’t ride out alone at whoever comes near', () => {
    let n = 0;
    for (const id of WHOLE.filter((q) => !q.startsWith('s'))) {
      const d = BATTLES[id]!;
      if (d.goal.kind !== 'boss' && d.goal.kind !== 'save') continue;
      const g = party(id, 'plain'),
        b = start(id, g.co, null, 1, undefined, g.lost),
        t = byId(b, 'tamsin')!;
      for (const u of b.units.filter((q) => q.side === 'enemy' && (d.goal.kind === 'save' ? q.id === d.goal.id : q.boss))) {
        b.units = [u, t];
        for (const k of reach(b, u, { steps: 6 }).stop.keys()) {
          [t.x, t.y] = unkey(b, k);
          if (t.x === u.x && t.y === u.y) continue;
          n++;
          expect(think(b, u).path?.length ?? 0, `${id} ${u.name} at ${t.x},${t.y}`).toBeLessThan(2);
        }
      }
    }
    expect(n).toBeGreaterThan(60);
  });
  it('nobody can strike at the one behind the gate before it is open', () => {
    const b = start('c17', party('c17', 'plain').co, null, 1),
      boss = byId(b, 'garrick')!,
      u = byId(b, 'tamsin')!;
    b.units = b.units.filter((v) => !foes(u, v) || v === boss);
    for (const k of reach(b, u, { steps: 98 }).all.keys()) {
      const [x, y] = unkey(b, k);
      expect(dist(boss, { x, y }), `${x},${y}`).toBeGreaterThan(3);
    }
  });
  it.each(['halt', 'hold'] as const)('somebody who walks by themselves goes around a foe who stands on the bridge (%s)', (ai) => {
    const b = start('c19', party('c19', 'plain').co, null, 1),
      crane = b.units.find((u) => u.ai === 'halt')!,
      man = Object.assign(
        b.units.find((u) => u.side === 'ally' && u.to && CAST[u.id] === undefined)!,
        { ai: 'walk' },
      );
    for (const [x, y] of [
      [7, 16],
      [7, 15],
    ] as const) {
      Object.assign(crane, { x, y, ai });
      Object.assign(man, { x: 7, y: y === 16 ? 14 : 13, to: [7, 25] });
      b.units = [byId(b, 'tamsin')!, crane, man];
      Object.assign(b.units[0]!, { x: 8, y: 14 });
      const way: string[] = [];
      for (let t = 0; t < 14 && man.y < 18; t++) {
        const o = think(b, man);
        [man.x, man.y] = o.path?.at(-1) ?? [man.x, man.y];
        way.push(`${man.x},${man.y}`);
      }
      expect(man.y, way.join(' ')).toBeGreaterThan(16);
    }
  });
});
