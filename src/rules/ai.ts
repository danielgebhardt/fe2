/** What the other side does: one unit at a time, one order at a time. */
import {
  byId,
  canHelp,
  cls,
  dist,
  foes,
  forecast,
  inRange,
  item,
  key,
  landing,
  movement,
  path,
  reach,
  staves,
  stat,
  terrain,
  unitAt,
  unkey,
  weapons,
  letter,
  type Reach,
} from './battle.ts';
import { braced } from './knacks.ts';
import { bleeding, TRAIL, untouched } from './unwilling.ts';
import { ebb, floods, lasts, marked } from './ground.ts';
import { asleep } from './column.ts';
import { aloof, payday, prey } from './feats.ts';
import { floorOf } from './notches.ts';
import { vacant } from './corners.ts';
import { missed, sought } from './names.ts';
import { BATTLES } from '../story/battles.ts';
import { isFetched, prey as wanted, snatchOrder, stacks, trudge, within } from './trials.ts';
import type { Battle, Carried, Unit } from './types.ts';

export type Order = {
  id: string;
  path: [number, number][];
  act:
    | { kind: 'attack'; target: string; weapon: Carried }
    | { kind: 'staff'; target: string; staff: Carried }
    | { kind: 'raze'; x: number; y: number }
    | { kind: 'loot'; x: number; y: number }
    | { kind: 'smash'; x: number; y: number }
    | { kind: 'leave' }
    | /** picks up the one they came for */ { kind: 'grab'; target: string }
    | /** is at the way out with them */ { kind: 'gone' }
    | /** has found the one they came for */ { kind: 'meet'; target: string }
    | { kind: 'wait' };
};

