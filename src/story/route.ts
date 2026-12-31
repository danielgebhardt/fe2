/** The country, its places and the order they open in (SPOILERS: names of what is to come). */
import { BATTLES } from './battles.ts';

export const LAND: string[] = [];
export type Place = {
  id: string;
  name: string;
  at: [number, number];
  battle?: string;
  /** opens once these are won */ needs: string[];
  side?: boolean;
  /** sold here once the place is safe */ goods?: string[];
  /** and the one thing nobody else has, sold once */ special?: string;
  /** other things there is only one of here: something to save up for */ rare?: string[];
  text: string;
  /** what is said about it once it is won */ after?: string;
  /** come along from here on */ joins?: string[];
  /** come along afterwards, if they aren't there already */ then?: string[];
  /** comes along afterwards if in one of these battles no more than `most` were struck down whom the story counts */ trusts?: {
    who: string;
    most: number;
    of: string[];
  };
  /** no longer along afterwards */ leaves?: string[];
  /** go their own way for a while afterwards, with everything they have, until a battle brings them back (`returns`); `or` as well if nobody of `first` is left */ parts?: {
    who: string[];
    first: string[];
    or: string;
  };
  /** made a banneret in earnest afterwards, without a crest */ raises?: string;
  /** whose story it is: nobody else can go there without them */ who?: string;
  /** one of these has to be there */ any?: string[];
  /** a tower: small battles one above the other, which can be fought again */ floors?: string[];
  /** from this floor on the doors stay shut until these battles are won */ higher?: { floor: string; needs: string[] }[];
  /** while this battle is the story's next one, there is nowhere else to go */ now?: boolean;
  /** a side battle that hasn't been fought by the time this one is won is over for good */ closes?: boolean;
  /** another battle at a place that has had one: once it can be fought, the older entry isn't shown any more, but its shop stays */ over?: string;
};
export const PLACES: Place[] = [];
export const place = (id: string) => PLACES.find((p) => p.id === id)!;
export const byBattle = (id: string) => PLACES.find((p) => p.battle === id || p.floors?.includes(id))!;
/** who comes along once a battle is won, whatever happened in it */
export const promised = (id: string): string[] => [...(byBattle(id)?.then ?? []), ...(BATTLES[id]!.then ?? [])];
export const open = (p: Place, done: string[], /** fallen for good, or gone their own way for now */ missing: string[] = []) =>
  p.needs.every((n) => done.includes(n)) &&
  !(p.side && p.battle && !done.includes(p.battle) && PLACES.some((q) => q.closes && done.includes(q.battle!))) &&
  !((p.who ? missing.includes(p.who) : p.any?.every((id) => missing.includes(id))) && !done.includes(p.battle!));
/** what can be bought here, also when something else is going on at the same place */
export const shopOf = (p: Place): Place | undefined => (p.goods ? p : p.over ? shopOf(place(p.over)) : undefined);
/** what a shop has only one of, and what is written down once it is sold */
export const ones = (p: Place): [item: string, mark: string][] => [
  ...(p.special ? [[p.special, `sold:${p.id}`] as [string, string]] : []),
  ...(p.rare ?? []).map((i): [string, string] => [i, `sold:${p.id}:${i}`]),
];
/** the entry that stands for a place now */
export const latest = (p: Place, done: string[], missing: string[] = []): Place => {
  const q = PLACES.find((o) => o.over === p.id && open(o, done, missing));
  return q ? latest(q, done, missing) : p;
};
/** what the country looks like by now: the story begins in summer, and the last of it is told in the snow */
export const season = (done: string[]) => SEASONS.filter(([id]) => done.includes(id)).at(-1)?.[1] ?? 'green';
/** from which battle on it is another season, in order */
export const SEASONS: [battle: string, season: 'green' | 'autumn' | 'snow'][] = [];
/** the story's next battle can't wait: until it is over nobody goes anywhere, and friends have no time to talk */
export const pressing = (done: string[]) => !!nextOf(done)?.now;
/** the battle that ends the story */
export const last = () => PLACES.filter((p) => p.battle && !p.side).at(-1)?.battle;
/** how a new game begins: who is there, where, and with which battle */
export const FIRST = { units: [] as string[], at: '', battle: '' };
/** the story's next battle, if there is one */
export const nextOf = (done: string[]) => PLACES.find((p) => p.battle && !p.side && !done.includes(p.battle) && open(p, done));
/** everything there is to play, in the order somebody plays it who leaves nothing out */
export const WHOLE: string[] = [];
/** who comes to the company in which battle */
export const COMES: Record<string, string[]> = {};
