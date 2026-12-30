/** What is said before a hard battle to somebody who hasn't done anything on the side. */
import { ways, type Game } from '../game/save.ts';
import { canDrink, item } from '../rules/battle.ts';
import { behind } from '../rules/pace.ts';
import { BATTLES, type Def } from '../story/battles.ts';

/** for whoever goes straight through the story: what would make the next battle easier. Only in the stretch where it is hard without anything on the side, and only as long as there is something to be done about it. */
export function advice(g: Game, d: Def): string[] {
  if (g.co.even || g.done.includes(d.id) || !behind(d.id, g.co.units)) return [];
  const side = ways(g).find((p) => p.side && p.battle && !g.done.includes(p.battle) && !BATTLES[p.battle]!.guests),
    crest = [...g.co.convoy, ...g.co.units.flatMap((u) => u.items)].find((c) => item(c).use === 'promote');
  return [
    ...(side ? [`This is one of the hard ones, and your people could use some practice. ${BATTLES[side.battle!]!.name} is still open on the map.`] : []),
    ...(crest && g.co.units.some((u) => canDrink(u, item(crest)))
      ? [`You ${side ? 'also ' : ''}have a Knight's Crest that nobody has used. Whoever is promoted is stronger at once.`]
      : []),
  ];
}
