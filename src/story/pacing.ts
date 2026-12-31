/** Where the story expects a company to be (`rules/pace.ts` says what is made of it). */
/** the might of the best from which on the foes of this battle keep up, and how much of it counts */
export const PACE: Record<string, [at: number, share?: number]> = {};
/** the stretch that is hardest for whoever goes straight through the story: below this, a side battle first is good advice */
export const HARD: Record<string, number> = {};
/** from this might on (as in `PACE`) a company has more people than places, and one empty place in a big battle is no hardship yet (`missed` in `rules/pace.ts`). Never, until this story has come that far. */
export const ROOM = { from: Infinity };
