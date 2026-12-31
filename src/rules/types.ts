/** What a battle remembers: plain data, so that it can be written down and picked up again. */
import type { Kind, Stats } from './data.ts';
import type { Rule } from './tower.ts';
import type { Knack } from './knacks.ts';
export type Side = 'player' | 'enemy' | 'ally';
export type Carried = {
  id: string;
  uses: number;
  drop?: boolean;
  /** the guest who came with this very thing, and takes it home again */ of?: string;
};
export type Status = { kind: 'poison' | 'sleep' | 'silence' | 'ward' | 'torch'; turns: number };
export type Ai =
  | 'charge'
  | 'wait'
  | 'hold'
  | 'loot'
  | 'raze'
  | 'heal'
  | 'none'
  | 'escape'
  | /** goes to a place of its own (`to`) and never fights */ 'walk'
  | /** makes for a tile (`to`) and only fights what is in the way */ 'seek'
  | /** stands guard and sees `sight` tiles far; once anybody was seen, all of these come */ 'watch'
  | /** runs for its place (`to`), around everybody, and never fights */ 'flee'
  | /** comes on after those who walk by themselves, and stands still as long as somebody of the company is within `HALT` tiles */ 'halt'
  | /** has come to carry somebody off (`Def.prey`) */ 'grab';
