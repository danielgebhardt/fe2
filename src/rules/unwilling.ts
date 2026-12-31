/**
 * People of theirs who would rather not fight (`Unit.idle`), the roll that calls them up one after the other (`Def.roll`), and the one of ours whom nobody of theirs strikes (`Def.untouched`).
 * All of it is worked out here, for the fight, the forecast, the marks, the texts and the players on paper alike.
 */
import { BATTLES } from '../story/battles.ts';
import { byId, dist } from './battle.ts';
import type { Battle, Unit } from './types.ts';

const def = (b: Pick<Battle, 'id'>) => BATTLES[b.id];
const there = (u?: Unit): u is Unit => !!u && u.hp > 0 && !u.carriedBy;

// ------------------------------------------------------------------ backs and spears
/** how far it is heard that somebody has struck one of those who look away */
export const HEARD = 4;
/** Who stops looking away once this one is struck: everybody near of those who had turned their backs. Somebody who only stands in the road answers for themselves. */
export const provoked = (b: Battle, d: Unit): Unit[] =>
  d.idle === 'back' ? b.units.filter((u) => u.idle === 'back' && there(u) && (u === d || dist(u, d) <= HEARD)) : d.idle ? [d] : [];
/** they do fight now, and nobody asks them any more */
export function rouse(u: Unit) {
  delete u.idle;
  u.ai = 'charge';
}
/** how many of those who didn't want to fight have been struck down, whether they had been called up by then or not */
export const regretted = (b: Battle): number => b.units.filter((u) => u.tender && u.hp <= 0).length;
export const tells = (b: Battle): boolean => b.units.some((u) => u.tender);

// ------------------------------------------------------------------ the roll
export type Roll = {
  by: string;
  first: number;
  closes: number;
  /** who may interrupt, and how often */ lifts?: { by: string; points: number; /** what is said each time */ says?: string[] };
};
const reader = (b: Battle) => def(b)?.roll && byId(b, def(b)!.roll!.by);
/** the roll is read as long as whoever reads it stands */
export const reads = (b: Battle): boolean => there(reader(b));
/** whose names are still to come, in this order: the reader begins with whoever is farthest away, since those have to be shouted at anyway */
const waiting = (b: Battle) => {
  const r = reader(b),
    far = (u: Unit) => (r ? dist(r, u) : 0);
  return b.units.filter((u) => u.idle === 'spear' && there(u)).sort((p, q) => far(q) - far(p));
};
/** the turn at whose beginning the next name is read */
const nextCall = (b: Battle) => Math.max(b.turn + 1, def(b)!.roll!.first);
export const lifted = (b: Battle, turn: number) => !!b.lifted?.includes(turn);
/** whoever is called up when the next turn begins; nobody if somebody has raised a point of order */
export const nextUp = (b: Battle): Unit | undefined => (reads(b) && def(b)!.roll!.first <= b.turn + 1 && !lifted(b, nextCall(b)) ? waiting(b)[0] : undefined);
/** the last turn before the ring is closed; a company that has lost people gets two more */
export const closes = (b: Battle): number | undefined => {
  const r = def(b)?.roll;
  return r && reads(b) ? r.closes + (b.lifted?.length ?? 0) + (b.few ? 2 : 0) : undefined;
};
/** how many points of order are left */
export const points = (b: Battle): number => (def(b)?.roll?.lifts ? def(b)!.roll!.lifts!.points - (b.lifted?.length ?? 0) : 0);
/** may this one interrupt the reading from where they stand? */
export const canLift = (b: Battle, u: Unit, x = u.x, y = u.y): boolean =>
  def(b)?.roll?.lifts?.by === u.id && reads(b) && points(b) > 0 && !lifted(b, nextCall(b)) && dist(reader(b)!, { x, y }) === 1;
/** nobody is called up when the next turn begins, and the ring closes a turn later */
export function lift(b: Battle) {
  (b.lifted ??= []).push(nextCall(b));
}
/** the start of the company's turn: the next name is read */
export function callUp(b: Battle): Unit | undefined {
  const r = def(b)?.roll;
  if (!r || !reads(b) || b.turn < r.first || lifted(b, b.turn)) return;
  const u = waiting(b)[0];
  if (u) {
    rouse(u);
    u.called = true;
  }
  return u;
}

// ------------------------------------------------------------------ whom they leave alone
/** nobody of theirs strikes this one, nor strikes back at them. Nothing is said about it: the forecast shows a dash */
export const untouched = (b: Pick<Battle, 'id'>, v: Unit): boolean => v.side === 'player' && def(b)?.untouched === v.id;

// ------------------------------------------------------------------ who sets out later
/** the start of the company's turn: whoever has waited for this one comes now */
export function setOut(b: Battle): Unit[] {
  const out = b.units.filter((u) => u.stirs && u.stirs <= b.turn && there(u));
  for (const u of out) {
    delete u.stirs;
    u.ai = 'charge';
  }
  return out;
}

// ------------------------------------------------------------------ somebody who follows blood
/** whoever of ours has lost the largest share of their health; the first of the company if two have lost as much, and nobody as long as nobody is hurt */
export function bleeding(b: Battle): Unit | undefined {
  let best: Unit | undefined;
  for (const u of b.units)
    if (u.side === 'player' && there(u) && u.hp < u.stats.hp && !untouched(b, u) && (!best || u.hp / u.stats.hp < best.hp / best.stats.hp)) best = u;
  return best;
}
/** as far as this weapon reaches when it isn't aimed at the one who bleeds most */
export const TRAIL = 2;
