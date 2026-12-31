/**
 * What the leaders of the battles do when a blow reaches a notch in their health (SPOILERS; the rule is in `rules/notches.ts`): the share of full health, the
 * higher one first, and the answer. One notch for somebody met on the way, two for whoever a chapter is about, and no two chapters in a row with the same two.
 * Whoever holds a place that the battle is about stays there. Most of those who lasted two turns or more against a strong company have none. A company that is short of people meets one notch less for every three it is short of (`eased` in `rules/setup.ts`). An empty list = nothing of the kind, on purpose, and why.
 */
import type { Answer } from '../../../src/rules/types.ts';

const TWO = [0.67, 0.33] as const,
  two = (a: Answer, c: Answer): [number, Answer][] => [
    [TWO[0], a],
    [TWO[1], c],
  ],
  one = (a: Answer): [number, Answer][] => [[0.5, a]];

/** battle > id of the leader. From chapter 13 on; the battles before it are as they were. */
export const LEADERS: Record<string, Record<string, [number, Answer][]>> = {
  c13: { brannoc: one('back') },
  s8: { orrin: [] }, // nobody has to fall there but whoever holds the paper
  c14: { first: one('rally'), second: one('swap'), third: one('guard') },
  s9: { rudd: one('guard') },
  c15: { grool: two('back', 'guard') },
  s10: { crimp: [] }, // lasts long enough behind his winch
  c16: { trent: [] }, // rides off at half his health as it is
  s11: { dorian: [] }, // lasts long enough on his throne
  c17: { garrick: two('guard', 'rally') },
  s12: { harbottle: [] }, // a tale, played by other people
  c18: { alban: one('guard') },
  s13: { stroud: one('back') },
  c20: { fennimore: [], trent: one('rally') }, // the villages burn: more notches than one between the two of them, and there isn't enough time
  s14: { goose: [] }, // is somewhere else every turn
  c21: { pask: two('swap', 'guard') },
  s15: { vane: one('swap') },
  c22: { trent: two('back', 'rally') },
  c23: { thrale: one('back') },
  c24: { roake: two('rally', 'back') },
  c26: { wordstand: [], wordstop: [], wordswear: [], wordstay: [] }, // they get up again
  t5: { pym: [] }, // lasts long enough
  t6: { mott: one('swap') },
  t8: { host: [] }, // everybody may attack only once
  t9: { perkin: [] }, // the same
  t10: { hermit: [] }, // lasts long enough, and more foes were too much for a company with worn weapons
  t11: { tansy: one('back') },
  t12: {
    quill: one('back'),
    wick: one('rally'),
    ebba: one('back'),
    dobbs: one('guard'),
    pym: one('swap'),
    mott: one('swap'),
    tulle: one('back'),
    augusta: one('guard'),
  },
};
/**
 * Against a company that is ahead of the story (`Battle.ahead`): who has more defense and resistance than the other foes (`stern` in `rules/pace.ts`), and with how many
 * notches from `WELL` steps on. With one notch two good people are enough for one turn, however tough the leader is; with two it takes a third. (Daniel, 2026-12-30.)
 * An empty list = the same notches as ever. Left out: those who have somebody to go for whom the company protects (chapters 18 and 23), because every turn more costs battles
 * there, and those without a notch. Side battle 15 and floor 6 keep their one notch: they last three turns with it.
 */
export const TOUGHER: Record<string, Record<string, [number, Answer][]>> = {
  c13: { brannoc: [] },
  c14: { first: two('rally', 'guard'), second: two('swap', 'guard'), third: two('guard', 'back') },
  s9: { rudd: two('guard', 'back') },
  c15: { grool: [] },
  c17: { garrick: [] },
  s13: { stroud: two('back', 'guard') },
  c20: { trent: two('rally', 'guard') },
  c21: { pask: [] },
  s15: { vane: [] },
  c22: { trent: [] },
  c24: { roake: [] },
  t6: { mott: [] },
  t11: { tansy: two('back', 'guard') },
  t12: {
    quill: two('back', 'guard'),
    wick: two('rally', 'guard'),
    ebba: two('back', 'guard'),
    dobbs: two('guard', 'back'),
    pym: two('swap', 'guard'),
    mott: two('swap', 'guard'),
    tulle: two('back', 'guard'),
    augusta: two('guard', 'swap'),
  },
};
