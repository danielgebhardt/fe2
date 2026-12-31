/** From a battle as it is written down to a battle that can be played. */
import { stoolsFor } from './stools.ts';
import { BATTLES, howOf, type Def, type Foe, type Wave } from '../story/battles.ts';
import { CAST, type Hero } from '../story/cast.ts';
import { capOf, CLASSES, ITEMS, STATS, type Kind } from './data.ts';
import { menace, peril, threat } from './ai.ts';
import { byId, key, take, unitAt } from './battle.ts';
import { owed, rising } from './corners.ts';
import { CALLS } from './names.ts';
import { doze, inStep, march } from './column.ts';
import { bars, shift } from './ground.ts';
import { called, drift, relief } from './feats.ts';
import { ahead, harden, lend, missed, stern, unlend, WELL, type Lead } from './pace.ts';
import { BOOK } from './book.ts';
import { checkIn, useful } from './tower.ts';
import type { Battle, Carried, Side, Unit } from './types.ts';

export const carried = (id: string): Carried => {
  const drop = id.startsWith('!'),
    k = drop ? id.slice(1) : id,
    i = ITEMS[k];
  if (!i) throw new Error(`no item ${k}`);
  return drop ? { id: k, uses: i.uses, drop } : { id: k, uses: i.uses };
};
/** somebody as they are when they come */
export function hero(id: string): Unit {
  if (!CAST[id]) throw new Error(`no hero ${id}`);
  return made(CAST[id]);
}
/** and when they come back after a long time */
export function returning(id: string): Unit {
  if (!CAST[id]) throw new Error(`no hero ${id}`);
  return made({ ...CAST[id], ...CAST[id].again });
}
function made(h: Hero): Unit {
  const id = h.id;
  return {
    id,
    name: h.name,
    cls: h.cls,
    level: h.level,
    exp: 0,
    stats: { ...h.stats },
    hp: h.stats.hp,
    grow: h.grow,
    items: h.items.map((i) => ({ ...i })),
    wexp: { ...h.wexp },
    side: 'player',
    x: 0,
    y: 0,
    done: false,
    spent: 0,
    lead: h.lead,
    face: id,
    ...(h.knack && { knack: h.knack }),
  };
}
let n = 0;
const small = (a: number) => {
  let t = (a + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** what only a few foes have; left out where there is none, so that a kept battle stays small */
const own = (f: Foe): Partial<Unit> => ({
  ...(f.to && { to: f.to }),
  ...(f.iron && { iron: true }),
  ...(f.mild && { mild: true }),
  ...(f.mov && { mov: f.mov }),
  ...(f.hero && f.sworn && { sworn: true }),
  ...(f.ear && { lord: { ear: f.ear, words: 0, heard: [] } }),
  ...(f.hunts && { hunts: true }),
  ...(f.leaves && { leaves: f.leaves }),
  ...(f.clever && { clever: true }),
  ...(f.notches?.length && { notches: f.notches.map(([at, does]) => ({ at, does })) }),
  ...(f.home && { home: true }),
  ...(f.firm && { firm: true }),
  ...(f.seeks && { seeks: f.seeks }),
  ...(f.heeds && { heeds: f.heeds }),
  ...(f.knack && { knack: f.knack }),
  ...(f.idle && { idle: f.idle }),
  ...((f.tender || f.idle === 'spear') && { tender: true }),
  ...(f.stirs && { stirs: f.stirs }),
  ...(f.nose && { nose: true }),
});
export function foe(f: Foe, x: number, y: number, key: string): Unit {
  if (f.hero) {
    const h = hero(f.hero);
    return { ...h, side: f.side ?? 'enemy', x, y, ai: f.ai, sight: f.sight, ...(f.face && { face: f.face }), ...own(f) };
  }
  const c = CLASSES[f.cls];
  if (!c) throw new Error(`no class ${f.cls}`);
  const s = { ...c.base },
    // (on the long scale somebody of the second class has been through the first one, and its numbers begin where that one ends)
    up = BOOK.long && c.tier === 2 ? Math.max(0, f.lv - 13) : f.lv - 1;
  // foes of one kind are not all the same: a little more of this, a little less of that
  STATS.forEach((k, i) => {
    const g = (c.grow[k] * up) / 100;
    s[k] = Math.min(capOf(c)[k], Math.max(0, Math.floor(g + small(x * 31 + y * 17 + i * 7)) + s[k] + (f.plus?.[k] ?? 0)));
  });
  if (c.tier === 2) {
    const t = 9;
    STATS.forEach((k) => {
      s[k] = Math.min(capOf(c)[k], s[k] + Math.floor(((c.grow[k] * t) / 100) * 0.35));
    });
  }
  s.lck = Math.min(s.lck, f.boss ? 8 : 3) + (f.plus?.lck ?? 0);
  const items = f.items.map(carried),
    wexp: Unit['wexp'] = {};
  for (const [k, v] of Object.entries(c.kinds) as [Kind, number][]) wexp[k] = v;
  for (const it of items) {
    const i = ITEMS[it.id]!;
    if (i.kind !== 'use' && i.kind !== 'key' && c.kinds[i.kind] !== undefined)
      wexp[i.kind] = Math.max(wexp[i.kind] ?? 0, { E: 1, D: 31, C: 71, B: 121, A: 181, S: 251 }[i.rank!]);
  }
  return {
    id: f.id ?? `${key}${++n}`,
    name: f.name ?? c.name,
    cls: f.cls,
    level: f.lv,
    exp: 0,
    stats: s,
    hp: s.hp,
    items,
    wexp,
    side: f.side ?? 'enemy',
    x,
    y,
    done: false,
    spent: 0,
    ai: f.ai ?? 'charge',
    sight: f.sight,
    boss: f.boss,
    face: f.face,
    look: f.look,
    sworn: f.sworn,
    ...own(f),
  };
}
/** somebody out of a tale (`Def.guests`) or of another story (`Def.along`), on the company's side for as long as it lasts */
function guest(d: Def, id: string, /** steps the foes are better by: a strong company must not find it harder to protect them */ up = 0): Unit {
  const { lead, ...f } = (d.guests ?? d.along)![id]!,
    u = harden({ ...foe({ ...f, id, face: f.face ?? id }, 0, 0, id), ...(d.along && { guest: true, ai: undefined }) }, up);
  if (d.along) mark(d, u);
  return { ...u, side: 'player', lead, ...(f.group && { group: f.group }), grow: { ...CLASSES[f.cls]!.grow } };
}
/** writes on everything a guest has brought that it is theirs. Not by its kind alone: somebody may hand them another one just like it. */
export function mark(d: Def, u: Unit) {
  const own = [...(d.along?.[u.id]?.items ?? [])];
  for (const c of u.items) {
    const i = own.indexOf(c.id);
    if (i < 0) continue;
    own.splice(i, 1);
    c.of = u.id;
  }
}
export type Company = {
  units: Unit[];
  bonds: Record<string, number>;
  ranks: Record<string, number>;
  gold: number;
  convoy: Carried[];
  casual: boolean;
  /** those who come back in this battle */ back?: string[];
  /** a made-up company: the foes are as they are written down, whatever its levels are */ even?: boolean;
};
/** the places where people may stand at the start: the fixed ones and the free ones */
export function places(d: Def): { fixed: Record<string, [number, number]>; free: [number, number][] } {
  const fixed: Record<string, [number, number]> = {},
    free: [number, number][] = [];
  d.marks.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === '+') free.push([x, y]);
      else if (d.start[c]) fixed[d.start[c]!] = [x, y];
    }),
  );
  return { fixed, free };
}
/** who isn't there for the places a battle keeps for them: whoever has fallen for good (`lost`), and whoever only comes along if the company has won them over in another battle, and never did. (A company of nobody at all is a look at the map.) */
export const missing = (d: Def, units: { id: string }[], lost: string[]): string[] => [
  ...lost,
  ...Object.values(d.start).filter(
    (h) =>
      units.length &&
      !d.along?.[h] &&
      !lost.includes(h) &&
      !units.some((u) => u.id === h) &&
      Object.values(BATTLES).some((q) => q !== d && Object.values(q.foes).some((f) => f.hero === h)),
  ),
];
/** has been hurt too badly to fight, but stands there all the same until somebody calls them */
const heldLast = (d: Def, h: string) => d.held?.last === h;
/** the tiles people may be put on before a battle: also the one of somebody who would always stand there, but has fallen for good */
export const spare = (d: Def, lost: string[]): [number, number][] => {
  const { fixed, free } = places(d);
  return [...free, ...Object.keys(fixed).flatMap((h) => (lost.includes(h) && !heldLast(d, h) ? [fixed[h]!] : []))];
};
/** the same in a battle that has been set up */
export const standing = (b: Battle): [number, number][] => {
  const d = BATTLES[b.id]!;
  return spare(
    d,
    Object.values(d.start).filter((h) => !b.units.some((u) => u.id === h)),
  );
};
/** those who only come along in the course of this battle */
export const joins = (d: Def) =>
  new Set(
    [
      ...(d.waves ?? []).filter((w) => w.side === 'player').flatMap((w) => w.who.map((q) => q[0])),
      ...Object.values(d.houses ?? {}).map((h) => h.join),
      ...Object.values(d.foes).map((f) => f.hero),
    ].filter((x): x is string => !!x),
  );