/** how much a unit likes to hit somebody: kills first, then harm done, then not being hit back */
function worth(b: Battle, u: Unit, w: Carried, v: Unit, x: number, y: number): number {
  const f = forecast(b, u, w, v, x, y),
    hits = f.a.times,
    p = f.a.hit / 100,
    whole = !floorOf(v), // (nobody falls at a notch)
    kill = whole && f.a.dmg * hits >= v.hp;
  if (f.a.dmg <= 0) return f.a.hit > 0 && u.boss !== true ? -5 : -99;
  let s = Math.min(v.hp - floorOf(v), f.a.dmg * hits) * p * 1.6 + (whole && f.a.dmg >= v.hp ? 28 * p : kill ? 18 * p * p : 0) + (f.a.crit / 100) * 8;
  s += v.lead ? 6 : 0;
  s += u.side === 'enemy' && marked(b) === v.id ? 60 : 0;
  s += u.hunts && prey(b, v) ? 50 : 0;
  s += u.nose && bleeding(b) === v ? 60 : 0;
  s += cls(v).magic || !weapons(v).length ? 3 : 0;
  s -= f.d.can ? Math.min(u.hp, f.d.dmg * f.d.times) * (f.d.hit / 100) * 0.35 : -4;
  const t = terrain(b, x, y);
  return s + t.avo * 0.06 + t.def * 0.8;
}
/** nobody but those who are sent for this one knows yet where they are (`Def.hidden`) */
const hidden = (b: Battle, v: Unit) => BATTLES[b.id]?.hidden?.id === v.id && b.turn < BATTLES[b.id]!.hidden!.until;
/** whom somebody would go for at all: lords who haven't made up their mind are left alone, except by those who came for them */
export const after = (b: Battle, u: Unit, v: Unit) => {
  if ((u.side === 'enemy' && untouched(b, v)) || (v.idle && u.side !== 'player')) return false; // (nobody of ours but the player strikes somebody who doesn't want to fight)
  if (v.iron || v.held || v.seeks === u.id) return false; // (nobody strikes somebody who only stands there, or their own mother)
  if (isFetched(b, v) || v === wanted(b)) return false; // (nobody hurts the one they have come to carry off, nor people who only want to get to the rock)
  if (hidden(b, v) && u.ai !== 'seek') return false;
  if (u.ai === 'halt') return v.side === 'ally';
  if (aloof(v) || (v.id === BATTLES[b.id]?.life && Object.values(BATTLES[b.id]!.foes).some((f) => f.hunts))) return !!u.hunts;
  return u.hunts && u.boss ? prey(b, v) : u.side === 'enemy' || (!v.home && !missed(b, v));
};
function bestHit(b: Battle, u: Unit, stop: Reach): { s: number; o: Order } | null {
  let best: { s: number; o: Order } | null = null;
  const ws = weapons(u);
  for (const v of b.units) {
    if (v.hp <= 0 || v.carriedBy || !foes(u, v) || !after(b, u, v)) continue;
    for (const k of stop.keys()) {
      const [x, y] = unkey(b, k),
        d = dist({ x, y }, v);
      if (d > 4) continue;
      for (const w of ws) {
        if (!inRange(item(w), d) || (item(w).trail && d > TRAIL && bleeding(b) !== v)) continue;
        // (those who have only come to look for somebody are struck when nobody of the company is near)
        const s = worth(b, u, w, v, x, y) - stop.get(k)!.cost * 0.02 - (v.seeks ? 80 : 0);
        if (!best || s > best.s) best = { s, o: { id: u.id, path: path(b, stop, x, y), act: { kind: 'attack', target: v.id, weapon: w } } };
      }
    }
  }
  return best && best.s > -50 ? best : null;
}
/** a step towards the nearest of some places, by the way that is really shortest */
function toward(b: Battle, u: Unit, stop: Reach, goals: [number, number][], near = 1): [number, number][] | null {
  if (!goals.length) return null;
  const far = reach(b, u, { steps: 98, ignore: false }).all,
    wide = reach(b, u, { steps: 98, ignore: true }).all;
  const cost = (m: Reach, g: [number, number]) => {
    let c = Infinity;
    for (const [dx, dy] of near
      ? ([
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const)
      : ([[0, 0]] as const))
      c = Math.min(c, m.get(key(b, g[0] + dx, g[1] + dy))?.cost ?? Infinity);
    return c;
  };
  let m = far,
    goal = goals.map((g) => [cost(far, g), g] as const).sort((a, c) => a[0] - c[0])[0]!;
  if (goal[0] === Infinity) {
    m = wide;
    goal = goals.map((g) => [cost(wide, g), g] as const).sort((a, c) => a[0] - c[0])[0]!;
  }
  if (goal[0] === Infinity) return null;
  let end: [number, number] | null = null,
    c = Infinity;
  for (const [dx, dy] of near
    ? ([
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const)
    : ([[0, 0]] as const)) {
    const q = m.get(key(b, goal[1][0] + dx, goal[1][1] + dy));
    if (q && q.cost < c) {
      c = q.cost;
      end = [goal[1][0] + dx, goal[1][1] + dy];
    }
  }
  const way = path(b, m, ...end!);
  for (let i = way.length - 1; i >= 0; i--) if (stop.has(key(b, ...way[i]!))) return path(b, stop, ...way[i]!);
  return null;
}

/** somebody who only wants to get somewhere: goes on as long as no foe is close by, and never starts across the sands without being sure to reach the other side dry */
function stroll(b: Battle, u: Unit, wait: Order): Order {
  if (!u.to) return wait;
  // (the way is planned over the sands even while they are under water, and keeps to dry ground where it can)
  const stop = reach(b, u).stop,
    low = ebb(b),
    sands = floods({ ...b, rows: low }),
    // (a foe who stands still is a wall, as long as there is another way: else somebody waits before a bridge for ever)
    walls = new Set(b.units.filter((v) => v.hp > 0 && !v.carriedBy && foes(u, v) && (v.ai === 'halt' || v.ai === 'hold')).map((v) => `${v.x},${v.y}`)),
    land = (shut: Set<string>) => ({
      ...b,
      rows: low.map((r, y) => [...r].map((c, x) => (shut.has(`${x},${y}`) || c === 'P' ? '#' : sands.has(`${x},${y}`) ? 'w' : c)).join('')),
    }),
    all = (m: Battle) => reach(m, u, { steps: 98, ignore: true }).all,
    round = land(walls),
    bare = walls.size && all(round).has(key(b, ...u.to)) ? round : land(new Set()),
    far = all(bare);
  if (!far.has(key(b, ...u.to))) return wait;
  const way = path(bare, far, ...u.to),
    wet = (x: number, y: number) => b.rows[y]![x] !== '~' && sands.has(`${x},${y}`),
    steps = movement(u) * Math.max(0, lasts(b) - 1),
    feared = b.units.filter((v) => v.hp > 0 && !v.carriedBy && foes(u, v) && weapons(v).length);
  const near = (x: number, y: number) => feared.reduce((n, v) => Math.min(n, dist(v, { x, y })), 99),
    now = near(u.x, u.y),
    cost = (i: number, k: number) => way.slice(i + 1, k + 1).reduce((n, [x, y]) => n + terrain({ ...b, rows: low }, x, y).cost[cls(u).type], 0);
  // from here to the next dry tile, before the sea is back
  const dry = (i: number) => {
    let k = i;
    while (k < way.length - 1 && wet(...way[k]!)) k++;
    return k === i || cost(i, k) <= steps;
  };
  const out = [u.to, ...(b.goal.kind === 'bring' ? b.goal.tiles : [])].find(([x, y]) => stop.has(key(b, x, y)));
  if (out) return { id: u.id, path: path(b, stop, ...out), act: { kind: 'leave' } };
  for (let i = way.length - 1; i > 0; i--) {
    const [x, y] = way[i]!;
    if (stop.has(key(b, x, y)) && dry(i) && (near(x, y) > 3 || near(x, y) > now)) return { id: u.id, path: path(b, stop, x, y), act: { kind: 'wait' } };
  }
  // somebody stands on the road itself: around them, as long as that is a step forward
  if (!sands.size) {
    const home = reach(bare, { ...u, x: u.to[0], y: u.to[1] }, { steps: 98, ignore: true }).all,
      left = (k: number) => home.get(k)?.cost ?? 99,
      best = [...stop.keys()]
        .map((k) => [left(k), k] as const)
        .filter(([, k]) => near(...unkey(b, k)) > 3 || near(...unkey(b, k)) > now)
        .sort((p, q) => p[0] - q[0])[0];
    if (best && best[0] < left(key(b, u.x, u.y))) return { id: u.id, path: path(b, stop, ...unkey(b, best[1])), act: { kind: 'wait' } };
  }
  return wait;
}
/** makes for a tile: walks on if there is a way, breaks a barricade that is in it, and hits whoever is beside the road */
function seek(b: Battle, u: Unit, stop: Reach, hit: Order | null, wait: Order): Order {
  const to = vacant(b, u) ?? u.to!,
    goal = key(b, ...to);
  if (stop.has(goal)) {
    // whoever comes along to help holds the place and fights from there
    const held = u.side === 'ally' ? bestHit(b, u, new Map([[goal, { cost: 0, from: null }]])) : null;
    return { ...(held?.o ?? { id: u.id, act: { kind: 'wait' as const } }), path: path(b, stop, ...to) };
  }
  const free = reach(b, u, { steps: 98, smash: true }).all,
    wide = free.has(goal) ? free : reach(b, u, { steps: 98, smash: true, ignore: true }).all;
  if (!wide.has(goal)) return hit ?? wait;
  const way = path(b, wide, ...to);
  let i = way.length - 1;
  while (i > 0 && !stop.has(key(b, ...way[i]!))) i--;
  // a barricade can only be passed once it is broken
  const wall = way.findIndex(([x, y]) => 'Bb'.includes(letter(b, x, y)));
  if (wall > 0 && i >= wall) i = wall - 1;
  while (i > 0 && !stop.has(key(b, ...way[i]!))) i--;
  const end = way[i]!,
    walk = path(b, stop, ...end),
    next = way[i + 1];
  if (next && 'Bb'.includes(letter(b, ...next))) return { id: u.id, path: walk, act: { kind: 'smash', x: next[0], y: next[1] } };
  const there = bestHit(b, u, new Map([[key(b, ...end), { cost: 0, from: null }]]));
  if (there) return { ...there.o, path: walk };
  return i > 0 ? { id: u.id, path: walk, act: { kind: 'wait' } } : (hit ?? wait);
}

/** runs for `to`, or for whichever way out of a wide gap is free: around everybody as far as there is a way that isn't beside one of them, else as close as it gets */
function flee(b: Battle, u: Unit, wait: Order): Order {
  if (!u.to) return wait;
  const stop = reach(b, u).stop,
    outs = b.goal.kind === 'herd' ? b.goal.tiles : [u.to],
    nearest = (m: Reach) =>
      outs
        .map((t) => ({ t, n: m.get(key(b, ...t))?.cost ?? Infinity }))
        .filter((q) => q.n < Infinity)
        .sort((p, q) => p.n - q.n)[0]?.t,
    out = nearest(stop);
  if (out) return { id: u.id, path: path(b, stop, ...out), act: { kind: 'leave' } };
  const near = (x: number, y: number) => b.units.some((v) => v.hp > 0 && !v.carriedBy && foes(u, v) && dist(v, { x, y }) <= 1),
    shy = { ...b, rows: b.rows.map((r, y) => [...r].map((c, x) => (near(x, y) && !(x === u.x && y === u.y) ? '#' : c)).join('')) };
  for (const [q, o] of [
    [shy, {}],
    [b, {}],
    [b, { ignore: true }],
  ] as const) {
    const far = reach(q, u, { steps: 98, ...o }).all,
      end = nearest(far);
    if (!end) continue;
    const way = path(q, far, ...end);
    for (let i = way.length - 1; i > 0; i--) if (stop.has(key(b, ...way[i]!))) return { id: u.id, path: path(b, stop, ...way[i]!), act: { kind: 'wait' } };
  }
  return wait;
}

/** goes straight to the one they have come for, whoever is on the way */
function search(b: Battle, u: Unit, wait: Order): Order {
  const v = sought(b, u);
  if (!v) return wait;
  const stop = reach(b, u).stop,
    near = [...stop.keys()].filter((k) => dist(v, { x: unkey(b, k)[0], y: unkey(b, k)[1] }) === 1).sort((p, q) => stop.get(p)!.cost - stop.get(q)!.cost)[0];
  if (near !== undefined) return { id: u.id, path: path(b, stop, ...unkey(b, near)), act: { kind: 'meet', target: v.id } };
  const p = toward(b, u, stop, [[v.x, v.y]]);
  return p ? { id: u.id, path: p, act: { kind: 'wait' } } : wait;
}

/** A dead stack comes before everything else: the nearest of them goes there, and fights from where they stand beside it. One is enough for each. */
function tend(b: Battle, u: Unit, stop: Reach): Order | null {
  for (const s of stacks(b)) {
    if (s.lit) continue;
    const others = b.units.filter((v) => v !== u && v.side === u.side && v.hp > 0 && v.ai !== 'hold');
    if (others.some((v) => dist(v, s) === 1) && dist(u, s) !== 1) continue;
    if (dist(u, s) !== 1 && others.some((v) => !v.done && dist(v, s) < dist(u, s))) continue;
    const near = [...stop].filter(([k]) => dist(s, { x: unkey(b, k)[0], y: unkey(b, k)[1] }) === 1).sort((p, q) => p[1].cost - q[1].cost);
    if (near.length) {
      const hit = bestHit(b, u, new Map(near));
      return hit
        ? { ...hit.o, path: path(b, stop, ...hit.o.path[hit.o.path.length - 1]!) }
        : { id: u.id, path: path(b, stop, ...unkey(b, near[0]![0])), act: { kind: 'wait' } };
    }
    const p = toward(b, u, stop, [[s.x, s.y]]);
    if (!p) continue;
    const hit = bestHit(b, u, new Map([[key(b, ...p[p.length - 1]!), { cost: 0, from: null }]]));
    return hit ? { ...hit.o, path: p } : { id: u.id, path: p, act: { kind: 'wait' } };
  }
  return null;
}
/** in which order they act: whoever has come to carry somebody off goes first, before the others stand in the way */
export const inOrder = (b: Battle): Unit[] => [...b.units].sort((p, q) => Number(q.ai === 'grab') - Number(p.ai === 'grab'));

/** this near somebody of the company makes her stand still */
export const HALT = 2;
/** somebody of the company stands in front of one who won't touch them */
export const halted = (b: Battle, u: Unit) => b.units.some((v) => v.side === 'player' && v.hp > 0 && !v.carriedBy && dist(u, v) <= HALT);
export function think(b: Battle, u: Unit): Order {
  const ai = u.ai ?? 'charge',
    here: [number, number][] = [[u.x, u.y]],
    wait: Order = { id: u.id, path: here, act: { kind: 'wait' } };
  if (ai === 'none' || u.idle || asleep(u) || aloof(u)) return wait;
  if (isFetched(b, u)) return { ...wait, path: trudge(b, u) };
  if (ai === 'grab') {
    const { path: way, act } = snatchOrder(b, u);
    // (whoever can't get at them strikes at those who stand in the way)
    if (act === 'wait' && !u.carries && !within(b, u)) {
      const hit = bestHit(b, u, reach(b, u).stop);
      if (hit) return hit.o;
    }
    return { id: u.id, path: way, act: act === 'grab' ? { kind: 'grab', target: wanted(b)!.id } : { kind: act } };
  }
  if (ai === 'walk') return stroll(b, u, wait);
  if (ai === 'flee') return flee(b, u, wait);
  if (ai === 'watch' && !b.flags.alarm) return wait;
  if (ai === 'halt' && halted(b, u)) return wait;
  if (u.seeks) return search(b, u, wait);
  const full = reach(b, u).stop,
    stop: Reach = ai === 'hold' ? new Map([[key(b, u.x, u.y), { cost: 0, from: null }]]) : full;
  // healers look after their own first
  const st = staves(u);
  if (st.length) {
    let best: { s: number; o: Order } | null = null;
    for (const c of st)
      for (const v of b.units)
        if (v !== u && !foes(u, v) && v.hp > 0 && !v.carriedBy && canHelp(c, v) && v.hp < v.stats.hp * 0.75)
          for (const k of stop.keys()) {
            const [x, y] = unkey(b, k);
            if (!inRange(item(c), dist({ x, y }, v))) continue;
            const s = v.stats.hp - v.hp - stop.get(k)!.cost * 0.1;
            if (!best || s > best.s) best = { s, o: { id: u.id, path: path(b, stop, x, y), act: { kind: 'staff', target: v.id, staff: c } } };
          }
    if (best) return best.o;
  }
  const fire = ai === 'hold' ? null : tend(b, u, stop);
  if (fire) return fire;
  const hit = bestHit(b, u, stop);
  if (ai === 'seek' && u.to) return seek(b, u, stop, hit?.o ?? null, wait);
  if (ai === 'loot' || ai === 'raze') {
    const want = ai === 'loot' ? 'X' : 'VQ',
      spots: [number, number][] = [];
    b.rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (want.includes(c) && !b.flags[`seen:${x},${y}`]) spots.push([x, y]);
      }),
    );
    const on = spots.find(([x, y]) => stop.has(key(b, x, y)));
    if (on) return { id: u.id, path: path(b, stop, ...on), act: { kind: ai === 'loot' ? 'loot' : 'raze', x: on[0], y: on[1] } };
    if (spots.length && !(hit && hit.s > 20)) {
      const p = toward(b, u, stop, spots, 0);
      if (p) {
        const [x, y] = p[p.length - 1]!,
          h = bestHit(b, u, new Map([[key(b, x, y), { cost: 0, from: null }]]));
        return h ? { ...h.o, path: p } : { id: u.id, path: p, act: { kind: 'wait' } };
      }
    }
    if (!spots.length && ai === 'loot') {
      const edge: [number, number][] = [];
      b.rows.forEach((r, y) =>
        [...r].forEach((c, x) => {
          if ((x === 0 || y === 0 || x === r.length - 1 || y === b.rows.length - 1) && terrain(b, x, y).cost.foot < 9) edge.push([x, y]);
          void c;
        }),
      );
      const e = edge.find(([x, y]) => stop.has(key(b, x, y)));
      if (e) return { id: u.id, path: path(b, stop, ...e), act: { kind: 'leave' } };
      const p = toward(b, u, stop, edge, 0);
      if (p) return { id: u.id, path: p, act: { kind: 'wait' } };
    }
  }
  if (hit) return hit.o;
  if (ai === 'hold') return wait;
  const all = b.units.filter((v) => v.hp > 0 && !v.carriedBy && foes(u, v) && after(b, u, v)),
    lords = u.hunts ? all.filter((v) => prey(b, v)) : [],
    targets = lords.length ? lords : all;
  if (ai === 'wait') {
    const s = u.sight ?? 0;
    if (!targets.some((v) => dist(u, v) <= s)) return wait;
  }
  if (ai === 'heal') {
    const p = toward(
      b,
      u,
      stop,
      b.units.filter((v) => v !== u && !foes(u, v) && v.hp > 0 && v.hp < v.stats.hp).map((v) => [v.x, v.y]),
    );
    return p ? { id: u.id, path: p, act: { kind: 'wait' } } : wait;
  }
  const named = u.side === 'enemy' ? targets.filter((v) => v.id === marked(b) || (u.nose && v === bleeding(b))) : [],
    p = toward(
      b,
      u,
      stop,
      (named.length ? named : targets).map((v) => [v.x, v.y]),
    );
  if (!p) return wait;
  // a caster or an archer doesn't walk right up to a sword it can't hurt first
  const [x, y] = p[p.length - 1]!;
  void unitAt;
  void byId;
  void letter;
  void stat;
  void x;
  void y;
  return { id: u.id, path: p, act: { kind: 'wait' } };
}
/**
 * Somebody who strikes from where they stand and could fall to what comes back, critical hits and all: then their tile is free for whoever moves after them.
 */
