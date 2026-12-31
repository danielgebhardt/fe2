/** What a second look at the whole game found: replacing a game without room for the old one, reports, forecasts in the order of the blows, the last foes to arrive, two shortages at once. */
import { beforeEach, describe, expect, it } from 'vitest';
import { aside, fresh, keep, mended, raw, repair, settle, unsaved, type Game } from '../../src/game/save.ts';
import { trial } from '../../src/game/trial.ts';
import { KEY } from '../../src/name.ts';
import { byId, fight, forecast, toll, verdict } from '../../src/rules/battle.ts';
import { ITEMS } from '../../src/rules/data.ts';
import { equip, remedies, worry } from '../../src/rules/ready.ts';
import { arrivals, expected, hero, start, type Company } from '../../src/rules/setup.ts';
import { brings } from '../../src/rules/tower.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { SCENES } from '../../src/story/scenes.ts';
import { linesFor } from '../../src/story/script.ts';
import { NOT_YET, theirs } from '../present.ts';

const box = new Map<string, string>();
let full: (k: string) => boolean = () => false;
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full(k)) throw new Error('QuotaExceededError');
      box.set(k, v);
    },
    removeItem: (k: string) => void box.delete(k),
  },
});
const game = (...done: string[]): Game => ({ ...trial(done), slot: 1 }),
  all = Object.keys(CAST),
  co = (): Company => ({ units: all.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }),
  plain = <T>(x: T) => JSON.parse(JSON.stringify(x)) as T;
beforeEach(() => {
  box.clear();
  full = () => false;
});

describe('replacing a game', () => {
  it('leaves everything as it was when the old one cannot be set aside', () => {
    keep(game('p0', 'c1'));
    const was = box.get(`${KEY}.save1.v1`);
    full = (k) => k.includes('.before.');
    expect(settle(fresh(1, false), 1)).toBe(false);
    expect(box.get(`${KEY}.save1.v1`)).toBe(was);
    full = () => false;
    expect(settle(fresh(1, false), 1)).toBe(true);
    expect(aside()!.done).toEqual(['p0', 'c1']);
  });
  it('and when the new one cannot be written', () => {
    keep(game('p0', 'c1'));
    settle(game('p0'), 1);
    const was = new Map(box);
    full = (k) => k.includes('.save1.') || k.includes('.stamp.');
    expect(settle(fresh(1, false), 1)).toBe(false);
    expect(box).toEqual(was);
  });
  it('never writes over a game that is unreadable and has no copy', () => {
    box.set(`${KEY}.save1.v1`, '{"v":1,"co"');
    full = (k) => k.includes('.damaged.');
    expect(settle(fresh(1, false), 1)).toBe(false);
    expect(box.get(`${KEY}.save1.v1`)).toBe('{"v":1,"co"');
  });
  it('still lets somebody play where nothing can be kept at all', () => {
    full = () => true;
    const g = fresh(1, false);
    expect(settle(g, 1), 'it never says that it was kept').toBe(false);
    expect(raw(1), 'an empty slot is what the first page goes by').toBeNull();
    expect(keep(g)).toBe(false);
    expect(unsaved()).toBeTruthy();
  });
  it('offers a game again that could not be read once and can be now', () => {
    const g = game('p0', 'c1');
    box.set(`${KEY}.damaged.2.v1`, JSON.stringify(g));
    expect(mended().map((q) => q.done)).toEqual([['p0', 'c1']]);
    settle(mended()[0]!, 3);
    expect(mended()).toEqual([]);
  });
});
it('a thing that cannot be read costs only itself', () => {
  const g = plain(game('p0', 'c1')),
    n = g.co.units[0]!.items.length;
  g.co.units[0]!.items.push(null as never, { id: 'nonsense', uses: 1 });
  g.co.convoy.push(null as never);
  g.battle = plain(start('c2', g.co, null, 1));
  g.battle.units[0]!.items.push(null as never);
  g.battle.convoy.push(null as never);
  const r = repair(plain(g), 1)!;
  expect(r.co.units[0]!.items.length).toBe(n);
  expect(r.battle?.id).toBe('c2');
  expect([...r.co.convoy, ...r.battle!.convoy, ...r.battle!.units.flatMap((u) => u.items)].every((c) => c?.id)).toBe(true);
});
it("the others' turn is over before its report is read: the way back stays", () => {
  const g = game('p0', 'c1');
  g.battle = start('c2', g.co, null, 1);
  g.round = structuredClone(g.battle);
  g.battle.turn = 2;
  g.battle.phase = 'enemy';
  g.battle.dawn = true;
  g.battle.report = [{ who: 'tamsin', level: 3, gains: {} }];
  const r = repair(plain(g), 1)!;
  expect(r.battle!.dawn).toBe(true);
  expect(r.battle!.report!.length).toBe(1);
  expect(r.round!.turn).toBe(1);
  delete g.battle.dawn;
  expect(repair(plain(g), 1)!.round).toBeUndefined();
});

