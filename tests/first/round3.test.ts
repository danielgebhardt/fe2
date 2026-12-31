/** What the check of pull requests 47 and 48 found on 2026-12-29, each as the rule behind it and not as the one case that had been seen. */
import { describe, expect, it } from 'vitest';
import { putBy, stores } from '../../src/rules/battle.ts';
import { briefly, harder } from '../../src/rules/pace.ts';
import { hero, outlook, start } from '../../src/rules/setup.ts';
import { arrive, catchUp, home, repair, settled, type Game } from '../../src/game/save.ts';
import type { Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { WHOLE } from '../../src/story/route.ts';
import { SCENES } from '../../src/story/scenes.ts';
import { linesFor } from '../../src/story/script.ts';
import { party } from '../parties.ts';

const levels = (g: Game) => new Map(g.co.units.map((u) => [u.id, u.level]));
describe('the news of who has practiced', () => {
  it('says the level everybody really has, also of whoever joined in the middle of the battle', () => {
    let joined = 0;
    for (const id of WHOLE.filter((q) => !BATTLES[q]!.guests && !BATTLES[q]!.rule))
      for (const n of [0, 1]) {
        const g = party(id, n ? 'plain' : 'high'),
          b = start(id, g.co, null, 1, undefined, g.lost),
          there = new Set(g.co.units.map((u) => u.id));
        // somebody who isn't one of the company yet comes over to it, far behind the others
        const late = Object.keys(CAST).find((h) => !there.has(h) && !CAST[h]!.lead && !g.lost.includes(h) && !b.units.some((u) => u.id === h));
        if (!late) continue;
        const u = { ...hero(late), x: b.units[0]!.x, y: b.units[0]!.y };
        b.units.push(u);
        const was = u.level;
        home(g, b);
        const now = levels(g);
        for (const [h, l] of g.next?.practiced ?? g.news?.practiced ?? []) expect(l, `${id} ${h}`).toBe(now.get(h));
        if (now.get(late)! > was) {
          expect(
            (g.next?.practiced ?? []).filter(([h]) => h === late),
            `${id} ${late}`,
          ).toEqual([[late, now.get(late)]]);
          joined++;
        }
        settled(g, id);
        for (const [h, l] of g.news!.practiced ?? []) expect(l, `${id} ${h}, on the map`).toBe(levels(g).get(h));
      }
    expect(joined).toBeGreaterThan(5);
  });
  it('gets a newcomer exactly as far as anybody who joins between two battles', () => {
    const g = party('c13', 'high'),
      late = Object.keys(CAST).find((h) => !g.co.units.some((u) => u.id === h) && !CAST[h]!.lead)!,
      b = start('c13', g.co, null, 1),
      other = structuredClone(g);
    b.units.push(hero(late));
    home(g, b);
    other.co.units = g.co.units.filter((u) => u.id !== late);
    other.co.units.push(hero(late));
    expect(g.co.units.find((u) => u.id === late)!.level).toBe(arrive(other, other.co.units.at(-1)!).level);
  });
});
describe('news that an older version has written down', () => {
  it('says the levels of now once the game is opened again, on the way to the map and on it', () => {
    const g = party('c13', 'high'),
      [a, c] = g.co.units.filter((u) => !u.lead) as [Unit, Unit],
      told = (list: unknown, more: object = {}) => {
        const open = (part: object) => repair(JSON.parse(JSON.stringify({ ...g, next: undefined, news: undefined, ...part })), 1)!;
        return [
          open({ news: { id: g.done.at(-1), practiced: list, ...more } }).news!.practiced,
          ...('raised' in more ? [] : [open({ next: { id: 'c13', part: 'after', picked: null, practiced: list } }).next!.practiced]),
        ];
      };
    const now = [
      [a.id, a.level],
      [c.id, c.level],
    ];
    for (const q of told([
      [a.id, a.level - 2],
      [c.id, c.level],
    ]))
      expect(q).toEqual(now);
    // whoever isn't one of the company any more is left out
    const away = Object.keys(CAST).find((h) => !g.co.units.some((u) => u.id === h))!;
    for (const q of told([
      [away, 3],
      [a.id, 1],
    ]))
      expect(q).toEqual([now[0]]);
    expect(told([[away, 3]])).toEqual([undefined, undefined]);
    // whoever was raised begins again, and that is told by itself
    expect(told([[a.id, 20]], { raised: [a.id] })).toEqual([undefined]);
  });
});
describe('somebody who joins in the middle of a battle', () => {
  it('is raised in a small company as well as in a large one', () => {
    for (const size of [3, 5, 7, 8, 9, 10]) {
      const g = party('c16', 'high');
      // the lead and the first of the others, so that this many are there once somebody has joined
      g.co.units = [...g.co.units.filter((u) => u.lead), ...g.co.units.filter((u) => !u.lead)].slice(0, size - 1);
      const late = Object.keys(CAST).find((h) => !g.co.units.some((u) => u.id === h) && !CAST[h]!.lead && hero(h).level < 8)!,
        b = start('c16', g.co, null, 1);
      b.units = b.units.filter((u) => u.id !== late);
      b.units.push(hero(late));
      const was = hero(late).level;
      home(g, b);
      expect(g.co.units.length, `${size}`).toBe(size);
      const now = g.co.units.find((u) => u.id === late)!.level;
      expect(now, `${late}, one of ${size}`).toBeGreaterThan(was);
      expect(g.next!.practiced, `${size}`).toContainEqual([late, now]);
    }
  });
});
describe('what the lead has learned', () => {
  it('is put aside at the last level, also when practice has brought it', () => {
    for (const exp of [0, 1, 40, 90, 99]) {
      const g = party('c10', 'high'),
        t = g.co.units.find((u) => u.lead)!;
      Object.assign(t, { cls: CAST[t.id]!.cls, level: 19, exp, stored: undefined, trained: undefined });
      const others = g.co.units.filter((u) => u !== t);
      for (const u of others) Object.assign(u, { level: 20, trained: 20 });
      catchUp(g, new Set(others.map((u) => u.id)), start('c10', g.co, null, 1));
      expect([t.level, t.exp, stores(t)]).toEqual([20, 0, true]);
      const like = { ...hero(t.id), stored: undefined };
      putBy(like, exp);
      expect(t.stored, `${exp}`).toBe(like.stored);
      if (exp) expect(t.stored).toBeGreaterThan(0);
    }
  });
});
describe('the line above the button', () => {
  const same = (g: { hp: number; skl: number; rest: number }, more: number, lead = { more: 0, of: 0, all: 0, notch: false }) => {
    const long = harder(g, more, lead),
      short = briefly(g, more, lead),
      t = `${JSON.stringify(g)} ${more} ${lead.more}`;
    expect(!!short, t).toBe(!!long);
    expect(short, t).not.toMatch(/-\d|\b0\b|undefined/);
    // the first number of the short one is the first one of the long one
    const said = /^(\d+ more (health|skill|strength|defense)|one more notch)/.exec(short)?.[0];
    if (g.hp > 0 || g.skl > 0 || g.rest > 0 || lead.more > 0 || lead.notch) expect(said, t).toBeTruthy();
    expect(long, t).toContain(said ?? '');
    if (long && more) expect(short, t).toContain(more < 0 ? `${-more} fewer` : `${more} more of them`);
    // (some of them come later, so nobody should look for all of them on the field)
    if (long && more) expect(long, t).toMatch(/\bin all\b/i);
  };
  it('says the same as the page, whatever is more and whatever is less', () => {
    for (const hp of [-2, 0, 4])
      for (const skl of [-1, 0, 2])
        for (const rest of [-1, 0, 1])
          for (const more of [-3, -1, 0, 1, 4])
            for (const n of [0, 1, 4]) same({ hp, skl, rest }, more, { more: n, of: n ? 1 + (n % 3) : 0, all: 2, notch: n > 1 });
  });
  it('in every battle, with every number of people', () => {
    let fewer = 0;
    for (const id of WHOLE) {
      const g = party(id, 'high');
      for (const u of g.co.units) for (const s of ['hp', 'pow', 'skl', 'spd', 'def', 'res'] as const) u.stats[s] += 4;
      const all = g.co.units;
      for (let n = all.length; n > 2; n--) {
        const co = { ...g.co, units: all.slice(0, n), even: undefined },
          { up, more, net, lead } = outlook(
            BATTLES[id]!,
            co,
            all.slice(n).map((u) => u.id),
          );
        if (!up) continue;
        same(net(), more, lead());
        if (more < 0 && net().hp <= 0) fewer++;
      }
    }
    expect(fewer).toBeGreaterThan(0);
  });
});
describe('a scene with few people in it', () => {
  it('nobody answers their own question, whoever is there', () => {
    const ids = Object.keys(CAST),
      plot = ids.filter((id) => CAST[id]!.plot);
    let asked = 0;
    for (const [id, text] of Object.entries(SCENES)) {
      // (every line carries its number, to see afterwards to whom it was given)
      const raw = text.split('\n').map((l) => l.trim()),
        numbered = raw.map((l, i) => l.replace(/^([\w|!]+(?:\(\w+\))?: )/, `$1#${i}#`)).join('\n'),
        given = (i: string) => /^[\w|!]+/.exec(raw[Number(i)]!)![0].replaceAll('!', '');
      for (const who of ids)
        for (const others of [[], plot]) {
          const here = new Set(['tamsin', who, ...others]),
            out = linesFor(numbered, { here, gone: new Set(ids.filter((q) => !here.has(q))) }).map((l) => /^(\w+)(?:\(\w+\))?: #(\d+)#(.*)$/.exec(l));
          out.forEach((q, i) => {
            const p = out[i - 1];
            if (!p || !q || !p[3]!.endsWith('?')) return;
            asked++;
            // (somebody may go on after a question of their own, but not where the two lines were written for two people)
            if (given(p[2]!) !== given(q[2]!)) expect(q[1], `${id}: ${p[3]} / ${q[3]} (${who})`).not.toBe(p[1]);
          });
        }
    }
    expect(asked).toBeGreaterThan(500);
  });
});
