/** Foes who keep up with a company that is ahead of the story. Whoever plays every side battle and the tower is four or five levels ahead late in the game; without this nothing there could hurt them any more. */
import { cls } from './battle.ts';
import type { Unit } from './types.ts';
import { COUNT } from './words.ts';

/**
 * How far somebody has come. A promotion begins at level 1 again and counts as ten levels, the fewest there can be before it, but nobody falls back by being promoted: whoever
 * waited for level 20 stands at 20 until the new class has caught up. (Adding all twenty instead would put them far ahead of everybody else, and pull those who stay at home along with them.)
 */
export const rank = (u: Unit) => (cls(u).tier === 2 ? Math.max(u.trained ?? 10, 10 + u.level) : u.level);
/** the middle of the best eight of a company, or of as many as there are */
export const best = (units: Unit[], by: (u: Unit) => number = rank, n = 8): number => {
  const all = units
    .map(by)
    .sort((p, q) => q - p)
    .slice(0, n);
  return all.length ? all.reduce((s, r) => s + r, 0) / all.length : 0;
};
/** what somebody is worth in a fight. Not by level: somebody at level 20 who has never been promoted is far stronger than one at level 1 of the second class, or far weaker, depending on when that one was promoted. */
export const might = ({ stats: s }: Pick<Unit, 'stats'>) => s.pow + s.skl + s.spd + s.def + s.res + s.hp / 4;
/**
 * The might of the best eight from which on the foes of this battle keep up. Up to chapter 13 it is what a company has that plays nothing but the story; from chapter 14 on it is 3 to 8 points more than that,
 * so a company with everything on the side meets foes who are two or three steps milder than they could be. (That is how these battles were tuned; whether it should be less is for Daniel to say. `tools/levels.ts` compares the table with whole games.) A side battle or a floor of the tower counts as the chapter that comes next. A battle that isn't here is the same for everybody:
 * everything before chapter 10, tales with people of their own, and the floor where the company meets itself.
 * The second number is how much the foes make of it: less in the first chapters that have it, more where a strong company had it too easy (`tools/measure.ts`).
 */
export const PACE: Record<string, [at: number, share?: number]> = {
  c10: [68, 0.6],
  s6: [72, 0.4],
  c11: [72, 0.6],
  s7: [74.5, 0.4],
  c12: [74.5, 0.5],
  c13: [74.5, 0.6],
  s8: [87.5],
  c14: [87.5],
  s9: [93.5],
  c15: [93.5],
  s10: [97.5],
  t5: [97.5],
  t6: [97.5],
  t8: [97.5],
  c16: [97.5, 1.2],
  s11: [100],
  c17: [100],
  c18: [104],
  s13: [105.5],
  c19: [105.5],
  c20: [107.5, 1.5],
  s14: [109, 1.5],
  c21: [109],
  s15: [111, 0.4],
  t9: [111],
  t10: [111],
  t11: [111],
  t12: [111],
  c22: [111, 0.6],
  c23: [112.5],
  c24: [113.5, 1.3],
  c25: [115.5],
  c26: [116],
};
/** so much more of it makes the foes one step better, and more than so many steps would make other people of them */
export const STEP = 3,
  MOST_AHEAD = 9;
/**
 * How many steps better the foes of a battle are for this company; nothing for whoever is where the story expects them, and one step less for each place that nobody is left to fill (`gap`).
 * One by one and never all at once, or losing somebody would be a reward: a company with one more survivor must not meet another army (`tests/pace.test.ts`).
 * An empty place itself is never more than one step. Whoever loses one of the best eight is also a weaker company, and that can be a step or two on top of it.
 */
export const ahead = (id: string, units: Unit[], /** people the battle has places for */ slots = 8, gap = 0): number => {
  const pace = PACE[id];
  if (!pace) return 0;
  const [at, share = 1] = pace,
    // whoever has lost many people has a few very good ones left, and enough to worry about: where one of the best eight is gone, somebody counts who is just what the story expects
    n = Math.min(units.length, 8),
    of = Math.max(n, Math.min(8, slots)),
    over = n ? ((best(units, might) - at) * n) / of : 0;
  return Math.min(MOST_AHEAD, Math.max(0, Math.round((over / STEP) * share) - gap));
};
/** The stretch that is hardest for whoever goes straight through the story: below this, a side battle first is good advice (halfway between a company that has played everything and one that hasn't). */
export const HARD: Record<string, number> = { c5: 48, c6: 52, c7: 58, c8: 64, c9: 68 };
export const behind = (id: string, units: Unit[]): boolean => best(units, might) < (HARD[id] ?? 0);
/**
 * From chapter 16 on a company has more people than any battle has places for, and one empty place is no hardship yet: of so many places nobody can fill, this is how many count (`few` in `setup.ts`): all but one, and from five on all of them.
 * On paper that leaves nine battles of ten won. Letting off two of three or four leaves some that hardly anybody wins, and chapter 15 is hard enough as it is: there everybody counts. So they do where there are fewer than ten places, since one of eight is more than one of thirteen.
 */
export const missed = (id: string, gap: number, places: number): number =>
  (PACE[id]?.[0] ?? 0) >= PACE.c16![0] && places >= 10 && gap < 5 ? Math.max(0, gap - 1) : gap;
