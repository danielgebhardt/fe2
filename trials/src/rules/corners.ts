/** Four corners that have to be held at the same time. Each has somebody who gets up again, and a word that is a danger to whoever comes near; whoever has an answer to it isn't touched. */
import { BATTLES } from '../story/battles.ts';
import { byId, dist, inside, key, OUT, unitAt } from './battle.ts';
import type { Battle, Unit } from './types.ts';

export type Word =
  | /** whoever begins a turn there can't leave their tile in it */ 'stand'
  | /** whoever comes near has one step left */ 'stop'
  | /** whoever is alone there when the others' turn begins is hurt */ 'swear'
  | /** hurts nobody, but heals the other three */ 'stay';
export type Corner = {
  at: [number, number];
  /** who stands there and gets up again */ by: string;
  word: Word;
  /** what is heard there */ says: string;
  /** those who have an answer */ who: string[];
  /** what is said when somebody first holds it */ scene: string;
  /** who comes out of the crowd and goes there once there are fewer people left than corners */ else: string;
};
/** how far a word reaches, how long somebody stays down, and what it costs or gives */
export const NEAR = 2;
export const DOWN = 2;
export const ALONE = 9;
export const MENDS = 14;
export const cornersOf = (b: Battle): Corner[] => (b.goal.kind === 'corners' ? (BATTLES[b.id]?.corners ?? []) : []);
export const holder = (b: Battle, c: Corner): Unit | undefined => {
  const u = unitAt(b, ...c.at);
  return u && u.side !== 'enemy' ? u : undefined;
};
export const holding = (b: Battle) => cornersOf(b).filter((c) => holder(b, c)).length;
/** all four at the same time */
export const spread = (b: Battle) => {
  const all = cornersOf(b);
  return all.length > 0 && all.every((c) => holder(b, c));
};
/** the word can still be heard there: as long as the one who guards it stands */
const loud = (b: Battle, c: Corner) => (byId(b, c.by)?.hp ?? 0) > 0;
/** the tiles a word reaches */
export function zone(b: Battle, word?: Word): Set<number> {
  const out = new Set<number>();
  for (const c of cornersOf(b))
    if (loud(b, c) && (!word || c.word === word))
      for (let dy = -NEAR; dy <= NEAR; dy++)
        for (let dx = -(NEAR - Math.abs(dy)); dx <= NEAR - Math.abs(dy); dx++)
          if (inside(b, c.at[0] + dx, c.at[1] + dy)) out.add(key(b, c.at[0] + dx, c.at[1] + dy));
  return out;
}
/** the tiles where this word would take hold of somebody of the company; none if they have an answer to it */
export function grip(b: Battle, u: Unit, word: Word): Set<number> | undefined {
  const c = u.side === 'player' ? cornersOf(b).find((q) => q.word === word) : undefined;
  return c && loud(b, c) && !c.who.includes(u.id) ? zone(b, word) : undefined;
}
/** nobody of theirs stands right beside them */
const alone = (b: Battle, u: Unit) => !b.units.some((v) => v !== u && v.side !== 'enemy' && v.hp > 0 && !v.carriedBy && dist(u, v) === 1);
/** what somebody would lose if the turn ended now */
export const forsaken = (b: Battle, u: Unit): number =>
  u.hp > 0 && !u.carriedBy && grip(b, u, 'swear')?.has(key(b, u.x, u.y)) && alone(b, u) ? Math.min(ALONE, u.hp - 1) : 0;
/** another corner for whoever finds somebody else on their own */
export function vacant(b: Battle, u: Unit): [number, number] | undefined {
  const all = cornersOf(b),
    own = all.find((c) => c.at[0] === u.to?.[0] && c.at[1] === u.to[1]);
  if (!own || (holder(b, own) ?? u) === u) return;
  return all.filter((c) => !holder(b, c)).sort((p, q) => dist(u, { x: p.at[0], y: p.at[1] }) - dist(u, { x: q.at[0], y: q.at[1] }))[0]?.at;
}
/** the corners for which somebody has to come out of the crowd: there are never too few people left to hold all of them */
export function owed(b: Battle): Corner[] {
  if (b.turn <= (BATTLES[b.id]?.rest?.turn ?? 0)) return [];
  const all = cornersOf(b),
    // (one of the helpers who has no corner of their own never goes to one)
    left = b.units.filter((u) => u.side !== 'enemy' && u.hp > 0 && !u.lead && u.carriedBy !== OUT && (u.side === 'player' || u.to)),
    free = all.filter((c) => !holder(b, c) && !left.some((u) => u.to?.[0] === c.at[0] && u.to[1] === c.at[1]));
  return free.slice(0, Math.max(0, all.length - left.length));
}
/** those who get up again when this turn ends: not where somebody holds the corner */
export const rising = (b: Battle): Corner[] =>
  cornersOf(b).filter((c) => {
    const t = b.down?.[c.by],
      u = byId(b, c.by);
    return !!u && u.hp <= 0 && t !== undefined && b.turn >= t + DOWN && !holder(b, c);
  });
/** somebody who guards a corner has been brought down */
export function lies(b: Battle, u: Unit) {
  if (cornersOf(b).some((c) => c.by === u.id)) (b.down ??= {})[u.id] = b.turn;
}
/** the one who asks to be stayed with heals the other three */
export function mended(b: Battle): { id: string; heal: number }[] {
  const all = cornersOf(b),
    by = all.find((c) => c.word === 'stay');
  if (!by || !loud(b, by)) return [];
  return all.flatMap((c) => {
    const u = byId(b, c.by)!;
    if (c === by || !u || u.hp <= 0 || u.hp >= u.stats.hp) return [];
    const heal = Math.min(MENDS, u.stats.hp - u.hp);
    u.hp += heal;
    return [{ id: u.id, heal }];
  });
}
