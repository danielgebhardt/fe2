/** Whoever has fallen, stayed behind or left the field says nothing, and nobody answers them. */
import { describe, expect, it } from 'vitest';
import { fight, byId, verdict, witnessed } from '../../src/rules/battle.ts';
import { threat } from '../../src/rules/ai.ts';
import { aboard, arrivals, hero, joined, joins, start, type Company } from '../../src/rules/setup.ts';
import { BATTLES, type Def } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { BOSSES, lookOf } from '../../src/story/looks.ts';
import { byBattle, COMES as JOINS, PLACES, promised, WHOLE } from '../../src/story/route.ts';
import { nameOf, PEOPLE, voice } from '../../src/story/people.ts';
import { villager } from '../../src/story/villager.ts';
import { SCENES } from '../../src/story/scenes.ts';
import { FATES, TOGETHER } from '../../src/story/after.ts';
import { RECAP } from '../../src/story/recap.ts';
import { FOUND, PART_E_SCENES, WOKEN } from './story/scenes5.ts';
import { after } from '../../src/story/after.ts';
import { fresh, homecoming, told } from '../../src/game/save.ts';
import { atHome, company, linesFor, onField } from '../../src/story/script.ts';
import { NOT_YET, theirs } from '../present.ts';

const all = Object.keys(CAST),
  co = (ids = all): Company => ({ units: ids.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false });
/** scenes in the middle of a battle, and who is there for certain: those the scene is about */
const during = new Map<string, Set<string>>();
for (const d of Object.values(BATTLES)) {
  const put = (s: string | undefined, ...who: string[]) => {
    if (s) during.set(s, new Set(['tamsin', ...who]));
  };
  put(
    d.opening,
    ...(d.id === 'p0'
      ? ['garrick', 'edda']
      : d.id === 'c5'
        ? ['emeric']
        : d.id === 'c9'
          ? ['perpetua']
          : [
              ...(d.start ? Object.values(d.start) : []).filter((q) => CAST[q]?.plot || byBattle(d.id)?.who === q),
              ...Object.values(d.foes).flatMap((f) => f.hero ?? []),
            ]),
  );
  put(d.reads);
  // names that are called, on the bridges and in the snow, and the corners of the cloth: whoever isn't there has somebody else to speak for them
  if (d.goal.kind === 'meet') for (const s of ['c22m', 'c22r']) put(s);
  for (const [id, s] of [...(d.held?.or ?? []), ...(d.held ? [[d.held.last, 'c25e'] as const] : [])]) put(s, id);
  for (const k of d.corners ?? []) put(k.scene, 'osric');
  for (const w of d.waves ?? []) put(w.scene, ...w.who.map(([k]) => d.foes[k]?.hero ?? k));
  for (const t of d.talks ?? []) put(t.scene, t.a, t.b);
  for (const o of d.boats?.list ?? []) put(o.scene);
  for (const [id, l] of Object.entries(d.lords ?? {})) {
    for (const s of [l.first, l.stung, l.won]) put(s, id);
    put(l.ear, id, Object.values(d.foes).find((f) => (f.hero ?? f.id) === id)!.ear!);
  }
  for (const g of [...Object.values(d.houses ?? {}), ...Object.values(d.villages ?? {})]) put(g.scene, ...(g.join ? [g.join] : []));
}
/** every line with a speaker who may be missing there, by the text alone */
export function loose(text: string, sure: Set<string>): string[] {
  const out: string[] = [],
    open: { ids: string[]; any: boolean; not: boolean }[] = [];
  for (const l of text.split('\n')) {
    const [k, a] = l.split(' ') as [string, string?];
    if (k === 'if') {
      open.push({
        ids: a === 'all' ? all : /^(won|saw|hurt):/.test(a!) ? [] : [...new Set(a!.split(/[|&]/).map((q) => q.replace(/^(new|saw:fell|at:\w+):/, '')))],
        any: a!.includes('|'),
        not: false,
      });
      continue;
    }
    if (k === 'else') {
      open.at(-1)!.not = true;
      continue;
    }
    if (k === 'fi') {
      open.pop();
      continue;
    }
    const here = new Set([...sure, ...open.filter((o) => !o.any && !o.not).flatMap((o) => o.ids)]),
      gone = new Set(open.filter((o) => o.not && (o.any || o.ids.length === 1)).flatMap((o) => o.ids)),
      said = /^([\w|!]+)(?:\(\w+\))?: /.exec(l);
    if (!said) continue;
    const who = said[1]!.replaceAll('!', '').split('|'),
      one = open.some((o) => o.any && !o.not && o.ids.every((q) => gone.has(q) || who.includes(q))); // one of several is there, and all who could be left may say it
    if (!one && !who.some((q) => !CAST[q] || here.has(q))) out.push(l);
  }
  return out;
}

