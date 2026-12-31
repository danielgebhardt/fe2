/** What single battles ask for that no other one does: bells, boats on a river, lords who listen, a winch, a household, men at a gate, a purse. */
import { BATTLES, type Def } from '../story/battles.ts';
import { CAST } from '../story/cast.ts';
import { byId, depart, dist, fell, key, setLetter, terrain, unitAt, cls, OUT, inside, canRescue, rescue, drop } from './battle.ts';
import { cornersOf, holder, spread } from './corners.ts';
import { canCall, canName, found, rouse } from './names.ts';
import { scratch } from './notches.ts';
import type { Battle, Unit } from './types.ts';

// ------------------------------------------------------------------ bells
/** the bells that still ring (a silent one has been `seen`, like a village) */
export const ringing = (b: Battle): [number, number][] => (b.goal.kind === 'bells' ? b.goal.tiles.filter(([x, y]) => !b.flags[`seen:${x},${y}`]) : []);
/** who comes to the ringing on this turn */
export function called(b: Battle, turn: number): { at: [number, number]; who: [string, number, number][] }[] {
  const d = BATTLES[b.id]?.bells;
  if (!d || turn < d.first || (turn - d.first) % d.every) return [];
  const n = (turn - d.first) / d.every;
  return ringing(b).flatMap(([x, y]) => {
    const who = d.calls[`${x},${y}`]?.[n];
    return who ? [{ at: [x, y] as [number, number], who }] : [];
  });
}
/** how often the bells will still call somebody, this turn included: there are only so many who can come */
export function callsLeft(b: Battle): number {
  const d = BATTLES[b.id]?.bells;
  if (!d) return 0;
  const most = Math.max(0, ...ringing(b).map(([x, y]) => d.calls[`${x},${y}`]?.length ?? 0)),
    been = Math.max(0, Math.ceil((b.turn - d.first) / d.every));
  return Math.max(0, most - been);
}

// ------------------------------------------------------------------ boats
export type Boats = {
  /** tiles a turn (`paceOf`) */ pace: number;
  list: {
    /** its western column and its size */ x: number;
    w: number;
    h: number;
    /** it is there from this turn on, at the top of the map (or at `y`) */ turn: number;
    y?: number;
    /** where it is steered, counted from its corner */ tiller: [number, number];
    /** what is said when it comes into sight */ scene?: string;
    /** who is aboard when it comes, counted from its corner */ crew: [foe: string, dx: number, dy: number][];
  }[];
};
/** the tiles of a boat while it lies at this row */
const planks = (o: Boats['list'][number], y: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) out.push([o.x + i, y + j]);
  return out;
};
const boatsOf = (b: Battle) => {
  const d = BATTLES[b.id]?.boats;
  return d && b.boats ? d.list.map((o, i) => ({ o, s: b.boats![i]!, i })) : [];
};
/** where the tiller of each boat is that is still adrift */
export const tillers = (b: Battle): [number, number][] =>
  boatsOf(b).flatMap(({ o, s }): [number, number][] => (s.y === undefined || s.still || s.off ? [] : [[o.x + o.tiller[0], s.y + o.tiller[1]]]));
export function moor(b: Battle, x: number, y: number) {
  for (const { o, s } of boatsOf(b)) if (s.y !== undefined && o.x + o.tiller[0] === x && s.y + o.tiller[1] === y) s.still = true;
}
/** how many tiles the river takes them in a turn: fewer when there is hardly anybody left to be on both banks (`few` in `setup.ts`), or a Classic game could never get past them */
export const paceOf = (b: { id: string; few?: number }): number =>
  Math.max(1, (BATTLES[b.id]?.boats?.pace ?? 0) - ((b.few ?? 0) >= 3 ? 1 : 0) - ((b.few ?? 0) >= 5 ? 1 : 0));