it('a victory that had a defeat written beside it is a victory', () => {
  const g = game();
  g.done = [];
  g.next = { id: 'p0', part: 'after', picked: null };
  g.defeat = { id: 'p0', picked: null };
  g.round = start('p0', g.co, null, 1);
  const r = repair(plain(g), 1)!;
  expect(r.defeat).toBeUndefined();
  expect(r.next).toEqual({ id: 'p0', part: 'after', picked: null });
});
describe('the forecast goes blow by blow', () => {
  const pair = () => {
    const b = start('c2', co(), null, 3),
      a = byId(b, 'tamsin')!,
      d = b.units.find((u) => u.side === 'enemy' && u.items.length)!;
    [d.x, d.y] = [a.x, a.y - 1];
    return { b, a, d };
  };
  it('nobody who is sure to have fallen strikes back', () => {
    const { b, a, d } = pair();
    a.stats.skl = 200;
    a.stats.pow = 30;
    d.stats.def = d.stats.spd = d.stats.lck = 0;
    d.stats.pow = 60;
    d.hp = 1;
    const f = forecast(b, a, a.items[0]!, d);
    expect(f.a.hit).toBe(100);
    expect(f.d.can).toBe(true);
    f.a.times = 2;
    expect(toll(f, a, d)).toMatchObject({ a: 0, back: false, blows: { a: 1, d: 0 } });
    expect(fight(b, a, a.items[0]!, d).blows.length).toBe(1);
  });
  it('and whoever may still stand does', () => {
    const { b, a, d } = pair();
    d.hp = 1;
    const f = forecast(b, a, a.items[0]!, d);
    f.a.hit = 99;
    f.a.times = f.d.times = 1;
    expect(toll(f, a, d)).toEqual({ a: f.d.dmg, d: f.a.dmg, back: true, blows: { a: 1, d: 1 }, tries: { a: 1, d: 1 } });
    f.a.hit = 100;
    d.hp = f.a.dmg + 1;
    f.a.times = 2;
    expect(toll(f, a, d)).toEqual({ a: f.d.dmg, d: f.a.dmg * 2, back: true, blows: { a: 2, d: 1 }, tries: { a: 2, d: 1 } });
  });
});
describe('the last foes to arrive', () => {
  for (const d of Object.values(BATTLES).filter((q) => q.waves?.some((w) => (w.side ?? 'enemy') === 'enemy')))
    it(`${d.id} is not won over their heads while they are announced`, () => {
      const b = start(d.id, co(), null, 1);
      for (b.turn = 1; b.turn < 30; b.turn++) {
        if (b.goal.kind === 'fetch' && b.turn === 3) b.read = 3;
        if (d.id === 's7' && b.turn % 3 === 0) b.units.find((u) => u.id === 'candles')!.y = Math.max(0, 24 - b.turn);
        arrivals(b, 'player', co());
        if (expected(b).length) {
          expect(b.flags.more, `turn ${b.turn}`).toBe(true);
          if (d.goal.kind === 'rout') {
            const c = structuredClone(b);
            for (const u of c.units) if (u.side === 'enemy') u.hp = 0;
            expect(verdict(c)).toBeUndefined();
          }
        }
        // (some only come once all the others are down)
        if (d.waves!.some((w) => w.next)) for (const u of b.units) if (u.side === 'enemy') u.hp = 0;
        arrivals(b, 'enemy');
      }
      expect(b.flags.more).toBe(false);
    });
});
describe('before a battle', () => {
  const both = () => hero(all.find((id) => CAST[id]!.cls === 'bishop')!),
    tome = Object.values(ITEMS).find((i) => i.kind === 'light' && i.rank === 'E')!.id;
  it('two things that run out are replaced one after the other', () => {
    const u = both();
    u.wexp.staff = Math.max(1, u.wexp.staff ?? 0);
    u.items = [
      { id: tome, uses: 1 },
      { id: 'heal', uses: 1 },
    ];
    const wagon = [
      { id: tome, uses: 40 },
      { id: 'heal', uses: 30 },
    ];
    expect(
      remedies(u, wagon)
        .map((c) => c.id)
        .sort(),
    ).toEqual([tome, 'heal']);
    equip(
      u,
      wagon,
      wagon.find((c) => c.id === tome)!,
    );
    expect(worry(u)).toMatch(/1 use/);
    expect(remedies(u, wagon).map((c) => c.id)).toEqual(['heal']);
    equip(u, wagon, wagon[0]!);
    expect(worry(u)).toBeNull();
  });
  it('a full bag never gives up the last staff for a tome, nor the last tome for a staff', () => {
    for (const first of [tome, 'heal']) {
      const u = both(),
        rest = first === tome ? 'heal' : tome;
      u.wexp.staff = Math.max(1, u.wexp.staff ?? 0);
      u.items = [{ id: rest, uses: 1 }, { id: first, uses: 1 }, ...[1, 2, 3].map(() => ({ id: 'vulnerary', uses: 3 }))];
      const wagon = [{ id: first, uses: 30 }];
      expect(remedies(u, wagon).map((c) => c.id)).toEqual([first]);
      expect(equip(u, wagon, wagon[0]!)).toEqual({ id: first, uses: 1 });
      expect(u.items.some((c) => c.id === rest)).toBe(true);
      expect(worry(u)).toMatch(/1 use/);
    }
  });
  it('"No staves" means none', () => {
    const u = both();
    u.wexp.staff = 251;
    u.items = ['heal', 'restore', tome].map((id) => ({ id, uses: 9 }));
    expect(brings('bare', u).map((c) => c.id)).toEqual([tome]);
  });
});
/** in a talk both are there */
const talkers = (id: string) => [
  ...(id.includes('+') ? id.split(':')[0]!.split('+') : []),
  ...Object.values(BATTLES).flatMap((d) => [
    ...(d.waves ?? []).filter((w) => w.scene === id).flatMap((w) => w.who.map(([k]) => d.foes[k]?.hero ?? k)),
    ...(d.talks ?? []).filter((t) => t.scene === id).flatMap((t) => [t.a, t.b]),
    ...[...Object.values(d.houses ?? {}), ...Object.values(d.villages ?? {})].filter((h) => h.scene === id && h.join).map((h) => h.join!),
  ]),
];
describe('no scene ends with a question that nobody is left to answer', () => {
  const may = all.filter((id) => !CAST[id]!.plot && !CAST[id]!.lead);
  for (const [id, text] of Object.entries(SCENES))
    it(id, () => {
      const sure = [...talkers(id), ...theirs(id), ...(NOT_YET.get(id) ?? [])],
        who = may.filter((q) => text.includes(q) && !sure.includes(q)),
        last = (gone: string[]) =>
          linesFor(text, { here: new Set(all.filter((q) => !gone.includes(q))), gone: new Set(gone) })
            .filter((l) => /^[\w]+(\(\w+\))?: /.test(l))
            .at(-1);
      if (last([])?.endsWith('?')) return;
      const sets = [who, ...who.map((q) => [q]), ...who.flatMap((q, i) => who.slice(i + 1).map((r) => [q, r]))];
      for (const s of sets) expect(last(s)?.endsWith('?') ?? false, `without ${s.join(', ')}: ${last(s)}`).toBe(false);
    });
});