/** somebody who stood against the company, or ran from it, is one of its people now: nothing they only had for that battle stays with them */
export function joined(u: Unit) {
  unlend(u);
  if (u.to || u.iron || u.mild) {
    // (what they have learned to walk since is theirs)
    const slow = Object.values(BATTLES).flatMap((d) => Object.values(d.foes).filter((f) => f.hero === u.id && f.mov))[0]?.mov ?? 0;
    u.mov = (u.mov ?? 0) - slow || undefined;
  }
  u.side = 'player';
  u.ai = u.sight = u.to = u.iron = u.mild = u.sworn = undefined;
  u.lord = u.hunts = u.leaves = u.clever = u.home = u.post = u.firm = undefined;
  u.seeks = u.heeds = u.frost = u.held = u.notches = u.guarded = undefined;
  u.idle = u.tender = u.called = u.stirs = u.nose = undefined;
}
/** how many people can be chosen besides those who are there anyway; whoever has fallen for good takes nobody's place */
export const seats = (d: Def, lost: string[]): number =>
  d.guests ? 0 : Math.max(0, (d.slots ?? 99) - Object.values(d.start).filter((h) => !lost.includes(h)).length);
/** Where the goal counts the company's own people, whoever stays at home would make it easier, so every place has to be filled as long as there is anybody for it. The player still picks who it is. */
export const everyPlace = (d: Def) => d.goal.kind === 'wake';
/** who was hurt in the scene before this battle and stays out of it */
export const hurt = (d: Def, units: { id: string }[]): string | undefined => d.absent?.find((id) => units.some((u) => u.id === id));
export const MOST_SHORT = 9;
/** how many people this company is short of, at most `MOST_SHORT`: too few are left to fill the places of the battle. In the first game only where there is a crowd. Whoever could come but stays at home doesn't count. Those who come back in the middle of it (`Company.back`) fill no place at the beginning. */
export const few = (d: Def, units: { id: string }[], lost: string[]): number =>
  d.crowd || BOOK.short ? Math.min(MOST_SHORT, missed(d.id, unfilled(d, units, lost), d.slots ?? 0)) : 0;
