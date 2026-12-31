/**
 * What may be done between two battles, asked by the buttons, by the tests and by the players on paper (`tools/person.ts`) alike.
 * Whoever plays by other rules than these measures a game that nobody can play.
 */
import { BATTLES } from '../story/battles.ts';
import { BONDS, SINCE } from '../story/cast.ts';
import { BOOK } from '../rules/book.ts';
import { ones, pressing, shopOf, type Place } from '../story/route.ts';
import { SCENES } from '../story/scenes.ts';
import { ways, type Game } from './save.ts';

export type Talk = { key: string; rank: number; a: string; b: string };
/** the longest an evening waits for somebody to spend it: more of them than this are forgotten */
export const MOST_EVENINGS = 3;
/** pairs who have something to say to each other now; with evenings, only as long as there is one to spend */
export function talksOpen(g: Game): Talk[] {
  if (pressing(g.done) || (BOOK.evenings && !g.evenings)) return [];
  return talksAhead(g);
}
/** the same, whether there is an evening for it or not */
export function talksAhead(g: Game): Talk[] {
  const here = new Set(g.co.units.map((u) => u.id)),
    out: Talk[] = [];
  for (const [key, at] of Object.entries(BONDS)) {
    const [a, b] = key.split('+') as [string, string],
      r = g.co.ranks[key] ?? 0;
    if (
      r < 3 &&
      here.has(a) &&
      here.has(b) &&
      (BOOK.evenings ? g.done.includes(SINCE[key]?.[r] ?? '') : (g.co.bonds[key] ?? 0) >= at[r]!) &&
      SCENES[`${key}:${r + 1}`]
    )
      out.push({ key, rank: r + 1, a, b });
  }
  return out;
}
/** they have had their talk; nothing at all (false) if it wasn't open, or not any more: with one evening, one pair can talk */
export function talked(g: Game, t: Talk): boolean {
  if (!talksOpen(g).some((q) => q.key === t.key && q.rank === t.rank)) return false;
  g.co.ranks[t.key] = t.rank;
  if (BOOK.evenings) g.evenings--;
  return true;
}
/** the battle that is still to be fought at a place */
export const toFight = (g: Game, p: Place): string | undefined => (p.battle && !g.done.includes(p.battle) ? p.battle : undefined);
/** the shop somebody finds at a place now: none before its battle, unless there was a battle and a shop here earlier */
export const shopAt = (g: Game, p: Place): Place | undefined => (toFight(g, p) && !p.over ? undefined : shopOf(p));
/** every shop that can be gone to now */
export const shops = (g: Game): Place[] => [...new Set(ways(g).flatMap((p) => shopAt(g, p) ?? []))];
/** what can be bought somewhere now: always, and what there is only one of */
export const wares = (g: Game) => new Set(shops(g).flatMap((p) => p.goods!));
export const rarities = (g: Game) => shops(g).flatMap((p) => ones(p).filter(([, mark]) => !g.seen.includes(mark)));
/** what has to be won before the door of a floor of the tower opens (besides the floors below it) */
export const wantedFor = (g: Game, p: Place, id: string) =>
  (p.higher ?? []).filter((h) => p.floors!.indexOf(id) >= p.floors!.indexOf(h.floor)).flatMap((h) => h.needs.filter((n) => !g.done.includes(n)));
/** whoever waits up there has come along, and has fallen since */
export const deserted = (g: Game, id: string) => !!BATTLES[id]!.absent?.some((h) => g.lost.includes(h));
export const mayClimb = (g: Game, p: Place, id: string) =>
  !wantedFor(g, p, id).length && !deserted(g, id) && (g.done.includes(id) || id === p.floors!.find((q) => !g.done.includes(q)));
/** whether this battle can be gone to now */
export const mayFight = (g: Game, id: string) => ways(g).some((p) => toFight(g, p) === id || (p.floors?.includes(id) && mayClimb(g, p, id)));
