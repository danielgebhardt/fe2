/** Whether two kept games are the same, and where they differ. */
import './story.ts';
import type { Game } from '../src/game/save.ts';
const sorted = (v: unknown): unknown =>
  !v || typeof v !== 'object'
    ? v
    : Array.isArray(v)
      ? v.map(sorted)
      : Object.fromEntries(
          Object.entries(v)
            .sort(([p], [q]) => (p < q ? -1 : 1))
            .map(([k, w]) => [k, sorted(w)]),
        );
/** the same thing in the same letters, in whatever order its parts were written */
export const letters = (v: unknown) => JSON.stringify(sorted(v));
/** a kept game without what may differ: the clock, and the number a game gets by luck when it is put into a slot */
export function plain(text: string): string {
  const g = JSON.parse(text) as Partial<Game>;
  delete g.saved;
  delete g.seconds;
  delete g.born;
  delete g.branch;
  return letters(g);
}
/** where two things that should be the same differ, in a few words */
export function differs(a: unknown, b: unknown, at = ''): string {
  if (letters(a) === letters(b)) return '';
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const [p, q] = [a, b] as [Record<string, unknown>, Record<string, unknown>],
      who = typeof p.id === 'string' ? `(${p.id})` : '',
      l = [...new Set([...Object.keys(p), ...Object.keys(q)])].map((k) => differs(p[k], q[k], `${at}${who}.${k}`)).filter(Boolean);
    return l.slice(0, 5).join('; ') || `${at}: ?`;
  }
  return `${at}: ${JSON.stringify(a)?.slice(0, 80)} / ${JSON.stringify(b)?.slice(0, 80)}`;
}
