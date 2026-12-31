/** What the foes' next turn could do to somebody, asked before a step is confirmed. */
import { harm } from './ai.ts';
import { begin, byId, dist, endTurn, foes, forecast, inRange, item, weapons } from './battle.ts';
import { arrivals } from './setup.ts';
import { swing } from './trials.ts';
import type { Battle, Carried, Unit } from './types.ts';

export type Foreseen = {
  /** the most that ordinary hits could take before this one has moved again */ n: number;
  /** and the most if every blow that could be a critical hit is one */ top: number;
  /** the foes who could strike here */ who: string[];
  /** one of them has a chance of a critical hit */ crit: boolean;
  /** it is less if this one doesn't attack from here first, which can change what they have in hand */ drawn?: boolean;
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
/**
 * What somebody can have in their bag once they have done what they may still do from here. The weapon somebody strikes with stays in their hand, and it wears out or breaks by it, so an attack changes how they stand there
 * when the foes come: every weapon that reaches a foe from this tile is tried, after as many blows as it can strike.
 */
export function drawn(b: Battle, u: Unit): Carried[][] {
  const out = [u.items];
  if (b.phase !== 'player' || u.side !== 'player' || u.done || u.past === 'ride' || u.carriedBy) return out;
  for (const w of weapons(u)) {
    const near = b.units.filter((v) => v.hp > 0 && !v.carriedBy && foes(u, v) && inRange(item(w), dist(u, v)));
    if (!near.length) continue;
    const times = item(w).lasting ? 0 : Math.max(...near.map((v) => forecast(b, u, w, v).a.times)),
      others = u.items.filter((c) => c !== w);
    out.push([{ ...w, uses: Math.max(1, w.uses - times) }, ...others]);
    if (!item(w).lasting && w.uses <= times) out.push(others);
  }
  return out;
}
/** What can hit somebody where they stand now, also after an attack from here. `sees` = the foes the player knows about: nobody else is counted, and `harm` says how the rest is. */
export function foreseen(b: Battle, id: string, sees: (u: Unit) => boolean = () => true): Foreseen {
  const known = { ...b, units: b.units.filter((u) => u.side !== 'enemy' || sees(u)) },
    q = eve(known),
    u = byId(q, id);
  if (!u || u.hp <= 0) return { n: 0, top: 0, who: [], crit: false };
  // (whatever the ground or poison takes at the start of their turn is nobody's blow)
  const all = drawn(known, byId(b, id)!).map((items) => {
    u.items = structuredClone(items);
    return harm(q, u);
  });
  const n = Math.max(...all.map((h) => h.n)),
    top = Math.max(...all.map((h) => h.top));
  return {
    n,
    top,
    ...((n > all[0]!.n || top > all[0]!.top) && { drawn: true }),
    who: q.units.filter((f) => all.some((h) => h.who.includes(f.id))).map((f) => f.id),
    crit: all.some((h) => h.crit),
  };
}
/**
 * The same in words: who, how much, and what the number doesn't count. It is about the field as it stands. Of an attack that may still come from here it knows only what that does to the weapon (`drawn`), and not that a foe who falls
 * makes room for the next one, or that somebody who doesn't want to fight does once they are hit (`calm` = there are such people here): the words say so.
 */
export function riskText(u: Unit, f: Foreseen, name: (id: string) => string, calm = false): string {
  const kinds = new Map<string, number>();
  for (const id of f.who) kinds.set(name(id), (kinds.get(name(id)) ?? 0) + 1);
  const l = [...kinds].map(([k, n]) => (n > 1 ? `${k} (${n})` : k)),
    all = l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]!,
    one = f.who.length === 1;
  return [
    `${one ? 'This foe' : 'These foes'} could strike ${u.name} here in the next enemy turn, as things stand now: ${all}.`,
    f.n
      ? `If ${one ? 'every blow lands' : 'all of them come and every blow lands'}, that is ${f.n} damage. ${u.name} has ${u.hp} HP.`
      : 'None of them would do any damage.',
    f.drawn && `This allows for the weapon ${u.name} could have in hand after an attack from here. Without an attack it is less.`,
    f.top > f.n &&
      `A critical hit does three times as much, and there is a chance of one here. If ${one && f.n ? 'it is one' : 'every blow were one'}, that would be ${f.top}${f.top >= u.hp && f.n < u.hp ? `, enough to take ${u.name} out` : ''}.`,
    `An attack from here can bring other foes: whoever falls leaves room for the next one${calm ? ', and whoever doesn’t want to fight will once you hit them' : ''}.`,
  ]
    .filter(Boolean)
    .join(' ');
}
