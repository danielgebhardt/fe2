/** The words of the story: that they can be read, that only those speak who are there, and what the plan asks of everybody's voice. (SPOILERS in what goes wrong.) */
import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/story/scenes.ts';
import { BATTLES, howOf, type Def } from '../src/story/battles.ts';
import { BONDS, CAST } from '../src/story/cast.ts';
import { nameOf, PEOPLE } from '../src/story/people.ts';
import { COMES, FIRST, nextOf, PLACES, pressing, promised, season, WHOLE } from '../src/story/route.ts';
import { RECAP } from '../src/story/recap.ts';
import { about, heard, known as met, playing, WHO } from '../src/story/who.ts';
import { linesFor } from '../src/story/script.ts';
import { told, fresh, turnTo } from '../src/game/save.ts';
import { VIEWS } from '../src/world/arena.ts';
import { MOODS as MOOD } from '../src/game/moods.ts';
import { hero, start } from '../src/rules/setup.ts';
import { witnessed } from '../src/rules/battle.ts';
import { loose } from './loose.ts';

const GROUNDS = ['snow', 'floe', 'thaw', 'green', 'autumn', 'loft', 'hall', 'keep'],
  FACES = ['plain', 'glad', 'sad', 'angry', 'shock', 'shut'],
  bosses = new Set(Object.values(BATTLES).flatMap((d) => [...Object.values(d.foes).flatMap((f) => (f.id ? [f.id] : [])), ...Object.keys(d.along ?? {})])),
  // (somebody of the foes who has no name says what they are called: `enemy:soldier:hunter1:Hunter`)
  known = (id: string) => !!CAST[id] || !!PEOPLE[id] || bosses.has(id) || /^(villager|enemy):[a-z]+:\w+(:[A-Z]\w+)?$/.test(id),
  even = (t: string) => (t.match(/\*/g)?.length ?? 0) % 2 === 0;
type Line = { id: string; who: string[]; text: string; line: string };
/** every line that somebody says, in the scenes and on the field */
const said: Line[] = Object.entries(SCENES).flatMap(([id, t]) =>
    t.split('\n').flatMap((line) => {
      const m = /^([\w:|!]+)(?:\(\w+\))?: (.*)$/.exec(line.trim());
      return m ? [{ id, who: m[1]!.replaceAll('!', '').split('|'), text: m[2]!, line }] : [];
    }),
  ),
  calls: Line[] = Object.values(BATTLES).flatMap((d) =>
    Object.entries(d.quotes ?? {}).flatMap(([who, q]) =>
      Object.values(q)
        .filter((t): t is string => typeof t === 'string')
        .map((text) => ({ id: d.id, who: [who], text, line: text })),
    ),
  ),
  of = (who: string) => [...said, ...calls].filter((l) => l.who.includes(who));
/** where in the story a scene stands, by the number of the battle; evenings can come up at any time */
const at = (id: string) => (id.includes('+') ? NaN : WHOLE.findIndex((q) => id.startsWith(q)));