/** how far each boat gets when the turn is over: until it runs up against one in front of it. `off`: it has nothing more in front of it and is gone. */
function drifts(b: Battle): { i: number; to: number; off: boolean }[] {
  const pace = paceOf(b),
    all = boatsOf(b).filter((q) => q.s.y !== undefined && !q.s.off),
    at = new Map(all.map((q) => [q.i, q.s.y!])),
    out: { i: number; to: number; off: boolean }[] = [];
  for (const { o, s, i } of [...all].sort((p, q) => q.s.y! - p.s.y!)) {
    if (s.still) continue;
    const ahead = Math.min(...all.filter((q) => q.i !== i && q.s.y! > s.y! && q.o.x < o.x + o.w && o.x < q.o.x + q.o.w).map((q) => at.get(q.i)!), 99),
      to = Math.min(s.y! + pace, ahead - o.h);
    if (s.y! + o.h >= b.rows.length && to > s.y!) out.push({ i, to, off: true });
    else if (to > s.y!) {
      const end = Math.min(to, b.rows.length - o.h);
      at.set(i, end);
      out.push({ i, to: end, off: false });
    }
  }
  return out;
}
/** how many turns are left until a boat is gone, this one included; nothing if those that lie still hold up all the others */
export function hurry(b: Battle): number | undefined {
  if (!b.boats) return undefined;
  const c: Battle = { ...b, boats: b.boats.map((s) => ({ ...s })) };
  for (let n = 1; ; n++) {
    const next = drifts(c);
    if (next.some((q) => q.off)) return n;
    if (!next.length) return undefined;
    for (const { i, to } of next) c.boats![i]!.y = to;
  }
}
/** the deck as it has to be: water where a boat was, planks where it is */
function lay(b: Battle) {
  const d = BATTLES[b.id]!,
    on = new Set(boatsOf(b).flatMap(({ o, s }) => (s.y === undefined || s.off ? [] : planks(o, s.y).map(([x, y]) => key(b, x, y)))));
  b.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const here = on.has(key(b, x, y));
      if (here && c !== 'E') setLetter(b, x, y, 'E');
      else if (!here && c === 'E') setLetter(b, x, y, d.rows[y]![x]!);
    }),
  );
}
export type Drift = { id: string; from: [number, number]; to: [number, number] }[];
/** the river takes every boat that isn't made fast a little farther, with whoever is aboard; somebody who hovers where it goes makes room. Then new ones come in. */
export function drift(b: Battle): { moved: { i: number; from: number }[]; ways: Drift; came: number[] } {
  const d = BATTLES[b.id]?.boats,
    out = { moved: [] as { i: number; from: number }[], ways: [] as Drift, came: [] as number[] };
  if (!d || !b.boats) return out;
  const here = (tiles: [number, number][]) => tiles.flatMap(([x, y]) => unitAt(b, x, y) ?? []);
  for (const { i, to, off } of drifts(b)) {
    const o = d.list[i]!,
      s = b.boats[i]!,
      from = s.y!,
      crew = here(planks(o, from));
    if (off) {
      s.off = true;
      b.flags.lost = true;
      continue;
    }
    const aside = here(planks(o, to)).filter((u) => !crew.includes(u));
    s.y = to;
    for (const u of crew) {
      out.ways.push({ id: u.id, from: [u.x, u.y], to: [u.x, u.y + to - from] });
      u.y += to - from;
      follow(b, u);
    }
    lay(b);
    for (const u of aside) step(b, u, out.ways);
    out.moved.push({ i, from });
  }
  d.list.forEach((o, i) => {
    if (b.boats![i]!.y !== undefined || b.turn < o.turn) return;
    const y = o.y ?? 0;
    if (boatsOf(b).some(({ o: q, s }) => s.y !== undefined && !s.off && q.x < o.x + o.w && o.x < q.x + q.w && s.y < y + o.h)) return; // no room yet
    const aside = here(planks(o, y));
    b.boats![i]!.y = y;
    lay(b);
    out.came.push(i);
    for (const u of aside) step(b, u, out.ways, true);
  });
  return out;
}
/** whoever is carried is where their bearer is */
export function follow(b: Battle, u: Unit) {
  const v = u.carries ? byId(b, u.carries) : undefined;
  if (v) [v.x, v.y] = [u.x, u.y];
}
/** makes room: to the nearest free tile where they can be, off the boat if they must */
function step(b: Battle, u: Unit, ways: Drift, ashore = false) {
  let best: [number, number] | null = null,
    far = 99;
  for (let y = 0; y < b.rows.length; y++)
    for (let x = 0; x < b.rows[0]!.length; x++) {
      const n = dist(u, { x, y });
      if (n < far && inside(b, x, y) && !(ashore && b.rows[y]![x] === 'E') && !unitAt(b, x, y) && terrain(b, x, y).cost[cls(u).type] < 90) {
        best = [x, y];
        far = n;
      }
    }
  if (!best) return;
  ways.push({ id: u.id, from: [u.x, u.y], to: best });
  [u.x, u.y] = best;
  follow(b, u);
}
/** the tiles where a boat will be next turn */
export function boatsNext(b: Battle): [number, number][] {
  const d = BATTLES[b.id]?.boats;
  if (!d || !b.boats) return [];
  return [
    ...drifts(b).flatMap(({ i, to, off }) => (off ? [] : planks(d.list[i]!, to))),
    ...d.list.flatMap((o, i) => (b.boats![i]!.y === undefined && o.turn === b.turn + 1 ? planks(o, o.y ?? 0) : [])),
  ].filter(([x, y]) => b.rows[y]![x] !== 'E');
}

