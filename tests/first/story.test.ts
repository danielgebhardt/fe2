import { known as met } from '../../src/story/who.ts';
import { describe, expect, it } from 'vitest';
import { SCENES } from '../../src/story/scenes.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { BONDS, CAST } from '../../src/story/cast.ts';
import { PEOPLE, nameOf } from '../../src/story/people.ts';
import { LAND, nextOf, PLACES, pressing, season, WHOLE } from '../../src/story/route.ts';
import { talksOpen } from '../../src/game/between.ts';
import { trial } from '../../src/game/trial.ts';
import { fresh, ways } from '../../src/game/save.ts';
import { VIEWS } from '../../src/world/arena.ts';
import { MOODS as MOOD } from '../../src/game/moods.ts';
const bosses = new Set(
    Object.values(BATTLES).flatMap((d) => [...Object.values(d.foes).flatMap((f) => (f.id ? [f.id] : [])), ...Object.keys({ ...d.guests, ...d.along })]),
  ),
  known = (id: string) => !!CAST[id] || !!PEOPLE[id] || bosses.has(id) || /^villager:[a-z]+:[fm][0-3]$/.test(id);
const GROUNDS = ['green', 'autumn', 'snow', 'keep', 'cave', 'tourney', 'tower', 'hall', 'tomb', 'marsh', 'column', 'dale', 'palace', 'city', 'snowcity'],
  STARS = (t: string) => (t.match(/\*/g)?.length ?? 0) % 2 === 0,
  MOODS = ['plain', 'glad', 'sad', 'angry', 'shock', 'shut'];
/** the longest lines the box holds on a small phone: measured by `tools/speech.ts` */
const SAID = 160,
  NOTE = 165;