describe('scenes', () => {
  it('there is every one that a battle or an evening asks for, and none that nobody asks for', () => {
    const want = new Set([
      ...Object.values(BATTLES).flatMap((d) => [
        d.before,
        d.after,
        d.opening,
        d.turns?.scene,
        ...(d.waves ?? []).map((w) => w.scene),
        ...(d.talks ?? []).map((t) => t.scene),
        ...(d.events ?? []).map((e) => e.scene),
      ]),
      ...Object.keys(BONDS).flatMap((k) => [1, 2, 3].map((n) => `${k}:${n}`)),
    ]);
    want.delete(undefined);
    expect(Object.keys(SCENES).sort()).toEqual([...want].sort());
  });
  for (const [id, text] of Object.entries(SCENES))
    it(`${id} reads well`, () => {
      let open = 0;
      for (const l of text
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean)) {
        const [k, ...r] = l.split(' ') as [string, ...string[]];
        if (k === 'bg') {
          expect(VIEWS.includes(r[0]!) || r[0]!.length === 1, l).toBe(true);
          expect(GROUNDS, l).toContain(r[1] ?? 'green');
          expect(!r[2] || !!MOOD[r[2]], l).toBe(true);
        } else if (k === 'left' || k === 'right') {
          expect(r[0]!.replaceAll('!', '').split('|').every(known), l).toBe(true);
          if (r[1]) expect(FACES, l).toContain(r[1]);
        } else if (k === 'out') for (const q of r) expect(q === 'all' || known(q), l).toBe(true);
        else if (k === 'if') {
          open++;
          for (const q of r[0]!.split(/[|&]/)) expect(/^saw:(b\d+:)?(struck:\d+|down:\w+|fell:\w+)$/.test(q) || /^won:\w+$/.test(q) || !!CAST[q], l).toBe(true);
        } else if (k === 'fi') open--;
        else if (k === 'letter' || k === 'card') expect(r.join(' ').split('|').length, l).toBeGreaterThan(2);
        else if (k === 'known')
          expect(
            WHO.some((w) => w.id === r[0] && w.told.some((t) => [t.from].flat().includes(id))),
            l,
          ).toBe(true);
        else if (['else', 'song', 'sfx', 'wait', 'shake', 'black'].includes(k)) continue;
        else {
          expect(even(l), l).toBe(true);
          if (k === '>') continue;
          const m = /^([\w:|!]+)(?:\((\w+)\))?: (.*)$/.exec(l);
          expect(m, l).toBeTruthy();
          for (const q of m![1]!.replaceAll('!', '').split('|')) {
            expect(known(q), l).toBe(true);
            expect(nameOf(q), l).not.toBe(q);
          }
          if (m![2]) expect(FACES, l).toContain(m![2]);
        }
      }
      expect(open).toBe(0);
    });
});

