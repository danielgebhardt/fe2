/** The company as it really arrives at a battle: everything before it is played on paper (`person.ts`), once per seed. */
import '../e2e/story.ts';
import type { Company } from '../src/rules/setup.ts';
import { KIND, life, type Life } from './person.ts';
const kept = new Map<string, Map<string, Life>>();
export function arrive(id: string, sides: boolean, seed: number, kind = 'plain'): Life {
  const k = `${sides}${seed}${kind}`;
  let all = kept.get(k);
  if (!all) {
    const m = (all = new Map());
    life(KIND[kind]!, { sides, casual: true, seed, tower: sides, each: (g, at) => m.set(at, structuredClone({ ...g, log: [] })) });
    kept.set(k, all);
  }
  return structuredClone(all.get(id)!);
}
export const company = (id: string, sides: boolean, seed: number): Company => arrive(id, sides || !/^[pc]/.test(id), seed).co;
