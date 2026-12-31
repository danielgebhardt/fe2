/**
 * One personal rule for everybody (`Unit.knack`), by the numbers of `plan/rule-pages.md`. Moving, the forecast, the fight, the foes' choice, the screen and the player on paper
 * all ask here. Whoever has none plays exactly as before.
 */
import { byId, cls, dist, foes, movement, terrain, TERRAIN_SLOW } from './battle.ts';
import { apart } from './trials.ts';
import type { Battle, Unit } from './types.ts';

export type Knack = 1 | 2 | 3 | 5 | 8 | 11 | 14 | 15 | 16 | 17 | 18 | 19;
/** what it says on the card, for the whole company on the page before the battle, and in Help. The words come from `plan/rule-pages.md` and from nowhere else. */
export const KNACKS: Record<Knack, string> = {
  1: 'Forests and hills cost only one step.',
  2: "Walks past foes as if they weren't there.",
  3: 'May walk up to two steps after helping somebody.',
  5: 'May swap places with a friend next to them, and then still attack or help.',
  8: 'May pick somebody up or put somebody down, and then still attack or help.',
  11: 'Friends who begin the turn next to them get back a tenth of their health.',
  14: 'The weapon triangle never counts against them, whoever attacks.',
  15: 'Nobody strikes them twice for being faster.',
  16: "When they attack, the ground doesn't protect the foe.",
  17: "When they attack a foe who isn't hurt yet, they do a third more damage.",
  18: "The first foe who attacks them in each foes' turn does half the damage.",
  19: "Once in each foes' turn they strike first when attacked.",
};
/** and what a crest adds to it, gray on the card until there is one */
export const CRESTS: Record<Knack, string> = {
  1: 'So does all other ground they can walk on.',
  2: 'May walk up to two steps after attacking.',
  3: 'Their staves reach one tile farther.',
  5: 'With a friend up to two tiles away.',
  8: 'They keep their full skill and speed while carrying.',
  11: 'Also friends two tiles away.',
  14: "When attacked, they answer with a weapon that beats the attacker's, if they carry one.",
  15: 'They need only half the usual lead in speed to strike twice.',
  16: 'The same for friends next to them.',
  17: "That foe can't strike twice for being faster in this fight.",
  18: "That foe can't strike twice for being faster in this fight.",
  19: 'Every time.',
};
/** the rules whose crest does what it says. Before anybody can have a crest, all that the company has must stand here (`tests/outside.test.ts`): the card promises them from the first battle on. */
export const CRESTED: Knack[] = [];
/** the rule of somebody who can use it now: nobody has one over a shoulder, asleep or down */
const has = (u: Unit, n: Knack) => u.knack === n && u.hp > 0 && !u.carriedBy && !u.status?.some((s) => s.kind === 'sleep');

// ------------------------------------------------------------------ what is used up
/** rules that can be used once in a turn: they have a sign beside the health, hollow once it is used up */
const ONCE: Knack[] = [5, 8, 18, 19];
/** the turn on which somebody used theirs up. It stands in the battle and not with the person, or turn 3 of one battle would be taken for turn 3 of the next */
const spentOn = (b: Pick<Battle, 'used'>, u: Unit) => b.used?.[u.id];
export const useUp = (b: Battle, u: Unit) => void ((b.used ??= {})[u.id] = b.turn);
const giveBack = (b: Battle, u: Unit) => {
  delete b.used?.[u.id];
  if (b.used && !Object.keys(b.used).length) delete b.used;
};
export const usedUp = (b: Battle, u: Unit) => spentOn(b, u) === b.turn;
/** the sign beside somebody's health: full, hollow, or none at all */
export const sign = (b: Battle, u: Unit): 'full' | 'hollow' | undefined => (u.knack && ONCE.includes(u.knack) ? (usedUp(b, u) ? 'hollow' : 'full') : undefined);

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
  has(u, 5) && !usedUp(b, u) ? b.units.filter((v) => v.hp > 0 && !v.carriedBy && dist(u, v) === 1 && !unswapped(b, u, v)) : [];
/**
 * Both at the same moment, with whoever they carry. Doing it again takes it back. Neither loses a step or a turn by it.
 * That it was used stands in the battle and not with what they may still do (`past`), or whoever lets them act again would give it back.
 */
