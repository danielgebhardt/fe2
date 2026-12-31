/**
 * What the company is told at the beginning of its turn, in order: rules that are new (`LESSONS`) and notices (`NOTICES`). Worked out from the battle, so
 * whoever closes the game in the middle of it is told the rest when it opens again: a lesson counts as read once it has been closed (`teach`), and a notice
 * stands in `Battle.untold` until then.
 */
import { BATTLES } from '../story/battles.ts';
import * as R from '../rules/battle.ts';
import { marked } from '../rules/ground.ts';
import { aided, stowed } from '../rules/setup.ts';
import { isTrial } from '../rules/trials.ts';
import { FIRST } from '../story/route.ts';
import { gloomed } from '../rules/dark.ts';
import { payday } from '../rules/feats.ts';
import type { Battle } from '../rules/types.ts';

/** notices: of the first turn, but for `bare`, which is said once, in the turn in which it is so */
export const NOTICES: Record<string, (b: Battle) => string[]> = {
  aid: (b) => [aided(BATTLES[b.id]!, b) ?? []].flat(),
  gave: stowed,
  bare: (b) =>
    R.bare(b)
      ? [
          `Nobody here has a weapon left to fight with. If you can’t win without one, the menu can take you ${
            b.id === FIRST.battle || isTrial(b)
              ? 'back to the first turn of this battle'
              : 'back to the map, where you can bring other weapons and begin this battle anew'
          }.`,
        ]
      : [],
};
/** the text of one of them, by its name and number (`gave:1`) */
export const noticed = (b: Battle, id: string): string | undefined => {
  const [k, i] = id.split(':') as [string, string?];
  return NOTICES[k]?.(b)[Number(i ?? 0)];
};
/** those that have something to say in this battle, each text by itself */
export const notices = (b: Battle): string[] | undefined => {
  const l = Object.keys(NOTICES)
    .filter((k) => (k === 'bare' ? !b.flags.bare : b.turn === 1))
    .flatMap((k) => NOTICES[k]!(b).map((_, i) => `${k}:${i}`));
  return l.length ? l : undefined;
};
const GOALS = ['meet', 'wake', 'corners', 'paper', 'leave', 'bells', 'boats', 'moot', 'winch', 'herd', 'save', 'sight', 'join', 'keep', 'ferry', 'clear'];
export function due(b: Battle): string[] {
  const d = BATTLES[b.id]!,
    out: string[] = [],
    say = (when: unknown, ...ids: string[]) => {
      if (when) out.push(...ids);
    },
    first = b.turn === 1,
    ours = b.units.filter((u) => u.side === 'player');
  if (first) {
    say(d.names && b.mark, 'names');
    say(b.goal.kind === 'bring', d.burns ? 'crates' : 'bring');
    say(GOALS.includes(b.goal.kind), b.goal.kind);
    say(d.cold, 'cold');
    say(d.snuffs, 'snuffs');
    say(d.shield, 'shield');
    say(R.views(b).size, 'views');
    say(d.column, 'column');
  }
  say(d.scent && marked(b), 'scent');
  if (first) {
    say(d.dark, d.dark?.fog ? 'fog' : 'dark');
    say(gloomed(b), 'gloom');
    say(true, ...(b.untold ?? []).filter((k) => !k.startsWith('bare') && noticed(b, k)));
    say(d.life && R.byId(b, d.life)?.firm, 'life');
    say(d.house, d.house?.lesson ?? 'house');
    say(d.logs, 'logs');
    say(d.dives, 'dives');
  }
  say(true, ...(b.untold ?? []).filter((k) => k.startsWith('bare') && noticed(b, k)));
  if (b.told?.length) say(true, 'orders');
  else say(payday(b).size, 'pays');
  say(first && b.units.some((u) => u.clever && u.side === 'enemy'), 'clever');
  say(
    b.units.some((u) => u.notches && u.hp > 0),
    'notch',
  );
  say(b.turn === 2 && d.works && !d.works.only, d.split === undefined ? 'levers' : 'gates');
  say(
    ours.some((u) => R.cls(u).plays),
    'pipe',
  );
  say(
    ours.some((u) => u.stored),
    'stored',
  );
  say(b.read !== undefined, 'rising');
  say(first && d.flow, d.flow?.kind ?? '');
  const hunter = d.hunter ? R.byId(b, d.hunter) : undefined;
  say(hunter, hunter?.ai === 'halt' ? 'halt' : 'hunter');
  say(b.turn === 2, 'danger');
  say(b.turn === 3, 'ground');
  return out;
}
