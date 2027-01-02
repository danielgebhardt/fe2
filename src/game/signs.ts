/** Where the signs over people's heads hang. */

/** how far a sign comes down, in small pixels, when somebody stands right behind */
export const DIP = 9;
/** signs that hang higher than this have another one below them (the crown of a leader): they come down past it, to right under it */
const ABOVE = -16,
  UNDER = 4;
type Stands = { x: number; y: number; hidden: boolean };
/**
 * A sign hangs over somebody's head, and on the screen that is where the next person begins who stands one tile behind them: it would lie on that one's chest and be taken for theirs
 * (Daniel, 2027-01-01: the house "was above the wrong enemies"). So it comes down onto the head it belongs to, the further the closer somebody is to standing right behind.
 * `dy` = where the sign hangs otherwise, from the top of their head.
 */
export function dip(p: Stands, all: Iterable<Stands>, dy: number): number {
  const part = (off: number) => Math.max(0, Math.min(1, 2 - 2 * Math.abs(off)));
  let near = 0;
  for (const q of all) if (q !== p && !q.hidden) near = Math.max(near, part(q.x - p.x) * part(p.y - q.y - 1));
  return Math.round((dy < ABOVE ? UNDER - dy : DIP) * near);
}