const mortal = (b: Battle, v: Unit): boolean =>
  v.ai === 'hold' &&
  !floorOf(v) &&
  !asleep(v) &&
  b.units.some(
    (w) =>
      w.hp > 0 &&
      !w.carriedBy &&
      foes(v, w) &&
      weapons(v).some((c) => {
        if (!inRange(item(c), dist(v, w))) return false;
        const o = forecast(b, v, c, w).d;
        return o.can && o.hit > 0 && o.dmg * landing(o) * (o.crit > 0 ? 3 : 1) * (v.paid || payday(b).has(v.id) ? 2 : 1) >= v.hp;
      }),
  );
/** the tiles a unit could get to in its next turn: twice as far for somebody who has been paid, and also where one of its own stands who moves before it and may make room, or may fall there */
export function ground(b: Battle, u: Unit): Reach {
  if (u.ai === 'hold' || u.ai === 'none') return new Map([[key(b, u.x, u.y), { cost: 0, from: null }]]);
  const line = inOrder(b),
    leaves = line
      .slice(
        0,
        Math.max(
          0,
          line.findIndex((v) => v.id === u.id),
        ),
      )
      .filter((v) => v.hp > 0 && !v.carriedBy && v.side === u.side && v.ai !== 'none' && !asleep(v) && (v.ai !== 'hold' || mortal(b, v))),
    room = new Set(leaves.map((v) => key(b, v.x, v.y))),
    walk = (from?: Iterable<number>): Reach => {
      const { stop, all } = reach(b, { ...u, spent: 0 }, { from });
      for (const [k, v] of all) if (room.has(k)) stop.set(k, v);
      return stop;
    },
    once = walk();
  return u.paid || payday(b).has(u.id) ? walk(once.keys()) : once;
}
/** somebody who never strikes first, whoever is near: they only run, walk or stand there */
export const meek = (u: Unit) => !!u.idle || u.ai === 'none' || u.ai === 'flee' || u.ai === 'walk' || !!u.seeks;
/** what somebody could do next turn: every tile they could hit, and every tile they could do it from */
export type Menace = { u: Unit; t: Set<number>; from: number[] };
export function menace(b: Battle, u: Unit): Menace {
  const out: Menace = { u, t: new Set(), from: [] };
  if (u.carriedBy || meek(u) || asleep(u) || aloof(u) || (u.hunts && u.boss && !BATTLES[b.id]?.quarry) || (u.ai === 'halt' && halted(b, u))) return out; // (one who only strikes at the lords is no danger to the company)
  out.from = [...ground(b, u).keys()];
  const W = b.rows[0]!.length;
  for (const w of weapons(u)) {
    const [lo, hi] = item(w).range!;
    for (const k of out.from) {
      const x = k % W,
        y = Math.floor(k / W);
      for (let dx = -hi; dx <= hi; dx++)
        for (let dy = -(hi - Math.abs(dx)); dy <= hi - Math.abs(dx); dy++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d >= lo && x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < b.rows.length) out.t.add((y + dy) * W + x + dx);
        }
    }
  }
  return out;
}
/** the tiles a unit could hit next turn */
export const threat = (b: Battle, u: Unit): Set<number> => menace(b, u).t;
export type Peril = {
  n: number;
  by: number;
  /** one of them could land a critical hit */ crit: boolean;
  /** what each of them could take, and how much less if theirs is the attack that rule 18 halves */ each: { id: string; most: number; less?: number }[];
};
/** all of these attacks together, but for the one that is halved */
const sum = (each: Peril['each']) => {
  const less = each.flatMap((q) => q.less ?? []);
  return each.reduce((n, q) => n + q.most, 0) - (less.length ? Math.min(...less) : 0);
};
/**
 * The most that ordinary hits could take from somebody on this tile before they have moved again: everybody who can get there strikes with the worst they have from a tile they can really stand on, and every blow lands (none of them critical), also once a weapon has broken that they would strike back with. Says how many could, too.
 * It is a bound and may be more than what can happen, never less, as long as the ways are as they are now (`all` says which; `harm` also counts the ways that open when somebody of ours falls):
 * - nobody is left out, however few tiles there are around the spot: whoever falls to the answer leaves a free tile for the next one;
 * - the friends of whoever is attacked don't count, since they can fall first; the friends of whoever attacks do, wherever they stand now, since they can walk along.
 * `all` has to be worked out with them on that tile already: whoever leaves a place opens a way, and whoever stands on one shuts it.
 * Whoever has rule 18 takes one of these attacks at half, and nobody knows which: the one that loses the least by it. So each foe is asked twice, as the first one and as a later one, and may use another tile and weapon each time.
 */
