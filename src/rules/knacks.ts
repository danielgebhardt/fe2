/**
 * One personal rule for everybody (`Unit.knack`), by the numbers of `plan/rule-pages.md`. Moving, the forecast, the fight, the foes' choice, the screen and the player on paper
 * all ask here. Whoever has none plays exactly as before.
 */
import { byId, cls, dist, foes, movement, terrain, TERRAIN_SLOW } from './battle.ts';
import { apart } from './trials.ts';
import type { Battle, Unit } from './types.ts';

export type Knack = 1 | 3 | 5 | 17 | 18;
/** what it says on the card, for the whole company on the page before the battle, and in Help */
export const KNACKS: Record<Knack, string> = {
  1: 'Forests and hills cost only one step.',
  3: 'May walk up to two steps after helping somebody.',
  5: 'May swap places with a friend next to them, and then still attack or help.',
  17: "When they attack a foe who isn't hurt yet, they do a third more damage.",
  18: "The first foe who attacks them in each foes' turn does half the damage.",
};
/** the rule of somebody who can use it now: nobody has one over a shoulder, asleep or down */
const has = (u: Unit, n: Knack) => u.knack === n && u.hp > 0 && !u.carriedBy && !u.status?.some((s) => s.kind === 'sleep');

// ------------------------------------------------------------------ 1: forests and hills
/** what a tile costs this person; ground they can't enter stays shut */
export const cost = (b: Battle, u: Unit, x: number, y: number): number => {
  const n = terrain(b, x, y).cost[cls(u).type];
  return n < 90 && has(u, 1) && TERRAIN_SLOW.has(b.rows[y]![x]!) ? 1 : n;
};

// ------------------------------------------------------------------ 3: two steps after helping
const AFTER = 2;
/** somebody has just healed, picked up or set down: riders keep what they have left if that is more */
export function helped(u: Unit) {
  if (!has(u, 3)) return;
  const left = cls(u).canto ? movement(u) - u.spent : 0;
  u.spent = movement(u) - Math.max(AFTER, left);
  u.past = 'ride';
}
/** has had their deed and may still walk: a rider, or somebody with extra steps */
export const mayRide = (u: Unit) => u.hp > 0 && (!!cls(u).canto || u.past === 'ride') && movement(u) - u.spent > 0 && !u.carriedBy;

// ------------------------------------------------------------------ 5: swapping places
const fits = (b: Battle, u: Unit, at: Unit) => terrain(b, at.x, at.y).cost[cls(u).type] < 90;
/** why these two can't swap, in a sentence for whoever has tapped them; nothing if they can */
export function unswapped(b: Battle, u: Unit, v: Unit): string | null {
  if (v === u) return `${u.name} is the one who swaps places.`;
  if (foes(u, v)) return `${v.name} is a foe. Only friends swap places.`;
  if (dist(u, v) !== 1) return `${v.name} is not right beside ${u.name}.`;
  if (v.held || v.firm || apart(u, v)) return `${v.name} has to stay there.`;
  if (!fits(b, v, u)) return `${v.name} can't stand where ${u.name} is.`;
  if (!fits(b, u, v)) return `${u.name} can't stand where ${v.name} is.`;
  return null;
}
/** everybody this one could swap places with from where they stand */
export const partners = (b: Battle, u: Unit): Unit[] =>
  has(u, 5) && u.swapped !== b.turn ? b.units.filter((v) => v.hp > 0 && !v.carriedBy && dist(u, v) === 1 && !unswapped(b, u, v)) : [];
/**
 * Both at the same moment, with whoever they carry. Doing it again takes it back. Neither loses a step or a turn by it.
 * The turn on which it was used stands beside the one who has the rule and not with what they may still do (`past`), or whoever lets them act again would give it back.
 */
export function swapPlaces(b: Battle, u: Unit, v: Unit) {
  u.swapped = u.swapped === b.turn ? undefined : b.turn;
  const [ux, uy, vx, vy] = [u.x, u.y, v.x, v.y];
  for (const [w, x, y] of [
    [u, vx, vy],
    [v, ux, uy],
  ] as const) {
    Object.assign(w, { x, y });
    if (w.carries) Object.assign(byId(b, w.carries)!, { x, y });
  }
}

// ------------------------------------------------------------------ 17 and 18: in a fight
/** 17: whoever attacks somebody unhurt. Full health when the fight begins decides, for all of their blows */
export const fresh = (a: Unit, d: Unit) => has(a, 17) && d.hp >= d.stats.hp;
export const THIRD = (n: number) => Math.floor((n * 4) / 3);
/**
 * 18: no foe has attacked them yet in this turn of the other side. A foe only ever begins a fight in a turn of their own side, so nothing here asks whose turn it is:
 * it holds for whoever has the rule, on either side, and for whoever looks beforehand at what the next foes' turn will bring.
 */
export const braced = (b: Battle, d: Unit) => has(d, 18) && d.braced !== b.turn;
/** 18 has been used up: the sign on the screen is hollow until the other side's next turn */
export const worn = (b: Battle, u: Unit) => u.knack === 18 && u.braced === b.turn;