// ------------------------------------------------------------------ lords
/** so many words are enough */
export const WORDS = 2;
/** a lord who hasn't made up their mind */
export const aloof = (u: Unit) => !!u.lord && u.side === 'ally' && u.lord.words < WORDS;
export const wonOver = (b: Battle): string[] => (b.goal.kind === 'moot' ? b.goal.ids.filter((id) => b.flags[`lord:${id}`]) : []);
/** those who have made up their mind, and those who still may */
export const listening = (b: Battle): number =>
  b.goal.kind === 'moot' ? wonOver(b).length + b.units.filter((u) => aloof(u) && u.hp > 0 && !b.flags[`lord:${u.id}`]).length : 0;
/** a lord listens to everybody once, and to the same people again only when nobody else is left to ask: otherwise whoever comes alone could never win */
export const canSway = (b: Battle, u: Unit, v: Unit) => aloof(v) && v.hp > 0 && u.side === 'player' && (!v.lord!.heard.includes(u.id) || allHeard(b, v));
/** whether this lord has listened to everybody who is still there */
export const allHeard = (b: Battle, v: Unit) => b.units.every((q) => q.side !== 'player' || q.hp <= 0 || v.lord!.heard.includes(q.id));
/** whether this one's word would be the last that is needed */
export const enough = (v: Unit, by: string) => v.lord!.words + (by === v.lord!.ear ? 2 : 1) >= WORDS;
/** one more good word, or two; says whether it was enough */
export function sway(b: Battle, v: Unit, by: string): boolean {
  const l = v.lord!,
    done = enough(v, by);
  l.heard.push(by);
  l.words = Math.min(WORDS, l.words + (by === l.ear ? 2 : 1));
  if (!done) return false;
  b.flags[`lord:${v.id}`] = true;
  v.ai = 'hold';
  return true;
}

// ------------------------------------------------------------------ those who run
export const runners = (b: Battle) => b.units.filter((u) => u.side === 'enemy' && u.ai === 'flee');
export const away = (b: Battle) => runners(b).filter((u) => u.carriedBy === OUT).length;

// ------------------------------------------------------------------ a winch
/** what the end of this turn does to it, as people stand now: it can't be turned back past the beginning, nor further than it has to go */
export function winds(b: Battle): number {
  if (b.goal.kind !== 'winch') return 0;
  const was = b.wound ?? 0,
    all = b.goal.tiles.reduce((n, [x, y]) => {
      const u = unitAt(b, x, y);
      return n + (!u ? 0 : u.side === 'enemy' ? -1 : 1);
    }, 0);
  return Math.max(0, Math.min(b.goal.need, was + all)) - was;
}
export function wind(b: Battle) {
  if (b.goal.kind === 'winch') b.wound = (b.wound ?? 0) + winds(b);
}

// ------------------------------------------------------------------ a household
/** somebody who can send this one home by a word */
export const canDismiss = (b: Battle, u: Unit, v: Unit) =>
  !!v.home && v.side === 'enemy' && v.hp > 0 && !v.carriedBy && !!BATTLES[b.id]?.house?.by.includes(u.id) && dist(u, v) === 1;