export type Unit = {
  id: string;
  name: string;
  cls: string;
  level: number;
  exp: number;
  /** the level at which somebody left the first class: a promotion begins at level 1 again, but nothing they have learned is gone (`rank`) */ trained?: number;
  /** what the lead has learned at the last level of the first class: no crest helps her, so it waits for her (`stores`) */ stored?: number;
  stats: Stats;
  hp: number;
  grow?: Stats;
  items: Carried[];
  wexp: Partial<Record<Kind, number>>;
  side: Side;
  x: number;
  y: number;
  done: boolean;
  /** steps already used this turn, for riders who go on after acting */ spent: number;
  /** `busy`: has traded or shopped, may still act but not walk; `ride`: has acted, may only ride on */ past?: 'busy' | 'ride';
  carries?: string;
  carriedBy?: string;
  status?: Status[];
  ai?: Ai;
  /** sets out when somebody comes this near (one with `wait`; whoever is within reach is struck in any case) */ sight?: number;
  boss?: boolean;
  lead?: boolean;
  look?: string;
  face?: string;
  sworn?: boolean;
  wins?: number;
  fights?: number;
  mov?: number;
  bonus?: { stat: string; n: number }[];
  /** a personal rule (`rules/knacks.ts`) */ knack?: Knack;
  /** would rather not fight: looks away, or stands in the road with a lowered spear (`rules/unwilling.ts`) */ idle?: 'back' | 'spear';
  /** the story counts whether this one was struck down */ tender?: boolean;
  /** was called up by name and has to fight */ called?: boolean;
  /** stays where they are until this turn, and comes then */ stirs?: number;
  /** goes for whoever bleeds most */ nose?: boolean;
  /** which of two groups that can't tell who is who (`Def.smoke`) */ group?: number;
  /** has somebody beside them who shows them the way, and walks by themselves (goal `ferry`) */ roused?: boolean;
  /** has just been in the water, and does nothing in their next turn */ soaked?: boolean;
  /** where somebody who walks by themselves is going */ to?: [number, number];
  /** no weapon does anything to this one */ iron?: boolean;
  /** came back in the middle of this battle, or got up again */ back?: boolean;
  /** came along in a column that walks in its sleep */ march?: boolean;
  /** how many turns one of two sworn friends has been without the other: they grow stronger by it */ rage?: number;
  /** never takes the last point of health from anybody but the lead */ mild?: boolean;
  /** was paid at the start of this turn, and acts twice */ paid?: boolean;
  /** a lord who belongs to neither side until enough has been said to them */ lord?: Lord;
  /** only strikes at the lords */ hunts?: boolean;
  /** rides off once no more than this share of their health is left */ leaves?: number;
  /** answers with whatever weapon is better against the one who comes */ clever?: boolean;
  /** one of a household: obeys somebody who isn't worth it. Nobody of the company strikes back at them */ home?: boolean;
  /** one of the men who hold a gate and are replaced when they fall */ post?: boolean;
  /** won't be picked up and carried */ firm?: boolean;
  /** has come to find this one, and walks up to them; both leave as soon as they stand side by side */ seeks?: string;
  /** stands in the wrong line until this one of the company says their name; anybody else can do it if that one isn't there */ heeds?: string;
  /** somebody the story knows by name has grown by so many steps in this battle only, because the company is ahead of it (`rules/pace.ts`) */ grown?: number;
  /** is on the company's side in this battle only, and goes home by themselves afterwards */ guest?: boolean;
  /** stands still until somebody calls them: so many words are still needed */ held?: number;
  /** a leader's notches that are still to come (`rules/notches.ts`): `at` = the share of full health where the next blow stops, `does` = what they do then */ notches?: Notch[];
  /** has raised a guard: every blow does half until their next turn begins */ guarded?: boolean;
  /** how many turns somebody has stood in the snow on one tile, and which */ frost?: { n: number; x: number; y: number };
};
/** falls back; changes places with one of theirs; calls some of theirs to stand around them; raises a guard; jumps to a place of the battle's own and takes another weapon (`Def.leap`) */
export type Answer = 'back' | 'swap' | 'rally' | 'guard' | 'leap';
export type Notch = { at: number; does: Answer };
/** `ear`: the one of the company whose word counts twice; `heard`: who has spoken to them already (`*blow` = was struck by the other side) */
export type Lord = { ear: string; words: number; heard: string[] };
export type Goal =
  | { kind: 'rout' }
  /** the lead gets to this tile, and in some battles there are only so many turns for it */
  | { kind: 'seize'; x: number; y: number; turns?: number }
  | { kind: 'boss' }
  | { kind: 'hold'; turns: number }
  | { kind: 'escape'; x: number; y: number }
  /** everybody who still stands leaves by one of these tiles, one after the other; with a wall, the lead has to leave and the others only have to be south of it */
  | { kind: 'leave'; tiles: [number, number][]; wall?: number }
  /** this many of those who walk by themselves get where they are going, or no foe is left who could stop them */
  | { kind: 'bring'; need: number; tiles: [number, number][]; /** nobody counts as out before they are there, also when no foe is left */ arrive?: boolean }
  /** this many pens are opened before anybody hauls away what is in them */
  | { kind: 'free'; need: number }
  /** no foe may stand on this tile until these turns are over */
  | { kind: 'guard'; x: number; y: number; turns: number }
  /** the lead gets to this tile, reads what is there, and leaves by one of the others; or somebody is met there (`Def.finds`), and `who` it is has to get out */
  | { kind: 'fetch'; x: number; y: number; tiles: [number, number][]; who?: string }
  /** somebody has to be talked to before they are gone */
  | { kind: 'catch'; id: string }
  /** a paper of so many pages passes from foe to foe: whoever has it has to fall, once for every page, and nobody else. `first` holds it at the start */
  | { kind: 'paper'; first: string; pages: number }
  /** a bell on each of these tiles, to be silenced by anybody of the company in any order */
  | { kind: 'bells'; tiles: [number, number][] }
  /** the boats of `Def.boats` drift down the river; each is stopped at its tiller, and none may get away */
  | { kind: 'boats' }
  /** so many of these lords are won over by talking to them; then the lead speaks to all of them from this tile */
  | { kind: 'moot'; ids: string[]; need: number; x: number; y: number }
  /** those who run (`ai: 'flee'`) are stopped, all but so many; any of these tiles is a way out for them */
  | { kind: 'herd'; spare: number; tiles: [number, number][] }
  /** a winch with several handles: anybody at one when the company's turn ends turns it a little further, and a foe at one turns it back */
  | { kind: 'winch'; tiles: [number, number][]; need: number }
  /** this one is brought down before more than so many villages have burned */
  | { kind: 'save'; id: string; most: number }
  /** so many people find the one they have come for, those in `must` among them, before the turns are over */
  | { kind: 'meet'; need: number; must: string[]; turns: number }
  /** everybody who stands still is called back before the turns are over */
  | { kind: 'wake'; turns: number }
  /** all corners (`Def.corners`) are held at the same time, and then the lead pulls on this tile */
  | { kind: 'corners'; x: number; y: number }
  /** the two leads, each with a group of their own, can see each other over at most so many steps (`rules/trials.ts`) */
  | { kind: 'sight'; turns: number; far: number }
  /** nobody of theirs is left before the turns are over */
  | { kind: 'clear'; turns: number }
  /** the two leads stand side by side */
  | { kind: 'join'; turns: number }
  /** somebody isn't carried off before the turns are over; a bell makes it a turn shorter each time, `rings` times at most */
  | { kind: 'keep'; turns: number; rings: number }
  /** so many people get to solid ground; there are only so many places in the boats for those who fall in */
  | { kind: 'ferry'; need: number; boats: number };