/** places of the battle that nobody is left to fill */
function unfilled(d: Def, units: { id: string }[], lost: string[]): number {
  const gone = missing(d, units, lost),
    there = new Set([...units.map((u) => u.id), ...Object.values(d.start)].filter((h) => !gone.includes(h))),
    out = hurt(d, units);
  if (out) there.delete(out);
  return Math.max(0, (d.slots ?? 0) - there.size);
}
/** how a battle works, as the page before it says it: with the numbers it will begin with for this company */
export const howAhead = (d: Def, units: { id: string }[], lost: string[]): string =>
  howOf(d, { id: d.id, few: few(d, units, lost), lost: missing(d, units, lost) });
/** two of the crowd stay away for each person the company is short of */
const crowd = (l: [string, number, number][] | undefined, short = 0) => (l ?? []).slice(0, Math.max(0, (l ?? []).length - 2 * short));
/** so many of those who only step in where hardly anybody is left (`Def.aid`): one for every second person the company is short of, or as many as have been called by then */
const helpers = ({ who, from }: NonNullable<Def['aid']>, short: number) =>
  Math.min(who.length, from ? from.filter((n) => short >= n).length : Math.ceil(short / 2));
/** what is said about them: when the battle begins, and in the menu for as long as it lasts. It goes by who has really come: a battle kept by an older version may have begun without them. */
export const aided = (d: Def, b: Pick<Battle, 'units'>): string | undefined => {
  const names = new Set(d.aid?.who.map(([c]) => (d.along?.[c] ?? d.foes[c])!.name)),
    n = b.units.filter((u) => (u.guest || u.side === 'ally') && names.has(u.name)).length;
  return n ? d.aid!.note[n > 1 ? 1 : 0] : undefined;
};
/** what somebody with full hands has put into the wagon to take what they were given (`Def.gives`) */
export const stowed = (b: Battle): string[] =>
  (BATTLES[b.id]!.gives ?? []).flatMap(([w, i]) => {
    const f = Object.keys(b.flags).find((k) => k.startsWith(`gave:${w}:`)),
      out = f?.split(':')[2],
      who = byId(b, w)?.name;
    return !out
      ? []
      : out === i
        ? [`${who}'s hands are full, so the ${ITEMS[i]!.name} is in the wagon.`]
        : [`${who} has a ${ITEMS[i]!.name} in hand now. The ${ITEMS[out]!.name} is in the wagon.`];
  });
/** and all the others are a level weaker for each, where there is a crowd; and their leaders have a notch less for every three, everywhere: whoever has to do it alone needs a whole turn for each */
const eased = (d: Def, f: Foe, short = 0): Foe => {
  if (!short || f.hero || (f.side ?? 'enemy') !== 'enemy') return f;
  return { ...f, notches: f.notches?.slice(Math.floor(short / 3)), lv: d.crowd ? Math.max(1, f.lv - short) : f.lv };
};
/** how many steps better the foes of this battle are for this company */
export const stiffer = (d: Def, co: Company, lost: string[]): number =>
  co.even
    ? 0
    : ahead(
        d.id,
        // (those who only come back in the middle of it don't count yet, or the page and the battle would each have an answer of their own)
        co.units.filter((u) => !co.back?.includes(u.id)),
        d.slots,
        unfilled(
          d,
          co.units.filter((u) => !co.back?.includes(u.id)),
          lost,
        ),
      );