/** those the story can't lose, and in a talk between friends the two of them */
const safe = Object.values(CAST)
    .filter((h) => h.plot || h.lead)
    .map((h) => h.id),
  pair = (id: string) => (id.includes('+') ? id.split(':')[0]!.split('+') : []);
/** whoever comes along because of a scene is there in it; about those who come along in the middle of a battle see `fallible` */
const COMES: Record<string, string[]> = {
  c1a: ['hob'],
  s4a: ['signe'],
  s5c: ['wren'],
  s6c: ['ysmay'],
  c11c: ['tolly'],
  c12c: ['jory'],
  c16c: ['ottilie'],
  t8c: ['percival'],
};
/** who can come along in a battle, fall in it, and it is won all the same: then the scene after it has to do without them */
const fallible = (d: Def): string[] =>
  [
    ...new Set([
      ...(d.talks ?? []).filter((t) => t.join).map((t) => t.b),
      ...[...Object.values(d.houses ?? {}), ...Object.values(d.villages ?? {})].flatMap((g) => g.join ?? []),
    ]),
  ].filter((id) => {
    const b = start(d.id, co(all.filter((q) => q !== id)), null, 1);
    let u = byId(b, id);
    if (!u) b.units.push((u = { ...hero(id), x: 0, y: 0 }));
    joined(u);
    if (verdict(b) === 'won') return false; // nothing can happen to them any more
    u.hp = 0;
    return !CAST[id]!.plot && verdict(b) !== 'lost';
  });
