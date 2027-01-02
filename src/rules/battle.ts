/** The rules of a battle: moving, fighting, helping. Changes the battle it is given and says what happened. */
import { capOf, CLASSES, ITEMS, need, rankOf, STATS, TERRAIN, type Item, type Kind, type Stat, type Stats, type Terrain } from './data.ts';
import type { Battle, Carried, Side, Unit } from './types.ts';
import { asleep, startle, struckDown } from './column.ts';
import { gloomed } from './dark.ts';
import { forsaken, grip, holding, lies, mended, spread } from './corners.ts';
import { heir, scent, snatch } from './ground.ts';
import { bereft, beside, found, freeze, meeting, meetingTally, pairs, snuffed, still, missed, tooLate } from './names.ts';
import { answer, floorOf, scratch, type Stirred } from './notches.ts';
import { CAST } from '../story/cast.ts';
import { BATTLES } from '../story/battles.ts';
import { ROOM } from './supplies.ts';
import { spares } from './ready.ts';
import { BOOK, TOP } from './book.ts';
import { joins } from './setup.ts';
import { promised } from '../story/route.ts';
import { braced, cost, evened, fresh, quick, slips, steady, tended, THIRD, uproots, useUp } from './knacks.ts';
import { lostOne, stoolsLeft } from './stools.ts';
import { bleeding, callUp, closes, provoked, regretted, rouse as turnRound, setOut, tells, TRAIL, untouched } from './unwilling.ts';
import { apart, count, freed, isTrial, judge, keepsOff, limit, lostBy, rouseThem } from './trials.ts';
import {
  aloof,
  away,
  breaking,
  burned,
  callsLeft,
  command,
  dive,
  hurry,
  listening,
  payday,
  ringing,
  runners,
  struckHome,
  struckOf,
  sway,
  wind,
  winds,
  wonOver,
} from './feats.ts';

export const cls = (u: Unit) => CLASSES[u.cls]!;
export const item = (c: Carried | string): Item => {
  const i = ITEMS[typeof c === 'string' ? c : c.id];
  if (!i) throw new Error(`no item ${JSON.stringify(c)}`);
  return i;
};
export const isWeapon = (i: Item) => i.kind !== 'use' && i.kind !== 'key' && i.kind !== 'staff';
export const has = (u: Unit, t: string) => !!cls(u).traits?.includes(t as never) || (t === 'sworn' && !!u.sworn);
export const letter = (b: Battle, x: number, y: number) => b.rows[y]?.[x] ?? '#';
export const terrain = (b: Battle, x: number, y: number): Terrain => TERRAIN[letter(b, x, y)] ?? TERRAIN['.']!;
/** forests and hills (rule 1 of `knacks.ts`): what the card names and nothing else, so no mountains */
export const TERRAIN_SLOW = new Set(['f', 'h']);
export const setLetter = (b: Battle, x: number, y: number, c: string) => {
  b.rows[y] = b.rows[y]!.slice(0, x) + c + b.rows[y]!.slice(x + 1);
};
export const inside = (b: Battle, x: number, y: number) => y >= 0 && y < b.rows.length && x >= 0 && x < b.rows[0]!.length;
export const unitAt = (b: Battle, x: number, y: number) => b.units.find((u) => u.x === x && u.y === y && !u.carriedBy && u.hp > 0);
export const byId = (b: Battle, id: string) => b.units.find((u) => u.id === id);
export const foes = (a: Unit | Side, c: Unit | Side) => {
  const p = typeof a === 'string' ? a : a.side,
    q = typeof c === 'string' ? c : c.side;
  return (p === 'enemy') !== (q === 'enemy');
};
export const dist = (a: { x: number; y: number }, c: { x: number; y: number }) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y);
export const movement = (u: Unit) => cls(u).move + (u.mov ?? 0);
export const stat = (u: Unit, s: Stat) => {
  const v = u.stats[s];
  return (s === 'skl' || s === 'spd') && u.carries
    ? Math.floor(v / 2)
    : s === 'res' && u.status?.some((q) => q.kind === 'ward')
      ? v + Math.max(1, u.status.find((q) => q.kind === 'ward')!.turns)
      : v;
};

export function roll(b: Pick<Battle, 'seed'>, n = 100): number {
  b.seed = (b.seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(b.seed ^ (b.seed >>> 15), 1 | b.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
}

// ------------------------------------------------------------------ moving
type Steps = Map<number, { cost: number; from: number | null }>;
/** `all`: the tiles that can only be walked over, because a friend stands there; the way may lead over them */
export type Reach = Steps & { all?: Steps };
export const key = (b: Battle, x: number, y: number) => y * b.rows[0]!.length + x;
export const unkey = (b: Battle, k: number): [number, number] => [k % b.rows[0]!.length, Math.floor(k / b.rows[0]!.length)];
/** every tile a unit can get to, and how; tiles where a friend stands are in `through` only */
export function reach(
  b: Battle,
  u: Unit,
  o: {
    steps?: number;
    ignore?: boolean;
    /** barricades count as slow ground, for somebody who would break them down */ smash?: boolean;
    /** may set out from any of these tiles as well: the second walk of somebody who acts twice */ from?: Iterable<number>;
  } = {},
): { stop: Reach; all: Reach } {
  const max = o.steps ?? movement(u) - u.spent,
    all: Reach = new Map([[key(b, u.x, u.y), { cost: 0, from: null }]]),
    open: [number, number, number][] = [[0, u.x, u.y]];
  for (const k of o.from ?? [])
    if (!all.has(k)) {
      all.set(k, { cost: 0, from: null });
      open.push([0, ...unkey(b, k)]);
    }
  // whoever comes near one of the corners has one step left (a way that is only planned doesn't stop there)
  const brake = o.steps === undefined ? grip(b, u, 'stop') : undefined,
    past = slips(u),
    who = new Map<number, Unit>();
  for (const v of b.units) if (v.hp > 0 && !v.carriedBy) who.set(key(b, v.x, v.y), v);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i]![0] < open[bi]![0]) bi = i;
    const [c, x, y] = open.splice(bi, 1)[0]!;
    if (c > all.get(key(b, x, y))!.cost) continue;
    for (const [dx, dy] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ] as const) {
      const nx = x + dx,
        ny = y + dy;
      if (!inside(b, nx, ny)) continue;
      const k = key(b, nx, ny),
        v = who.get(k);
      if (v && foes(u, v) && !o.ignore && !past && v.idle !== 'back') continue; // (one may walk past somebody who looks away)
      const L = o.smash ? letter(b, nx, ny) : '',
        n = c + (L === 'B' ? 6 : L === 'b' ? 3 : cost(b, u, nx, ny)),
        nc = brake?.has(k) && !brake.has(key(b, x, y)) ? Math.max(n, max - 1) : n;
      if (nc > max || (all.get(k)?.cost ?? Infinity) <= nc) continue;
      all.set(k, { cost: nc, from: key(b, x, y) });
      open.push([nc, nx, ny]);
    }
  }
  const stop: Reach = new Map();
  for (const [k, v] of all) {
    const w = who.get(k);
    if (!w || w.id === u.id) stop.set(k, v); // (by name: some ask for a copy of somebody)
  }
  stop.all = all;
  return { stop, all };
}
export function path(b: Battle, r: Reach, x: number, y: number): [number, number][] {
  const out: [number, number][] = [];
  for (let k: number | null = key(b, x, y); k !== null; k = (r.get(k) ?? r.all?.get(k))?.from ?? null) out.unshift(unkey(b, k));
  return out;
}

// ------------------------------------------------------------------ weapons
export const canUse = (u: Unit, i: Item) => {
  if (i.only && i.only !== u.id && !(i.only === 'thief' && cls(u).lock)) return false;
  if (i.kind === 'use' || i.kind === 'key') return true;
  return (
    cls(u).kinds[i.kind] !== undefined &&
    (u.wexp[i.kind] ?? 0) >= need(i.rank!) &&
    !(u.status?.some((s) => s.kind === 'silence') && (i.magic || i.kind === 'staff'))
  );
};
export const weapons = (u: Unit) => u.items.filter((c) => isWeapon(item(c)) && canUse(u, item(c)));
export const staves = (u: Unit) => u.items.filter((c) => item(c).kind === 'staff' && canUse(u, item(c)));
/** nobody of the company who still stands has anything left to strike with, so a battle that needs it can't be won any more (nobody's own weapon is sure to last) */
export const bare = (b: Battle): boolean => b.units.filter((u) => u.side === 'player' && u.hp > 0).every((u) => !weapons({ ...u, status: undefined }).length);
/** what somebody fights back with */
export const armed = (u: Unit) => weapons(u)[0];
export const inRange = (i: Item, d: number) => !!i.range && d >= i.range[0] && d <= i.range[1];
export const ranges = (u: Unit): [number, number] | null => {
  const w = weapons(u).map((c) => item(c).range!);
  return w.length ? [Math.min(...w.map((r) => r[0])), Math.max(...w.map((r) => r[1]))] : null;
};
export const speed = (u: Unit, i: Item | undefined) => Math.max(0, stat(u, 'spd') - Math.max(0, (i?.wt ?? 0) - stat(u, 'con')));
const BEATS: Partial<Record<Kind, Kind>> = { sword: 'axe', axe: 'lance', lance: 'sword', anima: 'light', light: 'dark', dark: 'anima' };
export function triangle(a?: Item, d?: Item): -1 | 0 | 1 {
  if (!a || !d || a.kind === 'use' || d.kind === 'use' || a.kind === 'key' || d.kind === 'key') return 0;
  const r = BEATS[a.kind] === d.kind ? 1 : BEATS[d.kind] === a.kind ? -1 : 0;
  return r === 0 ? 0 : !!a.reverse !== !!d.reverse ? (-r as -1 | 1) : r;
}
export const effective = (i: Item | undefined, d: Unit) => !!i?.eff?.some((t) => has(d, t)) || (i?.kind === 'light' && !!d.sworn);