/** whether somebody can have been lost for good in this battle: not where the weapons are blunt */
const deadly = (d: Def) => !d.blunt && !d.friendly;
/** who may be gone before the first scene of a battle, or before the one after it */
function mortal(id: string, after: boolean): string[] {
  const n = WHOLE.indexOf(id),
    troop = (b: string) => PLACES.find((p) => p.battle === b)!.troop;
  return Object.keys(CAST).filter((h) => {
    if (CAST[h]!.plot || CAST[h]!.lead) return false;
    const came = WHOLE.findIndex((b) => COMES[b]?.includes(h));
    if (came < 0 || came > n || (came === n && !after)) return false;
    return WHOLE.slice(came, n + (after ? 1 : 0)).some((b) => deadly(BATTLES[b]!) && troop(b) === troop(WHOLE[came]!));
  });
}
describe('who speaks', () => {
  it('somebody can be lost before some of the scenes, so that the next checks are about something', () => {
    expect(mortal('b2', true).sort()).toEqual(['egil', 'siv', 'tilda']);
    expect(mortal('b4', false)).toEqual(expect.arrayContaining(['kestrel', 'morris']));
    expect(mortal('b1', true)).toEqual([]);
  });
  for (const id of WHOLE)
    for (const [part, after] of [
      ['before', false],
      ['opening', false],
      ['after', true],
    ] as const) {
      const s = BATTLES[id]![part];
      if (!s) continue;
      it(`${s}: nobody who may have been lost speaks, or is spoken of, unless the scene has asked`, () => {
        const gone = mortal(id, after),
          sure = new Set(Object.keys(CAST).filter((h) => !gone.includes(h)));
        expect(loose(SCENES[s]!, sure)).toEqual([]);
        const ifs: string[] = [];
        for (const l of SCENES[s]!.split('\n')) {
          if (l.startsWith('if ')) ifs.push(l);
          else if (l === 'fi') ifs.pop();
          for (const h of gone)
            if (new RegExp(`\\b${CAST[h]!.name}\\b`).test(l))
              expect(
                ifs.some((q) => q.includes(h)),
                l,
              ).toBe(true);
        }
      });
      it(`${s}: with any of them missing there is always an answer, and no name that nobody has`, () => {
        const gone = mortal(id, after);
        for (let m = 0; m < 1 << gone.length; m++) {
          const g = fresh(1, false);
          turnTo(g, PLACES.find((p) => p.battle === id)!.troop);
          g.done = WHOLE.slice(0, WHOLE.indexOf(id));
          g.lost = gone.filter((_, i) => m & (1 << i));
          g.co.units = [...WHOLE.slice(0, WHOLE.indexOf(id) + 1).flatMap((b) => [...COMES[b]!, ...promised(b)])]
            .filter((h, i, l) => l.indexOf(h) === i && !g.lost.includes(h))
            .map(hero);
          g.next = { id, part: after ? 'after' : 'before', picked: null, saw: [] };
          const [here, away] = told(g),
            lines = linesFor(SCENES[s]!, { here: new Set(here), gone: new Set(away) }),
            talk = lines.filter((l) => /^[\w:]+(\(\w+\))?: /.test(l));
          for (const l of talk) expect(g.lost, `${s} without ${g.lost.join()}: ${l}`).not.toContain(l.split(/[(:]/)[0]);
          // (a question with nothing but silence behind it: the next line is by the same person, or there is none)
          for (const [i, l] of lines.entries()) {
            const w = /^(\w+)(?:\(\w+\))?: .*\?\*?$/.exec(l)?.[1],
              n = lines[i + 1];
            if (w && (!n || /^(out|bg)\b/.test(n))) expect(SCENES[s], `${s}: nobody answers "${l}"`).toContain(l);
          }
        }
      });
    }
  it('a battle with blunted weapons never tells of anybody who has fallen', () => {
    for (const d of Object.values(BATTLES).filter((q) => q.blunt)) {
      const b = start(d.id, { units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }, null, 1);
      for (const u of b.units) if (!u.lead) u.hp = 0;
      expect(witnessed(b).filter((q) => /^(fell|down):/.test(q))).toEqual([]);
    }
  });
  it('the lady who comes along for one battle is hurt in the scene after it, if she was struck down', () => {
    const b = start('b3', { units: ['ragna', 'morris', 'kestrel'].map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }, null, 1);
    expect(witnessed(b)).not.toContain('down:harriet');
    b.units.find((u) => u.id === 'harriet')!.hp = 0;
    expect(witnessed(b)).toContain('down:harriet');
    const read = (saw: string[]) =>
      linesFor(SCENES.b3c!, { here: new Set(['ragna', 'morris', 'kestrel', ...saw.map((q) => `saw:${q}`)]), gone: new Set() }).join('\n');
    expect(read(witnessed(b))).toMatch(/limps/);
    expect(read([])).not.toMatch(/limps/);
  });
  it('everybody with a name has a last word when they are struck down', () => {
    for (const d of Object.values(BATTLES))
      for (const id of [...Object.values(d.foes).map((f) => (f.iron ? undefined : (f.hero ?? f.id))), ...Object.keys(d.along ?? {})])
        if (id) expect(d.quotes?.[id]?.dies ?? d.quotes?.[id]?.hurts ?? CAST[id]?.hurts, `${d.id}: ${id}`).toBeTruthy();
    for (const h of Object.values(CAST)) expect(h.plot || h.lead ? h.hurts : h.dies, h.id).toBeTruthy();
  });
});

describe('voices', () => {
  const words = (t: string) =>
    t
      .replace(/[*.,!?;:"]/g, ' ')
      .split(/\s+/)
      .filter((w) => /\w/.test(w)).length;
  it('Siv never says more than five words at a time', () => {
    expect(of('siv').length).toBeGreaterThan(15);
    for (const l of of('siv')) for (const s of l.text.split(/(?<=[.!?])\s+/)) expect(words(s), `${l.id}: ${l.text}`).toBeLessThanOrEqual(5);
  });
  it('only the Peacemaker says "quite", and it stands in the letter that she had changed', () => {
    for (const l of [...said, ...calls]) if (/\bquite\b/i.test(l.text)) expect(l.who, `${l.id}: ${l.line}`).toEqual(['josephine']);
    expect(of('josephine').some((l) => /\bquite\b/.test(l.text))).toBe(true);
    const [mine, came] = ['b2a', 'b4a'].map(
      (s) =>
        SCENES[s]!.split('\n')
          .filter((l) => l.startsWith('letter '))
          .map((l) => l.slice(7))[0]!,
    );
    expect(mine).not.toMatch(/\bquite\b/);
    expect(came).toMatch(/\bquite\b/);
  });
  it('the letter that arrives is the one that was written, but for the words that are marked', () => {
    const letter = (s: string) =>
        SCENES[s]!.split('\n')
          .find((l) => l.startsWith('letter '))!
          .slice(7)
          .split(' | ')
          .slice(1)
          .join(' '),
      wrote = letter('b2a').replace(/\s+/g, ' ').split(' '),
      parts = letter('b4a')
        .split(/(\{[^}]*\})/)
        .map((text) => ({ text, changed: text.startsWith('{') }));
    expect(parts.filter((p) => p.changed).length).toBeGreaterThan(3);
    // every word that isn't marked stands in the first letter, and in the same order
    let i = 0;
    for (const w of parts
      .filter((p) => !p.changed)
      .flatMap((p) => p.text.split(/\s+/))
      .filter((q) => /\w/.test(q))) {
      const j = wrote.findIndex((q, k) => k >= i && q.replace(/\W/g, '') === w.replace(/\W/g, ''));
      expect(j, `"${w}" isn't his, and isn't marked`).toBeGreaterThanOrEqual(0);
      i = j + 1;
    }
  });
  it('the Lawspeaker speaks without contractions', () => {
    for (const l of of('gunnar')) expect(l.text, l.id).not.toMatch(/\b(n't|\w+'(re|ve|ll|d|m)|(it|that|there|he|she|what|who)'s|\w+n't)\b/i);
  });
  it('from the first chapter on Stellan never calls him by his name', () => {
    for (const l of of('stellan').filter((q) => at(q.id) > 0)) expect(l.text, l.id).not.toMatch(/\bArlo\b/);
  });
  it('Ragna never promises anything, and says once what she is', () => {
    for (const l of of('ragna')) expect(l.text, l.id).not.toMatch(/\bpromis/i);
    expect([...said, ...calls].filter((l) => /\bhostage/i.test(l.text)).map((l) => [l.id, ...l.who])).toEqual([['b4a', 'ragna']]);
  });
  it('nothing is spelled the British way, and nobody uses a dash', () => {
    const all = [
      ...Object.values(SCENES),
      ...Object.values(RECAP),
      ...WHO.flatMap((w) => w.told.map((t) => t.text)),
      ...Object.values(BATTLES).map((d) => howOf(d)),
    ];
    for (const t of all) {
      expect(t).not.toMatch(/\b(colour|grey|honour|favour|neighbour|towards|whilst|realise|travelled|mum|bloody|reckon|fortnight|cheers|queue|rubbish)\w*\b/i);
      expect(t).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe('what has been told', () => {
  it('there is a story so far for every battle, and it names nobody who may be gone', () => {
    expect(Object.keys(RECAP)).toEqual(WHOLE);
    for (const [id, t] of Object.entries(RECAP)) for (const h of mortal(id, true)) expect(t, id).not.toMatch(new RegExp(`\\b${CAST[h]!.name}\\b`));
  });
  it('everybody who speaks has an entry, and it is there by the first battle in which they do (but for one who only speaks if others are lost)', () => {
    for (const w of new Set(said.flatMap((l) => l.who)))
      if (!/:/.test(w) && w !== 'winnie') {
        const e = WHO.find((q) => q.id === w),
          first = Math.min(...said.filter((l) => l.who.includes(w) && !Number.isNaN(at(l.id))).map((l) => at(l.id)));
        expect(e, w).toBeTruthy();
        expect(
          e!.told.some((t) => [t.from].flat().some((s) => at(s) <= first)),
          w,
        ).toBe(true);
      }
  });
  it('whatever is told about somebody has its place in the scene that tells it, and is there from then on', () => {
    const scenes = new Set<string>();
    for (const w of WHO)
      for (const t of w.told)
        for (const scene of [t.from].flat()) {
          scenes.add(scene);
          expect(SCENES[scene], scene).toBeTruthy();
          expect(SCENES[scene]!.split('\n').filter((l) => l === `known ${w.id}`).length, `${scene}: known ${w.id}`).toBe(1);
          // (never inside a question that may be answered with no)
          const before = SCENES[scene]!.split(`\nknown ${w.id}\n`)[0]!.split('\n');
          expect(before.filter((l) => l.startsWith('if ')).length, `${scene}: known ${w.id}`).toBe(before.filter((l) => l === 'fi').length);
        }
    expect(scenes.size).toBeGreaterThan(8);
  });
  it('nobody reads more about somebody than has been said by then', () => {
    const who = (id: string) => WHO.find((w) => w.id === id)!,
      g = { ...fresh(1, false), done: ['b0'], next: { id: 'b1', part: 'before' as const, picked: null } };
    playing.g = g;
    playing.cues.clear();
    const begun = about(g, who('arlo'));
    expect(begun).toBeTruthy();
    expect(begun).not.toMatch(/run away/);
    expect(about(g, who('siv'))).toBeUndefined();
    playing.cues.add('b1a:arlo');
    expect(about(g, who('arlo'))).toMatch(/run away/);
    // it was only heard in this game
    expect(about({ ...g }, who('arlo'))).toBe(begun);
    playing.cues.clear();
    // a scene before a battle lies behind whoever fights it, and the one after it only when all of it is over
    const b = start('b1', g.co, null, 5);
    expect([heard({ ...g, next: undefined, battle: b }, 'b1a'), heard({ ...g, next: undefined, battle: b }, 'b1c')]).toEqual([true, false]);
    expect([
      heard({ ...g, next: { id: 'b1', part: 'after', picked: null } }, 'b1a'),
      heard({ ...g, next: { id: 'b1', part: 'after', picked: null } }, 'b1c'),
    ]).toEqual([true, false]);
    expect(heard({ ...g, done: ['b0', 'b1'], next: undefined }, 'b1c')).toBe(true);
    // whoever comes along in the middle of a battle is known as soon as they stand on our side
    const h = { ...fresh(1, false), done: ['b0', 'b1', 'b2', 'b3'] };
    turnTo(h, 'ragna');
    const c = start('b4', h.co, null, 5),
      fern = c.units.find((u) => u.id === 'fern')!;
    expect(met({ ...h, battle: c }).map((w) => w.id)).not.toContain('fern');
    fern.side = 'player';
    expect(met({ ...h, battle: c }).map((w) => w.id)).toContain('fern');
    playing.g = null;
  });
  it('a number that is said in a scene is the one on the map', () => {
    const lowered = BATTLES.b4!.marks!.join('').split('p').length - 1;
    expect(SCENES.b4b).toContain(`${['', '', '', '', '', '', '', '', 'Eight', 'Nine', 'Ten'][lowered]} of them have lowered their spears`);
  });
  it('an evening says nothing about where the story is, and names nobody who may be gone', () => {
    for (const [id, t] of Object.entries(SCENES).filter(([k]) => k.includes('+'))) {
      expect(t, id).not.toMatch(
        /\b(when|once|until|after) (this|it|all (of )?this|the war)('s| is)? ?(all )?over\b|after the war|this (spring|summer|fall|winter)\b/i,
      );
      for (const h of Object.values(CAST)) if (!h.plot && !h.lead && !id.split(/[+:]/).includes(h.id)) expect(t, id).not.toMatch(new RegExp(`\\b${h.name}\\b`));
    }
  });
});

describe('the country', () => {
  it('every battle has its place, and each opens the next', () => {
    const done: string[] = [];
    for (const id of WHOLE) {
      const p = nextOf(done);
      expect(p?.battle).toBe(id);
      expect(p?.troop, id).toBeTruthy();
      done.push(id);
    }
    expect(nextOf(done)).toBeUndefined();
    expect(FIRST.battle).toBe(WHOLE[0]);
    expect(pressing([WHOLE[0]!])).toBe(true);
  });
  it('is as white, or not any more, as the battles are', () => {
    for (const p of PLACES.filter((q) => q.battle && q.land !== 'sea')) {
      const d = BATTLES[p.battle!]!;
      expect(d.ground, d.id).toBe(season(WHOLE.slice(0, WHOLE.indexOf(d.id))));
    }
  });
});
