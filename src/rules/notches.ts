/**
 * Leaders who don't fall in one go. The health bar of some of them has a notch or two: no blow takes more than down to the next one, the fight is over
 * there, and the leader answers at once, each in a way of their own (`Foe.notches`). It costs nobody a turn, and nothing about it is hidden: the notches
 * stand on the bar, the forecast stops at them, and whatever the answer is can be seen.
 */
import { BATTLES } from '../story/battles.ts';
import { CLASSES } from './data.ts';
import { threat } from './ai.ts';
import { byId, dist, foes, inside, key, movement, path, reach, terrain, unitAt, unkey, weapons } from './battle.ts';
import { asleep } from './column.ts';
import { prey } from './feats.ts';
import { coming } from './ground.ts';
import type { Answer, Battle, Notch, Unit } from './types.ts';

/** how far somebody falls back, from how far away one of theirs changes places with them, and from how far away others come to stand around them */
export const BACK = 5;
const SWAP = 8;
const RALLY = { steps: 5, most: 3 };

/** a list of notches that makes sense (a kept game may have been damaged) */
export const sane = (n: unknown): n is Notch[] =>
  Array.isArray(n) && n.length > 0 && n.every((q) => q && q.at > 0 && q.at < 1 && ['back', 'swap', 'rally', 'guard', 'leap'].includes(q.does));

/** the health that no blow takes them below for now: the next notch, or nothing */
export const floorOf = (u: Unit): number => marks(u).find((n) => n < u.hp) ?? 0;
/** where the notches are that are still to come */
export const marks = (u: Unit): number[] => (u.notches ?? []).map((n) => Math.ceil(u.stats.hp * n.at));
/** what anything but a blow in a fight can take from somebody: it never gets as far as a notch, or a leader would answer to nobody */
export const scratch = (u: Unit, n: number): number => (floorOf(u) ? Math.min(n, u.hp - floorOf(u) - 1) : n);

export type Stirred = {
  id: string;
  /** what came of it: whoever can't do what they would like to raises their guard */ does: Answer;
  /** who went where, and how; two who change places go straight to each other */ moved: { id: string; way: [number, number][] }[];
};
/** no weapon gets through to them properly until their own turn begins */
function guard(u: Unit): Stirred {
  u.guarded = true;
  return { id: u.id, does: 'guard', moved: [] };
}
/** tiles that the goal is about, and those where the ground is going to change: nobody goes there for this */
function kept(b: Battle): Set<number> {
  const g = b.goal,
    out = new Set(coming(b).map(([x, y]) => key(b, x, y)));
  if ('x' in g) out.add(key(b, g.x, g.y));
  if ('tiles' in g) for (const [x, y] of g.tiles) out.add(key(b, x, y));
  return out;
}
/** how many foes could strike each of those who have finished: they can't get out of the way any more, so an answer must not bring another foe upon them */
function watched(b: Battle, by: Unit): Map<string, number> {
  const all = b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && !v.carriedBy).map((v) => threat(b, v));
  return new Map(
    b.units
      .filter((v) => v.side === 'player' && v.hp > 0 && !v.carriedBy && (v.done || v === by))
      .map((v) => [v.id, all.filter((t) => t.has(key(b, v.x, v.y))).length]),
  );
}
const fair = (b: Battle, by: Unit, was: Map<string, number>) => [...watched(b, by)].every(([id, n]) => n <= was.get(id)!);
const at = (u: Unit): [number, number] => [u.x, u.y];
const free = (b: Battle, u: Unit) => b.units.filter((v) => v.side === 'player' && v.hp > 0 && !v.carriedBy).sort((p, q) => dist(p, u) - dist(q, u));
/** in a battle where all of them are leaders, one can stand in for another */
const peers = (b: Battle, u: Unit) => b.units.every((v) => v.side !== u.side || v.boss);
/** one of theirs who can be spared: no other leader, and nobody who has something of their own to do */
const spare = (b: Battle, u: Unit, v: Unit) =>
  v !== u &&
  v.side === u.side &&
  v.hp > 0 &&
  (!v.boss || peers(b, u)) &&
  !v.carriedBy &&
  !v.carries &&
  !v.iron &&
  !v.home &&
  !v.post &&
  !v.march &&
  !v.to &&
  !v.seeks &&
  !v.heeds &&
  !v.held &&
  b.paper?.by !== v.id &&
  !asleep(v) &&
  weapons(v).length > 0;
const stands = (b: Battle, u: Unit, x: number, y: number) => terrain(b, x, y).cost[CLASSES[u.cls]!.type] < 90;

/** whoever has come for somebody (`hunts`) must not get any nearer to them by this */
const nearer = (b: Battle, u: Unit, x: number, y: number) =>
  !!u.hunts && b.units.some((v) => prey(b, v) && v.hp > 0 && !v.carriedBy && dist(v, { x, y }) < dist(v, u));

