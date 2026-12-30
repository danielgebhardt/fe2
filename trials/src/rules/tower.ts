/** The rules on the signs in the tower: what may be brought upstairs, and what works differently there. Everything that is brought is given back afterwards as it was. */
import type { Item } from './data.ts';
import { ITEMS } from './data.ts';
import type { Battle, Carried, Unit } from './types.ts';
import { canUse } from './battle.ts';

export type Rule = 'far' | 'bare' | 'turned' | 'one' | 'polite' | 'falls' | 'mirror' | 'once' | 'sure' | 'apart' | 'triple' | 'two';
/** `sign` = what is written at the door, `short` = the reminder at the top of the screen */
export const RULES: Record<Rule, { sign: string; short: string }> = {
  far: { sign: 'Only weapons that strike from two tiles away. Staves and bottles may come along, too.', short: 'Only weapons that strike from two tiles away' },
  bare: { sign: 'Nobody heals anybody. No staves, no bottles, and no weapon that heals does it up here.', short: 'No healing' },
  turned: {
    sign: 'The weapon triangle is turned around. Swords beat lances, lances beat axes, and axes beat swords. Magic, too.',
    short: 'The weapon triangle is turned around',
  },
  one: { sign: 'Everybody brings one weapon or one staff: the first one in their bag.', short: 'One weapon or staff each' },
  polite: { sign: 'Whoever is attacked does not strike back. That goes for everybody.', short: 'Nobody strikes back' },
  falls: {
    sign: 'The floor is very old. Part of it falls away before each of your turns. Blue corners show where. Whoever stands there gets a bruise and a ladder.',
    short: 'The floor falls away',
  },
  mirror: { sign: 'You fight yourselves. Everybody up there has put on your clothes and taken the same weapons.', short: 'You fight your own doubles' },
  sure: { sign: 'Nobody ever misses up here. Every blow lands, yours and theirs.', short: 'Every blow lands' },
  apart: {
    sign: 'Everybody fights for themselves. Whoever attacks or strikes back with a friend right beside them does only half the damage. That goes for both sides.',
    short: 'Beside a friend, blows do half the damage',
  },
  triple: { sign: 'The weapon triangle counts three times as much.', short: 'The weapon triangle counts triple' },
  two: { sign: 'They come two by two. As soon as two of them have fallen, the next two come up the stairs.', short: 'They come two by two' },
  once: { sign: 'Everybody may attack Sir Percival once. A second attack does nothing to him.', short: 'Each of you may attack Sir Percival once' },
};
const tool = (i: Item) => i.kind !== 'use' && i.kind !== 'key';
/** what somebody may take upstairs: things to fight with, bottles and what opens a lock. Crests and charms are safer downstairs. */
export function brings(rule: Rule, u: Unit): Carried[] {
  const can = u.items.filter((c) => {
    const i = ITEMS[c.id]!;
    return canUse(u, i) && (tool(i) || ['heal', 'cure', 'key', 'chest', 'door'].includes(i.use ?? ''));
  });
  if (rule === 'far')
    return can.filter((c) => {
      const i = ITEMS[c.id]!;
      return i.kind !== 'staff' ? !tool(i) || i.range![1] >= 2 : true;
    });
  if (rule === 'bare')
    return can.filter((c) => {
      const i = ITEMS[c.id]!;
      return tool(i) && i.kind !== 'staff';
    });
  if (rule === 'one') return can.filter((c) => tool(ITEMS[c.id]!)).slice(0, 1);
  return can;
}
/** has something to do up there besides standing about */
export const useful = (rule: Rule, u: Unit) => brings(rule, u).some((c) => tool(ITEMS[c.id]!));
/** leaves the rest downstairs, and writes down who brought what */
export function checkIn(b: Battle, rule: Rule) {
  b.rule = rule;
  b.aside = {};
  for (const u of b.units)
    if (u.side === 'player') {
      b.aside[u.id] = u.items.map((c) => ({ ...c }));
      u.items = brings(rule, u);
    }
}