// ------------------------------------------------------------------ bonds: friends near by make each other better
export const pair = (a: string, c: string) => (a < c ? `${a}+${c}` : `${c}+${a}`);
export type Aid = { hit: number; avo: number; crit: number; dodge: number; atk: number; def: number };
export function aid(b: Battle, u: Unit, x = u.x, y = u.y): Aid {
  const a: Aid = { hit: 0, avo: 0, crit: 0, dodge: 0, atk: 0, def: 0 };
  for (const v of b.units) {
    if (v.id === u.id || v.hp <= 0 || v.carriedBy || foes(u, v) || dist(v, { x, y }) > 3) continue; // (by name: `peril` asks for a copy of somebody, who is no help to themselves)
    const r = b.ranks[pair(u.id, v.id)] ?? 0;
    if (r) {
      a.hit += 5 * r;
      a.avo += 5 * r;
      a.crit += 3 * r;
      a.dodge += 4 * r;
      if (r >= 2) a.atk += r - 1;
      if (r >= 2) a.def += r - 1;
    }
    // whoever stands near the banner fights better
    if (v.lead && v.side === u.side && dist(v, { x, y }) <= 2) {
      a.hit += 10;
      a.avo += 5;
    }
  }
  return a;
}

export type Odds = {
  dmg: number;
  hit: number;
  crit: number;
  times: number;
  can: boolean;
  tri: -1 | 0 | 1;
  eff: boolean;
  as: number;
  weapon?: Carried;
  /** the one who strikes gets back what the blow takes */ drain?: boolean;
  /** a personal rule has changed the damage: a third more, or half of it */ why?: 'third' | 'half';
  /** this attack uses up rule 18 of whoever is attacked, whatever else halves it */ spends?: true;
  /** rule 19: their first blow comes before everything else */ quick?: true;
};
export type Forecast = { a: Odds; d: Odds; dist: number };
/** what each half of a pair gains beside the other */
export const PAIR = { dmg: 4, hit: 10 };
function odds(
  b: Battle,
  u: Unit,
  w: Carried | undefined,
  v: Unit,
  vw: Carried | undefined,
  d: number,
  ux: number,
  uy: number,
  /** began the fight */ first = false,
): Odds {
  const i = w && item(w),
    vi = vw && item(vw),
    can = !!i && inRange(i, d) && (!i.trail || d <= TRAIL || bleeding(b)?.id === v.id),
    tri = evened(u, v, (b.rule === 'turned' ? -triangle(i, vi) || 0 : triangle(i, vi)) as -1 | 0 | 1),
    much = b.rule === 'triple' ? tri * 3 : tri,
    eff = effective(i, v),
    as = speed(u, i),
    vas = speed(v, vi);
  if (!i || !can) return { dmg: 0, hit: 0, crit: 0, times: 0, can: false, tri: 0, eff: false, as, weapon: w };
  const at = { x: ux, y: uy },
    h = aid(b, u, at.x, at.y),
    g = aid(b, v),
    t = has(v, 'fly') || (first && uproots(u)) ? { def: 0, avo: 0 } : terrain(b, v.x, v.y);
  // the two halves of one weapon, side by side
  const both =
    !!i.pair && b.units.some((q) => q !== u && q.hp > 0 && !q.carriedBy && !foes(u, q) && dist(q, at) === 1 && q.items.some((c) => c.id === i.pair)) ? 1 : 0;
  const near = !!i.magic && !(i.kind === 'sword' && d === 1),
    wrank = i.kind !== 'use' && i.kind !== 'key' && rankOf(u.wexp[i.kind] ?? 0) === 'S';
  const atk = stat(u, 'pow') + (i.mt! + much) * (eff ? 3 : 1) + h.atk + both * PAIR.dmg,
    def = (near ? stat(v, 'res') : stat(v, 'def')) + t.def + g.def;
  const hit = i.hit! + stat(u, 'skl') * 2 + Math.floor(stat(u, 'lck') / 2) + much * 15 + h.hit + both * PAIR.hit + (wrank ? 5 : 0),
    avo = vas * 2 + stat(v, 'lck') + t.avo + g.avo;
  const crit = i.crit! + Math.floor(stat(u, 'skl') / 2) + (cls(u).crit ?? 0) + h.crit + (wrank ? 5 : 0) - stat(v, 'lck') - g.dodge;
  const asleep = v.status?.some((s) => s.kind === 'sleep'),
    // they have raised their guard, somebody big stands in front of them, or this floor of the tower wants everybody to fight by themselves
    half =
      !!v.guarded || shielded(b, v) || (b.rule === 'apart' && b.units.some((q) => q !== u && q.hp > 0 && !q.carriedBy && !foes(u, q) && dist(q, at) === 1)),
    third = first && fresh(u, v),
    full = third ? THIRD(Math.max(0, atk - def)) : Math.max(0, atk - def),
    chance = asleep || b.rule === 'sure' ? 100 : Math.min(100, Math.max(0, hit - avo)),
    // everything that lets no harm through at all stands here, so that whatever asks whether an attack could do something gets the same answer
    harmless = full <= 0 || !!v.iron || (i.kind === 'bow' && v.items.some((c) => item(c).id === 'thedoor')) || (first && metBoss(b, u, v)),
    // (any attack that could do something uses rule 18 up, also one that something else halves already; only the strongest reduction counts, so it does nothing more there)
    spends = first && !harmless && chance > 0 && foes(u, v) && braced(b, v),
    brace = spends && !half;
  return {
    dmg: harmless ? 0 : half || brace ? Math.ceil(full / 2) : full,
    hit: chance,
    crit: Math.min(100, Math.max(0, crit)),
    times: (as - vas >= 4 && !steady(v) ? 2 : 1) * (i.brave ? 2 : 1),
    can,
    tri,
    eff,
    as,
    weapon: w,
    // (where nobody may heal, a weapon doesn't either)
    ...(i.drain && b.rule !== 'bare' && { drain: true }),
    ...(!harmless && (third || brace) && { why: brace ? ('half' as const) : ('third' as const) }),
    ...(spends && { spends }),
  };
}
/** somebody stands right beside the one who takes half of every blow for them */
export function shielded(b: Battle, v: Unit): boolean {
  const s = BATTLES[b.id]?.shield,
    by = s && byId(b, s.by);
  return !!by && by.id !== v.id && by.hp > 0 && !by.carriedBy && by.side === v.side && dist(by, v) <= s.range;
}
/** what a fight would look like, from a given tile */
export function forecast(b: Battle, a: Unit, w: Carried, d: Unit, x = a.x, y = a.y): Forecast {
  const n = dist({ x, y }, d),
    better = d.clever ? weapons(d).find((c) => inRange(item(c), n) && triangle(item(c), item(w)) > 0) : undefined,
    dw = d.status?.some((s) => s.kind === 'sleep')
      ? undefined
      : better
        ? better
        : armed(d) && inRange(item(armed(d)!), n)
          ? armed(d)
          : weapons(d).find((c) => inRange(item(c), n)) && d.side === 'enemy'
            ? weapons(d).find((c) => inRange(item(c), n))
            : armed(d);
  const A = odds(b, a, w, d, dw, n, x, y, true);
  // the defender's own ground counts for them, the attacker's for the attacker
  const px = a.x,
    py = a.y;
  a.x = x;
  a.y = y;
  const D = odds(b, d, dw, a, w, n, d.x, d.y);
  a.x = px;
  a.y = py;
  // on some floors of the tower nobody strikes back, and nobody of the company lifts a hand against people who only do as they are told, or for whom somebody has come
  if (b.rule === 'polite' || ((a.home || missed(b, a)) && d.side !== 'enemy') || (d.side === 'enemy' && (d.idle || untouched(b, a))))
    Object.assign(D, { can: false, dmg: 0, hit: 0, crit: 0, times: 0, tri: 0, eff: false });
  if (D.can && quick(b, d)) D.quick = true;
  return { a: A, d: D, dist: n };
}
/** the top floor: everybody may attack the host only once, and any more attacks do nothing */
export const metBoss = (b: Battle, a: Unit, d: Unit) => b.rule === 'once' && a.side === 'player' && !!d.boss && !!b.flags[`met:${a.id}`];

