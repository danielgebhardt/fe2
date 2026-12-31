/** The country, its places and the order they open in (SPOILERS: names of what is to come). */
import { BATTLES } from './battles.ts';

export const LAND: string[] = [
  '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^f^^^^^^^^^^^f^^^^^^^^^^^^',
  '^^^f^^^fff^^^^ff^^^^ff^^^^f^^^^^^^',
  '^^fff^^f.ff^^f..f^^f..f^^ff..^^^^^',
  '^^f..f^...ff....f^^f...^^f...f^^^^',
  '^f..........t.t....f..ff^^f...f^^^',
  '^^f........t.H.t..........f..f^^^^',
  '^^^f..ff....t:t.....ff.......f^^^^',
  '^f...ffff....:...::::::::...ff^^^^',
  'ff....f......::::....f..::...f^^^^',
  'f...ff.....:::......ff...::..ff^^^',
  '...ff....:::..f...........:..ccc^^',
  'h.....::::....ff...h......:::cCcf^',
  'hh..:::....f....hhh....f....::H..f',
  '.h.H:....fff.s..hh....fff.s..::..s',
  '..s:s...ss.ss~s....sss..ss~ss.:ss~',
  '~~~:~~~s~~s~~~~s.ss~~~ss~~~~~s|~~~',
  '~~~|~~~~~~~~~~~~s~~~~~~~~~~~~~|~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~s.s~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~s.T.s~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~sHs~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~|~~~~~~~~~~~~~~~~~~~~|~~~~~~~~~',
  's~s|ss~~~~sss~~~~ss~~~~s|s~~~sss~~',
  '.ssH.ss~ss..sss~s.ss~ss.Hss~ss..ss',
  '....:......ff...........::.....f..',
  '.ff.:...hh..f...kk..::::::..ff....',
  '.f..::...h......kk.::...f.:..f..h.',
  '.....:::::::H:::::::......::....hh',
  '..k......:..........ff.....:..T...',
  '.kk..ff..:...ff..v...f..hh.::::...',
  '......f..::...f...::::...h....:.ff',
  '.hh.......:::::::::..:..........f.',
  '..h..f......f........::H...ff.....',
  '.f..ff...k..ff...h.....:...f...f..',
  'fff....ff...f...ff..ff....fff..fff',
];
export type Place = {
  id: string;
  name: string;
  at: [number, number];
  battle?: string;
  /** which of the companies this battle belongs to */ troop?: string;
  /** which country it lies in: only the company that is there can go there */ land?: string;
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
  /** promoted by the story afterwards, without a crest */ raises?: string[];
  /** whose story it is: nobody else can go there without them */ who?: string;
  /** one of these has to be there */ any?: string[];
  /** a tower: small battles one above the other, which can be fought again */ floors?: string[];
  /** from this floor on the doors stay shut until these battles are won */ higher?: { floor: string; needs: string[] }[];
  /** while this battle is the story's next one, there is nowhere else to go */ now?: boolean;
  /** a side battle that hasn't been fought by the time this one is won is over for good */ closes?: boolean;
  /** another battle at a place that has had one: once it can be fought, the older entry isn't shown any more, but its shop stays */ over?: string;
};
/** what every shop near the border has */
const PLAIN = ['ironsword', 'ironlance', 'ironaxe', 'ironbow', 'vulnerary'];
export const PLACES: Place[] = [
  {
    id: 'halfway',
    name: 'Halfway',
    at: [16, 22],
    battle: 'b0',
    troop: 'arlo',
    land: 'sea',
    needs: [],
    text: 'The island between the two countries, with the lighthouse. Nobody lives there but the Peacemaker and those who work for her.',
  },
  {
    id: 'kraghall',
    name: 'Krag Hall',
    at: [30, 13],
    battle: 'b1',
    troop: 'arlo',
    land: 'north',
    needs: ['b0'],
    joins: ['siv'],
    now: true,
    text: 'The house of the Lawspeaker of Vardal. Arlo has lived here since he was six.',
    after: 'The house of the Lawspeaker of Vardal. Arlo has no business there now.',
  },
  {
    id: 'sildvik',
    name: 'Sildvik',
    at: [3, 14],
    battle: 'b2',
    troop: 'arlo',
    land: 'north',
    needs: ['b1'],
    joins: ['tilda', 'egil'],
    goods: [...PLAIN, 'slimsword', 'javelin', 'handaxe', 'heal'],
    text: 'A fishing village on the west coast of Vardal, where boats go out to Halfway.',
    after: 'A fishing village on the west coast of Vardal. Everybody here says that they love herring.',
  },
  {
    id: 'crossing',
    name: 'The southern ice',
    at: [24, 26],
    battle: 'b3',
    troop: 'ragna',
    land: 'sea',
    needs: ['b2'],
    text: 'The ice between Halfway and the coast of Estmark, on the morning on which everything began.',
  },
  {
    id: 'larkmoor',
    name: 'Larkmoor',
    at: [23, 37],
    battle: 'b4',
    troop: 'ragna',
    land: 'south',
    needs: ['b3'],
    joins: ['zeb'],
    then: ['fern', 'octavia'],
    goods: [...PLAIN, 'slimsword', 'slimlance', 'javelin', 'handaxe', 'heal'],
    text: 'The farm of the Hales, in the middle of Estmark, ten days from the ice. Ragna has lived here since she was six.',
    after: 'The village around the farm of the Hales. The people here look at their shoes when they see you, and sell you what you need.',
  },
];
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
/** what the country looks like by now: from the first thaw to the next winter */
export const season = (done: string[]) => SEASONS.filter(([id]) => done.includes(id)).at(-1)?.[1] ?? BEGINS.season;
/** The world map as it is by now: in the cold months there is ice on the sea, and all of it is gone in summer. (Nothing on it can be walked on: the roads go by the letters of `LAND`.) */
export function landNow(done: string[]): { rows: string[]; ground: string } {
  const now = season(done),
    share = BEGINS.ice?.[now];
  if (!share) return { rows: LAND, ground: now };
  // (pieces of a few tiles each, always the same ones)
  const wave = (x: number, y: number) => (Math.sin(x * 1.31 + y * 0.57) + Math.sin(y * 1.73 - x * 0.41 + 2) + Math.sin((x + y) * 0.93 + 4)) / 3,
    sea = LAND.flatMap((r, y) => [...r].flatMap((c, x) => (c === '~' ? [wave(x, y)] : []))).sort((p, q) => q - p),
    from = sea[Math.min(sea.length - 1, Math.floor(sea.length * share))]!;
  return { rows: LAND.map((r, y) => [...r].map((c, x) => (c === '~' && wave(x, y) > from ? '*' : c)).join('')), ground: `${now}sea` };
}
/** and before the first of these */
export const BEGINS: {
  season: string;
  /** what stands over the map if there is only one company */ name: string;
  /** a pass on the world map that can be walked through */ pass?: [number, number];
  /** after this battle a word about how much harder it gets */ steep?: string;
  /** how much of the sea lies under ice, by season */ ice?: Partial<Record<string, number>>;
} = {
  ice: { snow: 0.92, thaw: 0.42 },
  season: 'snow',
  name: 'Vardal and Estmark',
};
/** from which battle on it is another season, in order */
export const SEASONS: [battle: string, season: 'green' | 'autumn' | 'snow' | 'thaw'][] = [['b1', 'thaw']];
/** the story's next battle can't wait: until it is over nobody goes anywhere, and friends have no time to talk */
export const pressing = (done: string[]) => !!nextOf(done)?.now;
/** the battle that ends the story */
export const last = () => PLACES.filter((p) => p.battle && !p.side).at(-1)?.battle;
/** how a new game begins: who is there, where, and with which battle */
export const FIRST: { units: string[]; at: string; battle: string; troop?: string } = { units: ['arlo', 'bodil'], at: 'kraghall', battle: 'b0', troop: 'arlo' };
/**
 * The companies the story is played with, by whoever leads them. Each has its own people, gold, wagon and evenings; the player goes over from one to the other on the map.
 * `lands`: which country they are in, the last entry whose battle is won counts.
 */
