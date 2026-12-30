/** Townspeople without a part in the story: a look and a face that go with a key. */
import type { Look } from '../figure/body.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Sitter } from '../art/portrait/index.ts';
/** a townsperson, always the same one for the same key; `:f3` at its end = an old woman (`Gift.as`) */
export function villager(id: string): { look: Look; face: Sitter } {
  const [, key = '', as] = id.split(':');
  let h = 11;
  for (const c of key) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const n = (k: number) => {
      h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
      return h % k;
    },
    pick = <T>(a: readonly T[]) => a[n(a.length)]!;
  const he = n(2),
    years = n(4),
    female = as ? as[0] === 'f' : he === 0,
    age = as ? [0.6, 1, 2, 3][Number(as[1])]! : [1, 2, 3, 0.6][years]!,
    skin = pick(['skin', 'skintan', 'skindark', 'skin'] as Ramp[]),
    fair = skin === 'skin';
  return {
    look: {
      skin,
      hair: age >= 3 ? 'hairsilver' : pick((fair ? ['hairbrown', 'hairblack', 'hairred', 'hairblond'] : ['hairblack', 'hairbrown']) as Ramp[]),
      style: female ? pick(['bun', 'braids', 'bob', 'pony'] as const) : pick(['short', 'crop', 'messy', 'curly'] as const),
      female,
      main: pick(['olive', 'brick', 'teal', 'leather', 'roofgreen'] as Ramp[]),
      second: 'linen',
      trim: 'leather',
      skirt: 'tunic',
      beard: female || age < 1 ? 'none' : pick(['none', 'full', 'mustache', 'stubble'] as const),
      scarf: n(5) === 0 ? 'orange' : undefined,
      broad: female ? 1 : 1.08,
    },
    face: {
      iris: pick((fair ? ['bark', 'green', 'blue', 'teal'] : ['bark', 'bark', 'green']) as Ramp[]),
      age,
      stern: -0.4,
      smile: 0.3,
      jaw: n(3) / 3,
      nose: n(3) / 3,
      freckles: n(4) === 0,
      ...(age < 1 ? { size: 0.9, dy: 6, neck: -0.5, eye: 0.6, beak: 'snub' as const, skull: { top: 0.7, cheek: 0.8, low: -0.5, long: -0.7 } } : {}),
    },
  };
}