/** the top floor: everybody has attacked the host, and nobody who is left has anything to strike back at him with, so nothing can happen to him any more */
export function spent(b: Battle): boolean {
  const h = b.rule === 'once' && b.units.find((u) => u.boss && u.side === 'enemy' && u.hp > 0);
  if (!h) return false;
  const team = b.units.filter((u) => u.side === 'player' && u.hp > 0 && u.carriedBy !== OUT),
    // (things can still change hands)
    bags = team.flatMap((u) => u.items.map(item)).filter(isWeapon),
    his = weapons(h).map((c) => item(c).range!);
  return !team.some((u) =>
    bags.some((i) => canUse({ ...u, status: undefined }, i) && (!metBoss(b, u, h) || his.some(([lo, hi]) => i.range![0] <= hi && i.range![1] >= lo))),
  );
}
/** somebody has to be talked to (`catch`), and nobody who could do it is left: then this can't be won any more, however long it goes on */
const speechless = (b: Battle): boolean => {
  const g = b.goal;
  return g.kind === 'catch' && !(BATTLES[b.id]!.talks ?? []).some((t) => t.b === g.id && (byId(b, t.a)?.hp ?? 0) > 0);
};
/** what is said about a defeat; nothing special if the banner has fallen in earnest */
export const whyLost = (b: Battle): string | undefined => {
  if (isTrial(b)) return lostBy(b);
  const d = BATTLES[b.id]!,
    m = meeting(b);
  if (b.units.some((u) => u.lead && u.hp <= 0)) return d.friendly || d.guests ? d.lostText : undefined;
  if ((stoolsLeft(b) ?? 0) < 0) return 'Too many of your people are out of the fight.';
  const one = lostOne(b);
  if (one && !d.lostText) return `${one.name} was struck down.`;
  if (spent(b)) return d.spentText ?? d.lostText;
  if (speechless(b)) return 'Nobody is left on the field who could talk to her.';
  return m && d.lostText ? `${tooLate(m)} ${d.lostText}` : d.lostText;
};
/** the first line at the top of the screen: which turn it is, and how many there are wherever they are counted (`tally` says it for a chair that has to be reached) */
export const turnLine = (b: Battle): string => {
  const g = b.goal;
  // (when the time is up it is up: there is no turn after the last one)
  const most = limit(b),
    n = most ? Math.min(b.turn, most) : b.turn;
  return most && g.kind !== 'seize' ? `Turn ${n} of ${most}` : `Turn ${n}`;
};

export type Blow = { by: 'a' | 'd'; hit: boolean; crit: boolean; dmg: number; hpA: number; hpD: number; broke?: string; heal?: number };
export type LevelUp = { id: string; level: number; gains: Partial<Record<Stat, number>> };
export type Fight = {
  a: string;
  d: string;
  blows: Blow[];
  /** `from` = what they had before */ exp: { id: string; n: number; from: number; stored?: number }[];
  ups: LevelUp[];
  dead: string[];
  far: boolean;
  dist: number;
  wa?: string;
  wd?: string;
  hpA0: number;
  hpD0: number;
  ranks: { id: string; kind: Kind; rank: string }[];
  /** the Sworn who woke up because their captain fell */ woke?: string[];
  /** who was woken by the noise */ roused?: string[];
  /** who doesn't look away any more */ turned?: string[];
  /** the first attack of their turn on somebody who takes only half of that one */ halved?: true;
  /** has had enough, and rides off */ left?: string;
  /** a leader was brought down to a notch, and this is what they did about it */ stirred?: Stirred;
  /** a lord who was struck by the other side: that is a good word, too. `won`: it was enough */ stung?: { id: string; won: boolean };
  /** everything the one struck down had to give away: what it was sent with, and what it has taken out of a chest */ drops?: {
    to: string;
    item: string;
    /** the hands were full, and this went to the wagon instead */ wagon?: string;
  }[];
};

/** how many blows can land at most: a weapon that breaks doesn't strike again, whatever the speed */
export const landing = (o: Odds) => (o.weapon && !item(o.weapon).lasting ? Math.min(o.times, o.weapon.uses) : o.times);
/** two dice averaged: what is likely gets likelier, as in the old games */
const lands = (b: Battle, chance: number) => (roll(b) + roll(b)) / 2 < chance;
function wear(b: Battle, u: Unit, c: Carried): string | undefined {
  void b;
  if (item(c).lasting) {
    c.uses = item(c).uses;
    return;
  }
  if (--c.uses > 0) return;
  u.items.splice(u.items.indexOf(c), 1);
  return item(c).name;
}
export function train(u: Unit, kind: Kind, n: number): string | undefined {
  const was = u.wexp[kind] ?? 0,
    before = rankOf(was);
  u.wexp[kind] = Math.min(251, was + n);
  const now = rankOf(u.wexp[kind]!);
  return now !== before ? now! : undefined;
}

/** who strikes when, if nobody falls and nothing breaks */
export function strikes(f: Forecast): ('a' | 'd')[] {
  const order: ('a' | 'd')[] = ['a'],
    brave = (o: Odds) => !!o.weapon && !!item(o.weapon).brave;
  if (brave(f.a)) order.push('a');
  if (f.d.can) {
    order.push('d');
    if (brave(f.d)) order.push('d');
  }
  if (f.a.times >= 2 && (!brave(f.a) || f.a.times === 4)) {
    order.push('a');
    if (brave(f.a)) order.push('a');
  } else if (f.d.can && f.d.times >= 2 && (!brave(f.d) || f.d.times === 4)) {
    order.push('d');
    if (brave(f.d)) order.push('d');
  }
  // (their first blow moves to the front, and all the others stay in their places)
  if (f.d.quick) {
    order.splice(order.indexOf('d'), 1);
    order.unshift('d');
  }
  return order;
}
export type Toll = {
  /** the health it takes from each of them if every blow lands; less than nothing = they come out of it better than they went in */ a: number;
  d: number;
  /** the one attacked gets to strike at all */ back: boolean;
  /** how often each of them can hit */ blows: { a: number; d: number };
  /** how often each of them can strike: a blow that misses doesn't wear a weapon out, so there may be one more than it has hits left */ tries: {
    a: number;
    d: number;
  };
};
/** what a fight comes to if every blow lands, one after the other as `fight` does it: whoever is sure to have fallen by then doesn't strike any more, and at a notch it is over */
export function toll(f: Forecast, a: Unit, d: Unit): Toll {
  const out: Toll = { a: 0, d: 0, back: false, blows: { a: 0, d: 0 }, tries: { a: 0, d: 0 } },
    // what is left if every blow lands, and the most that can be left however it goes
    now = { a: a.hp, d: d.hp },
    most = { a: a.hp, d: d.hp },
    left = { a: landing(f.a), d: landing(f.d) };
  for (const by of strikes(f)) {
    const [u, v, o, to] = by === 'a' ? ([a, d, f.a, 'd'] as const) : ([d, a, f.d, 'a'] as const);
    if (!o.can) continue;
    const i = item(o.weapon!),
      sure = o.hit >= 100,
      hits = left[by] > 0,
      floor = u.mild && !v.lead ? 1 : floorOf(v);
    if (!hits && (sure || i.magic)) continue; // it has broken by now, whatever happened
    out.tries[by]++;
    if (by === 'd') out.back = true;
    if (hits) {
      left[by]--;
      out.blows[by]++;
      const dealt = Math.max(0, Math.min(o.dmg, now[to] - floor));
      if (o.drain && now[by] > 0) now[by] = Math.min(u.stats.hp, now[by] + dealt);
      now[to] -= o.dmg;
      if (floor) now[to] = Math.max(floor, now[to]);
    }
    if (o.drain && o.hit > 0) most[by] = Math.min(u.stats.hp, most[by] + Math.min(o.dmg * (o.crit > 0 ? 3 : 1), most[to]));
    if (sure) most[to] = Math.max(floor, most[to] - o.dmg);
    if (most[to] <= floorOf(v)) break;
  }
  out.a = a.hp - now.a;
  out.d = d.hp - now.d;
  return out;
}