export function swapPlaces(b: Battle, u: Unit, v: Unit) {
  if (usedUp(b, u)) giveBack(b, u);
  else useUp(b, u);
  const [ux, uy, vx, vy] = [u.x, u.y, v.x, v.y];
  for (const [w, x, y] of [
    [u, vx, vy],
    [v, ux, uy],
  ] as const) {
    Object.assign(w, { x, y });
    if (w.carries) Object.assign(byId(b, w.carries)!, { x, y });
  }
}

// ------------------------------------------------------------------ 2: past foes
/** 2: foes are no wall for this one's walk; it still has to end on a free tile */
export const slips = (u: Unit) => has(u, 2);

// ------------------------------------------------------------------ 8: with somebody over a shoulder
/** 8: picking somebody up or putting somebody down doesn't take the place of a deed, once a turn */
export const handy = (b: Battle, u: Unit) => has(u, 8) && !usedUp(b, u);
/** up or down, not both: whoever has used it this turn neither picks anybody up nor puts them down again before the next */
export const laden = (b: Battle, u: Unit) => has(u, 8) && usedUp(b, u);
/** somebody who was picked up from here, or put down here, by rule 8, and it can still be taken back */
export interface Load {
  v: string;
  up: boolean;
  x: number;
  y: number;
  /** whether whoever was put down had finished their turn before */ done?: boolean;
}
/** Picks somebody up or puts them down, and nothing that follows from it yet: that comes with the deed or with Wait (`landed`). */
export function shoulder(b: Battle, u: Unit, l: Load) {
  const v = byId(b, l.v)!;
  useUp(b, u);
  if (l.up) hold(u, v);
  else {
    l.done = v.done;
    b.put = v.id;
    u.carries = v.carriedBy = undefined;
    Object.assign(v, { x: l.x, y: l.y, done: true });
  }
}
/** and back again */
export function unshoulder(b: Battle, u: Unit, l: Load) {
  const v = byId(b, l.v)!;
  giveBack(b, u);
  if (!l.up) {
    delete b.put;
    v.done = l.done!;
    return hold(u, v);
  }
  u.carries = v.carriedBy = undefined;
  Object.assign(v, { x: l.x, y: l.y });
}
const hold = (u: Unit, v: Unit) => {
  u.carries = v.id;
  Object.assign(v, { carriedBy: u.id, x: u.x, y: u.y });
};

// ------------------------------------------------------------------ 11: beside a surgeon
/** 11: how much somebody gets back as their turn begins, because of who stands next to them. (Whoever wakes up this turn is awake by then.) */
export const tended = (b: Battle, u: Unit): number =>
  b.units.some(
    (v) =>
      v !== u && v.knack === 11 && v.hp > 0 && !v.carriedBy && !foes(u, v) && dist(u, v) === 1 && !v.status?.some((s) => s.kind === 'sleep' && s.turns > 1),
  )
    ? Math.ceil(u.stats.hp / 10)
    : 0;

// ------------------------------------------------------------------ in a fight
/** 14: losing an advantage comes before keeping one, so between two of them the triangle counts for neither */
export const evened = (u: Unit, v: Unit, tri: -1 | 0 | 1): -1 | 0 | 1 => ((tri > 0 && has(v, 14)) || (tri < 0 && has(u, 14)) ? 0 : tri);
/** 15: speed alone never gives anybody a second blow against this one */
export const steady = (v: Unit) => has(v, 15);
/** 16: whoever attacks pays no attention to what the other one stands on */
export const uproots = (a: Unit) => has(a, 16);
/** 17: whoever attacks somebody unhurt. Full health when the fight begins decides, for all of their blows */
export const fresh = (a: Unit, d: Unit) => has(a, 17) && d.hp >= d.stats.hp;
export const THIRD = (n: number) => Math.floor((n * 4) / 3);
/**
 * 18: no foe has attacked them yet in this turn of the other side. A foe only ever begins a fight in a turn of their own side, so nothing here asks whose turn it is:
 * it holds for whoever has the rule, on either side, and for whoever looks beforehand at what the next foes' turn will bring.
 */
export const braced = (b: Battle, d: Unit) => has(d, 18) && !usedUp(b, d);
/** 19: the first blow of whoever is attacked comes before everything else */
export const quick = (b: Battle, d: Unit) => has(d, 19) && !usedUp(b, d);
