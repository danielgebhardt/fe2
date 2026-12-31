/** Every battle (SPOILERS): the ground, who stands where, and what is hidden there. Maps are pictures in letters (`TERRAIN` in rules/data.ts). */
import type { Column } from '../rules/column.ts';
import type { Goal } from '../rules/types.ts';
import type { Ai, Answer, Battle, Unit } from '../rules/types.ts';
import { CLASSES } from '../rules/data.ts';
import type { Flow, Works } from '../rules/ground.ts';
import type { Rule } from '../rules/tower.ts';
import type { Knack } from '../rules/knacks.ts';
import type { Roll } from '../rules/unwilling.ts';
import { paceOf, type Boats } from '../rules/feats.ts';
import type { Corner } from '../rules/corners.ts';
import { COUNT } from '../rules/words.ts';
import { askedFor } from '../rules/names.ts';
import { CAST } from './cast.ts';
import { PART_ONE } from './battles1.ts';

/** a foe: class, level, what it carries (`!` in front = falls to whoever beats it) */
export type Foe = {
  cls: string;
  lv: number;
  items: string[];
  ai?: Ai;
  sight?: number;
  name?: string;
  id?: string;
  boss?: boolean;
  face?: string;
  look?: string;
  plus?: Partial<Record<'hp' | 'pow' | 'skl' | 'spd' | 'lck' | 'def' | 'res' | 'con', number>>;
  side?: 'ally' | 'enemy';
  sworn?: boolean;
  hero?: string;
  /** where it is going, for those who walk or make for a tile */ to?: [number, number];
  iron?: boolean;
  mild?: boolean;
  mov?: number;
  /** a lord of the moot: whose word counts twice with them */ ear?: string;
  hunts?: boolean;
  leaves?: number;
  clever?: boolean;
  /** where the health bar of a leader has a notch (a share of full health, the higher one first), and what happens there (`rules/notches.ts`) */ notches?: [
    at: number,
    does: Answer,
  ][];
  /** a leader who has more than other foes against a company that is ahead: defense, resistance, and these notches in place of the others if there are any (`TOUGHER`) */ tougher?: [
    at: number,
    does: Answer,
  ][];
  home?: boolean;
  firm?: boolean;
  /** the id of the one this person has come for */ seeks?: string;
  /** the one of the company who knows this person's name */ heeds?: string;
  idle?: Unit['idle'];
  tender?: boolean;
  stirs?: number;
  nose?: boolean;
  knack?: Knack;
};
/** somebody out of a tale: their look and face stand under their id with everybody else's */
export type Guest = {
  name: string;
  cls: string;
  lv: number;
  items: string[];
  /** somebody without a face of their own */ face?: string;
  lead?: boolean;
  look?: string;
  /** which of two groups */ group?: number;
  /** their personal rule (`rules/knacks.ts`) */ knack?: Knack;
  plus?: Foe['plus'];
};
export type Wave = {
  turn: number;
  /** comes once somebody who walks by themselves has got as far as this row, whatever turn it is */ past?: { id: string; y: number };
  /** counted from the turn on which the lead has read what she came for */ read?: boolean;
  /** comes as soon as nobody of theirs is left, one of these waves after the other, whatever turn it is */ next?: boolean;
  who: [foe: string, x: number, y: number][];
  /** and these too, as long as the company isn't short of people (`few`) */ crowd?: [foe: string, x: number, y: number][];
  /** and of these as many as the foes are steps better, for a company that is ahead of the story (like `Def.keen`) */ keen?: [
    foe: string,
    x: number,
    y: number,
  ][];
  note?: string;
  scene?: string;
  side?: 'enemy' | 'player';
};
export type Gift = {
  text: string[];
  /** who says it, where the words tell: f or m, and 0 (a child) to 3 (old) */ as?: string;
  item?: string;
  gold?: number;
  join?: string;
  scene?: string;
};
export type Def = {
  id: string;
  name: string;
  no: string;
  place: string;
  rows: string[];
  levels?: string[];
  marks: string[];
  foes: Record<string, Foe>;
  goal: Goal;
  goalText: string;
  /** the goal once the lead has read what she came for */ thenText?: string;
  /** `{steps:id}` = how many tiles this one goes in a turn, `{drift}` = how far the river takes a boat, both as a word; `{must}` = who has to be among those who find each other (`howOf`) */ how?: string;
  /** heroes with a place of their own; the rest are picked before the battle and stand on `+` */
  start: Record<string, string>;
  slots?: number;
  /** the first of these who is with the company was hurt in the scene before and stays out of this battle */ absent?: string[];
  /** a river runs along this row: whoever is placed above it is on one bank, below it on the other */ split?: number;
  /** those who went their own way before come back in this battle, by a wave of the player's */ returns?: boolean;
  /** two who have never fought alone: once one of them has fallen, the other gets stronger every turn */ twins?: [string, string];
  /** what somebody finds in their bag at the start, if there is room */ gives?: [who: string, item: string][];
  waves?: Wave[];
  /** the foes don't know where this one is before that turn; those who are sent to them (`ai: 'seek'`) do */ hidden?: { id: string; until: number };
  /** people of nobody's who step in beside a company that has lost most of its own: one of them for every second place it can't fill, or with `from` the first of them once it is short of so many people, the second once it is short of so many, and so on. The note says so when the battle begins. */ aid?: {
    who: [foe: string, x: number, y: number][];
    from?: number[];
    /** for one of them, and for several */ note: [string, string];
  };
  /** and more again, who only come for a company that is ahead of the story: one for every step the foes are better by (`ahead` in `rules/pace.ts`) */ keen?: [
    foe: string,
    x: number,
    y: number,
  ][];
  /** more foes, beside those in `marks`: they are there for a company that can fill its places. For whoever has lost too many people some of them stay away, and all the others are weaker (`few` in `rules/setup.ts`) */ crowd?: [
    foe: string,
    x: number,
    y: number,
  ][];
  houses?: Record<string, Gift>;
  villages?: Record<string, Gift>;
  chests?: Record<string, string>;
  shops?: Record<string, string[]>;
  talks?: { a: string; b: string; scene: string; join?: boolean }[];
  quotes?: Record<
    string,
    {
      fight?: string;
      dies?: string;
      /** instead of that: they are only hurt, leave the field, and may be met again */ hurts?: string;
      /** when they have had enough and ride off */ leaves?: string;
    }
  >;
  mood: string;
  ground?: string;
  song: string;
  foeSong?: string;
  before?: string;
  /** come along once it is won, if they aren't there already */ then?: string[];
  after?: string;
  opening?: string;
  gold?: number;
  friendly?: boolean;
  side?: boolean;
  seed?: number;
  inside?: boolean;
  events?: { turn: number; scene: string }[];
  /** a floor of the tower: what its sign says */ rule?: Rule;
  /** ground that changes from turn to turn */ flow?: Flow;
  /** levers, and water that rises */ works?: Works;
  /** nobody sees farther than this: foes in the dark are neither shown nor can they be aimed at. `fog`: it is mist and not night */ dark?: {
    sight: number;
    fog?: boolean;
  };
  /** people who march through the battle in their sleep */ column?: Column;
  /** at the start of the foes' turn this one strikes everybody near who stands in the dark */ gloom?: { by: string; range: number; hurt: number };
  /** the scene when the lead reads what the company came for */ reads?: string;
  /** what is said when it was lost some other way than by Tamsin's fall */ lose?: string;
  lostText?: string;
  /** and when nobody was left who could have won it (`spent`) */ spentText?: string;
  /** what the company finds afterwards, whatever happened */ prize?: {
    item: string;
    /** its other half */ also?: string;
    text: string;
  };
  /** a thank-you if nothing at all was lost */ extra?: { text: string; item?: string; gold?: number };
  /** `by` reads out a name each turn, and every foe goes for that person; `first` on the first turn */ names?: { by: string; first?: string };
  /** dogs: while this one stands, every foe goes for whoever of the company has lost most of their health, once it is a quarter or more */ scent?: string;
  /** who comes when a bell of the goal is rung (`every` so many turns, from `first` on), by its tile: one group after the other, as long as it isn't silent */ bells?: {
    first: number;
    every: number;
    calls: Record<string, [foe: string, x: number, y: number][][]>;
  };
  /** boats that drift down the river, `pace` tiles a turn; see `rules/feats.ts` */ boats?: Boats;
  /** as long as this one has a purse, everybody of theirs this near acts twice */ pays?: { by: string; range: number };
  /** as long as this one stands, men are sent to these places again and again: those that have fallen, every so many turns, and no more than `most` in all, the first ones included */ post?: {
    by: string;
    who: [foe: string, x: number, y: number][];
    first: number;
    every: number;
    most: number;
    note: string;
    /** the same when only one of them comes */ one: string;
  };
  /** people of a house who fight for the wrong side: these of the company can send them home, and no more than `most` may be struck down */ house?: {
    by: string[];
    most: number;
    /** what they say as they go, by their names, one after the other; `{lord}` = my lord or my lady, whoever sends them */ says: Record<string, string[]>;
    /** the question before one of them is struck, with `{name}` */ ask: string;
    /** what the button says, and which lesson goes with it, if it isn't about a house */ word?: string;
    lesson?: string;
    /** what they are called when they are counted, instead of "the household" */ of?: string;
  };
  /** the scenes of a lord at a moot: the first good word of anybody, that of the one they listen to most, a blow by the other side, and their mind made up */ lords?: Record<
    string,
    { first: string; ear: string; stung: string; won: string }
  >;
  /** the size of the map, a digit where the floor falls away at the start of that turn */ falls?: string[];
  /** the battle is lost if this one falls, and those who `hunts` go for them */ life?: string;
  /** the allies who stand there and have a place to go to (`to`) turn and walk from this turn on */ breaks?: { turn: number; note: string };
  /** as long as this one stands, so many of the others are told at the start of the company's turn to act twice in the next one */ orders?: {
    by: string;
    n: number;
  };
  /** the story counts how many with this name are struck down, and who can wake them */ spare?: { name: string; most: number };
  /** nobody of the company is in this battle, but people somebody tells about: nothing they do comes home */ guests?: Record<string, Guest>;
  /** piles that somebody beside them can let go: they roll as far as the ground is free and strike everybody on their way */ logs?: {
    hurt: number;
    dir: [number, number];
  };
  /** somebody who is at another of these places at the start of each of the company's turns, and one knows where next */ dives?: {
    id: string;
    spots: [number, number][];
  };
  /** somebody of another story who comes along in this battle only: led by the player, never one of the company. Those in `start` are there from the beginning, `finds` is met where the lead goes to */ along?: Record<
    string,
    Guest
  >;
  finds?: { id: string; at: [number, number]; /** what the button says */ word: string };
  /** as long as this one stands, a lamp near the company goes out at the start of each of the others' turns */ snuffs?: string;
  /** beside this one everybody else of theirs is only half as easy to hurt */ shield?: { by: string; range: number };
  /** the one a leader who `hunts` has come for, and nobody else */ quarry?: string;
  /** the floor doesn't fall away (`falls`), it catches fire */ burns?: boolean;
  /** everybody of the company stands still from the beginning but the ones in `but`, and the first of `or` who is there, whose scene tells at the beginning how they got free; `last` hears nothing until all the others have been called */ held?: {
    but: string[];
    or: [who: string, scene: string][];
    last: string;
  };
  /** whoever stands on one tile in the snow for longer than `from` turns loses health, more with every turn, unless a fire is near */ cold?: {
    from: number;
    hurt: number;
  };
  /** four corners, each with somebody who gets up again and a word that is a danger around it (`rules/corners.ts`) */ corners?: Corner[];
  /** everybody else of the company comes on this turn */ rest?: { turn: number; at: [number, number][]; note: string };
  /** one foe that comes on and can't be stopped: the tiles it reaches next turn always show */ hunter?: string;
  // ---- the test battles (`rules/trials.ts`)
  /** burning stacks (`U`, dead ones `R`) lay smoke over everything within two tiles, and the company is in two groups */ smoke?: boolean;
  /** plates (`1` to `4` on the map) and the gate (`G`) each of them holds open while one of the company stands on it */ plates?: Record<
    string,
    [number, number]
  >;
  /** tried and put away: not on the page any more, kept for its rules and their tests */ shelved?: boolean;
  /** the size of the map, where the ground is under water from the start of that turn on (`1` to `9`, then `a` for turn 10, `b` for 11 …) */ sinks?: string[];
  /** everybody of the company has a rope */ ropes?: boolean;
  /** the one they want to carry off, where to, and where the bell stands */ prey?: { id: string; to: [number, number][]; bell: [number, number] };
  /** nobody is lost for good here: whoever is struck down sits it out. The battle is lost once more than a third are out, unless nobody counts (`free`) */ blunt?:
    boolean | 'free';
  /** from which turn on there is light in a window: turn, and the tile */ lamps?: [number, number, number][];
  /** names are read, one a turn, and whoever hears theirs has to fight; `closes` = the last turn */ roll?: Roll;
  /** nobody of theirs strikes this one, or strikes back at them */ untouched?: string;
  /** where a leader jumps to at the notch (the first free one of these), and what they take in their hand there */ leap?: {
    to: [number, number][];
    item: string;
  };
  /** somebody of theirs who comes over at the start of this turn, if nobody has talked to them before */ turns?: { id: string; turn: number; scene: string };
  /** what the player is asked when it is over */ ask?: string[];
};
/** every battle by its name; `enroll` puts them in */
export const BATTLES: Record<string, Def> = {};
type Notched = Record<string, Record<string, [number, Answer][]>>;
/** writes battles into the book. What their leaders do at a notch stands in lists of its own (`leaders.ts`). */
export function enroll(list: Def[], leaders: Notched = {}, tougher: Notched = {}) {
  for (const d of list) BATTLES[d.id] = d;
  for (const [id, who] of Object.entries(leaders))
    for (const f of Object.values(BATTLES[id]?.foes ?? {}))
      if (f.id && who[f.id]?.length) {
        f.notches = who[f.id];
        f.tougher = tougher[id]?.[f.id];
      }
}

/** how a battle works, with numbers as they are in this very battle: one that was kept by an older version may have others */
export const howOf = (
  d: Def,
  b?: Pick<Battle, 'id' | 'few'> & { units?: Unit[]; /** who has fallen for good, before there is a battle */ lost?: string[] },
): string =>
  (d.how ?? '')
    .replace(/\{steps:(\w+)\}/g, (_, id: string) => {
      const u = b?.units?.find((q) => q.id === id) ?? Object.values(d.foes).find((f) => f.id === id)!;
      return COUNT[CLASSES[u.cls]!.move + (u.mov ?? 0)]!;
    })
    .replace('{must}', () =>
      askedFor(
        Object.values(d.foes),
        d.goal.kind === 'meet' ? d.goal.must : [],
        (id) => (b?.units ? b.units.some((u) => u.id === id && u.hp > 0 && !u.carriedBy?.startsWith('*')) : !b?.lost?.includes(id)),
        (id) => CAST[id]!.name,
      ),
    )
    .replace('{drift}', () => (paceOf(b ?? d) === 1 ? 'one tile' : `${COUNT[paceOf(b ?? d)]!} tiles`));

enroll(PART_ONE);