export function fight(b: Battle, a: Unit, w: Carried, d: Unit): Fight {
  const f = forecast(b, a, w, d),
    out: Fight = {
      a: a.id,
      d: d.id,
      blows: [],
      exp: [],
      ups: [],
      dead: [],
      far: f.dist > 1,
      dist: f.dist,
      wa: w.id,
      wd: f.d.can ? f.d.weapon!.id : armed(d)?.id,
      hpA0: a.hp,
      hpD0: d.hp,
      ranks: [],
    };
  const slept = asleep(d),
    turned = a.side === 'player' ? provoked(b, d) : [];
  if (f.a.spends || f.d.quick) useUp(b, d);
  if (f.a.why === 'half') out.halved = true;
  const dw = f.d.can ? f.d.weapon : undefined;
  if (dw && d.items[0] !== dw) {
    d.items.splice(d.items.indexOf(dw), 1);
    d.items.unshift(dw);
  }
  a.items.splice(a.items.indexOf(w), 1);
  a.items.unshift(w);
  const order = strikes(f);
  let dealtA = 0,
    dealtD = 0,
    broken: Record<string, boolean> = {},
    notched: [Unit, Unit] | undefined;
  const learned: Record<string, number> = {};
  for (const by of order) {
    if (a.hp <= 0 || d.hp <= 0 || broken[by]) continue;
    const [u, v, o] = by === 'a' ? [a, d, f.a] : [d, a, f.d],
      i = item(o.weapon!),
      hit = lands(b, o.hit),
      crit = hit && roll(b) < o.crit,
      stop = floorOf(v),
      dmg = hit ? Math.min(u.mild && !v.lead ? v.hp - 1 : v.hp - stop, o.dmg * (crit ? 3 : 1)) : 0;
    const blow: Blow = { by, hit, crit, dmg: hit ? o.dmg * (crit ? 3 : 1) : 0, hpA: 0, hpD: 0 };
    v.hp -= dmg;
    if (o.drain && dmg) {
      blow.heal = Math.min(dmg, u.stats.hp - u.hp);
      u.hp += blow.heal;
    }
    if (i.poison && dmg && v.hp > 0) (v.status ??= []).push({ kind: 'poison', turns: 4 });
    if (by === 'a') dealtA += dmg;
    else dealtD += dmg;
    // a weapon only wears out when it hits, magic always
    if (hit || i.magic) {
      const x = wear(b, u, o.weapon!);
      if (x) {
        blow.broke = x;
        broken[by] = true;
      }
      if (hit && !slept) learned[u.id] = (learned[u.id] ?? 0) + (i.wexp ?? 1);
    }
    blow.hpA = a.hp;
    blow.hpD = d.hp;
    out.blows.push(blow);
    if (stop && v.hp <= stop) {
      notched = [v, u];
      break;
    }
  }
  a.fights = (a.fights ?? 0) + 1;
  d.fights = (d.fights ?? 0) + 1;
  for (const [u, v, dealt, x] of [
    [a, d, dealtA, w],
    [d, a, dealtD, dw],
  ] as const) {
    if (u.hp <= 0) continue;
    const kind = x ? item(x).kind : undefined;
    if (kind && kind !== 'use' && kind !== 'key' && learned[u.id]) {
      const r = train(u, kind, learned[u.id]!);
      if (r) out.ranks.push({ id: u.id, kind, rank: r });
    }
    if (v.hp <= 0) {
      u.wins = (u.wins ?? 0) + 1;
      if (u.side === 'player') (b.felled ??= {})[u.id] = (b.felled[u.id] ?? 0) + 1;
    }
    if (u.side !== 'player' || u.side === v.side) continue; // (nobody learns anything from striking a friend in the smoke)
    const n = !x || slept ? 0 : v.back ? 1 : expFor(u, v, dealt > 0, v.hp <= 0); // nobody learns anything from striking a sleeper, and little from somebody who gets up again and again
    const e = earn(b, u, n);
    if (e.exp || e.stored) out.exp.push({ id: u.id, n: e.exp, from: e.from, ...(e.stored && { stored: e.stored }) });
    if (e.up) out.ups.push(e.up);
  }
  for (const u of [a, d])
    if (u.hp <= 0) {
      out.dead.push(u.id);
      const by = u === a ? d : a,
        loot = by.side === 'player' ? u.items.filter((c) => c.drop) : [];
      if (loot.length) out.drops = loot.map((c) => ({ to: by.id, item: c.id, wagon: take(b, by, { id: c.id, uses: c.uses }) }));
      fell(b, u);
      const w = wake(b, u);
      if (w.length) out.woke = w;
    }
  snatch(b);
  if (b.rule === 'once' && a.side === 'player' && d.boss) b.flags[`met:${a.id}`] = true;
  if (aloof(d) && d.hp > 0 && a.hunts && dealtA && !d.lord!.heard.includes('*blow')) out.stung = { id: d.id, won: sway(b, d, '*blow') };
  for (const u of [a, d])
    if (u.leaves && u.hp > 0 && u.hp <= u.stats.hp * u.leaves) {
      out.left = u.id;
      depart(b, u);
    }
  // (whoever has seen it doesn't look away any more)
  for (const u of turned) turnRound(u);
  if (turned.some((u) => u.hp > 0)) out.turned = turned.filter((u) => u.hp > 0).map((u) => u.id);
  if (notched) out.stirred = answer(b, ...notched);
  const roused = a.side === 'player' ? startle(b, [a, d]).map((v) => v.id) : [];
  if (roused.length) out.roused = roused;
  if (a.side === 'player' && d.side !== 'player')
    for (const v of b.units) if (v !== a && v.side === 'player' && v.hp > 0 && !v.carriedBy && dist(v, a) <= 1) grow(b, a.id, v.id, 1);
  return out;
}
/** a thief empties a chest: whoever strikes them down gets what was in it, however much they carry already */
export function rob(b: Battle, u: Unit, x: number, y: number) {
  const got = BATTLES[b.id]!.chests?.[`${x},${y}`];
  if (got) u.items.push({ id: got, uses: ITEMS[got]!.uses, drop: true });
  b.flags[`seen:${x},${y}`] = true;
  setLetter(b, x, y, 'x');
}
/** One of the company opens a chest: what was in it, and what went to the wagon for it. In the tower it waits downstairs, since everybody gets back there what they came with and nothing else. */
export function unlock(b: Battle, u: Unit, x: number, y: number): { got?: string; sent?: string } {
  const got = BATTLES[b.id]!.chests?.[`${x},${y}`];
  setLetter(b, x, y, 'x');
  b.flags[`seen:${x},${y}`] = true;
  if (!got) return {};
  const c = { id: got, uses: ITEMS[got]!.uses };
  if (!b.aside) return { got, sent: take(b, u, c) };
  b.convoy.push(c);
  b.flags[`took:${x},${y}`] = true;
  return { got, sent: got };
}
/** a floor of the tower that has been won before: these chests have been opened then */
export function emptied(b: Battle, chests: string[]) {
  for (const at of chests) {
    const [x, y] = at.split(',').map(Number) as [number, number];
    setLetter(b, x, y, 'x');
    b.flags[`seen:${at}`] = true;
  }
}
/** Somebody gets a thing. With full hands it goes to the wagon, which can't be reached in a battle; so a key stays, and what this person needs least goes: never what they fight or heal with, unless there is enough left of it (`spares`). Says what went to the wagon. */
export function take(b: Battle, u: Unit, c: Carried, /** needed at once, so it stays as a key does */ now = false): string | undefined {
  if (u.items.length < 5) {
    u.items.push(c);
    return;
  }
  const spare =
    now || item(c).kind === 'key' || ['door', 'chest', 'key'].includes(item(c).use ?? '')
      ? u.items.filter((q, i) => i > 0 && !item(q).only && !['door', 'chest'].includes(item(q).use ?? '') && spares(u, q))
      : [];
  const value = (q: Carried) => (item(q).price * q.uses) / item(q).uses,
    out = spare.sort((p, q) => value(p) - value(q))[0];
  if (!out) {
    b.convoy.push(c);
    return c.id;
  }
  u.items[u.items.indexOf(out)] = c;
  b.convoy.push(out);
  return out.id;
}
/** the nearest free tile where somebody can stand and get away from again */
export function ashore(b: Battle, u: Unit, from: { x: number; y: number }): [number, number] | null {
  const type = cls(u).type,
    list: [number, number][] = [];
  b.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      if (terrain(b, x, y).cost[type] < 90 && !unitAt(b, x, y)) list.push([x, y]);
    }),
  );
  list.sort((p, q) => dist(from, { x: p[0], y: p[1] }) - dist(from, { x: q[0], y: q[1] }));
  return list.find(([x, y]) => reach(b, { ...u, x, y }, { steps: 98, ignore: true }).all.size >= 12) ?? list[0] ?? null;
}
export function fell(b: Battle, u: Unit) {
  const c = u.carries ? byId(b, u.carries) : undefined;
  u.carries = undefined;
  if (c) {
    [c.x, c.y] = ashore(b, c, u) ?? [u.x, u.y];
    c.carriedBy = undefined;
    freed(b, c.id);
  }
  b.gone.push(u.id);
  bereft(b, u);
  lies(b, u);
}

/** how far the leader of a column holds those who walk in it */
export const HELD = 6;
/** once the captain has fallen who holds them, the Sworn on this field are free: they put down their weapons and go. Not somebody who has their orders from elsewhere (`iron`). */
export function wake(b: Battle, u: Unit): string[] {
  const c = BATTLES[b.id]?.column;
  if (c?.by === u.id) {
    const near = b.units.filter((v) => v.march && v.hp > 0 && !v.carriedBy && dist(u, v) <= HELD);
    for (const v of near) depart(b, v);
    return near.map((v) => v.id);
  }
  if (!u.boss || !u.sworn || u.side !== 'enemy' || b.goal.kind === 'bells') return []; // (a bell holds them as well as a captain does)
  b.flags.awake = true;
  const free = b.units.filter((v) => v.sworn && v.side === 'enemy' && v.hp > 0 && !v.iron && !v.carriedBy);
  for (const v of free) depart(b, v);
  return free.map((v) => v.id);
}

const tierUp = (u: Unit) => (cls(u).tier === 2 && !BOOK.long ? 20 : 0);
export function expFor(u: Unit, v: Unit, hurt: boolean, killed: boolean): number {
  if (!hurt && !killed) return 1;
  const p = cls(u).power,
    base = Math.max(1, Math.floor((44 + (v.level + tierUp(v)) - (u.level + tierUp(u))) / p));
  if (!killed) return Math.min(100, base);
  const q = cls(v).power,
    score = BOOK.long ? (v.level - u.level) * 3 : v.level * q + (cls(v).tier === 2 ? 60 : 0) - (u.level * p + (cls(u).tier === 2 ? 60 : 0));
  return Math.min(100, Math.max(1, base + Math.max(0, score + 40) + (v.boss ? 40 : 0) + (cls(v).steal ? 20 : 0)));
}
/** adds experience; a level gained says what grew */
export function gain(b: Pick<Battle, 'seed'>, u: Unit, n: number): LevelUp | undefined {
  if (u.level >= TOP()) {
    u.exp = 0;
    return;
  }
  u.exp += n;
  if (u.exp < 100) return;
  u.exp -= 100;
  u.level++;
  if (u.level >= TOP()) u.exp = 0;
  const g: LevelUp = { id: u.id, level: u.level, gains: {} },
    cap = capOf(cls(u)),
    G = u.grow ?? cls(u).grow;
  const tryAll = () => {
    for (const s of STATS) {
      let p = G[s],
        up = 0;
      while (p > 100) {
        up++;
        p -= 100;
      }
      if (roll(b) < p) up++;
      up = Math.min(up, cap[s] - u.stats[s] - (g.gains[s] ?? 0));
      if (up > 0) g.gains[s] = (g.gains[s] ?? 0) + up;
    }
  };
  tryAll();
  // a level that gave nothing at all is rolled once more, then one thing grows for sure
  if (Object.keys(g.gains).length < 2) tryAll();
  if (!Object.keys(g.gains).length) {
    const s = [...STATS].filter((q) => u.stats[q] < cap[q]).sort((x, y) => G[y] - G[x])[0];
    if (s) g.gains[s] = 1;
  }
  for (const s of STATS)
    if (g.gains[s]) {
      u.stats[s] += g.gains[s]!;
      if (s === 'hp') u.hp += g.gains[s]!;
    }
  return g;
}
/** what somebody really learned, and from where the bar starts: nothing at all once they are as far as they can get, and no more than the last level takes */
export type Earned = { exp: number; from: number; up?: LevelUp; /** put aside for later (`stores`) */ stored?: number };
/** those of the second class have less left to learn: without this the best are at the last level two thirds into the story (`tools/levels.ts`) */
const SETTLED = 0.4;
/** … and still slower from this level of the second class on, or whoever plays everything there is has nothing left to learn in the last chapters */
const SEASONED = 10,
  SLOW = 0.25;