/** What the foes of this battle are like for this company, both halves of it: so many steps better, a level weaker for each of so many missing people, and how many more or fewer of them come from the first turn to the last. The battle and the page before it go by this. */
export const outlook = (
  d: Def,
  co: Company,
  lost: string[],
): {
  up: number;
  short: number;
  more: number;
  /** what a foe has more than usual, both halves together, on average: less than nothing where missing people count for more than the steps */ net: () => {
    hp: number;
    skl: number;
    rest: number;
  };
  /** what their leaders have on top of it */ lead: () => Lead;
} => {
  const up = stiffer(d, co, lost),
    short = few(
      d,
      co.units.filter((u) => !co.back?.includes(u.id)),
      lost,
    ),
    away = (l: [string, number, number][] | undefined) => (l ?? []).length - crowd(l, short).length,
    stay = [d.crowd, ...(d.waves ?? []).filter((w) => (w.side ?? 'enemy') === 'enemy').map((w) => w.crowd)].reduce((s, l) => s + away(l), 0);
  const net = () => {
    const all = Object.values(d.foes)
        .filter((f) => !f.hero && !f.iron && (f.side ?? 'enemy') === 'enemy')
        .map((f) => [foe(f, 0, 0, 'q').stats, harden(foe(eased(d, f, short), 0, 0, 'q'), up).stats] as const),
      mean = (of: (s: Unit['stats']) => number) => Math.round(all.reduce((n, [was, is]) => n + of(is) - of(was), 0) / Math.max(1, all.length));
    return { hp: mean((s) => s.hp), skl: mean((s) => s.skl), rest: mean((s) => (s.pow + s.spd + s.def + s.res) / 4) };
  };
  const come = [d.keen, ...(d.waves ?? []).map((w) => w.keen)].reduce((s, l) => s + Math.min(up, l?.length ?? 0), 0);
  const lead = (): Lead => {
    const theirs = Object.values(d.foes).filter((f) => (f.side ?? 'enemy') === 'enemy'),
      who = up ? theirs.filter((f) => f.tougher) : [],
      count = (f: Foe) => eased(d, f, short).notches?.length ?? 0;
    return {
      more: who.length ? stern(up) : 0,
      of: who.length,
      all: theirs.filter((f) => f.boss).length,
      notch: who.length > 0 && who.every((f) => count(tougher(f, up)) > count(f)),
    };
  };
  return { up, short, more: come - stay, net, lead };
};
/** a leader as a company that is so many steps ahead meets them */
const tougher = (f: Foe, up = 0): Foe => (f.tougher?.length && up >= WELL ? { ...f, notches: f.tougher } : f);
/** a foe as this battle has them: weaker where the company is short of people, better where it is ahead of the story. Every place that brings foes goes through here. */
const enlist = (b: Pick<Battle, 'id' | 'few' | 'ahead' | 'stern'>, f: Foe, x: number, y: number, key: string): Unit => {
  if (f.hero) return f.side === 'ally' ? lend(foe(f, x, y, key), b.ahead) : foe(f, x, y, key);
  const more = b.stern && f.tougher ? b.ahead : 0,
    u = harden(foe(eased(BATTLES[b.id]!, tougher(f, more), b.few), x, y, key), b.ahead);
  for (const s of ['def', 'res'] as const) u.stats[s] += stern(more);
  return u;
};
export function start(
  id: string,
  co: Company,
  picked: string[] | null,
  seed = 1,
  spots?: Record<string, [number, number]>,
  /** who has fallen for good and doesn't come back, whatever the plan says */ fallen: string[] = [],
): Battle {
  const d = BATTLES[id];
  if (!d) throw new Error(`no battle ${id}`);
  const lost = missing(d, co.units, fallen);
  n = 0;
  const { fixed } = places(d),
    units: Unit[] = [],
    { up, short } = outlook(d, co, lost),
    band = { id, few: short, ahead: up, stern: up > 0 };
  const put = (u: Unit, x: number, y: number) => {
    u.x = x;
    u.y = y;
    u.hp = u.stats.hp;
    u.done = false;
    u.spent = 0;
    u.status = undefined;
    u.carries = u.carriedBy = undefined;
    joined(u);
    units.push(u);
  };
  for (const [h, [x, y]] of Object.entries(fixed))
    if (d.guests || d.along?.[h]) put(guest(d, h, up), x, y);
    else if (!lost.includes(h)) put(structuredClone(co.units.find((u) => u.id === h) ?? hero(h)), x, y);
    // whoever has to be called last stands there also if they are too badly hurt to fight, and only for this: nothing of it comes home
    else if (heldLast(d, h)) put({ ...hero(h), items: [], guest: true }, x, y);
  const later = joins(d),
    out = hurt(d, co.units),
    chosen = (u: Unit) => !picked || picked.includes(u.id),
    rest = co.units
      .filter((u) => u.id !== out && !fixed[u.id] && !later.has(u.id) && (chosen(u) || everyPlace(d)))
      .sort((p, q) => Number(chosen(q)) - Number(chosen(p)))
      .sort((p, q) => (d.rule ? Number(useful(d.rule, q)) - Number(useful(d.rule, p)) : 0))
      .slice(0, seats(d, lost));
  const open = spare(d, lost).filter((p) => !Object.values(spots ?? {}).some((q) => q[0] === p[0] && q[1] === p[1]));
  if (d.split !== undefined) deal(d.split, rest, open, Object.values(fixed));
  const placed = new Set<string>();
  for (const u of rest) {
    const own = spots?.[u.id],
      p = own ?? open.shift();
    if (p) {
      put(structuredClone(u), ...p);
      if (!own) placed.add(u.id);
    }
  }
  d.marks.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (!' +=-*'.includes(c) && !d.start[c]) {
        const f = d.foes[c];
        if (!f) throw new Error(`${id}: no foe ${c}`);
        const u = enlist(band, f, x, y, c);
        if (d.post?.who.some(([k, px, py]) => k === c && px === x && py === y)) u.post = true;
        units.push(u);
      }
    }),
  );
  for (const [c, x, y] of [...crowd(d.crowd, short), ...(d.keen ?? []).slice(0, up)]) units.push(enlist(band, d.foes[c]!, x, y, c));
  for (const [c, x, y] of d.aid?.who.slice(0, helpers(d.aid, short)) ?? [])
    if (d.along?.[c]) put(guest(d, c, up), x, y);
    else units.push(foe(d.foes[c]!, x, y, c));
  if (d.column)
    d.column.lanes.forEach((y, l) => {
      for (let x = 0; x < d.rows[0]!.length; x++)
        if (inStep(d.column!, l, x, 0) && !units.some((u) => u.x === x && u.y === y)) units.push(doze(foe(d.foes[d.column!.foe]!, x, y, d.column!.foe)));
    });
  const b: Battle = {
    id,
    ...(d.goal.kind === 'paper' && { paper: { by: d.goal.first, got: [] } }),
    rows: [...d.rows],
    levels: d.levels,
    turn: 1,
    phase: 'player',
    units,
    gone: [],
    gold: co.gold,
    seed: seed >>> 0,
    goal: d.goal,
    flags: {},
    bonds: { ...co.bonds },
    ranks: { ...co.ranks },
    convoy: d.guests ? [] : co.convoy.map((c) => ({ ...c })), // (nobody in a tale can reach into the wagon)
    ...(short && { few: short }),
    ...(up && { ahead: up, stern: true }),
    casual: co.casual,
    ...(d.along && { marked: true }),
    found: [],
  };
  if (d.boats) {
    b.boats = d.boats.list.map(() => ({}));
    for (const i of drift(b).came) aboard(b, i);
  }
  if (d.goal.kind === 'winch') b.wound = 0;
  b.stools = stoolsFor(id, units.filter((u) => u.side === 'player').length);
  if (b.stools === undefined) delete b.stools;
  for (const [w, i] of d.gives ?? []) {
    const u = units.find((q) => q.id === w);
    if (!u || u.items.some((c) => c.id === i)) continue;
    const out = take(b, u, carried(i), true);
    if (out) b.flags[`gave:${w}:${out}`] = true;
  }
  for (const [x, y] of bars(d).first) b.rows[y] = `${b.rows[y]!.slice(0, x)}B${b.rows[y]!.slice(x + 1)}`;
  if (d.waves?.some((w) => w.side !== 'player')) b.flags.more = true;
  if (d.rule) checkIn(b, d.rule);
  if (d.rule === 'mirror') doubles(b, d, co);
  if (d.held) {
    const first = d.held.or.find(([id]) => units.some((u) => u.id === id))?.[0];
    for (const u of units) if (u.side === 'player' && !d.held.but.includes(u.id) && u.id !== first) u.held = CALLS;
  }
  shift(b); // the ground as it is on the first turn: nobody plans a way over what is gone when the battle begins
  const own = units.filter((u) => u.side === 'player' && placed.has(u.id));
  // (each bank for itself, or one of the two would be left with fewer people)
  for (const bank of d.split === undefined ? [() => true] : [(y: number) => y < d.split!, (y: number) => y >= d.split!]) {
    const who = own.filter((u) => bank(u.y));
    shelter(b, who);
    // (where the company stands around somebody who must not fall, a free tile leaves a gap in the ring, and the battle is lost by it)
    spareThem(b, who, d.life ? [] : standing(b).filter(([x, y]) => bank(y) && !unitAt(b, x, y)));
  }
  return b;
}
/** the lead is where the company wanted to get to: it has been read, or somebody is met there and comes along */
export function reads(b: Battle): Unit | undefined {
  const d = BATTLES[b.id]!,
    f = d.finds;
  b.read = b.turn;
  if (!f) return;
  const at = beside(b, ...f.at) ?? f.at,
    u = guest(d, f.id, b.ahead);
  Object.assign(u, { x: at[0], y: at[1] });
  b.units.push(u);
  return u;
}
/** who is aboard a boat that has just come */
export function aboard(b: Battle, i: number): Unit[] {
  const o = BATTLES[b.id]!.boats!.list[i]!,
    y = b.boats![i]!.y!;
  n = b.units.length;
  return o.crew.flatMap(([k, dx, dy]) => {
    if (unitAt(b, o.x + dx, y + dy)) return [];
    const u = enlist(b, BATTLES[b.id]!.foes[k]!, o.x + dx, y + dy, `${k}b${i}`);
    b.units.push(u);
    return [u];
  });
}
/** a floor of the tower: its people have dressed up as the company, one for each of them, on the tiles marked `*`. Whoever brings fewer people than could come meets some of those as well who stayed downstairs, the best ones first. */
function doubles(b: Battle, d: Def, co: Company) {
  const at = d.marks.flatMap((r, y) => [...r].flatMap((c, x): [number, number][] => (c === '*' ? [[x, y]] : [])));
  const came = b.units.filter((v) => v.side === 'player'),
    home = co.units
      .filter((v) => !came.some((u) => u.id === v.id))
      .sort((p, q) => (BOOK.long ? q.level - p.level : CLASSES[q.cls]!.tier * 20 + q.level - CLASSES[p.cls]!.tier * 20 - p.level))
      .slice(0, Math.max(0, (d.slots ?? 0) - came.length));
  for (const [i, u] of [...came, ...home].entries()) {
    const p = at[i];
    if (!p) break;
    const v = structuredClone(u);
    Object.assign(v, { id: `double:${u.id}`, name: `Not ${u.name}`, side: 'enemy', x: p[0], y: p[1], lead: undefined, stored: undefined, ai: 'charge' });
    // (what belongs to one person alone would lie dead in another's hands)
    v.items = v.items
      .map((c) => (ITEMS[c.id]!.only === u.id ? carried('steelsword') : c))
      .filter((c) => ITEMS[c.id]!.kind !== 'use' && ITEMS[c.id]!.kind !== 'key');
    v.wexp.sword = v.wexp.sword && Math.max(v.wexp.sword, 31);
    // (they have only been practicing for two weeks)
    v.hp = v.stats.hp = Math.round(v.stats.hp * 0.75);
    v.stats.pow = Math.round(v.stats.pow * 0.9);
    b.units.push(v);
  }
}
/** two banks: healers, those who are hard to hurt and all the others are dealt out one by one, so that neither side is helpless. The player can still change it. */
function deal(row: number, who: Unit[], free: [number, number][], fixed: [number, number][]) {
  const sort = (u: Unit) => (CLASSES[u.cls]!.kinds.staff ? 0 : CLASSES[u.cls]!.plays ? 3 : u.stats.def >= 11 ? 1 : 2),
    banks = [free.filter((p) => p[1] < row), free.filter((p) => p[1] >= row)] as const,
    n = [fixed.filter((p) => p[1] < row).length, fixed.filter((p) => p[1] >= row).length] as [number, number],
    out: [number, number][] = [];
  who.sort((p, q) => sort(p) - sort(q));
  for (let i = 0, last = 1; i < who.length; i++) {
    let k: 0 | 1 = n[0] === n[1] ? ((1 - last) as 0 | 1) : n[0] < n[1] ? 0 : 1;
    if (!banks[k].length) k = (1 - k) as 0 | 1;
    const p = banks[k].shift();
    if (!p) break;
    n[k]++;
    last = k;
    out.push(p);
  }
  free.splice(0, free.length, ...out);
}
/** whoever is hurt easily doesn't stand where the foes can get at them first: the same tiles, the toughest on the most dangerous ones */
function shelter(b: Battle, who: Unit[]) {
  const foes = b.units.filter((u) => u.side === 'enemy' && u.ai !== 'none').map((u) => ({ u, t: threat(b, u) }));
  if (!foes.length || who.length < 2) return;
  const danger = ([x, y]: [number, number]) =>
    foes.reduce((n, f) => n + (f.t.has(key(b, x, y)) ? 100 : 0), 0) - Math.min(...foes.map((f) => Math.abs(f.u.x - x) + Math.abs(f.u.y - y)));
  const tiles = who
      .map((u): [number, number] => [u.x, u.y])
      .map((p) => ({ p, n: danger(p) }))
      .sort((p, q) => q.n - p.n),
    tough = (u: Unit) => u.stats.hp + u.stats.def * 2;
  [...who]
    .sort((p, q) => tough(q) - tough(p))
    .forEach((u, i) => {
      [u.x, u.y] = tiles[i]!.p;
    });
}
/**
 * The toughest is not always the one who stands it best (an arrow at a rider of the air, a spell at a knight): nobody stays where they could fall before they have moved, as long as somebody else could stand there or a tile of the company's is still free (`empty`).
 * Whoever is safe keeps their tile, unless it is needed and there is another one for them. Changing places comes first where both would do: whoever goes to a free tile leaves a gap in front.
 */
