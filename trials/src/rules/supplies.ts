/** Who carries what: giving, swapping, buying and selling, without any drawing. A bag is what one person carries, or the wagon. */
import { armed, canUse, isWeapon, item, speed } from './battle.ts';
import type { Carried, Unit } from './types.ts';

/** how many things one person can carry; the wagon has room for everything */
export const ROOM = 5;
export type Purse = { gold: number; convoy: Carried[] };
export const full = (u: Unit) => u.items.length >= ROOM;
/** from one bag to another; with `back`, that comes the other way and takes its place */
export function move(from: Carried[], c: Carried, to: Carried[], back?: Carried) {
  const i = from.indexOf(c),
    j = back ? to.indexOf(back) : to.length;
  if (i < 0 || j < 0 || from === to) return;
  if (back) {
    from[i] = back;
    to[j] = c;
  } else {
    from.splice(i, 1);
    to.push(c);
  }
}
/** to the front of the bag, so that it's the one in hand */
export function takeUp(u: Unit, c: Carried) {
  const i = u.items.indexOf(c);
  if (i > 0) {
    u.items.splice(i, 1);
    u.items.unshift(c);
  }
}
/** what the shop pays for it */
export const worth = (c: Carried) => {
  if (c.of) return 0; // (a guest's own things are only lent)
  const i = item(c);
  return i.price ? Math.floor((i.price * (c.uses / i.uses)) / 2) : 0;
};
export function buy(p: Purse, id: string, to: Carried[]): Carried | null {
  const i = item(id);
  if (i.price > p.gold) return null;
  const c = { id, uses: i.uses };
  p.gold -= i.price;
  to.push(c);
  return c;
}
export function sell(p: Purse, c: Carried, from: Carried[]) {
  const k = from.indexOf(c);
  if (k < 0) return;
  from.splice(k, 1);
  p.gold += worth(c);
}
/** what a weapon would change for somebody, next to the one in hand; null = not a weapon this person can use */
export function change(u: Unit, id: string): { atk: number; spd: number; bare: boolean } | null {
  const i = item(id);
  if (!isWeapon(i) || !canUse(u, i)) return null;
  const w = armed(u),
    o = w && item(w);
  return { atk: i.mt! - (o?.mt ?? 0), spd: speed(u, i) - speed(u, o), bare: !o };
}
const KINDS = ['sword', 'lance', 'axe', 'bow', 'anima', 'light', 'dark', 'staff', 'use', 'key'];
/** the wagon in order, things that are just alike in one pile */
export function piles(bag: Carried[]): Carried[][] {
  const out = new Map<string, Carried[]>();
  for (const c of bag) {
    const k = `${c.id}:${c.uses}`;
    out.set(k, [...(out.get(k) ?? []), c]);
  }
  return [...out.values()].sort(
    ([a], [b]) => KINDS.indexOf(item(a!).kind) - KINDS.indexOf(item(b!).kind) || item(a!).name.localeCompare(item(b!).name) || b!.uses - a!.uses,
  );
}
/** remembers how things stand, to take the last step back */
export function snapshot(bags: Carried[][], p?: Purse): () => void {
  const was = bags.map((b) => [...b]),
    gold = p?.gold;
  return () => {
    bags.forEach((b, i) => b.splice(0, b.length, ...was[i]!));
    if (p) p.gold = gold!;
  };
}