/** how much of what a blow teaches somebody keeps */
const pace = (u: Unit) => (BOOK.long || cls(u).tier === 1 ? 1 : u.level < SEASONED ? SETTLED : SLOW);
/** everybody else at the last level of the first class can use a crest whenever they like; the lead has to wait for the story, and nothing she learns until then may be lost */
export const stores = (u: Unit) => !BOOK.long && !!u.lead && u.level >= 20 && cls(u).tier === 1;
export function earn(b: Battle, u: Unit, full: number): Earned {
  const from = u.exp,
    n = Math.ceil(full * pace(u));
  if (n <= 0) return { exp: 0, from };
  let exp = 0,
    up: LevelUp | undefined;
  if (u.level < TOP()) {
    up = gain(b, u, n);
    exp = u.level >= TOP() ? Math.min(n, 100 - from) : n;
  }
  if (!stores(u) || n <= exp) return { exp, from, up };
  return { exp, from, up, stored: putBy(u, n - exp) }; // (also what is left over from the blow that brought the last level)
}
/** what the lead has learned and can't use yet, as much as she would learn from it in the second class */
export function putBy(u: Unit, n: number): number {
  const stored = Math.ceil(n * SETTLED);
  if (stored > 0) u.stored = (u.stored ?? 0) + stored;
  return stored;
}
/** what was put aside comes back at once, a level at a time */
export function unstore(u: Unit) {
  const b = { seed: (u.stored ?? 0) * 7919 };
  for (let n = u.stored ?? 0; n > 0; n -= 100) gain(b, u, Math.min(100, n));
  delete u.stored;
}
export function promote(u: Unit, to: string): Partial<Stats> {
  const c = CLASSES[to]!,
    g = c.gain!,
    out: Partial<Stats> = {};
  for (const s of STATS) {
    const n = Math.min(g[s], capOf(c)[s] - u.stats[s]);
    if (n > 0) {
      u.stats[s] += n;
      out[s] = n;
    }
  }
  u.hp += out.hp ?? 0;
  if (cls(u).tier === 1 && !BOOK.long) u.trained = u.level;
  u.cls = to;
  if (!BOOK.long) {
    u.level = 1;
    u.exp = 0;
  }
  for (const [k, n] of Object.entries(c.kinds) as [Kind, number][]) u.wexp[k] = Math.max(u.wexp[k] ?? 0, 0) + (u.wexp[k] ? 40 : n >= 71 ? 71 : n);
  return out;
}
/** how many more blows a locked door stands */
export const BLOWS = 3;
export const doorLeft = (b: Battle, x: number, y: number) => BLOWS - [1, 2].filter((n) => b.flags[`door:${x},${y}:${n}`]).length;
/** a blow against a locked door, for whoever has no key; says how many more it takes */
export function batter(b: Battle, x: number, y: number): number {
  const left = doorLeft(b, x, y) - 1;
  if (left > 0) b.flags[`door:${x},${y}:${BLOWS - left}`] = true;
  else setLetter(b, x, y, 'i');
  return left;
}
export const grow = (b: Battle, a: string, c: string, n: number) => {
  const k = pair(a, c);
  b.bonds[k] = (b.bonds[k] ?? 0) + n;
};

// ------------------------------------------------------------------ helping and other deeds
export function heals(b: Battle, u: Unit, c: Carried, v: Unit): { n: number; rank?: string; broke?: string } & Earned {
  const i = item(c),
    before = v.hp;
  if (i.staff === 'heal' || i.staff === 'mend' || i.staff === 'physic') v.hp = Math.min(v.stats.hp, v.hp + i.heal! + stat(u, 'pow'));
  if (i.staff === 'cure') v.status = v.status?.filter((s) => s.kind === 'ward' || s.kind === 'torch');
  if (i.staff === 'barrier') v.status = [...(v.status ?? []).filter((s) => s.kind !== 'ward'), { kind: 'ward', turns: 7 }];
  const rank = train(u, 'staff', i.wexp ?? 2),
    broke = wear(b, u, c),
    exp = u.side === 'player' ? Math.min(100, 25 + Math.floor(i.price / i.uses / 20) + (cls(u).tier === 1 ? 1 : 0)) : 0;
  grow(b, u.id, v.id, 2);
  return { n: v.hp - before, ...earn(b, u, exp), rank, broke };
}
export const canHelp = (c: Carried, v: Unit) => {
  const i = item(c);
  return i.staff === 'cure'
    ? !!v.status?.some((s) => s.kind !== 'ward' && s.kind !== 'torch')
    : i.staff === 'barrier'
      ? !v.status?.some((s) => s.kind === 'ward' && s.turns > 4)
      : v.hp < v.stats.hp;
};
/** how much a thing that raises a number for good would really do for somebody: nobody gets past what their class can reach */
export const raises = (u: Unit, i: Item): number =>
  i.stat === 'mov' ? i.amount! : Math.max(0, Math.min(i.amount!, capOf(cls(u))[i.stat as Stat] - u.stats[i.stat as Stat]));
/** whether a crest does anything for somebody, and why not: `done` = promoted already, `lead` = the story does it, `never` = their class has no second one, `level` = not yet */
export const climbs = (u: Unit): 'now' | 'done' | 'lead' | 'never' | 'level' =>
  cls(u).tier === 2 ? 'done' : u.lead ? 'lead' : !cls(u).to?.length ? 'never' : u.level < 10 ? 'level' : 'now';
/** whether a thing can ever be of use to somebody as they are: a crest is one that not everybody can use */
export const suits = (u: Unit, i: Item) => canUse(u, i) && (i.use !== 'promote' || ['now', 'level'].includes(climbs(u)));
export const canDrink = (u: Unit, i: Item, b?: Battle | null) =>
  i.kind === 'use' &&
  canUse(u, i) &&
  (i.use === 'heal'
    ? u.hp < u.stats.hp
    : i.use === 'cure'
      ? !!u.status?.some((s) => s.kind === 'poison')
      : i.use === 'torch'
        ? !!b && !!BATTLES[b.id]?.dark && !u.status?.some((s) => s.kind === 'torch' && s.turns > 1)
        : i.use === 'boost'
          ? raises(u, i) > 0
          : i.use === 'promote'
            ? climbs(u) === 'now'
            : false);
export function drink(b: Battle, u: Unit, c: Carried): { hp: number; stat?: string; n?: number } {
  const i = item(c),
    was = u.hp;
  let r: { hp: number; stat?: string; n?: number } = { hp: 0 };
  if (i.use === 'heal') u.hp = Math.min(u.stats.hp, u.hp + i.amount!);
  if (i.use === 'cure') u.status = u.status?.filter((s) => s.kind !== 'poison');
  if (i.use === 'torch') u.status = [...(u.status ?? []).filter((s) => s.kind !== 'torch'), { kind: 'torch', turns: 5 }];
  if (i.use === 'boost') {
    const n = raises(u, i);
    if (i.stat === 'mov') u.mov = (u.mov ?? 0) + n;
    else u.stats[i.stat as Stat] += n;
    if (i.stat === 'hp') u.hp += n;
    r = { hp: 0, stat: i.stat, n };
  }
  r.hp = u.hp - was;
  if (i.use !== 'promote') wear(b, u, c);
  else wear(b, u, c);
  return r;
}
/** how heavy a person somebody can carry */
export const strength = (u: Unit) => (cls(u).traits?.some((t) => t === 'horse' || t === 'fly') ? 25 - u.stats.con : u.stats.con - 1);
/** Whether somebody can be picked up. (Here the lead never can, `plan/rule-pages.md`, rule 8: on the maps where they have to get somewhere, a rider would end the battle on turn 2.) */
export const canRescue = (b: Pick<Battle, 'id'>, u: Unit, v: Unit) =>
  u !== v &&
  !apart(u, v) &&
  !keepsOff(b, v) &&
  (BOOK.carried || !v.lead) &&
  !v.lord &&
  !v.firm &&
  !u.carries &&
  !v.carries &&
  !v.carriedBy &&
  !foes(u, v) &&
  strength(u) >= v.stats.con;
