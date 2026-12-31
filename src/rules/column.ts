/** A column that marches through a battle: rows of people who walk in their sleep, a few tiles every turn, and do nothing else until a fight beside them wakes them. */
import { BATTLES } from '../story/battles.ts';
import { dist, terrain, unitAt } from './battle.ts';
import type { Battle, Unit } from './types.ts';

export type Column = {
  /** the rows of the map it walks along, from the east to the west */ lanes: number[];
  /** tiles a turn */ pace: number;
  /** which of the battle's foes walk in it */ foe: string;
  /** who walks where, for every lane, over and over again: a letter is a person, a blank a gap */ beat: string[];
  /** whoever leads them: with that one gone, those nearby are free */ by: string;
};
export const asleep = (u: Unit) => !!u.march && !!u.status?.some((s) => s.kind === 'sleep');
/** whether somebody of the column belongs on this tile at the start of a turn's march, counted from the first turn */
export const inStep = (c: Column, lane: number, x: number, turn: number) => {
  const p = c.beat[lane]!;
  return p[(x + c.pace * turn) % p.length] !== ' ';
};
export const doze = (u: Unit): Unit => ({ ...u, march: true, status: [{ kind: 'sleep', turns: 999 }] });
export const rouse = (u: Unit) => {
  u.status = u.status?.filter((s) => s.kind !== 'sleep');
  u.ai = 'charge';
};
/** those of the column who were struck down, awake or not */
export const struckDown = (b: Battle) => b.units.filter((u) => u.march && u.hp <= 0).length;
/** everybody takes a few steps: around whoever stands in the way if there is room in another lane, or no farther. Those at the end of the road are gone. */
export function march(b: Battle): { id: string; way: [number, number][]; off: boolean }[] {
  const c = BATTLES[b.id]?.column;
  if (!c) return [];
  const out: { id: string; way: [number, number][]; off: boolean }[] = [];
  for (const u of b.units.filter((v) => v.hp > 0 && !v.carriedBy && asleep(v)).sort((p, q) => p.x - q.x || p.y - q.y)) {
    const way: [number, number][] = [[u.x, u.y]];
    let off = false;
    const free = (x: number, y: number) => !unitAt(b, x, y) && terrain(b, x, y).cost.foot < 90;
    for (let i = 0; i < c.pace && !off; i++) {
      if (u.x === 0) off = true;
      else if (free(u.x - 1, u.y)) u.x--;
      else {
        const y = c.lanes.find((l) => Math.abs(l - u.y) === 1 && free(u.x, l) && free(u.x - 1, l));
        if (y === undefined) break;
        u.y = y;
      }
      if (!off) way.push([u.x, u.y]);
    }
    if (off || way.length > 1) out.push({ id: u.id, way, off });
    if (off) b.units.splice(b.units.indexOf(u), 1);
  }
  return out;
}
/** a blow of the company's wakes everybody of the column who is right beside it */
export function startle(b: Battle, near: Unit[]): Unit[] {
  const list = b.units.filter((v) => v.hp > 0 && !v.carriedBy && asleep(v) && near.some((u) => dist(u, v) <= 1));
  list.forEach(rouse);
  return list;
}