export type Troop = { units: string[]; at: string; gold: number; lands: [after: string, land: string][] };
export const TROOPS: Record<string, Troop> = {
  arlo: { units: ['arlo', 'bodil'], at: 'kraghall', gold: 0, lands: [['', 'north']] },
  ragna: { units: ['ragna', 'morris', 'kestrel'], at: 'crossing', gold: 0, lands: [['', 'south']] },
};
/** the country a company is in by now */
export const landOf = (troop: string, done: string[]): string | undefined => TROOPS[troop]?.lands.filter(([id]) => !id || done.includes(id)).at(-1)?.[1];
/** The story isn't finished yet: what is said once everything that is there has been won. Nothing = it ends, and the last pages come. */
export const TO_COME: { text?: string } = {
  text: 'This is as far as the story goes for now. The next chapters are being built, and your game goes on with them as soon as they are there.',
};
/** the story has been told to its end, and there are last pages to look at */
export const finished = (done: string[]): boolean => !TO_COME.text && done.includes(last()!);
/** the story's next battle, if there is one */
export const nextOf = (done: string[]) => PLACES.find((p) => p.battle && !p.side && !done.includes(p.battle) && open(p, done));
/** everything there is to play, in the order somebody plays it who leaves nothing out */
export const WHOLE: string[] = ['b0', 'b1', 'b2', 'b3', 'b4'];
/** who comes to the company in which battle */
export const COMES: Record<string, string[]> = {
  b0: ['arlo', 'bodil'],
  b1: ['siv'],
  b2: ['tilda', 'egil'],
  b3: ['ragna', 'morris', 'kestrel'],
  b4: ['zeb', 'fern', 'octavia'],
};
