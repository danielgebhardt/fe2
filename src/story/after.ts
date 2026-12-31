/**
 * What became of everybody (SPOILERS): the pages after the last battle. A text may only name people the story can't lose (`plot` in `cast.ts`), and people of the towns;
 * what somebody does together with a friend stands in `TOGETHER` and is only read out if both are there and as close as they can get.
 */
import { version } from './script.ts';
import { pair } from '../rules/battle.ts';
import type { Game } from '../game/save.ts';
import { CAST } from './cast.ts';

type Fate = { as: string; text: string };
/** in the order in which they came along */
export const FATES: Record<string, Fate> = {};
/** two people who have told each other everything */
export const TOGETHER: Record<string, string> = {};
/** those who didn't walk along, and what they are called */
export const OTHERS: [face: string, name: string, text: string][] = [];
/** those who fell for good, in Classic: what is left of them */
export const GONE: Record<string, string> = {};
/** told about in any case, whether they ever came along or not */
export const ALWAYS: string[] = [];
/** a page that comes before the one of somebody in `OTHERS`, by what happened */
export const BEFORE: Record<string, (g: Pick<Game, 'seen'>) => Page> = {};
export type Page = { faces: string[]; name: string; text: string[]; gone?: boolean };
/** page by page, for this company: first everybody who came along and is still there, then those who fell, and the others at the end */
export function after(g: Pick<Game, 'co' | 'lost' | 'away' | 'seen'>): Page[] {
  const order = Object.keys(FATES),
    // (some of it goes by what happened in a battle)
    who = { here: new Set(g.seen), gone: new Set<string>() },
    said = (t: string) => version(t, who),
    // whoever the story can't lose is only hurt, and gets well again
    there = new Set([...g.co.units.map((u) => u.id), ...g.away.map((u) => u.id), ...g.lost.filter((id) => CAST[id]?.plot)]),
    ties = (h: string) =>
      order
        .slice(order.indexOf(h) + 1)
        .filter((o) => there.has(o) && (g.co.ranks[pair(h, o)] ?? 0) >= 3 && TOGETHER[pair(h, o)])
        .map((o) => ({ o, text: TOGETHER[pair(h, o)]! }));
  return [
    ...order
      .filter((h) => there.has(h))
      .map((h): Page => {
        const close = ties(h);
        return { faces: [h, ...close.map((q) => q.o)], name: FATES[h]!.as, text: [FATES[h]!.text, ...close.map((q) => q.text)].map(said) };
      }),
    ...ALWAYS.filter((id) => !there.has(id) && !g.lost.includes(id)).map((id): Page => ({ faces: [id], name: FATES[id]!.as, text: [FATES[id]!.text] })),
    ...order
      .filter((h) => !there.has(h) && g.lost.includes(h) && GONE[h])
      .map((h): Page => ({ faces: [h], name: CAST[h]!.name, text: [GONE[h]!], gone: true })),
    ...OTHERS.flatMap(([face, name, text]): Page[] => [...(BEFORE[face] ? [BEFORE[face]!(g)] : []), { faces: [face], name, text: [text] }]),
  ];
}
