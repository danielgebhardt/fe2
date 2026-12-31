/** Everyone's face (SPOILERS), and the pictures of them that have been painted already. */
import type { Sitter, Mood } from './portrait/index.ts';
import { portrait } from './portrait/index.ts';
import { gooseFace, houndFace } from './portrait/hound.ts';
import { FACES } from '../story/faces.ts';
import { CAST } from '../story/cast.ts';
import { BOSSES, lookOf } from '../story/looks.ts';
import { PEOPLE, villager } from '../story/people.ts';
import { crateFace } from './portrait/hound.ts';
import type { Look } from '../figure/body.ts';
export type { Mood } from './portrait/index.ts';
/** the faces of those who have one of their own; `src/story/faces.ts` puts them in */
export const SITTERS: Record<string, Sitter> = { ...FACES };
const kept = new Map<string, HTMLCanvasElement>();
const who = (id: string): [Look, Sitter] => {
  if (id.startsWith('villager')) {
    const v = villager(id);
    return [v.look, v.face];
  }
  if (PEOPLE[id]) return [PEOPLE[id]!.look, PEOPLE[id]!.face];
  const [side, cls, uid] = id.split(':');
  if (cls === 'townsfolk') {
    const v = villager(`villager:${uid}`);
    return [v.look, v.face];
  }
  const L = CAST[id]
    ? { ...CAST[id]!.look, mount: undefined }
    : (BOSSES[id] ??
      lookOf({ id: uid ?? id, cls: cls ?? 'soldier', side: side === 'ally' ? 'ally' : side === 'player' ? 'player' : 'enemy', sworn: side === 'sworn' }));
  return [L, SITTERS[id] ?? (side === 'sworn' ? { tin: true, iris: 'ice', stern: -0.4 } : {})];
};
/** somebody's picture, painted once and kept */
export function picture(id: string, mood: Mood = 'plain', life: { blink?: number; talk?: number } = {}): HTMLCanvasElement {
  const key = `${id}/${mood}/${life.blink ?? 0}/${life.talk ?? 0}`;
  let c = kept.get(key);
  if (c) kept.delete(key);
  else {
    const [L, s] = who(id);
    c =
      L.mount?.kind === 'hound'
        ? houndFace(L.mount.coat, L.mount.mane!, L.mount.cloth)
        : L.mount?.kind === 'goose'
          ? gooseFace(L.mount.coat, L.mount.mane!)
          : L.mount?.kind === 'crate'
            ? crateFace()
            : portrait(L, s, mood, life);
  }
  kept.set(key, c);
  if (kept.size > 90) kept.delete(kept.keys().next().value!);
  return c;
}
/** whether somebody's picture is ready, for the checks */
export const painted = (id: string) => kept.has(`${id}/plain/0/0`);
/** the head alone, for the small frames of cards */
export function face(id: string, mood: Mood = 'plain'): HTMLCanvasElement {
  const o = document.createElement('canvas');
  o.width = o.height = 80;
  o.className = 'px face';
  o.getContext('2d')!.drawImage(picture(id, mood), -40, -27);
  return o;
}
