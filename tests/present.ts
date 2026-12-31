/** Who is there for certain in the scenes between battles, for everything that looks for lines nobody could say. */
import { BATTLES } from '../src/story/battles.ts';
import { byBattle } from '../src/story/route.ts';

/** a place that is only open while somebody is with the company: they are there in the scene before its battle */
export const theirs = (id: string): string[] =>
  Object.values(BATTLES)
    .filter((d) => d.before === id)
    .flatMap((d) => byBattle(d.id)?.who ?? []);
/** somebody who comes along after a battle that is about them can't have fallen in anything that has to be won before it */
export const NOT_YET = new Map<string, string[]>();
for (const d of Object.values(BATTLES))
  for (const id of d.then?.filter((q) => d.absent?.includes(q)) ?? []) {
    const p = byBattle(d.id)!,
      way = [
        ...p.needs,
        ...(p.floors ? p.floors.slice(0, p.floors.indexOf(d.id) + 1) : [d.id]),
        ...(p.higher ?? []).filter((h) => p.floors!.indexOf(d.id) >= p.floors!.indexOf(h.floor)).flatMap((h) => h.needs),
      ];
    for (const q of way)
      for (const s of [BATTLES[q]?.before, ...(q === d.id ? [] : [BATTLES[q]?.after])]) if (s) NOT_YET.set(s, [...(NOT_YET.get(s) ?? []), id]);
  }