export function rescue(u: Unit, v: Unit) {
  u.carries = v.id;
  v.carriedBy = u.id;
  v.x = u.x;
  v.y = u.y;
}
export function drop(b: Battle, u: Unit, x: number, y: number) {
  const v = byId(b, u.carries!)!;
  u.carries = undefined;
  v.carriedBy = undefined;
  v.x = x;
  v.y = y;
  landed(b, v);
  return v;
}
/** what it brings about that somebody has been put down here: their turn is over, and maybe their way as well */
export function landed(b: Battle, v: Unit) {
  const { x, y } = v;
  if (b.put === v.id) delete b.put;
  v.done = true;
  // put down where they wanted to be: that is the end of their way
  const own = beside(b, v),
    g = b.goal;
  if (own) found(b, own, v);
  else if (g.kind === 'bring' && v.side === 'ally' && v.to && g.tiles.some(([i, j]) => i === x && j === y)) depart(b, v);
}
/** has something a thief could take, and isn't too fast for this one */
export const canRob = (u: Unit, v: Unit) =>
  !!cls(u).steal && foes(u, v) && stat(u, 'spd') >= stat(v, 'spd') && v.items.some((c) => !isWeapon(item(c)) && item(c).kind !== 'staff');
export const canSteal = (u: Unit, v: Unit) => canRob(u, v) && u.items.length < ROOM;
/** what somebody can't do any more once they have taken this path, and what they can do from then on */
export function trades(from: string, to: string): { less: string[]; more: string[] } {
  const a = CLASSES[from]!,
    b = CLASSES[to]!,
    less: string[] = [],
    more: string[] = [];
  if (a.steal && !b.steal) less.push('can no longer steal', 'sees less far in the dark');
  if (a.lock && !b.lock) less.push('can no longer use a lockpick');
  if (a.plays && !b.plays) less.push('can no longer let others act again');
  if (a.canto && !b.canto) less.push('can no longer ride on after acting');
  if (b.move < a.move) less.push('moves less far');
  if (Object.keys(a.kinds).some((k) => !(k in b.kinds))) less.push('gives up a kind of weapon');
  const cost = (c: string, k: typeof a) => TERRAIN[c]!.cost[k.type];
  if (cost('f', b) > cost('f', a)) less.push('is slower in woods');
  if (cost('^', b) >= 99 && cost('^', a) < 99) less.push("can't cross mountains any more");
  for (const [t, of] of [
    ['horse', 'horses'],
    ['armor', 'armor'],
  ] as const)
    if (b.traits?.includes(t) && !a.traits?.includes(t)) less.push(`has to look out for weapons against ${of}`);
  if (b.canto && !a.canto) more.push('can ride on after acting');
  if (b.lock && !a.lock) more.push('can use a lockpick');
  return { less, more };
}
/** what weapons of a kind are called, all of them together */
export const KINDS: Partial<Record<Kind, string>> = {
  sword: 'swords',
  lance: 'lances',
  axe: 'axes',
  bow: 'bows',
  anima: 'elements',
  light: 'light',
  dark: 'dark',
  staff: 'staves',
};
/** what is said when the story promotes somebody, for any two classes and by the book of rules that is played: `from` = the class they had */
export function risen(u: Pick<Unit, 'name' | 'cls' | 'level'>, from: string): string {
  const a = CLASSES[from]!,
    c = CLASSES[u.cls]!,
    kinds = (Object.keys(c.kinds) as Kind[]).filter((k) => !(k in a.kinds)).map((k) => KINDS[k]!),
    can = [
      ...(c.traits?.includes('horse') && !a.traits?.includes('horse') ? ['rides'] : []),
      ...(kinds.length ? [`can use ${kinds.join(' and ')}`] : []),
      ...trades(from, u.cls).more,
    ],
    list = can.length > 1 ? `${can.slice(0, -1).join(', ')} and ${can.at(-1)}` : can[0];
  return [
    `${u.name} has been promoted: ${c.name}.`,
    list && `From now on ${u.name} ${list}.`,
    BOOK.long
      ? `${u.name} is stronger at once and stays at level ${u.level}.`
      : u.level > 1
        ? `With everything that was saved up, ${u.name} is at level ${u.level} of the new class already.`
        : `${u.name} is stronger at once and starts again at level 1.`,
  ]
    .filter(Boolean)
    .join(' ');
}

// ------------------------------------------------------------------ turns
export type Dawn = {
  id: string;
  heal?: number;
  hurt?: number;
  /** turns that one of two friends has been alone */ rage?: number;
  /** gets the paper everybody is after */ paper?: boolean;
  /** was told to act twice */ told?: boolean;
  /** their name was read, and they have to fight now */ called?: boolean;
  /** stood too long in the snow */ cold?: boolean;
  /** was alone at the wrong corner */ alone?: boolean;
  /** can't leave the tile this turn */ fixed?: boolean;
  /** put out this lamp */ lamp?: [number, number];
}[];
/** walls, houses and thickets stop a look */
export const blind = (b: Battle, x: number, y: number) =>
  'vVHM#DjAF(>'.includes(b.rows[y]![x]!) || (terrain(b, x, y).cost.fly >= 99 && !'RUYy'.includes(b.rows[y]![x]!));
/** nothing stands between two tiles that would stop a look */
export function clear(b: Battle, x0: number, y0: number, x1: number, y1: number): boolean {
  const k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 1; i < k; i++) if (blind(b, Math.round(x0 + ((x1 - x0) * i) / k), Math.round(y0 + ((y1 - y0) * i) / k))) return false;
  return true;
}
/** the tiles the guards see from where they stand; walls and houses are in their way. Nobody is watched any more once the alarm is up. */
export function views(b: Battle): Set<number> {
  const out = new Set<number>();
  if (b.flags.alarm) return out;
  for (const u of b.units) {
    if (u.ai !== 'watch' || u.hp <= 0 || u.status?.some((s) => s.kind === 'sleep')) continue;
    const n = u.sight ?? 3;
    for (let dy = -n; dy <= n; dy++)
      for (let dx = -(n - Math.abs(dy)); dx <= n - Math.abs(dy); dx++) {
        const x = u.x + dx,
          y = u.y + dy;
        if (inside(b, x, y) && !blind(b, x, y) && clear(b, u.x, u.y, x, y)) out.add(key(b, x, y));
      }
  }
  return out;
}
/** nothing is left of what somebody did or couldn't do in their last turn */
export function rested(u: Unit) {
  u.done = false;
  u.spent = 0;
  u.past = undefined;
  u.paid = undefined;
}
/** what every turn alone gives to one of two who have never fought alone */
export const RAGE = { pow: 2, skl: 2, spd: 1, most: 5 };
/** the one who is left of the two */
function widowed(b: Battle): Unit | undefined {
  const [p, q] = (BATTLES[b.id]?.twins ?? []).map((id) => byId(b, id));
  return !p || !q || p.hp > 0 === q.hp > 0 ? undefined : p.hp > 0 ? p : q;
}
/** a piper lets somebody beside them who has finished act once more */
export const canPlay = (u: Unit, v: Unit) =>
  !!cls(u).plays && v !== u && v.side === u.side && v.hp > 0 && !v.held && v.done && !v.carriedBy && !cls(v).plays && !asleep(v) && dist(u, v) === 1;
