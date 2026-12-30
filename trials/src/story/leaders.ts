/**
 * What the leaders of the battles do when a blow reaches a notch in their health (SPOILERS; the rule is in `rules/notches.ts`): the share of full health, the
 * higher one first, and the answer. One notch for somebody met on the way, two for whoever a chapter is about, and no two chapters in a row with the same two.
 * Whoever holds a place that the battle is about stays there. Most of those who lasted two turns or more against a strong company have none. A company that is short of people meets one notch less for every three it is short of (`eased` in `rules/setup.ts`). An empty list = nothing of the kind, on purpose, and why.
 */
import type { Answer } from '../rules/types.ts';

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