export function spareThem(b: Battle, who: Unit[], empty: [number, number][]) {
  const spots = [...who.map((u): [number, number] => [u.x, u.y]), ...empty],
    foes = b.units.filter((u) => u.side === 'enemy' && u.ai !== 'none'),
    wrong = (n: number, u: Unit) => (n < u.hp ? 0 : 20 + n - u.hp),
    put = (at: number[]) => {
      for (const [i, u] of who.entries()) [u.x, u.y] = spots[at[i]!]!;
    },
    /** stands everybody there: where the foes get to then, and what is wrong with it all in all */
    stand = (at: number[]) => {
      put(at);
      const reach = foes.map((u) => menace(b, u));
      return { at, reach, all: who.reduce((n, u) => n + wrong(peril(b, reach, u).n, u), 0) };
    };
  let best = stand(who.map((_, i) => i));
  // one change after the other: whatever looks better is tried, the best first. Where a foe gets to also goes by who stands where, so it is only kept if it really is better
  for (let round = 0; round < who.length && best.all; round++) {
    const { at, reach, all } = best,
      harm = (i: number, t: number) => wrong(peril(b, reach, who[i]!, ...spots[t]!).n, who[i]!),
      steps: { at: number[]; n: number }[] = [];
    for (const i of who.keys()) {
      const now = harm(i, at[i]!);
      if (!now) continue;
      for (const t of spots.keys()) {
        const j = at.indexOf(t);
        if (j === i) continue;
        const n = j < 0 ? harm(i, t) + (t < who.length ? 0 : 0.01) - now : harm(i, t) + harm(j, at[i]!) - now - harm(j, t);
        if (n < 0) steps.push({ at: at.map((q, k) => (k === i ? t : k === j ? at[i]! : q)), n });
      }
    }
    for (const s of steps.sort((p, q) => p.n - q.n)) {
      const next = stand(s.at);
      if (next.all < all) {
        best = next;
        break;
      }
    }
    if (best.all === all) break;
  }
  put(best.at);
}
const follows = (b: Battle, w: Wave) => `sprung:next${BATTLES[b.id]!.waves!.indexOf(w)}`;
/** the turn on which a wave arrives; never, as long as what it waits for hasn't happened */
const comes = (b: Battle, w: Wave): number =>
  b.early?.[BATTLES[b.id]!.waves!.indexOf(w)] ??
  (!w.who.length && !(w.keen && b.ahead)
    ? Infinity // (only for a company that is ahead)
    : w.next
      ? b.flags[follows(b, w)]
        ? 0
        : BATTLES[b.id]!.waves!.find((q) => q.next && !b.flags[follows(b, q)]) === w && !b.units.some((u) => u.side === 'enemy' && u.hp > 0 && !u.carriedBy)
          ? b.turn
          : Infinity
      : w.past
        ? b.flags[`sprung:${w.past.y}`]
          ? 0
          : b.units.some((u) => u.id === w.past!.id && u.hp > 0 && u.y <= w.past!.y)
            ? b.turn
            : Infinity
        : w.read
          ? b.read === undefined
            ? Infinity
            : b.read + w.turn
          : w.turn);