/** what somebody of the household says who is sent home: it goes by what they do there and by who sends them */
export function goodbye(b: Battle, u: Unit, v: Unit): string {
  const say = BATTLES[b.id]!.house!.says[v.name]!,
    n = b.units.filter((q) => q.home && q.name === v.name && q.carriedBy === OUT).length;
  return say[n % say.length]!.replaceAll('{lord}', CAST[u.id]?.look?.female ? 'my lady' : 'my lord');
}
export const struckHome = (b: Battle) => b.units.filter((u) => u.home && u.hp <= 0).length;

// ------------------------------------------------------------------ a village, and a garrison that can be woken
/** how many villages have been burned */
export const burned = (b: Battle): number => b.rows.reduce((n, r, y) => n + [...r].filter((c, x) => c === 'r' && BATTLES[b.id]!.rows[y]![x] === 'V').length, 0);
/** how many of those were struck down whom the story counts */
export const struckOf = (b: Battle): number =>
  b.units.filter((u) => u.side === 'enemy' && u.hp <= 0 && !u.boss && u.name === BATTLES[b.id]?.spare?.name).length;

// ------------------------------------------------------------------ whom some of them have come for
/** those who `hunts` have come for this one: a lord at a moot, or the one whose life the battle is about */
export const prey = (b: Battle, v: Unit) =>
  !!v.lord || v.id === BATTLES[b.id]?.life || v.id === BATTLES[b.id]?.quarry || (b.goal.kind === 'bring' && v.side === 'ally' && !!v.to);

// ------------------------------------------------------------------ a line that breaks
/** those who held it turn and walk */
export function breaking(b: Battle): Unit[] {
  if (BATTLES[b.id]?.breaks?.turn !== b.turn) return [];
  const all = b.units.filter((u) => u.side === 'ally' && u.to && u.hp > 0 && u.ai !== 'walk');
  for (const u of all) u.ai = 'walk';
  return all;
}

// ------------------------------------------------------------------ somebody who gives orders
/** the leader picks those who will act twice, at the start of the company's turn: whoever is nearest to one of them, so that it matters. Not those with torches: two houses in one turn would leave no time to do anything about it. */
export function command(b: Battle): Unit[] {
  const o = BATTLES[b.id]?.orders,
    by = o && byId(b, o.by);
  b.told = undefined;
  if (!o || !by || by.hp <= 0) return [];
  const ours = b.units.filter((u) => u.side !== 'enemy' && u.hp > 0 && !u.carriedBy),
    near = (u: Unit) => Math.min(...ours.map((v) => dist(u, v)));
  const who = b.units
    .filter((u) => u.side === 'enemy' && u !== by && u.hp > 0 && !u.carriedBy && !['hold', 'heal', 'raze'].includes(u.ai ?? ''))
    .map((u) => ({ u, n: near(u) }))
    .sort((p, q) => p.n - q.n)
    .slice(0, o.n)
    .map((q) => q.u);
  b.told = who.map((u) => u.id);
  return who;
}

// ------------------------------------------------------------------ piles of logs
export type Roll = { way: [number, number][]; hits: Unit[] };
/** the way a pile takes, and whom it meets: it ends at the first tile that nobody could walk on */
export function rolls(b: Battle, x: number, y: number): Roll {
  const d = BATTLES[b.id]?.logs,
    out: Roll = { way: [], hits: [] };
  if (!d || b.rows[y]?.[x] !== '&') return out;
  for (let i = x + d.dir[0], j = y + d.dir[1]; inside(b, i, j) && terrain(b, i, j).cost.foot < 90; i += d.dir[0], j += d.dir[1]) {
    out.way.push([i, j]);
    const u = unitAt(b, i, j);
    if (u) out.hits.push(u);
  }
  return out;
}
/** the piles beside somebody that aren't gone yet */
export const piles = (b: Battle, x: number, y: number): [number, number][] =>
  BATTLES[b.id]?.logs
    ? (
        [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ] as const
      )
        .map(([i, j]): [number, number] => [x + i, y + j])
        .filter(([i, j]) => b.rows[j]?.[i] === '&')
    : [];