describe('scenes', () => {
  it('keeps the words of houses and villages short enough for the box', () => {
    for (const d of Object.values(BATTLES))
      for (const g of [...Object.values(d.houses ?? {}), ...Object.values(d.villages ?? {})])
        for (const t of g.text) {
          expect(t.length, `${t} (${t.length})`).toBeLessThan(SAID);
          expect(STARS(t), t).toBe(true);
        }
  });
  it('knows nobody of the other story, so that Help can be opened at any time', () => {
    expect(met({ ...fresh(1, false), done: ['p0', 'c1', 'c2'] })).toEqual([]);
  });
  it('has every scene that a battle asks for', () => {
    const want = Object.values(BATTLES)
      .flatMap((d) => [
        d.before,
        d.after,
        d.opening,
        ...(d.waves ?? []).map((w) => w.scene),
        ...(d.talks ?? []).map((t) => t.scene),
        ...Object.values(d.houses ?? {}).map((h) => h.scene),
        ...(d.events ?? []).map((e) => e.scene),
      ])
      .filter((x): x is string => !!x);
    expect(want.filter((w) => !SCENES[w])).toEqual([]);
  });
  it('has all three talks for every pair of friends', () => {
    expect(
      Object.keys(BONDS)
        .flatMap((k) => [1, 2, 3].map((n) => `${k}:${n}`))
        .filter((k) => !SCENES[k]),
    ).toEqual([]);
    expect(Object.keys(SCENES).filter((k) => k.includes('+') && !BONDS[k.split(':')[0]!])).toEqual([]);
  });
  it('nobody who may have come along and fallen speaks on under the name they had before', () => {
    // from the battle on after which Crane may come along, only `isaura` can be known to be gone
    const later = WHOLE.slice(WHOLE.indexOf('c20') + 1)
      .filter((q) => !BATTLES[q]!.guests)
      .flatMap((q) => [
        BATTLES[q]!.before,
        BATTLES[q]!.after,
        BATTLES[q]!.opening,
        ...(BATTLES[q]!.waves ?? []).map((w) => w.scene),
        ...(BATTLES[q]!.events ?? []).map((e) => e.scene),
      ]);
    expect(later.length).toBeGreaterThan(20);
    expect(later.filter((q) => q && /^(left |right )?([\w|!]+\|)?crane\b/m.test(SCENES[q]!))).toEqual([]);
  });
  for (const [id, text] of Object.entries(SCENES))
    it(`${id} reads well`, () => {
      let open = 0;
      const on: string[] = [];
      for (const l of text
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean)) {
        const [k, ...r] = l.split(' ') as [string, ...string[]];
        if (k === 'bg') {
          expect(GROUNDS.includes(r[1] ?? 'green'), l).toBe(true);
          expect(VIEWS.includes(r[0]!) || r[0]!.length === 1, l).toBe(true);
          expect(!r[2] || !!MOOD[r[2]], l).toBe(true);
          on.length = 0;
          continue;
        }
        if (k === 'left' || k === 'right') {
          expect(r[0]!.replaceAll('!', '').split('|').every(known), l).toBe(true);
          expect(r.length < 2 || MOODS.includes(r[1]!), l).toBe(true);
          continue;
        }
        if (k === 'out') {
          for (const q of r) expect(q === 'all' || known(q), l).toBe(true);
          continue;
        }
        if (k === 'if') {
          open++;
          const fact = (q: string) =>
            q === 'all' ||
            /^saw:(\w+:)?(awake|boss|kept|back|fell:\w+|went:\w+|lord:\w+|broken|struck:\d+|found:\w+)$/.test(q) ||
            PLACES.some((p) => q === `comes:${p.trusts?.who}` && id === BATTLES[p.battle!]?.after) || // known only right after that battle
            Object.values(BATTLES).some((d) => d.talks?.some((t) => q === `saw:heard:${t.scene}`)) ||
            Object.values(BATTLES).some((d) => d.corners?.some((c) => c.scene === id && q.startsWith(`at:${c.word}:`) && known(q.split(':')[2]!))) ||
            (q.startsWith('hurt:') && !!CAST[q.slice(5)]?.plot) ||
            (q.startsWith('won:') && !!BATTLES[q.slice(4)]) ||
            known(q.replace(/^(new|saw:fell):/, ''));
          expect(r[0]!.split(/[|&]/).every(fact), l).toBe(true);
          continue;
        }
        if (k === 'fi') {
          open--;
          continue;
        }
        if (['else', 'song', 'sfx', 'wait', 'shake', 'black'].includes(k)) continue;
        if (k === '>') {
          expect(l.length, l).toBeLessThan(NOTE);
          expect(STARS(l), l).toBe(true);
          continue;
        }
        const m = /^([\w:|!]+)(?:\((\w+)\))?: (.*)$/.exec(l);
        expect(m, l).toBeTruthy();
        expect(m![1]!.replaceAll('!', '').split('|').every(known), l).toBe(true);
        if (m![2]) expect(MOODS.includes(m![2]), l).toBe(true);
        expect(m![3]!.length, `${l} (${m![3]!.length})`).toBeLessThan(SAID);
        expect(STARS(m![3]!), l).toBe(true);
        for (const q of m![1]!.replaceAll('!', '').split('|')) expect(nameOf(q)).not.toBe(q);
      }
      expect(open).toBe(0);
    });
  it('has last words for everybody', () => {
    for (const h of Object.values(CAST)) {
      expect(h.hurts, h.id).toBeTruthy();
      expect(!!h.dies || !!h.plot || !!h.lead, h.id).toBe(true);
    }
  });
});
describe('the country', () => {
  it('is even, and every place stands on a road', () => {
    const w = Math.max(...LAND.map((r) => r.length));
    expect(LAND.map((r, i) => [i, r.length]).filter(([, n]) => n !== w)).toEqual([]);
    for (const p of PLACES) expect(':C|HT='.includes(LAND[p.at[1]]![p.at[0]]!), p.id).toBe(true);
  });
  it('looks like the season that the battles are fought in', () => {
    let last = '';
    const seen: string[] = [];
    for (let n = 0; n < WHOLE.length; n++) {
      const now = season(WHOLE.slice(0, n)),
        g = BATTLES[WHOLE[n]!]!.ground;
      if (now !== last) seen.push(now);
      last = now;
      if (g === 'autumn') expect(now, WHOLE[n]).toBe('autumn');
      if (g === 'snowcity') expect(now, WHOLE[n]).toBe('snow');
    }
    expect(seen).toEqual(['green', 'autumn', 'snow']);
  });
  it('friends have no talks while the next battle cannot wait, and all of them again afterwards', () => {
    let shut = 0;
    for (let n = 3; n <= WHOLE.length; n++) {
      const g = trial(WHOLE.slice(0, n));
      if (pressing(g.done)) {
        shut++;
        expect(nextOf(g.done)!.now).toBe(true);
        expect(talksOpen(g), WHOLE[n - 1]).toEqual([]);
      } else expect(talksOpen(g).length, WHOLE[n - 1]).toBeGreaterThan(0);
    }
    expect(shut).toBe(2);
  });
  it('a tap on a flag means this place, however far the story is', () => {
    for (let n = 1; n <= WHOLE.length; n++) {
      const shown = ways({ ...fresh(1, true), done: WHOLE.slice(0, n) });
      for (const p of shown)
        expect(
          shown.filter((q) => q !== p && Math.hypot(q.at[0] - p.at[0], q.at[1] - p.at[1]) < 1).map((q) => `${p.id} and ${q.id}`),
          `after ${WHOLE[n - 1]}`,
        ).toEqual([]);
    }
  });
});