/** what so many steps are worth to a foe */
export const gains = (n: number) => ({ hp: 2 * n, skl: n, rest: Math.sign(n) * Math.ceil(Math.abs(n) / 2) });
/**
 * Most leaders with a notch (`TOUGHER` in `story/leaders.ts`, from chapter 13 on) have one more defense and resistance for each step on top of that, and never more than this (a fourth changed nothing any more on paper). (Daniel, 2026-12-30,
 * after the first of them: still down in one turn "with the right 2 people", "but my party is also at the peak strength of anyone that would play this game".) Both of them, or
 * magic would be the way around it; nothing for a company that is where the story expects it.
 */
const STERN = 3;
export const stern = (n = 0) => Math.min(STERN, Math.max(0, n));
/** from so many steps on some of them have a second notch: a step can be a single level, and one level should not decide it at the very beginning */
export const WELL = 2;
/** the same in words, what counts most first; nothing where they have no more than usual */
const better = (g: { hp: number; skl: number; rest: number }): string[] => [
  ...(g.hp > 0 ? [`${g.hp} more health`] : []),
  ...(g.skl > 0 ? [`${g.skl} more skill`] : []),
  ...(g.rest > 0 ? [`${g.rest} more strength, speed, defense and resistance`] : []),
];
/** what leaders have on top of what every foe has: so much defense and resistance, so many (`of`) of all their leaders, and whether it is a notch more as well */
export type Lead = { more: number; of: number; all: number; notch: boolean };
const NOBODY: Lead = { more: 0, of: 0, all: 0, notch: false };
/** the same in words */
const tougher = (lead: Lead): string =>
  [lead.more > 0 ? `${lead.more} more defense and resistance` : '', lead.notch ? (lead.more > 0 ? 'one more notch' : 'one more notch in the health bar') : '']
    .filter((q) => q)
    .join(' and ');
/** all of their leaders, or so many of them */
const whose = (lead: Lead, their: string): string => {
  const who = `${their} ${lead.all > 1 ? 'leaders' : 'leader'}`,
    text = lead.of < lead.all ? `${COUNT[lead.of] ?? lead.of} of ${who}` : who;
  return text[0]!.toUpperCase() + text.slice(1);
};
export const harder = (
  /** what they have more than usual of each, all in all (`outlook`) */ g: { hp: number; skl: number; rest: number },
  /** and so many more of them in all, or fewer */ more = 0,
  /** what their leaders have on top of it, and how many of how many leaders (`outlook`) */ lead = NOBODY,
): string => {
  const count = COUNT[Math.abs(more)] ?? Math.abs(more),
    [first, ...others] = better(g),
    tough = tougher(lead),
    has = `${whose(lead, first ? 'their' : "the foes'")} ${lead.of > 1 ? 'have' : 'has'} ${tough}`;
  if (!first && more <= 0 && !tough) return '';
  return `Your company is stronger than most who get this far, and word has gone around.${
    first ? ` The foes here have ${first} than usual${others.length > 1 ? `, ${others[0]}, and ${others[1]}` : others.length ? `, and ${others[0]}` : ''}.` : ''
  }${tough ? (first ? ` On top of that, ${has[0]!.toLowerCase()}${has.slice(1)}.` : ` ${has} than usual.`) : ''}${
    more > 0
      ? ` ${first ? 'And in' : 'In'} all there ${more > 1 ? `are ${count}` : 'is one'} more of them${first ? '' : ' than usual'}.`
      : more < 0
        ? ` But since there are few of you, ${count} fewer of them ${more < -1 ? 'come' : 'comes'} in all.`
        : ''
  }`;
};
/** the same in a few words, for one line: nothing where `harder` says nothing */
export const briefly = (g: { hp: number; skl: number; rest: number }, more = 0, lead = NOBODY): string => {
  const first = better(g)[0]?.replace('strength, speed, defense and resistance', 'strength and speed'),
    tough = tougher(lead);
  return !first && more <= 0 && !tough
    ? ''
    : [
        first ?? (tough ? `${lead.more > 0 ? `${lead.more} more defense` : 'one more notch'} for ${whose(lead, 'their').toLowerCase()}` : ''),
        more > 0 ? `${more} more of them` : '',
        more < 0 ? `${-more} fewer of them` : '',
      ]
        .filter((q) => q)
        .join(', ');
};
/** what a foe gets for each step: about what somebody of the company learns with a level. People of nobody's side and guests get the same, or a strong company could protect them worse than a weak one. */
export function harden(u: Unit, n = 0): Unit {
  if (!n || (u.side === 'player' && !u.guest) || u.iron) return u;
  return step(u, n);
}
function step(u: Unit, n: number): Unit {
  const g = gains(n);
  u.stats.hp += g.hp;
  u.stats.skl += g.skl;
  for (const s of ['pow', 'spd', 'def', 'res'] as const) u.stats[s] += g.rest;
  u.hp = u.stats.hp;
  return u;
}
/** somebody with a name whom the company may have to protect, and who may come along one day: they get the same, but only for this battle (`unlend`) */
export function lend(u: Unit, n = 0): Unit {
  if (!n || u.iron) return u;
  u.grown = n;
  return step(u, n);
}
/** they are one of the company now, and who they are */
export function unlend(u: Unit) {
  if (!u.grown) return;
  const hp = u.hp;
  step(u, -u.grown);
  u.hp = Math.min(hp, u.stats.hp);
  delete u.grown;
}