/** how much each of them loses: nobody dies of it who is in the company */
export const bruise = (b: Battle, u: Unit) => scratch(u, Math.min(BATTLES[b.id]?.logs?.hurt ?? 0, u.side === 'enemy' ? u.hp : u.hp - 1));
export function release(b: Battle, x: number, y: number): Roll & { hurt: number[] } {
  const r = rolls(b, x, y),
    hurt = r.hits.map((u) => bruise(b, u));
  setLetter(b, x, y, '.');
  r.hits.forEach((u, i) => {
    u.hp -= hurt[i]!;
    if (u.hp <= 0) fell(b, u);
  });
  return { ...r, hurt };
}

// ------------------------------------------------------------------ somebody who dives
/** where it will come up as things stand: where it was going to, or, if somebody is in the way there, at the nearest place that is free */
export function rises(b: Battle): [number, number] | undefined {
  const d = BATTLES[b.id]?.dives,
    to = b.dive;
  if (!d || !to) return;
  return d.spots.filter(([x, y]) => !unitAt(b, x, y)).sort((p, q) => far(p, to) - far(q, to))[0];
}
const far = (p: [number, number], q: [number, number]) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
/** comes up there and picks the next place */
export function dive(b: Battle): Unit | undefined {
  const d = BATTLES[b.id]?.dives,
    u = d && byId(b, d.id);
  if (!d || !u || u.hp <= 0) return;
  const at = rises(b);
  if (b.turn > 1 && at) [u.x, u.y] = at;
  // never where it is, and never the same way round twice
  const others = d.spots.filter(([x, y]) => x !== u.x || y !== u.y);
  b.dive = others[(b.seed + b.turn * 7) % others.length];
  return u;
}

// ------------------------------------------------------------------ a purse
/** those who have been told to act twice, or would be paid if the turn ended now, and act twice for it */
export function payday(b: Battle): Set<string> {
  const o = BATTLES[b.id]?.orders;
  if (o && b.told && (byId(b, o.by)?.hp ?? 0) > 0) return new Set(b.told.filter((id) => (byId(b, id)?.hp ?? 0) > 0 && !byId(b, id)!.carriedBy));
  const p = BATTLES[b.id]?.pays,
    by = p && byId(b, p.by);
  if (!p || !by || by.hp <= 0 || by.side !== 'enemy' || !by.items.some((c) => c.id === 'purse')) return new Set();
  return new Set(b.units.filter((u) => u.side === 'enemy' && u !== by && u.hp > 0 && !u.carriedBy && dist(u, by) <= p.range).map((u) => u.id));
}

// ------------------------------------------------------------------ men at a gate
/** the places that will be filled again when this turn ends */
export function relief(b: Battle, d: Def = BATTLES[b.id]!, turn = b.turn): [string, number, number][] {
  const p = d.post;
  if (!p || turn < p.first || (turn - p.first) % p.every || (byId(b, p.by)?.hp ?? 0) <= 0) return [];
  const all = b.units.filter((u) => u.post),
    room = Math.min(p.who.length - all.filter((u) => u.hp > 0).length, p.most - all.length);
  return p.who.filter(([, x, y]) => !unitAt(b, x, y)?.post).slice(0, Math.max(0, room));
}

/** somebody of theirs leaves the field: a runner has got away, anybody else is simply gone */
export function escape(b: Battle, u: Unit) {
  if (b.goal.kind === 'herd' && u.ai === 'flee') depart(b, u);
  else u.hp = 0;
}
/** whoever was paid has a second go at it as soon as the first is over */
export function again(u: Unit): boolean {
  if (!u.paid) return false;
  u.paid = undefined;
  return u.hp > 0 && !u.carriedBy;
}

// ------------------------------------------------------------------ all of it, for whoever plays on paper
export type Feat =
  | { k: 'name'; v: Unit }
  | { k: 'call'; v: Unit }
  | { k: 'pull' }
  | /** picks up something that has to be brought away, and sets it down */ { k: 'lift'; v: Unit }
  | { k: 'set'; x: number; y: number }
  | /** stays on a corner */ { k: 'hold' }
  | { k: 'silence' }
  | { k: 'moor' }
  | { k: 'speak' }
  | { k: 'sway'; v: Unit }
  | { k: 'dismiss'; v: Unit }
  | { k: 'roll'; x: number; y: number };