/** where foes will arrive as soon as the player's turn is over: really played on a copy, so that somebody who stands on their place now sees them beside it */
export function expected(b: Battle): [number, number][] {
  const soon = (BATTLES[b.id]!.waves ?? []).some((w) => (w.side ?? 'enemy') === 'enemy' && comes(b, w) === b.turn);
  if (!soon && !called(b, b.turn).length && !relief(b).length && !rising(b).length) return [];
  return arrivals(structuredClone(b), 'enemy').flatMap((a) =>
    a.ways ? [] : a.units.filter((u) => u.side === 'enemy').map((u): [number, number] => [u.x, u.y]),
  );
}
/** whether more foes are on the way: in the player's part of a turn those of the same turn still are (who comes to a bell or takes a place at a gate comes on and on, and doesn't count) */
export const onTheWay = (b: Battle, side: Side = b.phase): boolean =>
  (BATTLES[b.id]!.waves ?? []).some((w) => (w.side ?? 'enemy') === 'enemy' && (side === 'enemy' ? comes(b, w) > b.turn : comes(b, w) >= b.turn));
/** this tile, or the nearest free one within three steps */
function beside(b: Battle, x0: number, y0: number): [number, number] | null {
  const free = (x: number, y: number) =>
    y >= 0 &&
    y < b.rows.length &&
    x >= 0 &&
    x < b.rows[0]!.length &&
    !b.units.some((u) => u.hp > 0 && !u.carriedBy && u.x === x && u.y === y) &&
    !'~^#KvcGBbRUYytZEI%&!({>9<'.includes(b.rows[y]![x]!);
  for (let r = 0; r < 4; r++)
    for (let dx = -r; dx <= r; dx++) for (let dy = -(r - Math.abs(dx)); dy <= r - Math.abs(dx); dy++) if (free(x0 + dx, y0 + dy)) return [x0 + dx, y0 + dy];
  return null;
}
export type Arrival = {
  units: Unit[];
  /** the bell they came to */ bell?: [number, number];
  note?: string;
  scene?: string;
  /** the steps of a column that goes on marching */ ways?: { id: string; way: [number, number][]; off: boolean }[];
};
/** who arrives on this turn; those whose place is taken stand beside it */
export function arrivals(b: Battle, side: 'enemy' | 'player', co?: Company): Arrival[] {
  const d = BATTLES[b.id]!,
    out: Arrival[] = [];
  n = b.units.length; // the same names, whether the game was closed in between or not
  if (d.column && side === 'enemy') {
    const c = d.column,
      W = b.rows[0]!.length,
      ways = march(b),
      units: Unit[] = [];
    c.lanes.forEach((y, l) => {
      for (let x = W - c.pace; x < W; x++)
        if (inStep(c, l, x, b.turn) && !unitAt(b, x, y)) {
          const u = doze(foe(d.foes[c.foe]!, x, y, `${c.foe}w${b.turn}`));
          b.units.push(u);
          units.push(u);
        }
    });
    out.push({ units, ways });
  }
  if (side === 'enemy') {
    const send = (who: [string, number, number][], tag: string, post = false): Unit[] =>
      who.flatMap(([k, x0, y0]) => {
        const at = beside(b, x0, y0);
        if (!at) return [];
        const u = enlist(b, d.foes[k]!, ...at, `${k}${tag}${b.turn}`);
        u.done = true;
        if (post) u.post = true;
        b.units.push(u);
        return [u];
      });
    for (const { at, who } of called(b, b.turn)) out.push({ units: send(who, 'r'), bell: at });
    // those who guard the corners get up again, good as new
    const up = rising(b).flatMap((c) => {
      const u = byId(b, c.by)!,
        at = beside(b, ...c.at);
      if (!at) return [];
      Object.assign(u, { x: at[0], y: at[1], hp: u.stats.hp, done: true, back: true });
      delete b.down![c.by];
      return [u];
    });
    if (up.length) out.push({ units: up, note: up.length > 1 ? `${up.length} of the men of cloth get up again.` : `${up[0]!.name} gets up again.` });
    const men = relief(b);
    if (men.length) out.push({ units: send(men, 'g', true), note: d.post![men.length > 1 ? 'note' : 'one'] });
  }
  if (side === 'player' && d.rest?.turn === b.turn && co) {
    const units = co.units
      .filter((q) => !byId(b, q.id))
      .flatMap((q, i) => {
        const at = beside(b, ...d.rest!.at[i % d.rest!.at.length]!);
        if (!at) return [];
        const u: Unit = { ...structuredClone(q), x: at[0], y: at[1], hp: q.stats.hp, done: false, spent: 0, past: undefined };
        joined(u);
        b.units.push(u);
        return [u];
      });
    if (units.length) out.push({ units, note: d.rest.note });
  }
  // somebody who comes over by themselves, if nobody has talked to them yet
  if (side === 'player' && d.turns?.turn === b.turn) {
    const { id, scene } = d.turns,
      u = byId(b, id);
    if (u && u.hp > 0 && u.side !== 'player') {
      joined(u);
      u.done = false;
      for (const t of d.talks ?? []) if (t.b === id) b.flags[t.scene] = true;
      out.push({ units: [u], scene });
    }
  }
  if (side === 'player') {
    const more = owed(b).flatMap((c, i) => {
      const at = beside(b, ...d.rest!.at[i % d.rest!.at.length]!);
      if (!at) return [];
      const u = foe(d.foes[c.else]!, ...at, `${c.else}o${b.turn}`);
      b.units.push(u);
      return [u];
    });
    if (more.length)
      out.push({
        units: more,
        note: `${more.length > 1 ? 'Some more people come' : 'Somebody else comes'} out of the crowd. There is a corner that nobody is standing on.`,
      });
  }
  for (const w of d.waves ?? []) {
    if (comes(b, w) !== b.turn || (w.side ?? 'enemy') !== side) continue;
    const units: Unit[] = [];
    for (const [k, x0, y0] of [...w.who, ...crowd(w.crowd, b.few), ...(w.keen ?? []).slice(0, b.ahead ?? 0)]) {
      if (side === 'player' && d.returns && !co?.back?.includes(k)) continue; // stayed, fallen, or never met
      if (b.flags.awake && d.foes[k]?.sworn && !d.foes[k]!.iron) continue; // nobody is left to hold these
      const at = beside(b, x0, y0);
      if (!at && !'~^'.includes(b.rows[y0]![x0]!)) continue;
      const [x, y] = at ?? [x0, y0],
        u =
          side === 'player'
            ? {
                ...structuredClone(co?.units.find((q) => q.id === k) ?? hero(k)),
                x,
                y,
                done: false,
                spent: 0,
                past: undefined,
                ...(d.returns && { back: true }),
              }
            : enlist(b, d.foes[k]!, x, y, `${k}w${b.turn}`);
      // nobody is struck by a foe who wasn't there a moment ago: they are seen first and act from the next turn
      if (u.side === 'enemy') u.done = true;
      b.units.push(u);
      units.push(u);
    }
    if (w.past) b.flags[`sprung:${w.past.y}`] = true;
    if (w.next) b.flags[follows(b, w)] = true;
    out.push({ units, note: w.note, scene: w.scene });
  }
  // the foes of this turn come after the player's part of it: until then more are on the way
  if (!onTheWay(b, side)) b.flags.more = false;
  return out;
}
