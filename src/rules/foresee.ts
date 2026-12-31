/** What the foes' next turn could do to somebody, asked before a step is confirmed. */
import { harm } from './ai.ts';
import { begin, byId, endTurn } from './battle.ts';
import { arrivals } from './setup.ts';
import { swing } from './trials.ts';
import type { Battle, Unit } from './types.ts';

export type Foreseen = {
  /** the most that ordinary hits could take before this one has moved again */ n: number;
  /** and the most if every blow that could be a critical hit is one */ top: number;
  /** the foes who could strike here */ who: string[];
  /** one of them has a chance of a critical hit */ crit: boolean;
};
/**
 * The battle as it will be when the foes move, worked out on a copy by the same functions that will do it: the turn ends, gates fall behind whoever has left their plate, whoever is left of two friends grows stronger, new foes stand
 * there but don't move yet. The dice aren't touched.
 */
export function eve(b: Battle): Battle {
  const q = structuredClone(b);
  swing(q);
  endTurn(q);
  begin(q, 'enemy');
  arrivals(q, 'enemy');
  for (const u of q.units) if (u.side === 'enemy' && u.done) u.ai = 'none';
  return q;
}
/** What can hit somebody where they stand now. `sees` = the foes the player knows about: nobody else is counted, and `harm` says how the rest is. */
export function foreseen(b: Battle, id: string, sees: (u: Unit) => boolean = () => true): Foreseen {
  const q = eve({ ...b, units: b.units.filter((u) => u.side !== 'enemy' || sees(u)) }),
    u = byId(q, id);
  if (!u || u.hp <= 0) return { n: 0, top: 0, who: [], crit: false };
  // (whatever the ground or poison takes at the start of their turn is nobody's blow)
  const { n, top, who, crit } = harm(q, u);
  return { n, top, who, crit };
}
/** the same in words: who, how much, and what the number doesn't count */
export function riskText(u: Unit, f: Foreseen, name: (id: string) => string): string {
  const kinds = new Map<string, number>();
  for (const id of f.who) kinds.set(name(id), (kinds.get(name(id)) ?? 0) + 1);
  const l = [...kinds].map(([k, n]) => (n > 1 ? `${k} (${n})` : k)),
    all = l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]!,
    one = f.who.length === 1;
  return [
    `${one ? 'This foe' : 'These foes'} could strike ${u.name} here in the next enemy turn: ${all}.`,
    f.n
      ? `If ${one ? 'every blow lands' : 'all of them come and every blow lands'}, that is ${f.n} damage. ${u.name} has ${u.hp} HP.`
      : 'None of them would do any damage.',
    f.top > f.n &&
      `A critical hit does three times as much, and there is a chance of one here. If ${one && f.n ? 'it is one' : 'every blow were one'}, that would be ${f.top}${f.top >= u.hp && f.n < u.hp ? `, enough to take ${u.name} out` : ''}.`,
  ]
    .filter(Boolean)
    .join(' ');
}
