/** Battles in the dark: how far the company sees, who can't be seen, and where a lamp burns. */
import { BATTLES } from '../story/battles.ts';
import { blind, byId, clear, cls, dist, inside, key } from './battle.ts';
import type { Battle, Unit } from './types.ts';

/** how far the light of a brazier and of a carried torch reaches */
export const LAMP = 3;
export const TORCH = 2;
/** and how much farther than others a thief sees */
export const THIEF = 2;
function around(b: Battle, x0: number, y0: number, n: number, out: Set<number>) {
  for (let dy = -n; dy <= n; dy++)
    for (let dx = -(n - Math.abs(dy)); dx <= n - Math.abs(dy); dx++) {
      const x = x0 + dx,
        y = y0 + dy;
      if (inside(b, x, y) && clear(b, x0, y0, x, y)) out.add(key(b, x, y));
    }
}
const burning = (u: Unit) => !!u.status?.some((s) => s.kind === 'torch');
/** thieves are used to the dark */
export const sightOf = (b: Battle, u: Unit) => BATTLES[b.id]!.dark!.sight + (burning(u) ? 3 : 0) + (cls(u).steal ? THIEF : 0);
/** every tile a lamp or a torch shines on */
export function lamplit(b: Battle): Set<number> {
  const out = new Set<number>();
  b.rows.forEach((r, y) => [...r].forEach((c, x) => void (c === 'U' && around(b, x, y, LAMP, out))));
  for (const u of b.units) if (u.hp > 0 && !u.carriedBy && burning(u)) around(b, u.x, u.y, TORCH, out);
  return out;
}
/** the tiles that can be seen; nothing where it is light everywhere */
export function lights(b: Battle): Set<number> | null {
  if (!BATTLES[b.id]?.dark) return null;
  const out = lamplit(b);
  for (const u of b.units) if (u.side === 'player' && u.hp > 0 && !u.carriedBy) around(b, u.x, u.y, sightOf(b, u), out);
  return out;
}
/** foes and strangers nobody of ours can see; an ally who has been hurt calls out, and then everybody knows where they are */
export function unseen(b: Battle, seen = lights(b)): Set<string> {
  return new Set(
    seen
      ? b.units
          .filter((u) => u.side !== 'player' && u.hp > 0 && !u.carriedBy && !(u.side === 'ally' && u.hp < u.stats.hp) && !seen.has(key(b, u.x, u.y)))
          .map((u) => u.id)
      : [],
  );
}
/** where the one who strikes from the light can reach whoever stands in the dark */
export function gloomed(b: Battle): Set<number> | null {
  const g = BATTLES[b.id]?.gloom,
    u = g && byId(b, g.by);
  if (!g || !u || u.hp <= 0) return null;
  const lit = lamplit(b),
    out = new Set<number>();
  b.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      const k = key(b, x, y);
      if (dist(u, { x, y }) <= g.range && !lit.has(k) && !blind(b, x, y) && clear(b, u.x, u.y, x, y)) out.add(k);
    }),
  );
  return out;
}