function back(b: Battle, u: Unit, by: Unit, was: Map<string, number>): Stirred | undefined {
  const ours = free(b, u),
    no = kept(b),
    { stop } = reach(b, u, { steps: BACK }),
    from = at(u),
    far = (x: number, y: number) => {
      const d = ours.map((v) => dist(v, { x, y })).sort((p, q) => p - q);
      return d[0]! * 3 + (d[1] ?? 9) + (d[2] ?? 9);
    },
    here = far(...from),
    list = [...stop]
      .map(([k, s]) => ({ k, s: far(...unkey(b, k)) - s.cost * 0.1 }))
      .filter((q) => q.s > here && !no.has(q.k) && !asleep(u) && !nearer(b, u, ...unkey(b, q.k)))
      .sort((p, q) => q.s - p.s)
      .slice(0, 12);
  for (const { k } of list) {
    [u.x, u.y] = unkey(b, k);
    if (!fair(b, by, was)) continue;
    const [x, y] = at(u);
    [u.x, u.y] = from;
    return { id: u.id, does: 'back', moved: [{ id: u.id, way: path(b, stop, x, y) }] };
  }
  [u.x, u.y] = from;
  return;
}
function swap(b: Battle, u: Unit, by: Unit, was: Map<string, number>): Stirred | undefined {
  const ours = free(b, u),
    near = (v: Unit) => Math.min(...ours.map((q) => dist(q, v))),
    [x, y] = at(u),
    list = b.units
      .filter((v) => spare(b, u, v) && dist(u, v) <= SWAP && near(v) > near(u) && !nearer(b, u, v.x, v.y) && stands(b, u, v.x, v.y) && stands(b, v, x, y))
      .sort((p, q) => near(q) - near(p));
  for (const v of list) {
    const [i, j] = at(v);
    [u.x, u.y, v.x, v.y] = [i, j, x, y];
    const good = fair(b, by, was);
    [u.x, u.y, v.x, v.y] = [x, y, i, j];
    if (!good) continue;
    return {
      id: u.id,
      does: 'swap',
      moved: [
        {
          id: u.id,
          way: [
            [x, y],
            [i, j],
          ],
        },
        {
          id: v.id,
          way: [
            [i, j],
            [x, y],
          ],
        },
      ],
    };
  }
  return;
}
function rally(b: Battle, u: Unit, by: Unit, was: Map<string, number>): Stirred | undefined {
  const no = kept(b),
    ours = free(b, u),
    moved: Stirred['moved'] = [],
    put: [Unit, [number, number]][] = [],
    open = () =>
      (
        [
          [0, 1],
          [1, 0],
          [-1, 0],
          [0, -1],
        ] as const
      )
        .map(([i, j]): [number, number] => [u.x + i, u.y + j])
        .filter(([x, y]) => inside(b, x, y) && !unitAt(b, x, y) && !no.has(key(b, x, y)))
        // (first the side from which the company comes)
        .sort((p, q) => dist(ours[0]!, { x: p[0], y: p[1] }) - dist(ours[0]!, { x: q[0], y: q[1] })),
    list = b.units.filter((v) => spare(b, u, v) && dist(u, v) > 1 && dist(u, v) <= SWAP).sort((p, q) => dist(p, u) - dist(q, u));
  for (const v of list) {
    if (moved.length >= RALLY.most) break;
    const { stop } = reach(b, v, { steps: Math.min(RALLY.steps, movement(v) + 1) }),
      from = at(v);
    for (const [x, y] of open()) {
      if (!stop.has(key(b, x, y))) continue;
      const way = path(b, stop, x, y);
      [v.x, v.y] = [x, y];
      if (fair(b, by, was)) {
        moved.push({ id: v.id, way });
        put.push([v, from]);
        break;
      }
      [v.x, v.y] = from;
    }
  }
  for (const [v, from] of put) [v.x, v.y] = from;
  return moved.length ? { id: u.id, does: 'rally', moved } : undefined;
}
/** goes where nobody would think of, and has something else in the hand there. The places are the battle's own (`Def.leap`), the first free one that is fair. */
function leap(b: Battle, u: Unit, by: Unit, was: Map<string, number>): Stirred | undefined {
  const d = BATTLES[b.id]?.leap,
    from = at(u),
    ai = u.ai,
    bag = u.items;
  if (!d) return;
  // (they fight on from there with what they take, so what they could reach is asked with that in their hand)
  const taken = () => [...bag.filter((c) => c.id === d.item), ...bag.filter((c) => c.id !== d.item)];
  for (const [x, y] of d.to) {
    if (unitAt(b, x, y)) continue;
    [u.x, u.y] = [x, y];
    u.items = taken();
    for (const next of ['charge', 'hold'] as const) {
      u.ai = next;
      if (!fair(b, by, was)) continue;
      delete u.stirs;
      [u.x, u.y] = from;
      return { id: u.id, does: 'leap', moved: [{ id: u.id, way: [from, [x, y]] }] };
    }
  }
  [u.x, u.y] = from;
  u.items = bag;
  u.ai = ai;
  return;
}
/**
 * Somebody has been brought down to a notch: it is used up, and they answer. In their own turn they only raise their guard, or a foe who has yet to move would
 * strike from a place that no danger mark has shown.
 */
export function answer(b: Battle, u: Unit, by: Unit): Stirred {
  const past = marks(u).filter((n) => n >= u.hp).length,
    { does } = u.notches![past - 1]!;
  u.notches = u.notches!.slice(past);
  if (!u.notches.length) delete u.notches;
  if (does === 'guard' || b.phase !== 'player' || !foes(u, by)) return guard(u);
  const was = watched(b, by),
    out = { back, swap, rally, leap }[does](b, u, by, was);
  if (!out) return guard(u);
  for (const { id, way } of out.moved) [byId(b, id)!.x, byId(b, id)!.y] = way[way.length - 1]!;
  return out;
}