/** `y`: the northern row of it; not there yet without one. `off`: it got away */
export type Boat = { y?: number; still?: boolean; off?: boolean };
export type Battle = {
  id: string;
  rows: string[];
  levels?: string[];
  turn: number;
  phase: Side;
  units: Unit[];
  gone: string[];
  gold: number;
  seed: number;
  goal: Goal;
  /** what has happened: villages seen, chests opened, talks had */ flags: Record<string, boolean>;
  over?: 'won' | 'lost';
  bonds: Record<string, number>;
  ranks: Record<string, number>;
  convoy: Carried[];
  /** how many people the company was short of when this battle began; there are fewer and weaker foes for it (`Def.crowd`) */ few?: number;
  /** how many steps better the foes are, because the company is ahead of the story (`rules/pace.ts`) */ ahead?: number;
  /** their leaders are tougher as well (`Foe.tougher`); a battle that began before there was such a thing goes on without it */ stern?: boolean;
  casual: boolean;
  /** the things of guests say whose they are (`Carried.of`); battles kept before 2026-12-28 don't */ marked?: boolean;
  turnsTotal?: number;
  found: string[];
  /** whom every foe is after this turn */ mark?: string;
  /** who holds the paper (goal `paper`), and from whom a page was taken already */ paper?: { by: string; got: string[] };
  /** the sign on this floor of the tower, and everything people brought there */ rule?: Rule;
  aside?: Record<string, Carried[]>;
  /** the turn on which the lead reached what the company came for: the water rises from then on */ read?: number;
  /** the boats on the river: the row their front is at now, and whether they are made fast */ boats?: Boat[];
  /** how far the winch has been turned */ wound?: number;
  /** who has been told to act twice when the others' turn comes (`Def.orders`) */ told?: string[];
  /** on which turn each of those was brought down who get up again (`Def.corners`) */ down?: Record<string, number>;
  /** where somebody who dives comes up next (`Def.dives`) */ dive?: [number, number];
  /** on which turn a burning stack was put out, by its tile */ out?: Record<string, number>;
  /** how often the bell was rung, and which of their groups come sooner for it: number of the wave > turn */ rung?: number;
  early?: Record<number, number>;
  /** the others are finished, and the player's next turn has yet to begin (their report may still be on the screen) */ dawn?: boolean;
  /** at the beginning of which turns nobody is called up (`Def.roll`) */ lifted?: number[];
  /** how many of the company may go down before the next one ends it, as it stood when the battle began (`rules/stools.ts`) */ stools?: number;
  /** how many of theirs each of the company has brought down in this battle, for the diary */ felled?: Record<string, number>;
  /** on which turn somebody used up their personal rule (`rules/knacks.ts`) */ used?: Record<string, number>;
  /** who has been put down (rule 8) and hasn't arrived yet: what comes of it is still to be told, also if the game was closed in between (`landed`) */ put?: string;
  /** notices of this turn that haven't been read to the end yet (`game/due.ts`) */ untold?: string[];
  /** what the others' turn brought, told in one go before the company's next one */ report?: News[];
};
/** a line of that report: somebody grew, or something broke or was won */
export type News = { who: string; text?: string; item?: string; level?: number; gains?: Partial<Record<keyof Stats, number>> };