export function peril(
  b: Battle,
  all: Menace[],
  u: Unit,
  x = u.x,
  y = u.y,
  /** and with every critical hit that could come, for the question who could be gone */ crit = false,
): Peril {
  // (somebody who is hurt before the bow is drawn can be the one who bleeds most by then)
  const trail = all.some((q) => q.u.items.some((c) => item(c).trail)),
    at: Unit = { ...u, x, y, ...(trail && { hp: Math.min(u.hp, u.stats.hp - 1) }) },
    // (rule 18 has been used up by the time all but one of them come)
    later: Battle = { ...b, used: { ...b.used, [u.id]: b.turn } },
    W = b.rows[0]!.length;
  const each: Peril['each'] = [];
  let lucky = false;
  const rich = all.length ? payday(b) : new Set<string>(),
    // (whoever waits strikes at everybody within reach as well, however far they look: `sight` only says when they set out, see `think`)
    come = all
      .filter(({ u: f, t }) => t.has(key(b, x, y)) && !(f.side === 'enemy' && untouched(b, u)))
      .map(({ u: f, from }) => ({
        f,
        // (whoever has been paid acts twice, and can strike twice)
        times: f.paid || rich.has(f.id) ? 2 : 1,
        far: new Set(from.map((k) => Math.abs((k % W) - x) + Math.abs(Math.floor(k / W) - y))),
        mates: b.units.filter((q) => q.id !== f.id && q.id !== u.id && q.hp > 0 && !q.carriedBy && !foes(f, q)),
      })),
    /** the worst one attack of this foe can do to them, and how often they could strike back at it */
    worst = ({ f, far, mates }: (typeof come)[number], then: Battle, at: Unit) => {
      let most = 0,
        back = 0;
      for (const w of weapons(f)) {
        const i = item(w);
        for (let d = i.range![0]; d <= i.range![1]; d++) {
          if (!far.has(d)) continue;
          // Nothing but the distance decides from here on: everybody who helps this foe stands with them, and only the other half of a pair right beside them.
          // (Where standing beside a friend halves a blow, the pair is tried side by side and alone, and the worse one counts.)
          for (const near of i.pair ? [1, 0] : [0]) {
            const units = [at, f, ...mates.map((q) => ({ ...q, x, y: y + d + (near && q.items.some((c) => c.id === i.pair) ? 1 : 0) }))],
              { a: o, d: answer } = forecast({ ...then, units }, f, w, at, x, y + d);
            if (o.hit > 0) most = Math.max(most, o.dmg * landing(o) * (crit && o.crit > 0 ? 3 : 1));
            if (o.hit > 0 && o.dmg > 0 && o.crit > 0) lucky = true;
            if (answer.can) back = Math.max(back, answer.times);
          }
        }
      }
      return { most, back };
    },
    // What they hold may break while they strike back at the others, and then the next foe meets the next weapon in the bag, or bare hands: `bags[k]` = without the first k of them.
    bags = [at],
    wears = u.side === 'enemy' ? [] : weapons(at),
    known = come.map(() => [] as ReturnType<typeof worst>[]),
    /** the worst of one foe against each of the first bags */
    against = (j: number, k: number) => (known[j]![k] ??= worst(come[j]!, later, bags[k]!));
  for (const c of wears) bags.push({ ...at, items: bags.at(-1)!.items.filter((o) => o !== c) });
  /**
   * How many of their weapons can be gone before this foe comes. The next weapon may strike back at somebody whom the one before couldn't reach, and those blows wear it out as well:
   * so the blows are counted again with every weapon that can be in their hands by then, until no more of them can break.
   */
  const broken = (i: number) => {
    for (let k = 0; ;) {
      let left = 0,
        n = 0;
      for (const [j, o] of come.entries()) {
        let back = 0;
        for (let m = 0; m <= k; m++) back = Math.max(back, against(j, m).back);
        left += (o.times - Number(j === i)) * back;
      }
      while (n < wears.length && !item(wears[n]!).lasting && wears[n]!.uses <= left) left -= wears[n++]!.uses;
      if (n <= k) return k;
      k = n;
    }
  };
  for (const [i, q] of come.entries()) {
    let most = 0;
    for (let k = broken(i); k >= 0; k--) most = Math.max(most, against(i, k).most);
    // (the attack that is halved is the first of the turn: nothing has broken by then)
    each.push({ id: q.f.id, most: most * q.times, ...(most > 0 && braced(b, at) && { less: most - worst(q, b, at).most }) });
  }
  return { n: sum(each), by: come.length, crit: lucky, each };
}
/**
 * What can hit somebody on this tile, for whoever asks before they confirm a step. The same count as `peril`, with the ways that can open while the foes move: whoever of the company could fall by this very count
 * is no wall for the foes who come after (asked again until nothing changes). A foe doesn't come through a gap that nobody but itself could have made, since it has struck by then, unless it acts twice.
 */