export function pipe(b: Battle, u: Unit, v: Unit): Earned {
  rested(v);
  // (a tune is no answer to the word that holds them there)
  if (grip(b, v, 'stand')?.has(key(b, v.x, v.y))) v.spent = movement(v);
  grow(b, u.id, v.id, 1);
  return earn(b, u, PIPE);
}
const PIPE = 12;
/** a side's turn begins: forts heal, poison bites, sleepers wake, and guards notice who stands before them */
export function begin(b: Battle, side: Side): Dawn {
  const out: Dawn = [];
  b.phase = side;
  if (side === 'enemy' && !b.flags.alarm && b.units.some((u) => u.ai === 'watch' && u.hp > 0)) {
    const seen = views(b);
    if (
      b.units.some(
        (u) => (u.side === 'player' && u.hp > 0 && !u.carriedBy && seen.has(key(b, u.x, u.y))) || (u.ai === 'watch' && u.hp > 0 && u.hp < u.stats.hp),
      )
    )
      b.flags.alarm = true;
  }
  if (side === 'enemy' && BATTLES[b.id]?.scent) b.mark = scent(b)?.id;
  if (side === 'player') {
    breaking(b);
    setOut(b);
    const called = callUp(b);
    if (called) out.push({ id: called.id, called: true });
    for (const u of command(b)) out.push({ id: u.id, told: true });
    dive(b);
    for (const n of freeze(b)) out.push({ ...n, cold: true });
  }
  if (side === 'player' && b.goal.kind === 'paper' && b.turn > 1) {
    const to = heir(b);
    if (to && b.paper) {
      b.paper.by = to.id;
      out.push({ id: to.id, paper: true });
    }
  }
  if (side === 'enemy') {
    const g = BATTLES[b.id]?.gloom,
      at = g && gloomed(b);
    if (g && at)
      for (const u of b.units)
        if (u.side === 'player' && u.hp > 0 && !u.carriedBy && at.has(key(b, u.x, u.y))) {
          const n = Math.min(g.hurt, u.hp - 1);
          u.hp -= n;
          if (n > 0) out.push({ id: u.id, hurt: n });
        }
  }
  if (side === 'enemy') {
    const lamp = snuffed(b);
    if (lamp) {
      setLetter(b, ...lamp, 'R');
      out.push({ id: BATTLES[b.id]!.snuffs!, lamp });
    }
    for (const u of b.units) {
      const n = forsaken(b, u);
      if (!n) continue;
      u.hp -= n;
      out.push({ id: u.id, hurt: n, alone: true });
    }
    out.push(...mended(b));
  }
  const alone = side === 'enemy' && widowed(b);
  if (alone && (alone.rage ?? 0) < RAGE.most) {
    alone.rage = (alone.rage ?? 0) + 1;
    for (const k of ['pow', 'skl', 'spd'] as const) alone.stats[k] += RAGE[k];
    out.push({ id: alone.id, rage: alone.rage });
  }
  const rich = side === 'enemy' ? payday(b) : new Set<string>();
  for (const u of b.units) {
    if (u.side !== side || u.hp <= 0) continue;
    rested(u);
    if (u.soaked) {
      u.done = true;
      delete u.soaked;
    }
    u.guarded = undefined;
    if (rich.has(u.id)) u.paid = true;
    const t = terrain(b, u.x, u.y);
    // (the ground or a surgeon beside them, whichever gives more, and never both)
    const mends = Math.max(t.heal ? Math.max(1, Math.floor((u.stats.hp * t.heal) / 100)) : 0, tended(b, u));
    if (mends && b.rule !== 'bare' && u.hp < u.stats.hp && !u.carriedBy) {
      const n = Math.min(u.stats.hp - u.hp, mends);
      u.hp += n;
      out.push({ id: u.id, heal: n });
    }
    if (u.status) {
      if (u.status.some((s) => s.kind === 'poison')) {
        const n = scratch(u, Math.min(u.hp - 1, 1 + roll(b, 3)));
        if (n > 0) {
          u.hp -= n;
          out.push({ id: u.id, hurt: n });
        }
      }
      for (const s of u.status) s.turns--;
      if (u.status.some((s) => s.kind === 'sleep' && s.turns > 0)) u.done = true;
      u.status = u.status.filter((s) => s.turns > 0);
    }
    if (u.carriedBy || u.held) u.done = true;
    else if (side === 'player' && grip(b, u, 'stand')?.has(key(b, u.x, u.y))) {
      u.spent = movement(u);
      out.push({ id: u.id, fixed: true });
    }
  }
  return out;
}
/** at the end of the player's turn, those who stand side by side come to know each other, and a winch goes as far as it was turned */
export function endTurn(b: Battle) {
  wind(b);
  rouseThem(b);
  const p = b.units.filter((u) => u.side === 'player' && u.hp > 0);
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++)
      if (p[i]!.carriedBy === p[j]!.id || p[j]!.carriedBy === p[i]!.id || (!p[i]!.carriedBy && !p[j]!.carriedBy && dist(p[i]!, p[j]!) <= 1))
        grow(b, p[i]!.id, p[j]!.id, 1);
}
/** who still has to get away: with a wall, the lead by one of the tiles and everybody else as far as behind it */
export function behind(b: Battle): Unit[] {
  const g = b.goal,
    wall = g.kind === 'leave' ? g.wall : undefined;
  return b.units.filter((u) => u.side === 'player' && u.hp > 0 && !gone(b, u) && (wall === undefined || u.lead || u.y <= wall));
}
/** the one whose life this battle is about is gone */
const fallenLife = (b: Battle) => {
  const id = BATTLES[b.id]?.life;
  return !!id && (byId(b, id)?.hp ?? 0) <= 0;
};
/**
 * How many of those who have to get away (`bring`) are out, and how many still have to. As soon as no foe is left, whoever walks by themselves is as
 * good as there, unless the goal says `arrive`; a thing that has to be carried out of a fire isn't, unless nobody is left who could lift it: then it stays where it is.
 */
export function escaped(b: Battle): { out: number; on: number; left: number } {
  const all = b.units.filter((u) => u.to && u.side === 'ally' && u.hp > 0),
    left = all.filter((u) => u.carriedBy !== OUT),
    out = all.length - left.length,
    calm = !b.flags.more && !b.units.some((u) => u.side === 'enemy' && u.hp > 0 && !u.carriedBy);
  if (!calm) return { out, on: left.length, left: 0 };
  if (b.goal.kind === 'bring' && b.goal.arrive) return { out, on: left.length, left: 0 };
  if (!BATTLES[b.id]?.burns) return { out: all.length, on: 0, left: 0 };
  const stay = left.filter((c) => !c.carriedBy && !b.units.some((u) => u.side === 'player' && u.hp > 0 && strength(u) >= c.stats.con)).length;
  return { out, on: left.length - stay, left: stay };
}
export function verdict(b: Battle): 'won' | 'lost' | undefined {
  if (isTrial(b)) return judge(b);
  if (b.units.some((u) => u.lead && u.hp <= 0) || b.flags.lost || fallenLife(b) || lostOne(b) || (stoolsLeft(b) ?? 0) < 0) return 'lost';
  if (struckHome(b) > (BATTLES[b.id]?.house?.most ?? 99) || spent(b)) return 'lost';
  const g = b.goal,
    foesLeft = b.units.filter((u) => u.side === 'enemy' && u.hp > 0 && !u.carriedBy);
  if (g.kind === 'rout' && !foesLeft.length && !b.flags.more) return 'won';
  if (g.kind === 'boss' && b.units.some((u) => u.boss) && !foesLeft.some((u) => u.boss)) return 'won'; // (one who has yet to come hasn't been beaten)
  if (g.kind === 'hold' && (b.turn > g.turns || (!foesLeft.length && !b.flags.more))) return 'won';
  if (g.kind === 'leave' && !behind(b).length) return 'won';
  if (g.kind === 'bring') {
    const { out, on } = escaped(b);
    if (out + on < g.need) return 'lost';
    if (!on) return 'won';
  }
  if (g.kind === 'free') {
    const { open, left } = pens(b);
    if (open + left < g.need) return 'lost';
    if (!left) return 'won';
  }
  if (g.kind === 'guard') {
    const v = unitAt(b, g.x, g.y);
    if (v?.side === 'enemy') return 'lost';
    if (b.turn > g.turns || (!foesLeft.length && !b.flags.more)) return 'won';
  }
  if (g.kind === 'save') {
    if (burned(b) > g.most) return 'lost';
    if ((byId(b, g.id)?.hp ?? 0) <= 0) return 'won';
  }
  if (g.kind === 'seize' && g.turns && b.turn > g.turns && !b.flags.seized) return 'lost';
  if (g.kind === 'fetch' && g.who && b.read !== undefined && (byId(b, g.who)?.hp ?? 0) <= 0) return 'lost';
  const m = meeting(b);
  if (m) {
    if (m.hopeless) return 'lost';
    if (!m.open) return 'won';
    if (b.turn > m.turns) return m.enough ? 'won' : 'lost';
  }
  if (g.kind === 'wake') {
    if (!still(b).length) return 'won';
    if (b.turn > g.turns) return 'lost';
  }
  if (g.kind === 'bells' && !ringing(b).length) return 'won';
  if (g.kind === 'boats' && b.boats?.every((s) => s.still)) return 'won';
  if (g.kind === 'winch' && (b.wound ?? 0) >= g.need) return 'won';
  if (g.kind === 'moot' && listening(b) < g.need) return 'lost';
  if (g.kind === 'herd') {
    if (away(b) > g.spare) return 'lost';
    if (!runners(b).some((u) => u.hp > 0 && !u.carriedBy)) return 'won';
  }
  if (g.kind === 'paper' && b.paper && (b.paper.got.length >= g.pages || (byId(b, b.paper.by)?.hp ?? 0) <= 0)) return 'won';
  if (g.kind === 'catch') {
    const v = byId(b, g.id);
    if (v?.side === 'player') return 'won';
    if (!v || v.hp <= 0 || speechless(b)) return 'lost';
  }
  if (b.flags.seized || b.flags.escaped) return 'won';
  if (b.turn > (closes(b) ?? Infinity)) return 'lost'; // (the ring is closed)
  return;
}
/** the pens nobody has opened or emptied yet */
export const shut = (b: Battle): [number, number][] =>
  b.rows.flatMap((r, y) => [...r].flatMap((c, x): [number, number][] => (c === 'Q' && !b.flags[`seen:${x},${y}`] ? [[x, y]] : [])));
