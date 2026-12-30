/** Who comes along when there are more people than places. */
import { useful, type Rule } from './tower.ts';
import type { Unit } from './types.ts';

/** who is suggested: those who must, whoever is new, those who came along the last time, then the others */
export function suggest(g: { last: string[]; known: string[] }, all: Unit[], must: Set<string>, slots: number, rule?: Rule): Set<string> {
  const at = (u: Unit) => (must.has(u.id) ? 0 : rule && !useful(rule, u) ? 4 : !g.known.includes(u.id) ? 1 : g.last.includes(u.id) ? 2 : 3);
  return new Set(
    [...all]
      .sort((p, q) => at(p) - at(q))
      .slice(0, Math.max(must.size, slots))
      .map((u) => u.id),
  );
}
