/** Guards who watch, somebody who runs, names that are read out, and barricades that are carried about. */
import { describe, expect, it } from 'vitest';
import { think } from '../../src/rules/ai.ts';
import { begin, byId, key, perfect, verdict, views } from '../../src/rules/battle.ts';
import { bars, call, carryBar, marked, smash } from '../../src/rules/ground.ts';
import { hero, joined, start, type Company } from '../../src/rules/setup.ts';
import type { Battle } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';

const co = (): Company => ({
  units: ['tamsin', 'edda', 'hob', 'corbin', 'wystan', 'linnet', 'finch', 'magnus', 'nadira', 'lucan', 'perpetua'].map(hero),
  bonds: {},
  ranks: {},
  gold: 0,
  convoy: [],
  casual: true,
});
const town = () => start('s5', co(), null, 3),
  abbey = () => start('c9', co(), null, 3);
const put = (b: Battle, id: string, x: number, y: number) => Object.assign(byId(b, id)!, { x, y });

describe('guards who watch', () => {
  it('nobody of ours stands in sight when the battle begins', () => {
    const b = town(),
      v = views(b);
    expect(v.size).toBeGreaterThan(20);
    for (const u of b.units) if (u.side === 'player') expect(v.has(key(b, u.x, u.y)), u.id).toBe(false);
  });
  it("don't see through houses", () => {
    const b = town(),
      v = views(b);
    b.rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'j') expect(v.has(key(b, x, y))).toBe(false);
      }),
    );
    const open = { ...b, rows: b.rows.map((r) => r.replaceAll('j', '.')) };
    expect(views(open).size).toBeGreaterThan(v.size);
  });
  it('stay where they are until they see somebody, and then all of them come', () => {
    const b = town(),
      guards = b.units.filter((u) => u.ai === 'watch');
    begin(b, 'enemy');
    expect(b.flags.alarm).toBeFalsy();
    for (const g of guards) {
      const o = think(b, g);
      expect(o.path.at(-1)).toEqual([g.x, g.y]);
    }
    const g = guards.find((u) => views(b).has(key(b, u.x + 1, u.y)))!;
    put(b, 'tamsin', g.x + 1, g.y);
    expect(b.flags.alarm).toBeFalsy();
    begin(b, 'enemy');
    expect(b.flags.alarm).toBe(true);
    expect(views(b).size).toBe(0);
    expect(
      guards.filter((u) => {
        const o = think(b, u),
          [x, y] = o.path.at(-1)!;
        return x !== u.x || y !== u.y || o.act.kind === 'attack';
      }).length,
    ).toBeGreaterThan(guards.length / 2);
  });
  it('are woken by a wound, too', () => {
    const b = town();
    b.units.find((u) => u.ai === 'watch')!.hp--;
    begin(b, 'enemy');
    expect(b.flags.alarm).toBe(true);
  });
});

describe('somebody who runs', () => {
  it('reaches the boat in a few turns if nobody is in the way, and it is lost then', () => {
    const b = town(),
      w = byId(b, 'wren')!;
    let n = 0;
    while (w.hp > 0 && n < 12) {
      n++;
      const o = think(b, w);
      expect(o.act.kind).not.toBe('attack');
      [w.x, w.y] = o.path.at(-1)!;
      if (o.act.kind === 'leave') w.hp = 0;
    }
    expect(n).toBeGreaterThanOrEqual(4);
    expect(n).toBeLessThan(9);
    expect(verdict(b)).toBe('lost');
  });
  it('is caught once she is on our side, and it is worth more if no guard noticed', () => {
    const b = town();
    expect(verdict(b)).toBeUndefined();
    joined(byId(b, 'wren')!);
    expect(verdict(b)).toBe('won');
    expect(perfect(b)).toBe(true);
    b.flags.alarm = true;
    expect(perfect(b)).toBe(false);
  });
});

describe('names that are read out', () => {
  it('begin with the one the story asks for, and never come twice in a row', () => {
    const b = abbey(),
      first = call(b)!;
    expect(first.id).toBe(BATTLES.c9!.names!.first);
    let was = first.id;
    for (b.turn = 2; b.turn < 30; b.turn++) {
      const u = call(b)!;
      expect(u.id).not.toBe(was);
      expect(u.side).toBe('player');
      was = u.id;
    }
  });
  it('mean nothing any more once the reader has fallen', () => {
    const b = abbey();
    call(b);
    expect(marked(b)).toBeTruthy();
    byId(b, BATTLES.c9!.names!.by)!.hp = 0;
    expect(marked(b)).toBeUndefined();
    expect(call(b)).toBeUndefined();
    expect(b.mark).toBeUndefined();
  });
  it('are forgotten about somebody who is out of reach', () => {
    const b = abbey(),
      u = call(b)!;
    u.hp = 0;
    expect(marked(b)).toBeUndefined();
  });
});

describe('barricades', () => {
  it('stand where they belong and can be carried to any other place', () => {
    const d = BATTLES.c9!,
      { all, first } = bars(d),
      b = abbey();
    expect(all.length).toBeGreaterThan(first.length);
    for (const [x, y] of all) expect(b.rows[y]![x] === 'B').toBe(first.some(([i, j]) => i === x && j === y));
    const to = all.find(([x, y]) => b.rows[y]![x] !== 'B')!,
      from = first[0]!;
    carryBar(b, from, to);
    expect(b.rows[from[1]]![from[0]]).toBe(d.rows[from[1]]![from[0]]);
    expect(b.rows[to[1]]![to[0]]).toBe('B');
    expect(smash(b, ...to)).toBe('cracked');
    expect(smash(b, ...to)).toBe('broken');
    expect(b.rows[to[1]]![to[0]]).toBe(d.rows[to[1]]![to[0]]);
  });
});