/** what somebody could do for the goal from a tile, besides fighting */
export function featsAt(b: Battle, u: Unit, x: number, y: number): Feat[] {
  const g = b.goal,
    out: Feat[] = [],
    on = (list: [number, number][]) => list.some(([i, j]) => i === x && j === y);
  if (on(ringing(b))) out.push({ k: 'silence' });
  if (on(tillers(b))) out.push({ k: 'moor' });
  if (g.kind === 'moot' && u.lead && g.x === x && g.y === y && wonOver(b).length >= g.need) out.push({ k: 'speak' });
  if (g.kind === 'corners' && u.lead && g.x === x && g.y === y && spread(b)) out.push({ k: 'pull' });
  if (g.kind === 'corners' && !u.lead && u.side === 'player' && cornersOf(b).some((c) => c.at[0] === x && c.at[1] === y)) out.push({ k: 'hold' });
  if (g.kind === 'bring' && u.carries)
    for (const [i, j] of g.tiles) if (dist({ x: i, y: j }, { x, y }) === 1 && !unitAt(b, i, j)) out.push({ k: 'set', x: i, y: j });
  for (const [i, j] of piles(b, x, y)) if (rolls(b, i, j).hits.some((v) => v.side === 'enemy')) out.push({ k: 'roll', x: i, y: j });
  for (const v of b.units) {
    if (dist(v, { x, y }) !== 1) continue;
    if (g.kind === 'bring' && cls(v).thing && canRescue(b, u, v)) out.push({ k: 'lift', v });
    if (canSway(b, u, v)) out.push({ k: 'sway', v });
    if (canName(b, u, v)) out.push({ k: 'name', v });
    if (canCall(b, u, v)) out.push({ k: 'call', v });
    if (canDismiss(b, { ...u, x, y }, v)) out.push({ k: 'dismiss', v });
  }
  return out;
}
export function perform(b: Battle, u: Unit, f: Feat) {
  if (f.k === 'silence') b.flags[`seen:${u.x},${u.y}`] = true;
  else if (f.k === 'moor') moor(b, u.x, u.y);
  else if (f.k === 'speak' || f.k === 'pull') b.flags.seized = true;
  else if (f.k === 'hold') return;
  else if (f.k === 'lift') rescue(u, f.v);
  else if (f.k === 'set') drop(b, u, f.x, f.y);
  else if (f.k === 'name') found(b, f.v);
  else if (f.k === 'call') rouse(b, u, f.v);
  else if (f.k === 'sway') sway(b, f.v, u.id);
  else if (f.k === 'roll') release(b, f.x, f.y);
  else depart(b, f.v);
}
/** the tiles this battle wants somebody at now */
export function calls(b: Battle, u: Unit): [number, number][] {
  const g = b.goal;
  if (g.kind === 'bells') return ringing(b);
  if (g.kind === 'boats') return tillers(b);
  if (g.kind === 'winch') return g.tiles.filter(([x, y]) => (unitAt(b, x, y) ?? u) === u || unitAt(b, x, y)?.side === 'enemy');
  if (g.kind === 'moot') {
    if (wonOver(b).length >= g.need) return u.lead ? [[g.x, g.y]] : [];
    return b.units.filter((v) => canSway(b, u, v)).map((v) => [v.x, v.y]);
  }
  if (g.kind === 'bring') {
    if (u.carries) return g.tiles;
    return b.units.filter((v) => cls(v).thing && canRescue(b, u, v)).map((v) => [v.x, v.y]);
  }
  if (g.kind === 'meet') return b.units.filter((v) => canName(b, u, v)).map((v) => [v.x, v.y]);
  if (g.kind === 'wake') return b.units.filter((v) => canCall(b, u, v)).map((v) => [v.x, v.y]);
  if (g.kind === 'corners') {
    if (u.lead) return [[g.x, g.y]];
    // (whoever holds a corner stays there)
    return cornersOf(b).flatMap((c) => ((holder(b, c) ?? u) === u ? [c.at] : []));
  }
  return [];
}