describe('who speaks', () => {
  it('nobody counts as there for certain who may have come along and fallen in the very battle before', () => {
    let n = 0;
    for (const d of Object.values(BATTLES))
      for (const id of fallible(d)) {
        n++;
        expect(COMES[d.after ?? ''] ?? [], `${d.after}: ${id}`).not.toContain(id);
      }
    expect(n).toBeGreaterThan(1);
  });
  it('after chapter 13 only those tell about the inn who have been there, whoever has fallen since', () => {
    const road = ['corbin', 'wystan', 'magnus', 'signe', 'wren', 'ysmay'],
      rest = all.filter((q) => !road.includes(q) && q !== 'rhosyn');
    for (const went of [road, ['wystan', 'wren', 'ysmay', 'rhosyn'], ['corbin', 'rhosyn'].slice(0, 1)])
      for (let m = 0; m < 1 << went.length; m++) {
        const back = went.filter((id, i) => id === 'rhosyn' || (m >> i) & 1),
          home = [...rest, 'rhosyn'],
          here = new Set([...home, ...back, 'saw:back', ...went.map((id) => `saw:c13:went:${id}`)]),
          text = linesFor(SCENES.c13c!, { here, gone: new Set(all.filter((id) => !here.has(id))) }),
          told = text.filter((l) => /that inn|tried it out|Give me that pole/.test(l)).map((l) => l.split(/[(:]/)[0]!);
        expect(told.length, `${back}`).toBe(back.length ? 3 : 0);
        for (const id of told) expect(back).toContain(id);
        expect(
          text.some((l) => l.includes('white')),
          `${back}: the horse`,
        ).toBe(true);
      }
  });
  it('after side battle 8 it is remembered whether the two of them have talked, whoever fell afterwards', () => {
    const b = start('s8', co(all), null, 1);
    expect(witnessed(b).some((q) => q.startsWith('heard:'))).toBe(false);
    b.flags.s8t = true;
    expect(witnessed(b)).toContain('heard:s8t');
    const text = (out: string[], ...saw: string[]) =>
      linesFor(SCENES.s8c!, { here: new Set([...all.filter((q) => !out.includes(q)), ...saw]), gone: new Set(out) }).join('\n');
    for (const out of [['nadira'], ['nadira', 'idris']]) {
      expect(text(out)).toMatch(/Your sister's name|he never heard it/);
      expect(text(out, 'saw:heard:s8t')).not.toMatch(/Your sister's name|he never heard it/);
      expect(text(out, 'saw:heard:s8t')).toMatch(/egg/);
    }
    expect(text([], 'saw:heard:s8t')).toBe(text([]));
  });
  /** foes and allies with a name of their own who can be struck down without losing the battle, and aren't what it is about */
  const struck = (d: Def): string[] =>
    d.friendly
      ? []
      : start(d.id, co([]), null, 1)
          .units.concat(...(d.boats?.list ?? []).map((_, i) => aboard({ ...start(d.id, co([]), null, 1), boats: d.boats!.list.map(() => ({ y: 0 })) }, i)))
          .filter((u) => u.side !== 'player' && !u.iron && !u.boss && (u.lord || CAST[u.id] || (u.face && d.house)))
          .map((u) => u.id)
          .filter((id) => {
            const b = start(d.id, co([]), null, 1),
              u = byId(b, id);
            if (u) u.hp = 0;
            return verdict(b) !== 'lost';
          });
  it('whoever was struck down as a foe or an ally and speaks afterwards has something to show for it', () => {
    const seen: string[] = [];
    let came = 0;
    for (const d of Object.values(BATTLES)) {
      const text = SCENES[d.after ?? ''] ?? '';
      for (const id of new Set(struck(d))) {
        if (!new RegExp(`^(\\w+\\|)*${id}[(:|]`, 'm').test(text)) continue;
        const read = (hp: number, ...flags: string[]) => {
          const b = start(d.id, co(), null, 1),
            g = fresh(1, true);
          let u = b.units.find((q) => q.id === id && q.side !== 'player');
          if (!u) b.units.push((u = { ...structuredClone(hero(id)), side: 'enemy' as const, x: 0, y: 0 }));
          u.hp = hp;
          for (const q of flags) b.flags[q] = true;
          g.co.units = all.filter((q) => q !== id).map(hero);
          g.next = { id: d.id, part: 'after', picked: null, saw: witnessed(b) };
          const [here, gone] = told(g);
          return linesFor(text, { here: new Set(here), gone: new Set(gone) }).join('\n');
        };
        for (const flags of [[], ...Object.keys(d.lords ?? {}).map((q) => [`lord:${q}`])]) {
          const down = read(0, ...flags);
          if (!new RegExp(`^${id}[(:]`, 'm').test(down)) continue; // (says nothing then)
          expect(down, `${d.after}: ${id}`).not.toBe(read(20, ...flags));
          seen.push(id);
        }
      }
    }
    // the same for those who joined in the middle of it and come along whatever happens
    for (const d of Object.values(BATTLES).filter((q) => !q.friendly))
      for (const id of promised(d.id).filter((q) => joins(d).has(q))) {
        const read = (hp: number) => {
          const b = start(d.id, co(all.filter((q) => q !== id)), null, 1),
            g = fresh(1, false);
          b.units = [...b.units.filter((u) => u.id !== id), { ...structuredClone(hero(id)), side: 'player' as const, hp }];
          for (const t of d.talks ?? []) if (t.b === id || t.a === id) b.flags[t.scene] = true;
          g.co.units = all.filter((q) => q !== id).map(hero);
          homecoming(g, b);
          g.next = { id: d.id, part: 'after', picked: null, saw: witnessed(b) };
          const [here, gone] = told(g);
          return linesFor(SCENES[d.after!]!, { here: new Set(here), gone: new Set(gone) }).join('\n');
        };
        expect(read(0), `${d.after}: ${id}`).toMatch(new RegExp(`^${id}[(:]`, 'm'));
        expect(read(0), `${d.after}: ${id}`).not.toBe(read(20));
        came++;
      }
    expect(came).toBeGreaterThan(3);
    expect([...new Set(seen)].sort()).toEqual(expect.arrayContaining(['agnes', 'ambrose', 'hugo', 'idris', 'ottilie', 'thora']));
  });
  it('whoever speaks on the field is called what their card says, also those who have no name of their own', () => {
    for (const d of Object.values(BATTLES)) for (const u of start(d.id, co(), null, 1).units) expect(u.name, `${d.id}: ${u.id}`).toContain(nameOf(voice(u)));
  });
  it('everybody with a name has a last word when they are struck down', () => {
    for (const d of Object.values(BATTLES))
      for (const f of Object.values(d.foes)) {
        const id = f.hero ?? f.id;
        if (id && !f.iron) expect(d.quotes?.[id]?.dies ?? d.quotes?.[id]?.hurts ?? CAST[id]?.hurts, `${d.id}: ${id}`).toBeTruthy();
      }
  });
  it('what is written about a battle, its goal and its prize names nobody who may have fallen', () => {
    for (const d of Object.values(BATTLES)) {
      const text = [
        d.how,
        d.goalText,
        d.lose,
        d.lostText,
        d.prize?.text,
        d.extra?.text,
        d.house?.ask,
        ...Object.values(d.house?.says ?? {}).flat(),
        ...(d.waves ?? []).map((w) => w.note),
      ].join('\n');
      for (const h of Object.values(CAST))
        // (nobody can have fallen before the battle of the story that brings them)
        if (
          !h.plot &&
          !h.lead &&
          !d.absent?.includes(h.id) &&
          (d.side || !WHOLE.includes(d.id) || WHOLE.indexOf(d.id) > WHOLE.findIndex((q) => JOINS[q]?.includes(h.id)))
        )
          expect(text, d.id).not.toMatch(new RegExp(`\\b(${h.name.split(' ').join('|')})\\b`));
    }
  });
  it('whoever never came along, was struck down before that, or has been lost says nothing between battles: asked as the game asks, with every one of them missing in turn', () => {
    const wrong = new Set<string>(),
      came = { never: 0, struck: 0, lost: 0 };
    let stood = 0;
    for (const [i, id] of WHOLE.entries()) {
      const d = BATTLES[id]!,
        // (who has come along by then, as it goes if nobody is missed)
        met = [...new Set(['tamsin', 'garrick', 'edda', ...WHOLE.slice(0, i).flatMap((q) => [...(JOINS[q] ?? []), ...promised(q)])])],
        mortal = met.filter((h) => !CAST[h]!.plot && h !== 'tamsin');
      for (const x of mortal)
        for (const how of ['never', 'struck', 'lost'] as const) {
          const by = WHOLE.find((q) => JOINS[q]?.includes(x)) ?? 'c1',
            g = fresh(1, false);
          g.done = WHOLE.slice(0, i);
          g.co.units = met.filter((h) => h !== x).map(hero);
          if (how === 'lost') g.lost = [x];
          if (how === 'struck') g.seen = [`saw:${by}:fell:${x}`];
          for (const [scene, part] of [
            [d.before, 'before'],
            [d.after, 'after'],
          ] as const) {
            if (!scene) continue;
            g.next = { id, part, picked: null, saw: [] };
            const [here, gone] = told(g),
              who = { here: new Set(here), gone: new Set(gone) },
              text = SCENES[scene]!,
              // whoever joins because of this battle, or is what it is about, is there in it
              sure = new Set([
                ...(COMES[scene] ?? []),
                ...theirs(scene),
                ...Object.values(d.foes).flatMap((f) => f.hero ?? []),
                ...(JOINS[id] ?? []),
                ...promised(id),
              ]);
            for (const l of linesFor(text, who)) {
              const s = /^(?:(?:left|right) )?(\w+)(?:\(\w+\))?(?::|$)/.exec(l)?.[1];
              if (s !== x || sure.has(x)) continue;
              // (there on her own account, and the scene says so)
              if (how === 'never' && (text.includes(`new:${x}`) || text.includes(`${x}!`))) stood++;
              else wrong.add(`${scene}, ${x} ${how}: ${l.slice(0, 60)}`);
            }
            came[how]++;
          }
        }
    }
    expect([...wrong]).toEqual([]);
    for (const n of Object.values(came)) expect(n).toBeGreaterThan(200);
    expect(stood).toBeGreaterThan(0);
  });
  it('before a battle is over somebody on the hill always answers, or the beat is told without an answer', () => {
    const only = (ids: string[]) => linesFor(SCENES.c13r!, { here: new Set(ids), gone: new Set(all.filter((id) => !ids.includes(id))) });
    expect(only(['tamsin', 'corbin', 'emeric']).some((l) => l.startsWith('emeric') && l.includes('Tamsin'))).toBe(true);
    expect(only(['tamsin', 'corbin', 'perpetua']).at(-1)).toMatch(/^tamsin/);
  });
  for (const id of Object.keys(SCENES).filter((q) => !during.has(q)))
    it(`${id}: nobody speaks who may have fallen before`, () =>
      expect(loose(SCENES[id]!, new Set([...safe, ...pair(id), ...(COMES[id] ?? []), ...theirs(id), ...(NOT_YET.get(id) ?? [])]))).toEqual([]));
  for (const [id, sure] of during) it(`${id}: every line has somebody to say it`, () => expect(loose(SCENES[id]!, sure)).toEqual([]));
  it('nobody is mentioned by name who may be gone, unless the scene asks first: from chapter 21 on, and in what friends tell each other at any time', () => {
    const mortal = Object.keys(CAST).filter((h) => !CAST[h]!.plot && h !== 'tamsin'),
      // (words that mean one person without naming them)
      meant: Record<string, string> = { hob: 'count(s|ed) everything twice', nadira: 'get my sister' },
      short = [FOUND, WOKEN].flatMap((l) => Object.entries(l).map(([k, t]) => [k, t.replace(/^(?!if |else|fi)/gm, '> ')] as const)),
      called = (h: string) => new RegExp(`\\b(${CAST[h]!.name.replace(/^(Sir|Dame|Lord|Lady) /, '').split(' ')[0]}${meant[h] ? `|${meant[h]}` : ''})\\b`),
      wrong: string[] = [];
    let asked = 0;
    for (const [id, text] of [...Object.entries(PART_E_SCENES), ...Object.entries(SCENES).filter(([q]) => q.includes('+')), ...short]) {
      const ifs: string[] = [];
      for (const l of text.split('\n')) {
        if (l.startsWith('if ')) ifs.push(l);
        else if (l === 'fi') ifs.pop();
        const m = /^([\w:|]+)(?:\(\w+\))?: (.*)/.exec(l),
          said = m ? m[2]! : l.startsWith('> ') ? l : '';
        for (const h of mortal)
          if (called(h).test(said) && !(m && m[1]!.split('|').includes(h)) && !id.split(/[+:]/).includes(h) /* (the two friends are both there) */)
            if (ifs.some((q) => q.includes(h))) asked++;
            else if (!during.get(id)?.has(h)) wrong.push(`${id}: ${l}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(asked).toBeGreaterThan(5);
  });
  it('whoever the company met in a side battle speaks in the story only where it has been asked whether there was one', () => {
    // where everybody of the towns is heard: in the scenes of which battles
    const met = new Map<string, Set<string>>(),
      speakers = (text: string) =>
        [...text.matchAll(/^([\w|!]+)(?:\(\w+\))?: /gm)]
          .flatMap((m) => m[1]!.replaceAll('!', '').split('|'))
          .filter((q) => !CAST[q] && !q.startsWith('villager')),
      of = (d: Def) =>
        [d.before, d.opening, d.after, ...(d.waves ?? []).map((w) => w.scene), ...(d.talks ?? []).map((t) => t.scene)].filter((q) => q && SCENES[q]);
    for (const id of WHOLE) for (const s of of(BATTLES[id]!)) for (const q of speakers(SCENES[s!]!)) met.set(q, (met.get(q) ?? new Set()).add(id));
    for (const id of WHOLE)
      for (const f of Object.values(BATTLES[id]!.foes)) if (f.face && !CAST[f.face]) met.set(f.face, (met.get(f.face) ?? new Set()).add(id));
    const wrong: string[] = [];
    let asked = 0;
    for (const id of WHOLE.filter((q) => !byBattle(q)!.side))
      for (const s of of(BATTLES[id]!)) {
        const ifs: string[] = [];
        for (const l of SCENES[s!]!.split('\n')) {
          if (l.startsWith('if ')) ifs.push(l);
          else if (l === 'fi') ifs.pop();
          for (const q of speakers(l)) {
            const before = WHOLE.slice(0, WHOLE.indexOf(id)).filter((w) => met.get(q)!.has(w)),
              sides = before.filter((w) => byBattle(w)!.side);
            if (!sides.length || sides.length < before.length) continue;
            if (sides.some((w) => ifs.includes(`if won:${w}`))) asked++;
            else wrong.push(`${s}: ${l}`);
          }
        }
      }
    expect(wrong).toEqual([]);
    expect(asked).toBeGreaterThan(2);
  });
  it('what somebody reads out again later is what stood there the first time', () => {
    const quoted = (text: string) => [...text.matchAll(/"([^"]+)"/g)].map((m) => m[1]!),
      wall = SCENES.c10w!;
    for (const q of [...quoted(SCENES.c21a!), ...quoted(SCENES.c25c!)]) expect(wall, q).toContain(q.replace(/\.$/, ''));
    expect(quoted(SCENES.c21a!).length).toBeGreaterThan(2);
    for (const s of ['c25n', 'c25l'])
      for (const q of quoted(SCENES[s]!))
        expect(Object.values(SCENES).filter((t) => t.toLowerCase().includes(q.toLowerCase().replace(/\.$/, ''))).length, q).toBeGreaterThan(2);
  });
  it('the first who can says a line meant for several, and nobody says it if none can', () => {
    const t = 'if hob\nhob: Here.\nelse\nedda: He was here.\nfi\nhob|edda(sad): One of us.\nleft hob|edda\nhob: Alone.',
      who = (gone: string[]) => ({ here: new Set(all.filter((q) => !gone.includes(q))), gone: new Set(gone) });
    expect(linesFor(t, who([]))).toEqual(['hob: Here.', 'hob(sad): One of us.', 'left hob', 'hob: Alone.']);
    expect(linesFor(t, who(['hob']))).toEqual(['edda: He was here.', 'edda(sad): One of us.', 'left edda']);
    expect(linesFor('hob|edda: Hello.', who(['hob', 'edda']))).toEqual([]);
    // `!`: she never came along and is there on her own account; without that nobody knows, and somebody who is certainly there speaks
    const met = (here: string[], gone: string[] = []) =>
      linesFor('left isaura!|garrick\nisaura!|garrick: Hello.', { here: new Set(here), gone: new Set(gone) });
    expect(met(['garrick', 'new:isaura'])).toEqual(['left isaura', 'isaura: Hello.']);
    expect(met(['garrick', 'isaura'])).toEqual(['left isaura', 'isaura: Hello.']);
    expect(met(['garrick'])).toEqual(['left garrick', 'garrick: Hello.']);
    expect(met(['garrick', 'new:isaura'], ['isaura'])).toEqual(['left garrick', 'garrick: Hello.']);
  });
  it('the fallen and those who stayed in camp are silent during a battle, and back afterwards', () => {
    atHome(all, []);
    const b = start('c7', co(), ['edda', 'signe', 'hob'], 1);
    byId(b, 'edda')!.hp = 0;
    onField(b, all);
    expect(company.gone.has('edda')).toBe(true);
    expect(company.gone.has('lucan')).toBe(true);
    expect(company.here.has('hob')).toBe(true);
    expect(company.gone.has('hob')).toBe(false);
    byId(b, 'signe')!.carriedBy = 'hob';
    onField(b, all);
    expect(company.here.has('signe')).toBe(true);
    byId(b, 'signe')!.carriedBy = '*road';
    onField(b, all);
    expect(company.here.has('signe')).toBe(false);
    atHome(all, ['wystan']);
    expect(company.here.has('edda')).toBe(true);
    expect([...company.gone]).toEqual(['wystan']);
  });
  it('whoever is too badly hurt to fight speaks between battles, but not on the field', () => {
    const rest = all.filter((q) => q !== 'linnet');
    atHome([...rest, 'linnet', 'hurt:linnet'], []); // as the campaign tells it: the story keeps her
    onField(start('s5', co(rest), null, 1, undefined, ['linnet']), rest);
    expect(company.gone.has('linnet')).toBe(true);
    expect(company.here.has('finch')).toBe(true);
    expect(linesFor(SCENES.s5b!)).toContain("finch: She won't stop for a stranger. It has to be me.");
    atHome([...rest, 'linnet', 'hurt:linnet'], []);
    expect(company.gone.has('linnet')).toBe(false);
  });
  it('the story remembers how a battle went', () => {
    const b = start('c8', co(), null, 1);
    expect(witnessed(b)).toEqual([]);
    byId(b, 'pask')!.hp = 0;
    byId(b, 'cart2')!.hp = 0;
    expect(witnessed(b)).toEqual(['boss', 'broken']);
    const g = fresh(1, true);
    homecoming(g, b);
    expect(g.seen).toEqual(['saw:c8:kept', 'saw:c8:boss', 'saw:c8:broken']);
  });
  it("somebody who isn't with the company yet may speak", () => {
    atHome([], []);
    const b = start('c2', co(['tamsin', 'edda']), null, 1);
    onField(b, ['tamsin', 'edda']);
    expect(company.gone.has('magnus')).toBe(false);
  });
});

describe('when the captain of the Sworn falls', () => {
  const fell = (id: string, boss: string) => {
    const b = start(id, co(), null, 2),
      v = byId(b, boss)!,
      u = byId(b, 'tamsin')!;
    v.hp = 1;
    v.stats.def = v.stats.spd = v.stats.lck = 0;
    u.stats.skl = 60;
    [u.x, u.y] = [v.x, v.y + 1];
    const f = fight(b, u, u.items[0]!, v);
    return { b, f };
  };
  it('the others stop fighting and are out of the way', () => {
    for (const [id, boss] of [
      ['c5', 'joram'],
      ['c6', 'ferrers'],
      ['c7', 'strand'],
    ] as const) {
      const { b, f } = fell(id, boss),
        sworn = b.units.filter((u) => u.sworn && u.id !== boss);
      expect(f.dead).toEqual([boss]);
      expect(f.woke!.length).toBe(sworn.length);
      expect(sworn.length).toBeGreaterThan(3);
      for (const u of sworn) {
        expect(u.carriedBy).toBe('*road');
        expect(threat(b, u).size).toBe(0);
      }
      expect(b.units.some((u) => u.side === 'enemy' && !u.sworn && u.hp > 0 && !u.carriedBy)).toBe(true);
      expect(verdict(b)).toBeUndefined();
    }
  });
  it('nobody new comes under that oath, except the hunter', () => {
    const { b } = fell('c5', 'joram');
    b.turn = 5;
    expect(arrivals(b, 'enemy').flatMap((a) => a.units)).toEqual([]);
    const c = fell('c7', 'strand').b;
    c.turn = 4;
    expect(arrivals(c, 'enemy').flatMap((a) => a.units.map((u) => u.id))).toEqual(['garrick']);
  });
  it('other leaders hold nobody', () => {
    const { f } = fell('c2', 'rusk');
    expect(f.dead).toEqual(['rusk']);
    expect(f.woke).toBeUndefined();
  });
});
describe('faces', () => {
  it('somebody out of the crowd who helps looks the same on the field and beside their words, not like a foe', () => {
    const lost = all.filter((h) => h !== 'tamsin' && h !== 'emeric'),
      b = start('s15', co(['tamsin', 'emeric']), null, 1, undefined, lost),
      helpers = b.units.filter((u) => u.guest);
    expect(helpers.length).toBe(BATTLES.s15!.aid!.who.length);
    for (const u of helpers) expect(lookOf(u)).toEqual(villager(u.face!).look);
  });
  it('a face that a battle asks for has been painted', () => {
    const asked = Object.values(BATTLES).flatMap((d) => Object.values(d.foes).flatMap((f) => [f.face, f.look].filter(Boolean).map((x) => `${d.id} ${x}`)));
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((x) => !/ villager|:/.test(x) && ![CAST, BOSSES, PEOPLE].some((of) => x.split(' ')[1]! in of))).toEqual([]);
  });
});

describe('whoever has been struck down', () => {
  /** (what became of a leader is told in the scene after the battle, and who has to get somewhere is only turned back)
   *  everybody on the field with a name or a face of their own who can be struck down for good without losing the battle */
  const down = (d: Def): { id: string; face: string }[] =>
    d.friendly
      ? []
      : start(d.id, co([]), null, 1)
          .units.filter(
            (u) =>
              u.side !== 'player' &&
              !u.iron &&
              !u.to &&
              !u.boss &&
              !CAST[u.id] &&
              [u.face ?? '', u.id].some((k) => PEOPLE[k] || BOSSES[k]) &&
              !d.quotes?.[u.id]?.hurts,
          )
          .filter((u) => {
            const b = start(d.id, co([]), null, 1);
            byId(b, u.id)!.hp = 0;
            return verdict(b) !== 'lost';
          })
          .map((u) => ({ id: u.id, face: u.face ?? u.id }));
  const before = (id: string, out = new Set<string>()): Set<string> => {
    const p = byBattle(id)!;
    for (const n of [...p.needs, ...(p.floors ? p.floors.slice(0, p.floors.indexOf(id)) : [])])
      if (!out.has(n)) {
        out.add(n);
        before(n, out);
      }
    return out;
  };
  it('is not met again later, on any field, in any scene or after the end, unless somebody has asked how it went', () => {
    const wrong: string[] = [];
    let looked = 0;
    for (const d of Object.values(BATTLES)) {
      const past = before(d.id);
      for (const { id, face } of down(d)) {
        looked++;
        // (a side battle and a floor of the tower can be put off, so everything counts as later that needn't have been won before)
        for (const later of Object.keys(BATTLES).filter((q) => q !== d.id && !past.has(q))) {
          const e = BATTLES[later]!;
          if (Object.values(e.foes).some((f) => f.face === face)) wrong.push(`${d.id} ${id}: on the field of ${later}`);
          for (const s of [e.before, e.opening, e.after, ...(e.waves ?? []).map((w) => w.scene)]) {
            const ifs: string[] = [];
            for (const l of (SCENES[s ?? ''] ?? '').split('\n')) {
              if (l.startsWith('if ')) ifs.push(l);
              else if (l === 'fi') ifs.pop();
              else if (new RegExp(`^(${face}|${id})(\\(\\w+\\))?: `).test(l) && !ifs.some((q) => /saw:/.test(q))) wrong.push(`${d.id} ${id}: ${s}`);
            }
          }
        }
        const g = fresh(1, false);
        g.co.units = all.map(hero);
        if (after(g).some((p) => p.faces.includes(face))) wrong.push(`${d.id} ${id}: after the end`);
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
    expect(looked).toBeGreaterThan(2);
  });
});
describe('every text of the story', () => {
  it('is spelled as Americans do', () => {
    const all = [SCENES, BATTLES, CAST, FATES, TOGETHER, RECAP, PLACES].map((q) => JSON.stringify(q)).join();
    expect(all.length).toBeGreaterThan(300000);
    expect(
      all.match(
        /\b(grey\w*|towards|(col|fav|hon|neighb|harb|arm|lab)our\w*|centre\w*|whilst|learnt|spelt|(real|recogn|organ|apolog)ise\w*|straight away|needn't|shan't|rather a long)\b/gi,
      ) ?? [],
    ).toEqual([]);
  });
});
describe('talks between friends', () => {
  it('can be opened at any time, also in another season and after the end', () => {
    for (const [id, t] of Object.entries(SCENES).filter(([q]) => q.includes('+')))
      expect(t, id).not.toMatch(
        /\b(when|once|until|after) (this|it|all (of )?this|the war)('s| is)? ?(all )?over\b|after the war|behind the camp|this (spring|summer|fall|winter)\b/i,
      );
  });
});
