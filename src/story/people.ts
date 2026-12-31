/** Those who speak but never fight, or not yet (SPOILERS). */
import type { Unit } from '../rules/types.ts';
import type { Look } from '../figure/body.ts';
import type { Sitter } from '../art/portrait/index.ts';
import { BATTLES } from './battles.ts';
import { CAST } from './cast.ts';
export { villager } from './villager.ts';
export const PEOPLE: Record<string, { name: string; look: Look; face: Sitter }> = {};
const bosses = new Map<string, string>();
export function nameOf(id: string): string {
  if (id.startsWith('villager')) return 'Villager';
  if (!bosses.size)
    for (const d of Object.values(BATTLES)) {
      for (const f of Object.values(d.foes)) if (f.id && f.name) bosses.set(f.id, f.name);
      for (const [k, g] of Object.entries({ ...d.guests, ...d.along })) bosses.set(k, g.name);
    }
  return CAST[id]?.name ?? PEOPLE[id]?.name ?? bosses.get(id) ?? (id.split(':').length > 3 ? id.split(':').at(-1)!.replaceAll('_', ' ') : id);
}
/** as whom somebody on the field speaks. Most men have no name of their own, only a number: their picture and what they are called go along, also into what was said */
export const voice = (u: Unit): string => (nameOf(u.id) !== u.id ? u.id : `${u.sworn ? 'sworn' : u.side}:${u.cls}:${u.id}:${u.name.replaceAll(' ', '_')}`);