/** the pens of a battle about them: opened, hauled away, still shut */
export function pens(b: Battle): { open: number; lost: number; left: number } {
  let open = 0,
    lost = 0,
    left = 0;
  b.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === 'q') lost++;
      else if (c === 'Q') {
        if (b.flags[`seen:${x},${y}`]) open++;
        else left++;
      }
    }),
  );
  return { open, lost, left };
}
/** nothing was lost that could have been: every cart across, every pen opened, no guard any the wiser */
export function perfect(b: Battle): boolean {
  const g = b.goal;
  if (g.kind === 'moot') return wonOver(b).length === g.ids.length;
  if (g.kind === 'herd') return !away(b);
  if (g.kind === 'save') return !burned(b);
  if (g.kind === 'meet') return pairs(b).every((p) => p.state === 'met');
  if (BATTLES[b.id]?.house) return !struckHome(b);
  return g.kind === 'paper'
    ? !b.units.some((u) => u.side === 'enemy' && u.hp <= 0 && !b.paper?.got.includes(u.id))
    : g.kind === 'bring'
      ? !escaped(b).left && !b.units.some((u) => u.to && u.side === 'ally' && u.hp <= 0)
      : g.kind === 'free'
        ? !pens(b).lost
        : g.kind === 'catch' || g.kind === 'leave'
          ? !b.flags.alarm && b.units.some((u) => u.ai === 'watch')
          : false;
}
/** a battle in which nobody dies: whoever goes down in it only sits down */
export const soft = (b: Battle) => !!(BATTLES[b.id]?.friendly || BATTLES[b.id]?.blunt);
/** what the story may ask about later: the Sworn woke up, a leader was beaten, something was lost that could have been saved */
export const witnessed = (b: Battle): string[] => [
  ...(b.flags.awake ? ['awake'] : []),
  ...(BATTLES[b.id]?.column ? [`struck:${struckDown(b)}`] : []),
  ...(BATTLES[b.id]?.spare ? [`struck:${struckOf(b)}`] : []),
  ...(BATTLES[b.id]?.house ? [`struck:${struckHome(b)}`] : []),
  ...(b.units.some((u) => u.boss && u.side === 'enemy' && u.hp <= 0) ? ['boss'] : []),
  // those who had gone their own way are back
  ...(BATTLES[b.id]?.returns && b.units.some((u) => u.side === 'player' && u.back) ? ['back'] : []),
  // who has talked to whom in it
  ...(BATTLES[b.id]?.talks ?? []).filter((t) => b.flags[t.scene]).map((t) => `heard:${t.scene}`),
  // somebody who might have come along and was struck down, by the company or, a lord, by the others; one of a household whom everybody knows by name; and the captain of a garrison that can be woken
  ...(soft(b) ? [] : b.units)
    .filter(
      (u) =>
        u.hp <= 0 &&
        !BATTLES[b.id]?.quotes?.[u.id]?.hurts && // (only hurt)
        (u.lord || (u.side === 'ally' && u.face && !u.to) || (u.side === 'enemy' && (CAST[u.id] || (u.face && (u.home || (u.sworn && BATTLES[b.id]?.spare)))))),
    )
    .map((u) => `fell:${u.id}`),
  // somebody who joined in the middle of it, was struck down as one of the company, and comes along afterwards all the same
  ...(soft(b)
    ? []
    : [...joins(BATTLES[b.id]!)].filter((id) => promised(b.id).includes(id) && b.units.some((u) => u.id === id && u.side === 'player' && u.hp <= 0))
  ).map((id) => `fell:${id}`),
  // somebody of another story who was led by the player, was struck down, and is only hurt
  ...(soft(b) ? [] : b.units).filter((u) => u.guest && u.hp <= 0 && BATTLES[b.id]?.along?.[u.id]).map((u) => `down:${u.id}`),
  ...wonOver(b).map((id) => `lord:${id}`),
  // how many were struck down who didn't want to fight
  ...(tells(b) ? [`struck:${regretted(b)}`] : []),
  ...pairs(b)
    .filter((p) => p.state === 'met')
    .map((p) => `found:${p.of.id}`),
  ...((b.goal.kind === 'bring' || b.goal.kind === 'free' || b.goal.kind === 'save' || b.goal.kind === 'meet' || BATTLES[b.id]?.house) && !perfect(b)
    ? ['broken']
    : []),
];
/** how it stands in a battle where something is counted */
export function tally(b: Battle): string {
  const g = b.goal;
  if (isTrial(b)) return count(b);
  if (BATTLES[b.id]?.column) {
    const n = g.kind === 'leave' && g.wall !== undefined ? behind(b).filter((u) => u.y <= g.wall!).length : 0;
    return `${n ? `${n} still to cross, ` : ''}${struckDown(b) || (n ? 'no' : 'No')} sleeper${struckDown(b) === 1 ? '' : 's'} struck down`;
  }
  if (g.kind === 'leave' && g.wall !== undefined) {
    const n = behind(b).filter((u) => u.y <= g.wall!).length;
    return n ? `${n} still north of the wall` : 'Everybody is past the wall';
  }
  if (tells(b)) {
    const n = regretted(b);
    return n ? `${n} struck down who did not want to fight` : 'Nobody was struck down who did not want to fight';
  }
  if (g.kind === 'leave') {
    const n = behind(b).length;
    return n === 1 ? '1 of you is still here' : `${n} of you are still here`;
  }
  if (g.kind === 'bring') {
    const { out, on } = escaped(b),
      lost = b.units.filter((u) => u.to && u.side === 'ally' && u.hp <= 0).length;
    return BATTLES[b.id]?.burns ? `${out} outside, ${on} still inside${lost ? `, ${lost} burned` : ''}` : `${out} across, ${on} on the way`;
  }
  if (g.kind === 'free') {
    const p = pens(b);
    return `${p.open} open, ${p.left} to go${p.lost ? `, ${p.lost} lost` : ''}`;
  }
  if (g.kind === 'bells') {
    const n = ringing(b).length;
    const m = callsLeft(b),
      more = !n ? '' : m ? `, and call${n === 1 ? 's' : ''} ${m === 1 ? 'once more' : `${m} more times`}` : ', but nobody is left to come';
    return `${n === 1 ? 'One bell still rings' : `${n} bells still ring`}${more}`;
  }
  if (g.kind === 'boats') {
    const n = b.boats?.filter((s) => s.still).length ?? 0,
      t = hurry(b);
    return `${n} of ${b.boats?.length} made fast${t === undefined ? '' : t === 1 ? '. One is gone when this turn ends!' : `. The next one is gone in ${t} turns`}`;
  }
  if (g.kind === 'moot') {
    const n = wonOver(b).length,
      left = listening(b) - n;
    return `${n} of ${g.need} lords won over${n < g.need && b.units.some((u) => u.lord && u.hp <= 0) ? `, ${left} still to ask` : ''}`;
  }
  if (g.kind === 'herd') {
    const n = runners(b).filter((u) => u.hp > 0 && !u.carriedBy).length;
    return `${n} still running${away(b) ? `, ${away(b)} got away` : ''}`;
  }
  if (g.kind === 'save') {
    const n = burned(b),
      s = BATTLES[b.id]?.spare ? struckOf(b) : 0;
    return `${n ? `${n} burned` : 'No house has burned'}${s ? `, ${s} of the garrison struck down` : ''}`;
  }
  if (g.kind === 'seize' && g.turns) {
    const n = g.turns - b.turn + 1;
    return n > 1 ? `${n} turns left` : n === 1 ? 'This is the last turn!' : 'Time is up';
  }
  const m = meeting(b);
  if (m) return meetingTally(m);
  if (g.kind === 'wake') {
    const n = still(b).length;
    return n ? `${n} still stand${n === 1 ? 's' : ''} there` : 'Everybody is awake';
  }
  if (g.kind === 'corners') return spread(b) ? 'All four corners are held. Pull!' : `${holding(b)} of 4 corners held`;
  if (g.kind === 'winch') {
    const n = winds(b);
    return `${b.wound ?? 0} of ${g.need} turns of the winch${n ? ` (${n > 0 ? '+' : '−'}${Math.abs(n)} when this turn ends)` : ''}`;
  }
  const house = BATTLES[b.id]?.house;
  if (house) {
    const n = struckHome(b),
      of = house.of ?? 'the household';
    return n ? `${n} of ${of} struck down` : `Nobody of ${of} was struck down`;
  }
  if (g.kind === 'paper') return `Page ${Math.min(g.pages, (b.paper?.got.length ?? 0) + 1)} of ${g.pages}: ${byId(b, b.paper?.by ?? g.first)?.name} has it`;
  if (g.kind === 'catch' && b.units.some((u) => u.ai === 'watch')) return b.flags.alarm ? 'The guards are after you' : 'Nobody has seen you yet';
  return '';
}
/** whoever has left the field alive is carried by the road: out of reach for everybody, and still with the company afterwards */
export const OUT = '*road';
export function depart(b: Battle, u: Unit) {
  const c = u.carries && byId(b, u.carries);
  if (c) {
    c.carriedBy = OUT;
    u.carries = undefined;
  }
  u.carriedBy = OUT;
  u.done = true;
}
export const gone = (b: Battle, u: Unit): boolean => u.carriedBy === OUT || (!!u.carriedBy && byId(b, u.carriedBy)?.carriedBy === OUT);
/** the tiles this battle is about */
export const spots = (g: Battle['goal']): [number, number][] =>
  'x' in g ? [[g.x, g.y]] : g.kind === 'leave' || g.kind === 'bring' || g.kind === 'winch' || g.kind === 'bells' || g.kind === 'herd' ? g.tiles : [];
/** may this one leave here with what the company came for? The lead does, or the person it was about, once they have been found */
export const mayGo = (b: Battle, u: Unit): boolean => {
  const g = b.goal;
  return g.kind === 'fetch' && b.read !== undefined && (g.who ? u.id === g.who : !!u.lead) && g.tiles.some(([x, y]) => x === u.x && y === u.y);
};
/** the talks this one could still have in this battle (`*` = anybody of the company can) */
export const talksOf = (b: Battle, u: Unit) =>
  (BATTLES[b.id]?.talks ?? []).filter((t) => (t.a === u.id || t.a === '*') && !b.flags[t.scene] && byId(b, t.b)?.side !== 'player');
/** where somebody has been already: houses, villages and chests, as "x,y" */
export const seen = (b: Battle) =>
  new Set([
    ...Object.keys(b.flags)
      .filter((k) => k.startsWith('seen:'))
      .map((k) => k.slice(5)),
    // windows where somebody has lit a lamp by now
    ...(BATTLES[b.id]?.lamps ?? []).filter(([t]) => t <= b.turn).map(([, x, y]) => `${x},${y}`),
  ]);
