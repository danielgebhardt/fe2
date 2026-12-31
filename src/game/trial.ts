/** A game as it might look after some battles, for looking at any part of it: `?done=p0,c1&next=c2`. Never kept in one of the player's books. */
import { fresh, part, raise, turnTo, type Game } from './save.ts';
import { hero, returning } from '../rules/setup.ts';
import { gain } from '../rules/battle.ts';
import type { Battle } from '../rules/types.ts';
import { COMES as JOIN, byBattle, FIRST } from '../story/route.ts';
import { BATTLES } from '../story/battles.ts';
import { CLASSES, ITEMS } from '../rules/data.ts';
import { BONDS, CAST } from '../story/cast.ts';
export function trial(done: string[], next?: string): Game {
  const g = fresh(0, true),
    b = { seed: 77 } as Battle;
  g.done = done;
  g.next = next ? { id: next, part: 'before', picked: null } : undefined;
  g.co.even = true; // (its levels are made up)
  for (const d of done) {
    turnTo(g, byBattle(d).troop);
    g.co.gold += 1500;
    for (const h of JOIN[d] ?? []) if (!g.co.units.some((u) => u.id === h)) g.co.units.push(d === FIRST.battle ? hero(h) : returning(h));
    for (const u of g.co.units) for (let i = 0; i < 2; i++) gain(b, u, FIRST.units.includes(u.id) && CLASSES[CAST[u.id]!.cls]!.tier === 2 ? 15 : 70);
    const p = byBattle(d);
    if (p.leaves) g.co.units = g.co.units.filter((u) => !p.leaves!.includes(u.id));
    if (BATTLES[d]?.returns) g.co.units.push(...g.away.splice(0));
    part(g, p);
    raise(g, p);
    g.at = p.id;
  }
  if (next) turnTo(g, byBattle(next).troop);
  for (const k of Object.keys(BONDS)) g.co.bonds[k] = 5 * done.length;
  if (done.length) g.co.convoy = ['ironsword', 'vulnerary', 'steellance', 'swiftband'].map((id) => ({ id, uses: ITEMS[id]!.uses }));
  return g;
}
