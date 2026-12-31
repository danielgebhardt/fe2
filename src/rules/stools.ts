/**
 * Who has to stay on their feet, and how many of the others may sit down.
 * Battles with blunted weapons (`Def.blunt`): nobody is lost for good, but when more than a third of the company is out, the battle is lost. The number is fixed when the battle begins,
 * so that whoever joins or leaves in the middle of it changes nothing. The verdict, the page before the battle, the marks and the texts all read what stands here.
 */
import { BATTLES } from '../story/battles.ts';
import { isDown, mostDown } from './trials.ts';
import type { Battle, Unit } from './types.ts';

/** as many as may go down, for a company of so many (nothing where nobody counts) */
export const stoolsFor = (id: string, n: number): number | undefined => (BATTLES[id]?.blunt === true ? mostDown(n) : undefined);
/** how many more may sit down before the next one ends it; below 0 it is lost. Nothing in a battle where this doesn't count. */
export const stoolsLeft = (b: Battle): number | undefined => (b.stools === undefined ? undefined : b.stools - isDown(b));

/** the ones without whom the battle is lost at once, by their ids: the leads, somebody the whole battle is about, and all of those who have to be brought away if nobody of them may be missing */
export function needed(b: Battle): string[] {
  const d = BATTLES[b.id],
    g = b.goal,
    those = g.kind === 'bring' ? b.units.filter((u) => u.to && u.side === 'ally') : [];
  return [
    ...b.units.filter((u) => u.lead && u.side === 'player').map((u) => u.id),
    ...(d?.life ? [d.life] : []),
    ...(g.kind === 'bring' && those.length === g.need ? those.map((u) => u.id) : []),
  ];
}
/** the first of them who has fallen */
export const lostOne = (b: Battle): Unit | undefined => {
  const all = new Set(needed(b));
  return b.units.find((u) => all.has(u.id) && u.hp <= 0);
};
/** "Ragna, Barnard Pike and Lady Cressida" */
export const list = (names: string[]): string => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]!}`);