export function harm(
  b: Battle,
  u: Unit,
  x = u.x,
  y = u.y,
): Omit<Peril, 'each'> & { /** the same with every blow a critical hit that could be one */ top: number; who: string[] } {
  const at: Unit = { ...u, x, y },
    here: Battle = { ...b, units: b.units.map((v) => (v.id === u.id ? at : v)) },
    foe = here.units.filter((f) => foes(u, f) && f.side === (u.side === 'enemy' ? 'player' : 'enemy') && f.hp > 0),
    ours = here.units.filter((v) => v.id !== u.id && v.hp > 0 && !v.carriedBy && foe.some((f) => foes(f, v))),
    rich = payday(b),
    // for each foe: who could be gone by the time it moves
    gone = new Map(foe.map((f) => [f.id, new Set<string>()])),
    ways = (f: Unit): Menace => ({ ...menace({ ...here, units: here.units.filter((v) => !gone.get(f.id)!.has(v.id)) }, f), u: f });
  let all = foe.map(ways);
  for (;;) {
    // (only those for whom a way has opened look again)
    const more = new Set<Unit>();
    for (const v of ours) {
      const { n, each } = peril(here, all, v, v.x, v.y, true);
      if (n < v.hp) continue;
      for (const f of foe) {
        const g = gone.get(f.id)!;
        if (g.has(v.id)) continue;
        if (f.paid || rich.has(f.id) || sum(each.filter((q) => q.id !== f.id)) >= v.hp) {
          g.add(v.id);
          more.add(f);
        }
      }
    }
    all = all.map((q) => (more.has(q.u) ? ways(q.u) : q));
    if (more.size) continue;
    const { n, by, crit } = peril(here, all, at);
    return {
      n,
      by,
      crit,
      top: crit ? peril(here, all, at, at.x, at.y, true).n : n,
      who: all.filter((q) => q.t.has(key(b, x, y)) && !(q.u.side === 'enemy' && untouched(b, u))).map((q) => q.u.id),
    };
  }
}
