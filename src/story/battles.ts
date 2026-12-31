/** Every battle (SPOILERS): the ground, who stands where, and what is hidden there. Maps are pictures in letters (`TERRAIN` in rules/data.ts). */
import type { Column } from '../rules/column.ts';
import type { Goal } from '../rules/types.ts';
import type { Ai, Answer, Battle, Unit } from '../rules/types.ts';
import { CLASSES } from '../rules/data.ts';
import type { Flow, Works } from '../rules/ground.ts';
import type { Rule } from '../rules/tower.ts';
import type { Knack } from '../rules/knacks.ts';
import { paceOf, type Boats } from '../rules/feats.ts';
import type { Corner } from '../rules/corners.ts';
import { COUNT } from '../rules/words.ts';
import { askedFor } from '../rules/names.ts';
import { CAST } from './cast.ts';
import { LATER } from './battles2.ts';
import { PART_C } from './battles3.ts';
import { PART_D } from './battles4.ts';
import { PART_E } from './battles5.ts';
import { FLOORS } from './tower.ts';
import { TRIALS } from './trials.ts';
import { LEADERS, TOUGHER } from './leaders.ts';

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
  /** nobody is lost for good here: whoever is struck down sits it out */ blunt?: boolean;
  /** what the player is asked when it is over */ ask?: string[];
};
const brig = (lv: number, o: Partial<Foe> = {}): Foe => ({ cls: 'brigand', lv, items: ['ironaxe'], ...o });
export const BATTLES: Record<string, Def> = {};
const add = (d: Def) => {
  BATTLES[d.id] = d;
};
/** the same map with some letters turned into others */
const turned = (id: string, to: Record<string, string>, rows = BATTLES[id]!.rows) => rows.map((r) => [...r].map((c) => to[c] ?? c).join(''));

add({
  id: 'p0',
  no: 'Prologue',
  name: 'A Banner of Her Own',
  place: 'Larkmoor',
  rows: [
    '^^f.....^^^',
    '^f..T...f^^',
    'f...:....f^',
    '....:..f...',
    '..f.::.....',
    '.....:..H..',
    's....::::.s',
    '~~~~~|~~w~~',
    '~~~~~|~~w~~',
    '.....:.....',
    '..f..:..ff.',
    '.H...:...f.',
    '.:::::.....',
    'ff..:...fff',
  ],
  marks: [
    '           ',
    '    B      ',
    '           ',
    '  b        ',
    '      b    ',
    '           ',
    '     c     ',
    '           ',
    '           ',
    '           ',
    '     1     ',
    '    2      ',
    '      3    ',
    '           ',
  ],
  start: { 1: 'tamsin', 2: 'garrick', 3: 'edda' },
  foes: {
    b: brig(1, { ai: 'wait', sight: 6 }),
    c: brig(1),
    B: brig(3, { name: 'Grubb', id: 'grubb', boss: true, ai: 'hold', items: ['ironaxe', '!vulnerary'], face: 'grubb', plus: { hp: 3, skl: 1, spd: -1 } }),
  },
  goal: { kind: 'boss' },
  goalText: 'Defeat Grubb',
  mood: 'morning',
  song: 'field',
  before: 'p0a',
  opening: 'p0b',
  after: 'p0c',
  gold: 1000,
  houses: {
    '8,5': {
      text: [
        'Raiders! They came over the bridge before it was light. Their leader sits in the old fort up the road as if he owned it.',
        'An axe beats a lance and a sword beats an axe. My brother told me that. Take this, and take care.',
      ],
      item: 'vulnerary',
    },
    '1,11': {
      text: [
        'Trees are good friends in a fight. It is hard to hit somebody who stands in a forest, and a fort is even better.',
        'Whoever rests in a fort gets some health back, too.',
      ],
    },
  },
  quotes: { grubb: { fight: 'A girl with a flag? They told us this town was empty!', dies: 'Nobody said... the flag bites...' } },
});

add({
  id: 'c1',
  no: 'Chapter 1',
  name: 'Smoke over Dunmere',
  place: 'Dunmere',
  rows: [
    'fff...^^^^^^^^',
    'ff..H..^^^^.^^',
    'f...:...f^...^',
    '..:::...f...T.',
    '..:....ff.::::',
    '.vv.......:...',
    '.vV::::::::...',
    '......:...:...',
    'ff....:..H:...',
    'f..f..:..:::..',
    '..ff..:....:..',
    '......:.f..:..',
    '~~~...:.ff.:..',
    '~~~~~~|~~~~|~~',
    '..~~~~|~~~~|~~',
    '.....::....:..',
    '.H::::...vv:..',
    '..f..:...vV:..',
    'fff..:..f..:ff',
  ],
  marks: [
    '              ',
    '              ',
    '          s   ',
    '   r        B ',
    '              ',
    '         b    ',
    '              ',
    '    b      s  ',
    '              ',
    '              ',
    '     b    a   ',
    '              ',
    '              ',
    '              ',
    '              ',
    '    +1+       ',
    '     ++       ',
    '              ',
    '              ',
  ],
  start: { 1: 'tamsin' },
  slots: 4,
  foes: {
    r: brig(2, { ai: 'raze', plus: { spd: -2 } }),
    b: brig(2, { ai: 'charge' }),
    s: { cls: 'soldier', lv: 2, items: ['ironlance'], ai: 'wait', sight: 7 },
    a: { cls: 'archer', lv: 1, items: ['ironbow'], ai: 'wait', sight: 7 },
    B: { cls: 'fighter', lv: 5, items: ['steelaxe', '!handaxe'], ai: 'hold', name: 'Madoc', id: 'madoc', boss: true, face: 'madoc', plus: { hp: 2, skl: 2 } },
    z: brig(2),
  },
  waves: [
    {
      turn: 2,
      side: 'player',
      who: [
        ['corbin', 0, 10],
        ['wystan', 0, 11],
      ],
      scene: 'c1join',
    },
    {
      turn: 4,
      who: [
        ['z', 13, 9],
        ['z', 13, 10],
      ],
      note: 'More raiders come up the east road.',
    },
  ],
  goal: { kind: 'seize', x: 12, y: 3 },
  goalText: 'Seize the fort',
  how: 'Beat Madoc, then move Tamsin onto the fort and choose Seize.',
  mood: 'smoke',
  song: 'field',
  before: 'c1a',
  after: 'c1c',
  gold: 1000,
  villages: {
    '2,6': {
      text: [
        'You came for us? Then somebody still cares about Dunmere.',
        'Our garrison marched off to the capital three days ago, every last man of them. They had orders to swear an oath, they said.',
        'This belonged to my son, and he left it behind. Please take it.',
      ],
      item: 'armorsword',
    },
    '10,17': {
      text: [
        "The raiders haven't come this far south yet. Bless you for standing in their way!",
        'We collected what we could spare. Buy something sharp with it.',
      ],
      gold: 1500,
    },
  },
  houses: {
    '4,1': {
      text: [
        'Friends who fight side by side again and again start to look out for each other.',
        'When two people have fought together long enough they will want to talk. Look for it on the map between battles.',
      ],
    },
    '9,8': { text: ['Lances are long. Lances beat swords, axes beat lances, and swords beat axes. Every child here plays that game with sticks.'] },
    '1,16': {
      text: [
        'Do you see the smoke? One of them goes from village to village with a torch. Nobody could save the one up the road.',
        'Ours to the east is next. Stop him before he gets there!',
      ],
      item: 'ironsword',
    },
  },
  quotes: { madoc: { fight: "More fools for the fire. The regent's men said nobody would come!", dies: 'They said... nobody...' } },
});

add({
  id: 'c2',
  no: 'Chapter 2',
  name: 'The Toll at Ashwater',
  place: 'Ashwater',
  rows: [
    '^^^f...:....ff',
    '^^f....:..a..f',
    '^f..f..:..:...',
    '^...f..::::...',
    '....T:::...f..',
    '.......:...ff.',
    '..H:::::......',
    's.....::.....s',
    '~~~~ss:ss~~~w~',
    '~~~~~~|~~~~~w~',
    '~~~~~~|~~~~~w~',
    's~~~~s:s~~~ss.',
    'sss...:...s...',
    '......::...vv.',
    '.f.....:...vV.',
    'ff..H::::::::.',
    'f......:...f..',
    'fff....:..fff.',
  ],
  marks: [
    '              ',
    '              ',
    '      k       ',
    '         f    ',
    '    B      c  ',
    '  s      s    ',
    '    a  s      ',
    '     s   a  c ',
    '              ',
    '      k       ',
    '              ',
    '              ',
    '23         f  ',
    '              ',
    '              ',
    '      +1      ',
    '      ++      ',
    '     +++      ',
  ],
  start: { 1: 'tamsin', 2: 'finch', 3: 'linnet' },
  slots: 7,
  foes: {
    k: { cls: 'knight', lv: 3, items: ['ironlance'], ai: 'wait', sight: 4 },
    s: { cls: 'soldier', lv: 4, items: ['ironlance'], ai: 'wait', sight: 7 },
    a: { cls: 'archer', lv: 3, items: ['ironbow'], ai: 'wait', sight: 7 },
    c: { cls: 'cavalier', lv: 3, items: ['ironsword', '!horsesword'], ai: 'wait', sight: 9 },
    f: { cls: 'fighter', lv: 3, items: ['ironaxe'], ai: 'wait', sight: 6 },
    z: { cls: 'mercenary', lv: 3, items: ['ironsword'] },
    B: {
      cls: 'knight',
      lv: 6,
      items: ['javelin', '!steellance'],
      ai: 'hold',
      name: 'Rusk',
      id: 'rusk',
      boss: true,
      face: 'rusk',
      plus: { hp: 3, def: -1, skl: 2 },
    },
  },
  waves: [
    {
      turn: 5,
      who: [
        ['z', 7, 0],
        ['z', 8, 0],
      ],
      note: 'Hired blades come down the north road.',
    },
  ],
  goal: { kind: 'boss' },
  goalText: 'Defeat Rusk',
  mood: 'day',
  song: 'field',
  before: 'c2a',
  after: 'c2c',
  gold: 1500,
  houses: {
    '4,15': { text: [], join: 'magnus', scene: 'c2magnus' },
    '2,6': {
      text: [
        'The captain in the fort wears so much iron that he can hardly turn around. Magic would go right through it, if you have any.',
        'I took this from one of his sleeping guards. I am not sorry.',
      ],
      item: 'hammer',
    },
  },
  villages: {
    '12,14': {
      text: [
        'They charge a toll for the bridge, a toll for the ford, and a toll for complaining about the toll.',
        "Here, a traveler left this in place of payment. It opens a chest, but we don't have one.",
      ],
      item: 'chestkey',
    },
  },
  shops: { '10,1': ['ironsword', 'ironlance', 'ironaxe', 'ironbow', 'steelsword', 'steellance', 'steelaxe', 'javelin', 'handaxe'] },
  quotes: { rusk: { fight: 'Nobody crosses without paying. The price just went up.', dies: 'Tell the regent... the bridge was... never mine...' } },
});

add({
  id: 'c3',
  no: 'Chapter 3',
  name: "Pomfret's Keep",
  place: "Pomfret's Keep",
  inside: true,
  ground: 'keep',
  rows: [
    '###############',
    '#XiX#iiSii#iXi#',
    '#iii#ipipi#iii#',
    '#iii#iiiii#iii#',
    '##D##iiiii##D##',
    '#iiiDiiiiiDiii#',
    '#iiii#iii#iiii#',
    '#ipii#iii#iipi#',
    '#iiii##D##iiii#',
    '#iiiiiiiiiiiii#',
    '###iiiiiiiii###',
    '#X#ipiiiiipi#X#',
    '#iDiiiiiiiiiDi#',
    '#i#ipiiiiipi#i#',
    '#i#iiiiiiiii#i#',
    '#####iiiii#####',
    '#####iiuii#####',
    '###############',
  ],
  marks: [
    '               ',
    '       B       ',
    '            m  ',
    '     k   k     ',
    '               ',
    '  s     c      ',
    '           a   ',
    ' N             ',
    '            s  ',
    '    a  s       ',
    '         s     ',
    '               ',
    '               ',
    '               ',
    '     +++       ',
    '     +1+       ',
    '     ++        ',
    '               ',
  ],
  start: { 1: 'tamsin' },
  slots: 7,
  foes: {
    k: { cls: 'knight', lv: 5, items: ['ironlance'], ai: 'wait', sight: 4 },
    s: { cls: 'soldier', lv: 5, items: ['ironlance'], ai: 'wait', sight: 7 },
    a: { cls: 'archer', lv: 4, items: ['ironbow'], ai: 'wait', sight: 7 },
    m: { cls: 'mage', lv: 4, items: ['ember', '!doorkey'], ai: 'wait', sight: 5 },
    c: { cls: 'cleric', lv: 4, items: ['heal'], ai: 'heal' },
    N: { cls: 'duelist', lv: 5, items: ['keensword', 'ironsword'], ai: 'hold', name: 'Nadira', id: 'nadira', hero: 'nadira' },
    t: { cls: 'thief', lv: 4, items: ['ironsword', '!doorkey', 'lockpick'], ai: 'loot' },
    B: {
      cls: 'knight',
      lv: 8,
      items: ['horselance', 'javelin', '!crest'],
      ai: 'hold',
      name: 'Pomfret',
      id: 'pomfret',
      boss: true,
      face: 'pomfret',
      plus: { hp: 4, skl: 3, res: 2 },
    },
  },
  waves: [{ turn: 3, who: [['t', 1, 9]], note: 'A thief slips in from the west wing.' }],
  goal: { kind: 'seize', x: 7, y: 1 },
  goalText: 'Seize the throne',
  how: 'Beat the baron, then move Tamsin onto the throne and choose Seize. The doors are locked. A lockpick or a door key opens one, and three blows with any weapon break it down. The shop in Ashwater sells door keys.',
  mood: 'hall',
  song: 'keep',
  before: 'c3a',
  after: 'c3c',
  gold: 2500,
  chests: { '1,1': 'steelsword', '3,1': 'dragonscale', '12,1': 'gleam', '1,11': 'elixir', '13,11': 'halberd' },
  talks: [{ a: 'tamsin', b: 'nadira', scene: 'c3nadira', join: true }],
  quotes: {
    pomfret: { fight: 'I pay for these walls, and I decide who leaves them!', dies: 'My keep... my lovely keep...' },
    nadira: { fight: 'Nothing personal. I signed something.', dies: 'I should have... read the last page...' },
  },
});

add({
  id: 'c4',
  no: 'Chapter 4',
  name: 'The Long Watch',
  place: 'The Old Watch',
  rows: [
    '^^^f...:...f^^^',
    '^^ff...:....ff^',
    '^f.....:.....f^',
    'f..h...:..hh..f',
    '...hh..:...h...',
    '....##.:.##....',
    '....#iiiii#....',
    '....#iipii#....',
    ':::::iiLii:::::',
    '....#iiiii#....',
    '....#iipii#....',
    '....##.:.##....',
    '..f....:....f..',
    '.ff....:...ff..',
    '~~~~~~~|~~~~~~~',
    '.......:.......',
  ],
  marks: [
    '               ',
    '    c     c    ',
    '      s s      ',
    '  a            ',
    '               ',
    '               ',
    's     + +     b',
    '     + + +     ',
    'b    + 1 +     ',
    's     + +     b',
    '       2       ',
    '               ',
    '               ',
    '               ',
    '               ',
    '               ',
  ],
  start: { 1: 'tamsin', 2: 'garrick' },
  slots: 9,
  foes: {
    c: { cls: 'cavalier', lv: 4, items: ['ironlance', 'ironsword'] },
    s: { cls: 'soldier', lv: 5, items: ['ironlance'] },
    a: { cls: 'archer', lv: 4, items: ['ironbow'] },
    b: { cls: 'fighter', lv: 4, items: ['ironaxe'] },
    m: { cls: 'mercenary', lv: 4, items: ['ironsword'] },
    h: { cls: 'hexer', lv: 4, items: ['gloom'] },
    w: { cls: 'wyvern', lv: 4, items: ['ironlance'] },
    k: { cls: 'knight', lv: 5, items: ['ironlance'] },
    B: {
      cls: 'cavalier',
      lv: 9,
      items: ['keenlance', '!silverlance'],
      name: 'Captain Hask',
      id: 'vole',
      boss: true,
      face: 'vole',
      plus: { hp: 5, skl: 3, def: 2, spd: 1 },
    },
  },
  waves: [
    {
      turn: 2,
      who: [
        ['b', 0, 8],
        ['m', 14, 8],
      ],
      note: 'Torches are coming up the road from both sides.',
    },
    {
      turn: 3,
      who: [
        ['s', 7, 0],
        ['h', 8, 0],
      ],
    },
    {
      turn: 4,
      side: 'player',
      who: [
        ['lucan', 7, 15],
        ['signe', 8, 15],
      ],
      scene: 'c4join',
    },
    {
      turn: 5,
      who: [
        ['w', 0, 3],
        ['w', 14, 3],
      ],
      note: 'Wings beat in the dark.',
    },
    {
      turn: 6,
      who: [
        ['B', 7, 0],
        ['c', 6, 0],
        ['k', 8, 1],
      ],
      scene: 'c4vole',
    },
  ],
  goal: { kind: 'hold', turns: 8 },
  goalText: 'Hold out for 8 turns',
  how: 'The battle ends when turn 8 is over, or when every foe is down.',
  mood: 'night',
  song: 'night',
  before: 'c4a',
  after: 'c4c',
  gold: 2000,
  quotes: { vole: { fight: 'Give me the flag, child, and you may all go home.', dies: 'It is only... a piece of cloth...' } },
});

add({
  id: 'c5',
  no: 'Chapter 5',
  name: 'Crow Pass',
  place: 'Crow Pass',
  ground: 'snow',
  rows: [
    '^^^^^:^^^^^^^',
    '^^^^.C.^^^^^^',
    '^^^f.:..f^^^^',
    '^^f..:....^^^',
    '^...::..h..^^',
    '^..::..hh..f^',
    '^f.:....h.ff^',
    '^^.:..^^...^^',
    '^^.::^^^^..^^',
    '^^^.:^^^^..H^',
    '^^..:.^^...^^',
    '^f..::....f^^',
    '^....:..h..f^',
    '^.H:::.hh...^',
    '^^...::.h..^^',
    '^^^...:...^^^',
    '^^^^..::.^^^^',
    '^^^f...:.f^^^',
    '^^ff...:..ff^',
    '^^^f..::..^^^',
  ],
  marks: [
    '             ',
    '     B       ',
    '      a w    ',
    '    z    z   ',
    '             ',
    '   z         ',
    '             ',
    '    a        ',
    '  z          ',
    '          E  ',
    '             ',
    '     z    b  ',
    ' w           ',
    '   b         ',
    '             ',
    '             ',
    '     +1+     ',
    '    ++ ++    ',
    '    ++  +    ',
    '             ',
  ],
  start: { 1: 'tamsin', E: 'emeric' },
  slots: 9,
  crowd: [
    ['z', 4, 6],
    ['z', 6, 3],
    ['a', 3, 8],
    ['b', 3, 4],
  ],
  foes: {
    z: { cls: 'soldier', lv: 9, items: ['steellance'], ai: 'wait', sight: 8, sworn: true },
    a: { cls: 'archer', lv: 8, items: ['steelbow'], ai: 'wait', sight: 10, sworn: true },
    w: { cls: 'wyvern', lv: 8, items: ['steellance'], ai: 'wait', sight: 11 },
    b: { cls: 'fighter', lv: 8, items: ['handaxe'], ai: 'charge' },
    m: { cls: 'mercenary', lv: 9, items: ['steelsword'], sworn: true },
    B: {
      cls: 'wyvern',
      lv: 14,
      items: ['javelin', '!keenlance'],
      ai: 'hold',
      name: 'Joram',
      id: 'joram',
      boss: true,
      face: 'joram',
      sworn: true,
      plus: { hp: 5, skl: 4, res: 3 },
    },
  },
  waves: [
    {
      turn: 5,
      who: [
        ['m', 5, 0],
        ['m', 6, 2],
      ],
      crowd: [['m', 4, 2]],
      note: 'More of the Sworn march down from the gate.',
    },
    {
      turn: 7,
      who: [
        ['w', 0, 12],
        ['w', 12, 13],
      ],
      crowd: [['w', 0, 9]],
      note: 'Wyverns circle back over the ridge.',
    },
  ],
  goal: { kind: 'seize', x: 5, y: 1 },
  goalText: 'Seize the pass gate',
  how: 'Beat Joram, then move Tamsin onto the gate and choose Seize.',
  mood: 'snow',
  song: 'pass',
  before: 'c5a',
  opening: 'c5b',
  after: 'c5c',
  gold: 2500,
  houses: {
    '2,13': {
      text: [
        'Do you hear the crows? They follow the gray sashes. So do I, but at a distance.',
        "Those soldiers don't rest and they don't run. Light hurts them, I have seen it. Take this and keep warm.",
      ],
      item: 'talisman',
    },
    '11,9': { text: ['A thin man in a robe ran by here with half an army behind him. He was apologizing to everyone.'], item: 'elixir' },
  },
  quotes: { joram: { fight: 'The scholar belongs to the regent, and so does this mountain.', dies: "You don't know... what he dug up..." } },
});

add({
  id: 'c6',
  no: 'Chapter 6',
  name: 'The Gates of Ferrers',
  place: 'Ferrers',
  rows: [
    '^^^cccccccccc^^^',
    '^##ccccCccccc##^',
    '##iiiiiiiiiiii##',
    '#XipiiiiiiiipiX#',
    '#iiiiiiiiiiiiii#',
    '#D##iiiiiiii####',
    '^.^####ii####^^^',
    '~w~~~~~||~~~~~~~',
    '~w~~~~~||~~~~~~~',
    '.H.....::::::a..',
    '....f..::.......',
    '..vv...::...vv..',
    '..vV::::::::vV..',
    '.....::..::.....',
    '.f...:....:..ff.',
    'ff...::H..:...f.',
    '.....::..::.....',
    '..f...::::...f..',
    '.ff....::....ff.',
    'fff....::...ffff',
  ],
  marks: [
    '                ',
    '       B        ',
    '     h    p     ',
    '                ',
    '    z  kk  z    ',
    '                ',
    '                ',
    '                ',
    '       kk       ',
    '     a    a     ',
    '         z      ',
    ' c    z       c ',
    '       z        ',
    '                ',
    '                ',
    '                ',
    '      +  +      ',
    '     ++1+++     ',
    '      ++++      ',
    '                ',
  ],
  start: { 1: 'tamsin' },
  slots: 11,
  crowd: [
    ['k', 7, 10],
    ['a', 7, 9],
    ['z', 5, 4],
  ],
  foes: {
    z: { cls: 'mercenary', lv: 10, items: ['steelsword'], ai: 'wait', sight: 8, sworn: true },
    k: { cls: 'knight', lv: 11, items: ['steellance'], ai: 'wait', sight: 7, sworn: true },
    a: { cls: 'archer', lv: 11, items: ['steelbow'], ai: 'wait', sight: 10, sworn: true },
    c: { cls: 'cavalier', lv: 11, items: ['steellance', 'ironsword'], ai: 'wait', sight: 10 },
    h: { cls: 'hexer', lv: 12, items: ['gloom'], ai: 'wait', sight: 9 },
    p: { cls: 'cleric', lv: 12, items: ['mend'], ai: 'heal' },
    w: { cls: 'wyvern', lv: 10, items: ['steellance'] },
    B: {
      cls: 'warden',
      lv: 5,
      items: ['silverlance', '!swiftband', 'handaxe'],
      ai: 'hold',
      name: 'Lord Ferrers',
      id: 'ferrers',
      boss: true,
      face: 'ferrers',
      sworn: true,
      plus: { hp: 6, skl: 2, res: 2 },
    },
  },
  waves: [
    {
      turn: 4,
      who: [
        ['w', 0, 11],
        ['w', 15, 11],
      ],
      note: 'Wyverns come over the hills.',
    },
    {
      turn: 6,
      who: [
        ['c', 0, 13],
        ['c', 15, 13],
      ],
      note: 'Riders close in from the fields.',
    },
  ],
  goal: { kind: 'seize', x: 7, y: 1 },
  goalText: 'Seize the castle gate',
  how: 'Get past Lord Ferrers, then move Tamsin onto the gate and choose Seize.',
  mood: 'dusk',
  song: 'siege',
  before: 'c6a',
  after: 'c6c',
  gold: 4000,
  villages: {
    '3,12': {
      text: [
        'My lady, the young lord is with you? Then the bells were right.',
        'We hid this from the gray sashes. It was made for the captain of the guard, back when we had one.',
      ],
      item: 'silversword',
    },
    '13,12': {
      text: [
        'They stand on the wall day and night, and in the evening you can hear them cry.',
        "Take this crest. My husband doesn't need it to stand on a wall.",
      ],
      item: 'crest',
    },
  },
  houses: {
    '1,9': {
      text: ["There is a little door in the west wall, right behind the ford. The kitchen maids use it. It is locked, but it isn't much of a lock."],
      item: 'doorkey',
    },
    '7,15': { text: ["I used to serve beer to those soldiers. Now they look at me and don't blink, and one of them whispered he was sorry."], item: 'elixir' },
  },
  chests: { '1,3': 'blaze', '14,3': 'secretbook' },
  shops: { '13,9': ['steelsword', 'steellance', 'steelaxe', 'steelbow', 'javelin', 'handaxe', 'armorsword', 'horsesword', 'halberd', 'hammer'] },
  quotes: { ferrers: { fight: "Lucan... I can't stop my hands. Don't you dare hold back.", dies: 'Thank you. That is... much quieter...' } },
});

add({
  id: 'c7',
  no: 'Chapter 7',
  name: 'The Salt Road',
  place: 'The Salt Road',
  rows: [
    '^^^ff.:..s~~~~',
    '^^ff..:..ss~~~',
    '^^f...::..s~~~',
    '^^.....:..s~~~',
    '^ff....:.ss~~~',
    '^^f..:::.s~~~~',
    '^^^..:..fs~~~~',
    '^^h..:f.ss~~~~',
    '^^...:ff.s~~~~',
    '^^.H::...ss~~~',
    '^....::...ss~~',
    '~~w~~~|~~w~~~~',
    '~~w~~~|~~w~~~~',
    '^....::..ss~~~',
    '^.vv.:::H.s~~~',
    '^.vV::....s~~~',
    '^f...::...ss~~',
    '^ff...:.fT.s~~',
    '^^f...:.ff.s~~',
    '^^h.H:::...s~~',
    '^^^....:..ss~~',
    '^^T:::::...s~~',
    '^^.....:.f..s~',
    '^......::...s~',
    '##D####GG####~',
    '^....#.::.#.s~',
    '^f.....::...s~',
    '^^f...:::H.ss~',
    '^^....:..ff.s~',
    '^^f...:.fff.s~',
  ],
  marks: [
    '              ',
    '    ++1++     ',
    '    ++++      ',
    '     ++       ',
    '              ',
    '              ',
    '              ',
    '     l        ',
    '         a    ',
    '              ',
    '              ',
    '              ',
    '              ',
    '    x  x      ',
    '              ',
    '        a     ',
    '  l           ',
    '              ',
    '     c        ',
    '              ',
    '         m    ',
    '              ',
    '       k      ',
    '              ',
    '              ',
    '      aB      ',
    '    l    p    ',
    '              ',
    '              ',
    '              ',
  ],
  start: { 1: 'tamsin' },
  slots: 10,
  crowd: [
    ['l', 6, 16],
    ['x', 6, 14],
    ['c', 7, 17],
    ['m', 4, 20],
    ['k', 6, 22],
    ['l', 6, 27],
    ['a', 9, 25],
    ['x', 8, 16],
  ],
  foes: {
    l: { cls: 'soldier', lv: 18, items: ['steellance'], ai: 'wait', sight: 9, sworn: true },
    x: { cls: 'fighter', lv: 17, items: ['steelaxe'], ai: 'wait', sight: 8 },
    a: { cls: 'archer', lv: 17, items: ['steelbow'], ai: 'wait', sight: 9, sworn: true },
    c: { cls: 'cavalier', lv: 17, items: ['steellance', 'ironsword'], ai: 'wait', sight: 10 },
    m: { cls: 'mage', lv: 17, items: ['bolt'], ai: 'wait', sight: 9 },
    k: { cls: 'knight', lv: 18, items: ['steellance'], ai: 'wait', sight: 6, sworn: true },
    p: { cls: 'cleric', lv: 18, items: ['mend'], ai: 'heal' },
    B: {
      cls: 'warrior',
      lv: 10,
      items: ['handaxe', 'steelbow', '!crest'],
      ai: 'hold',
      name: 'Captain Strand',
      id: 'strand',
      boss: true,
      face: 'strand',
      sworn: true,
      plus: { hp: 2 },
    },
    G: { cls: 'paladin', lv: 3, items: [], hero: 'garrick', face: 'garricktin', ai: 'charge', sworn: true, iron: true, mild: true, mov: -4 },
    R: { cls: 'wyvern', lv: 11, items: [], hero: 'rhosyn', ai: 'none' },
    w: { cls: 'mercenary', lv: 17, items: ['steelsword'] },
  },
  waves: [
    { turn: 4, who: [['G', 6, 0]], note: 'The hour is over.', scene: 'c7d' },
    { turn: 5, who: [['R', 11, 14]], scene: 'c7e' },
    {
      turn: 6,
      who: [
        ['w', 5, 0],
        ['w', 7, 0],
      ],
    },
  ],
  goal: {
    kind: 'leave',
    tiles: [
      [5, 29],
      [6, 29],
      [7, 29],
    ],
    wall: 24,
  },
  goalText: 'Get everyone past the wall, and Tamsin to the end of the road',
  how: 'Tamsin has to reach one of the three gold tiles at the southern end and choose Leave. Everyone else who still stands has to be south of the wall by then, or get there afterward. The portcullis rises every third turn, and it stays up once the captain has fallen.',
  flow: { kind: 'gate', first: 3, stay: [2, 1], names: ['Gate closed', 'Gate open'], until: 'strand', rows: [] },
  hunter: 'garrick',
  mood: 'night',
  song: 'pass',
  before: 'c7a',
  opening: 'c7b',
  after: 'c7c',
  gold: 3000,
  talks: [
    { a: 'tamsin', b: 'rhosyn', scene: 'c7t', join: true },
    { a: 'signe', b: 'rhosyn', scene: 'c7s', join: true },
  ],
  villages: { '3,15': { text: [], scene: 'c7v', item: 'physic' } },
  houses: {
    '3,9': {
      as: 'f0',
      text: [
        "Not so loud, please! My little brothers are asleep. I'm the oldest one here. I'm eleven.",
        'The big gate goes up every third turn, for the salt carts. There are no carts anymore, but nobody told the men at the winch to stop.',
      ],
      item: 'elixir',
    },
    '8,14': {
      as: 'm0',
      text: [
        "Grandfather was the ferryman. He's eighty, and he went to swear, too. He left a note that says to feed the cat.",
        'The horses that come behind you can only cross where the bridge is, and at the two fords. I used to block the bridge with my sled.',
      ],
    },
    '4,19': {
      as: 'f0',
      text: ["Mom had the key to the little door in the wall, for the days when the gate was stuck. She won't need it now."],
      item: 'doorkey',
    },
    '9,27': {
      as: 'm0',
      text: ['You came through the gate? Then the captain can go home. She always said she only had to stay until somebody got through.'],
      gold: 1000,
    },
  },
  quotes: {
    strand: { fight: 'The gate is closed. The gate... is always... closed.', dies: 'Up... Leave it up. Let them all... go home...' },
    rhosyn: { dies: "Enough! We're down, and we're staying down. Easy, Thimble. Easy." },
  },
});

BATTLES.c7!.flow!.rows = turned('c7', { G: 'O' });

// ------------------------------------------------------------------ on the side
add({
  id: 's1',
  no: 'Side battle',
  name: 'The Mill at Thorley',
  place: 'Thorley Mill',
  side: true,
  rows: [
    'ff......^^^^',
    'f..kkkk..^^^',
    '..kkkkkk..^^',
    '..kkMkkk...f',
    '..kk:kkk...f',
    '...::.......',
    'H::::::::...',
    '........:...',
    '.eee.eee:...',
    '.ekkkkke:.f.',
    '.ekkkkke:ff.',
    '.eee.eee:...',
    '........:...',
    'f..H:::::..f',
    'ff......:.ff',
  ],
  marks: [
    '            ',
    '  b      B  ',
    '            ',
    '       a    ',
    '   b        ',
    '         b  ',
    '            ',
    '   t        ',
    '            ',
    '   b        ',
    '            ',
    '            ',
    '       +1+  ',
    '       + +  ',
    '       + +  ',
  ],
  start: { 1: 'tamsin' },
  slots: 6,
  foes: {
    b: brig(3, { ai: 'wait', sight: 7 }),
    a: { cls: 'archer', lv: 3, items: ['ironbow'], ai: 'wait', sight: 7 },
    t: { cls: 'thief', lv: 3, items: ['ironsword', '!ruby'], ai: 'wait', sight: 5 },
    B: {
      cls: 'fighter',
      lv: 6,
      items: ['steelaxe', '!halberd'],
      ai: 'wait',
      sight: 5,
      name: 'Bettany',
      id: 'bettany',
      boss: true,
      face: 'bettany',
      plus: { hp: 4, skl: 3 },
    },
  },
  goal: { kind: 'rout' },
  goalText: 'Defeat every foe',
  mood: 'gold',
  song: 'field',
  before: 's1a',
  after: 's1c',
  gold: 1000,
  houses: {
    '0,6': {
      text: [
        'They eat my bread and use my mill, and they have the nerve to complain about the flour.',
        'It is easy to hide in high wheat, by the way. For you as well as for them.',
      ],
      item: 'vulnerary',
    },
    '3,13': { text: ['I hear the thief carries something red and shiny. If somebody quick could get close to him...'] },
  },
  quotes: { bettany: { fight: 'This is an honest robbery. Go and find your own mill!', dies: 'I only wanted... a bakery...' } },
});
add({
  id: 's2',
  no: 'Side battle',
  name: 'The Tourney of Fairlawn',
  place: 'Fairlawn',
  side: true,
  friendly: true,
  ground: 'tourney',
  rows: [
    'eeeeeeeeeeeee',
    'e...........e',
    'e.ss.....ss.e',
    'e.sssssssss.e',
    'e...sssss...e',
    'e.e.sssss.e.e',
    'e.e.sssss.e.e',
    'e.e.sssss.e.e',
    'e.e.sssss.e.e',
    'e...sssss...e',
    'e.sssssssss.e',
    'e.ss.....ss.e',
    'e...........e',
    'eeeeeeeeeeeee',
  ],
  marks: [
    '             ',
    '     h B     ',
    '   c     c   ',
    '      k      ',
    '    a   d    ',
    '             ',
    '             ',
    '             ',
    '             ',
    '             ',
    '    + + +    ',
    '   +  1  +   ',
    '             ',
    '             ',
  ],
  start: { 1: 'tamsin' },
  slots: 6,
  foes: {
    c: { cls: 'cavalier', lv: 6, items: ['ironlance', 'ironsword'], ai: 'wait', sight: 7 },
    k: { cls: 'knight', lv: 7, items: ['ironlance'], ai: 'wait', sight: 7 },
    a: { cls: 'archer', lv: 5, items: ['ironbow'], ai: 'wait', sight: 9 },
    d: { cls: 'duelist', lv: 5, items: ['ironsword'], ai: 'wait', sight: 8 },
    h: { cls: 'cleric', lv: 6, items: ['heal'], ai: 'heal' },
    B: {
      cls: 'mercenary',
      lv: 8,
      items: ['steelsword'],
      ai: 'wait',
      sight: 7,
      name: 'Sir Percival Fairlawn',
      id: 'percival',
      boss: true,
      face: 'percival',
      plus: { hp: 4 },
    },
  },
  goal: { kind: 'rout' },
  goalText: 'Beat the other team',
  how: 'Blunted weapons only: whoever falls sits down and is fine afterwards.',
  mood: 'gold',
  song: 'tourney',
  before: 's2a',
  after: 's2c',
  gold: 3000,
  prize: { item: 'keensword', text: 'The prize of the tourney: a Keen Edge. It lands critical hits often.' },
  quotes: { percival: { fight: 'Splendid! Do try to hit me. Everybody else is far too polite.', dies: 'Marvelous! I shall feel that for a week.' } },
});
add({
  id: 's3',
  no: 'Side battle',
  name: "The Smugglers' Cellar",
  place: 'Saltcellar Cove',
  side: true,
  inside: true,
  ground: 'cave',
  rows: [
    '##############',
    '#XiiiD iiiiiX#'.replace(' ', 'i'),
    '#iiii#iii#iii#',
    '##i###iii##D##',
    '#iiiiiiiiiiii#',
    '#ii~~~~i~~~ii#',
    '#ii~~~~i~~~ii#',
    '#iiiii~i~iiii#',
    '###ii~~i~~i###',
    '#Xiii~~i~~iiX#',
    '#iipi~~i~~piii'.slice(0, 13) + '#',
    '#iiiiiiiiiiii#',
    '####iiiiii####',
    '####iiuiii####',
    '##############',
  ],
  marks: [
    '              ',
    '        B     ',
    '  t           ',
    '              ',
    '    m    m    ',
    '              ',
    '  f        f  ',
    '              ',
    '   a      a   ',
    '              ',
    '           t  ',
    '              ',
    '    +++++     ',
    '    ++1++     ',
    '              ',
  ],
  start: { 1: 'tamsin' },
  slots: 9,
  crowd: [
    ['m', 7, 2],
    ['f', 7, 5],
    ['a', 11, 4],
  ],
  foes: {
    t: { cls: 'thief', lv: 8, items: ['steelsword', 'lockpick'], ai: 'loot' },
    m: { cls: 'mercenary', lv: 11, items: ['steelsword'], ai: 'wait', sight: 9 },
    f: { cls: 'fighter', lv: 11, items: ['steelaxe'], ai: 'wait', sight: 7 },
    a: { cls: 'archer', lv: 11, items: ['steelbow'], ai: 'wait', sight: 8 },
    B: {
      cls: 'champion',
      lv: 4,
      items: ['lancesword', '!bluegem'],
      ai: 'hold',
      name: 'Aunt Philippa',
      id: 'philippa',
      boss: true,
      face: 'philippa',
      plus: { hp: 2 },
    },
  },
  goal: { kind: 'boss' },
  goalText: 'Defeat Aunt Philippa',
  mood: 'cave',
  song: 'keep',
  before: 's3a',
  after: 's3c',
  gold: 0,
  chests: { '1,1': 'boots', '12,1': 'silverbow', '1,9': 'physic', '12,9': 'longbow' },
  quotes: { philippa: { fight: 'Wipe your feet, dears. This is a family business.', dies: 'Not on... the good rug...' } },
});
const FISHERS: [string, string] = [
  "One of the fishermen from the harbor has seen how few of you there are. He knows every step of these sands. He has brought his ax, and until the carts are across, he'll go where you send him.",
  "Some of the fishermen from the harbor have seen how few of you there are. They know every step of these sands. They have brought their axes, and until the carts are across, they'll go where you send them.",
];
{
  const rows = [
    'ff.....:...f.szz~~',
    'f..H::::..ff.szz~~',
    '.......::...sszz~~',
    's...f...:..sszzz~~',
    'sss....ss:ssszzz~~',
    '~zzsssssssszzzzz~~',
    '~~zzzzzzz~~~~~~~~~',
    '~~zzzzzzz~~~~~~~~~',
    '~zzss.szzzzzzzzz~~',
    '~zzs.f.szzzz~zzzz~',
    '~zzs.T..szz~~~zzz~',
    '~zzss.f.szzz~zzzz~',
    '~~zzss.sszzzzzszz~',
    '~~~~~~zszzzss.sszz',
    '~~~~~zzPPzzs.f..sz',
    '~~~~~zzPPzzs.T..sz',
    '~~~~~zzPPzzzs..szz',
    '~~~~~~zPPz~zzzzzzz',
    '~~~~~~~~~~~zzzzzzz',
    'ss~~~~~~~sssssssss',
    '..sss~ssss..:.f...',
    'f.H..ff.....::::H.',
  ];
  add({
    id: 'c8',
    no: 'Chapter 8',
    name: 'Low Water',
    place: 'Low Water',
    rows,
    marks: [
      '     7 8 9        ',
      '     ++++         ',
      '    +++1++        ',
      '                  ',
      '                  ',
      '                  ',
      '               g  ',
      '                  ',
      '                  ',
      '   l   m          ',
      '     a            ',
      '      x         g ',
      '                  ',
      '            k     ',
      '       B      l   ',
      '             w    ',
      '       o      p   ',
      '                  ',
      '                  ',
      '                  ',
      '           c      ',
      '              x   ',
    ],
    start: { 1: 'tamsin' },
    slots: 10,
    crowd: [
      ['x', 6, 10],
      ['w', 13, 13],
      ['a', 13, 16],
      ['c', 13, 20],
    ],
    along: Object.fromEntries(
      [1, 2, 3, 4].map((i) => [
        `fisher${i}`,
        {
          name: 'One of the Fishermen',
          cls: 'warrior',
          lv: 4,
          items: ['steelaxe', 'handaxe', 'vulnerary'],
          face: `villager:fisher${i}:m2`,
          plus: { hp: 8, skl: 3, def: 4, res: 4 },
        },
      ]),
    ),
    aid: {
      who: [
        ['fisher1', 6, 3],
        ['fisher2', 9, 3],
        ['fisher3', 3, 2],
        ['fisher4', 10, 2],
      ],
      from: [5, 7, 8, 9],
      note: FISHERS,
    },
    foes: {
      7: { cls: 'cart', lv: 5, items: [], side: 'ally', ai: 'walk', to: [12, 21], id: 'cart1', name: "Nia's Cart", face: 'nia' },
      8: { cls: 'cart', lv: 5, items: [], side: 'ally', ai: 'walk', to: [13, 21], id: 'cart2', name: "The Twins' Cart", face: 'twin' },
      9: { cls: 'cart', lv: 5, items: [], side: 'ally', ai: 'walk', to: [14, 21], id: 'cart3', name: "The Little Ones' Cart", face: 'joss' },
      l: { cls: 'soldier', lv: 16, items: ['steellance'], ai: 'wait', sight: 9, sworn: true },
      m: { cls: 'mercenary', lv: 16, items: ['steelsword'], ai: 'wait', sight: 8 },
      a: { cls: 'archer', lv: 16, items: ['steelbow'], ai: 'wait', sight: 10 },
      x: { cls: 'fighter', lv: 16, items: ['steelaxe'], ai: 'wait', sight: 9 },
      g: { cls: 'gryphon', lv: 16, items: ['steellance'], ai: 'wait', sight: 12, sworn: true },
      o: { cls: 'archer', lv: 16, items: ['steelbow'], ai: 'hold' },
      k: { cls: 'knight', lv: 16, items: ['steellance'], ai: 'wait', sight: 8, sworn: true },
      w: { cls: 'mage', lv: 16, items: ['bolt'], ai: 'wait', sight: 9 },
      p: { cls: 'cleric', lv: 16, items: ['mend'], ai: 'heal' },
      c: { cls: 'cavalier', lv: 16, items: ['steellance', 'steelsword'], ai: 'wait', sight: 10 },
      h: { cls: 'mercenary', lv: 14, items: ['ironsword'] },
      H: { cls: 'fighter', lv: 14, items: ['handaxe'] },
      B: {
        cls: 'marksman',
        lv: 9,
        items: ['longbow', 'steelbow', '!crest'],
        ai: 'hold',
        name: 'Commodore Pask',
        id: 'pask',
        boss: true,
        face: 'pask',
        plus: { hp: 4, def: 1 },
      },
    },
    waves: [
      {
        turn: 4,
        who: [
          ['h', 12, 2],
          ['H', 12, 3],
        ],
        note: 'A boat! It came in with the water.',
      },
      { turn: 6, who: [['g', 17, 9]] },
    ],
    goal: {
      kind: 'bring',
      need: 2,
      tiles: [
        [12, 21],
        [13, 21],
        [14, 21],
      ],
    },
    goalText: 'Get the three carts across the sands',
    how: "The carts move on their own, after the foes' turn, and stop when a foe is within three tiles of their way. At least two of them have to reach the gold tiles in the south, and it goes on until every cart that still stands is across. If no foe is left, the rest of the way is safe and the battle is won. The sea stays out for three turns and comes back for two.",
    lose: 'Lost if two carts are broken, or if Tamsin falls.',
    lostText: "Two of the carts are broken, and the children are back on the beach where they started. This isn't how it was meant to end.",
    extra: { text: 'All three carts got across. The children have tied something to the wagon: 2,000 gold in very small coins.', gold: 2000 },
    flow: { kind: 'tide', first: 4, stay: [3, 2], names: ['Low water', 'High water'], rows: turned('', { z: '~' }, rows) },
    mood: 'morning',
    song: 'field',
    before: 'c8a',
    opening: 'c8b',
    after: 'c8c',
    gold: 3000,
    houses: {
      '3,1': {
        as: 'f3',
        text: [
          "The man with the list? Oh, he was here. I was in the chimney. I'm eighty-one, and I still fit in the chimney.",
          "Listen. The sea is out for three turns, and then it's back for two.",
          'My husband always said he could make it in one more. He was a good swimmer.',
        ],
        item: 'elixir',
      },
      '2,21': {
        as: 'f2',
        text: [
          'You walked all the way around to this door? Nobody does that. The dog has forgotten how to bark.',
          'Take this. My daughter flew one of those big birds, before they came for her. She said it helped her hold on.',
        ],
        item: 'swiftband',
      },
      '16,21': {
        text: [
          "That ship can't go anywhere while the sea is out. She just sits there on the sand and looks silly. I've waited three weeks for somebody to notice.",
        ],
        gold: 1000,
      },
    },
    quotes: {
      pask: {
        fight: 'Log. A quarter past nine. Persons on my deck. None of them wiped their boots.',
        dies: 'Log. The Commodore is... being carried below. Mind the... mind the ink...',
      },
      cart1: { dies: "The wheel's gone! Everybody out! Run back to the beach! Hold hands!" },
      cart2: { dies: "It wasn't me! It was the wheel! Run!" },
      cart3: { dies: 'Everybody off! Leave the blankets! Back to the beach!' },
    },
  });
}

add({
  id: 'c9',
  no: 'Chapter 9',
  name: 'Saint Avis',
  place: 'Saint Avis',
  rows: [
    'ffff.^^^^^^^f.fs~~',
    'f.f..^AAAAA^.fs~~~',
    '.f...^AAAAA^..s~~~',
    'f.####AnnnA####s~~',
    '..#f....:.gg.f#sPP',
    'f.#.....:.g.g.#sPP',
    '..#kkk..:.gg..#sPP',
    '.:#kkk..:.....#sPP',
    ':::::::::::::::s~~',
    '........:.....#ss~',
    'f.#.e...:...e.#.s~',
    '..#He..:::..eH#.ss',
    '.f#.e...:...e.#..s',
    '..######::#####...',
    '..f.....::..f.....',
    '.ff....::....f.f..',
    '......::...T......',
    '.f..:::....f...f..',
    'ff..::...f....ff..',
    'f...::..f......fff',
  ],
  marks: [
    '                  ',
    '                  ',
    '                  ',
    '        2         ',
    '       ---      a ',
    '      + 3 +     s ',
    '       +++        ',
    'q     +41 +     m ',
    'c =   ++ ++   -   ',
    'x =     +         ',
    '                  ',
    '                  ',
    '                  ',
    '        ==        ',
    '                  ',
    '      l   l       ',
    '     k  x         ',
    '        B k       ',
    '                  ',
    '                  ',
  ],
  start: { 1: 'tamsin', 2: 'perpetua', 3: 'linnet', 4: 'finch' },
  slots: 11,
  crowd: [
    ['c', 1, 9],
    ['a', 17, 6],
    ['k', 10, 16],
  ],
  aid: {
    who: [
      ['u', 7, 4],
      ['u', 9, 4],
      ['u', 5, 7],
      ['u', 11, 6],
    ],
    note: [
      "One of the fishermen from the harbor has seen how few of you there are. He stands in front of the chapel with an ax and says that he's only here to mend the door.",
      "Some of the fishermen from the harbor have seen how few of you there are. They stand in front of the chapel with their axes and say that they're only here to mend the door.",
    ],
  },
  foes: {
    u: {
      cls: 'warrior',
      lv: 3,
      items: ['steelaxe', 'handaxe'],
      side: 'ally',
      ai: 'wait',
      sight: 4,
      name: 'One of the Fishermen',
      plus: { hp: 6, def: 4, res: 5 },
    },
    l: { cls: 'soldier', lv: 20, items: ['steellance'], ai: 'seek', to: [8, 3], sworn: true },
    x: { cls: 'fighter', lv: 19, items: ['steelaxe'], ai: 'seek', to: [8, 3] },
    q: { cls: 'mercenary', lv: 19, items: ['keensword'], ai: 'seek', to: [8, 3] },
    c: { cls: 'cavalier', lv: 19, items: ['steellance', 'ironsword'] },
    s: { cls: 'soldier', lv: 20, items: ['steellance'], ai: 'seek', to: [8, 3], sworn: true },
    a: { cls: 'archer', lv: 19, items: ['steelbow'], sworn: true },
    m: { cls: 'mage', lv: 19, items: ['bolt'] },
    k: { cls: 'knight', lv: 20, items: ['steellance'], ai: 'wait', sight: 7, sworn: true },
    K: { cls: 'knight', lv: 20, items: ['steellance'], ai: 'seek', to: [8, 3], sworn: true },
    h: { cls: 'hexer', lv: 19, items: ['gloom'] },
    g: { cls: 'gryphon', lv: 19, items: ['steellance'], sworn: true },
    p: { cls: 'cleric', lv: 19, items: ['mend'], ai: 'heal' },
    H: { cls: 'cavalier', lv: 20, items: ['steellance'], ai: 'seek', to: [8, 3] },
    B: { cls: 'bishop', lv: 11, items: ['!crest'], ai: 'none', name: 'Justiciar Locke', id: 'locke', boss: true, face: 'locke', plus: { hp: 6, def: 5 } },
  },
  waves: [
    {
      turn: 2,
      who: [
        ['s', 15, 6],
        ['x', 15, 7],
      ],
      note: 'More of the Sworn are coming off the ship.',
    },
    {
      turn: 3,
      who: [
        ['q', 0, 8],
        ['h', 0, 9],
      ],
      crowd: [['q', 0, 7]],
    },
    {
      turn: 4,
      who: [
        ['K', 8, 19],
        ['l', 5, 19],
        ['p', 4, 18],
      ],
      crowd: [['l', 9, 18]],
      note: 'A column is coming up the south road.',
    },
    {
      turn: 5,
      who: [
        ['g', 17, 9],
        ['s', 15, 5],
      ],
      crowd: [['g', 17, 10]],
    },
    {
      turn: 6,
      who: [
        ['H', 0, 8],
        ['H', 5, 19],
      ],
      note: 'Riders, on two sides!',
    },
    {
      turn: 7,
      who: [
        ['x', 15, 7],
        ['q', 0, 9],
      ],
    },
  ],
  goal: { kind: 'guard', x: 8, y: 3, turns: 8 },
  goalText: 'Hold the chapel door for 8 turns',
  how: "No foe may set foot on the gold tile in front of the chapel. The battle ends when turn 8 is over. Some of the foes don't care about you and only want to get to the door. The justiciar doesn't fight, but whoever she names is everybody's target for one turn.",
  lose: 'Lost if a foe reaches the chapel door, or if Tamsin falls.',
  lostText: 'The chapel door is open. Somebody reads the first name from the list, very quietly, and a small voice says "Here."',
  names: { by: 'locke', first: 'finch' },
  mood: 'gold',
  song: 'siege',
  before: 'c9a',
  opening: 'c9b',
  after: 'c9c',
  gold: 3000,
  houses: {
    '3,11': {
      text: [
        "This is the kitchen, and I'm not hiding, I'm stirring. Somebody has to. There will be forty hungry people in that chapel when this is over.",
        "Take the good bottle. Mother Perpetua says it's for emergencies. She has said that for thirty years.",
      ],
      item: 'elixir',
    },
    '13,11': {
      text: [
        'I keep the storeroom. Forty beds, eighty blankets, and one spear that somebody left here instead of paying.',
        "It's for riders, I think. It has always been in the way.",
      ],
      item: 'horselance',
    },
  },
  quotes: {
    locke: { fight: "Striking a justiciar. That's a separate list.", dies: 'The list... is in triplicate...' },
    perpetua: { fight: "Speak up, dear. I didn't hear a word of that." },
  },
});

add({
  id: 's4',
  no: 'Side battle',
  name: "Butter's Cliff",
  place: "Butter's Cliff",
  side: true,
  rows: [
    '^^^^^^^^^^^^^^',
    '^^..Q.^^^.^^^^',
    '^...h..^...Q^^',
    '^.f..h.f.....^',
    '^^....::...f.^',
    '^^^.f.:..h..^^',
    '^^^^..:...^^^^',
    '......:::.....',
    '.f....f.::..f.',
    '..Q..^^...:..Q',
    '....^^^^..::..',
    '^..f.^^..f.:..',
    '^^.........:.^',
    '^^^.h.::::::^^',
    '^^....:....^^^',
    '^.....:.....^^',
    '^^....:...f^^^',
  ],
  marks: [
    '              ',
    '              ',
    '     b    a   ',
    '              ',
    '   k     s    ',
    '              ',
    '       B      ',
    '              ',
    '    m         ',
    '           m  ',
    '              ',
    '  a       b   ',
    '              ',
    '              ',
    '    +2+       ',
    '    +1++      ',
    '     ++       ',
  ],
  start: { 1: 'tamsin', 2: 'signe' },
  slots: 9,
  crowd: [
    ['b', 4, 6],
    ['k', 9, 9],
    ['a', 7, 8],
    ['s', 8, 5],
    ['m', 12, 11],
  ],
  foes: {
    b: brig(14, { ai: 'wait', sight: 9, items: ['steelaxe'], name: 'Poacher' }),
    a: { cls: 'archer', lv: 13, items: ['steelbow'], ai: 'wait', sight: 9, name: 'Poacher' },
    k: { cls: 'fighter', lv: 13, items: ['halberd'], ai: 'wait', sight: 8, name: 'Poacher' },
    s: { cls: 'mage', lv: 13, items: ['bolt'], ai: 'wait', sight: 9 },
    m: { cls: 'mercenary', lv: 13, items: ['steelsword'], ai: 'wait', sight: 8 },
    r: brig(13, { ai: 'raze', name: 'Hauler', items: ['steelaxe'] }),
    R: brig(14, { ai: 'raze', name: 'Hauler', items: ['handaxe'] }),
    B: {
      cls: 'ranger',
      lv: 4,
      items: ['steelbow', 'steelsword', '!ruby'],
      ai: 'wait',
      sight: 7,
      name: 'Mother Bristow',
      id: 'crake',
      boss: true,
      face: 'crake',
      plus: { hp: 4, def: 1 },
    },
  },
  waves: [
    {
      turn: 3,
      who: [
        ['r', 0, 8],
        ['r', 13, 8],
      ],
      note: 'Haulers with ropes and a cart!',
    },
    {
      turn: 5,
      who: [
        ['R', 0, 7],
        ['R', 13, 7],
      ],
    },
  ],
  goal: { kind: 'free', need: 3 },
  goalText: 'Open the four pens before the haulers do',
  how: 'Stand at a pen and choose Open. The haulers make for the pens and take away what they find there. At least three of the four gryphons have to fly.',
  lose: 'Lost if two gryphons are hauled away, or if Tamsin falls.',
  lostText: "Two of the gryphons are gone, down the road and on a cart. This isn't how it was meant to end.",
  prize: { item: 'clifflance', text: 'The Cliff Lance is in the wagon. It is light, and strong against fliers.' },
  extra: { text: "All four gryphons are free. In the poachers' tent there is a Sapphire that nobody will miss.", item: 'bluegem' },
  mood: 'gold',
  song: 'field',
  before: 's4a',
  after: 's4c',
  gold: 1500,
  houses: Object.fromEntries((['4,1', '11,2', '2,9', '13,9'] as const).map((k, i) => [k, { text: [], scene: `s4p${i + 1}` }])),
  quotes: {
    crake: {
      fight: 'Mind the hat, dear. There are twenty kinds of feather in this hat, and one of them could be yours.',
      dies: 'My hat... somebody pick up... my hat...',
    },
  },
});
add({
  id: 's5',
  no: 'Side battle',
  name: 'The Bird Who Flew',
  place: 'Lantern Quay',
  side: true,
  rows: [
    'jjjjjjjjjjjjjjjj',
    'j..::::::::::..j',
    'j.jj:jjj:jj:jj.j',
    'j.jj:jjj:jj:jj.j',
    'j::::::::::::::j',
    'jj:jj.jj:jj:jjjj',
    'jj:jj.jj:jj:jjjj',
    'j:::::::::::...j',
    'j.jj.:...:.jj:jj',
    'j.jj.:.H.:.jj:jj',
    'j.jj.:...:.jj:jj',
    'j::::::::::::::j',
    'jj:jjj:jj:jjj:jj',
    'jj:jjj:jj:jjj:jj',
    'j::::::::::::::j',
    'ssssssssssssssss',
    'sss|~~~~~~~~ssss',
    '~~~|~~~~~~~~~~~~',
    '~~~|~~~~~~~~~~~~',
  ],
  marks: [
    '                ',
    ' W              ',
    '                ',
    '                ',
    '   l     m      ',
    '                ',
    '                ',
    '          l     ',
    '                ',
    '                ',
    '      a         ',
    '       l     ++ ',
    '                ',
    '                ',
    '  l   m    ++1+ ',
    '           3+2  ',
    '                ',
    '                ',
    '                ',
  ],
  start: { 1: 'tamsin', 2: 'linnet', 3: 'finch' },
  slots: 8,
  foes: {
    W: { cls: 'thief', lv: 13, items: [], hero: 'wren', ai: 'flee', to: [3, 18], iron: true, mov: -1 },
    l: { cls: 'soldier', lv: 14, items: ['steellance'], ai: 'watch', sight: 3 },
    m: { cls: 'mercenary', lv: 14, items: ['steelsword'], ai: 'watch', sight: 3 },
    a: { cls: 'archer', lv: 14, items: ['steelbow'], ai: 'watch', sight: 4 },
    k: { cls: 'knight', lv: 14, items: ['steellance'] },
    x: { cls: 'fighter', lv: 14, items: ['steelaxe'] },
  },
  goal: { kind: 'catch', id: 'wren' },
  goalText: 'Finch or Linnet has to talk to the thief',
  how: 'She runs for the boat at the end of the pier, and she goes around everybody in her way. Stand in the streets to slow her down. Only Finch and Linnet can talk to her. No weapon can hit her.',
  lose: 'Lost if she reaches the boat, if neither Finch nor Linnet is left to talk to her, or if Tamsin falls.',
  lostText: "The boat is already out on the black water. She doesn't look back. She never did.",
  prize: { item: 'boots', text: "She didn't come with empty hands. There is a pair of Seven-League Boots in the wagon now, and nobody asks." },
  extra: { text: 'No guard saw a thing. The man at the tax house still thinks the cat did it, and a bag of his gold is in the wagon.', gold: 1500 },
  mood: 'night',
  song: 'night',
  before: 's5a',
  opening: 's5b',
  after: 's5c',
  gold: 1500,
  houses: {
    '7,9': {
      text: [
        'Shh! They have been watching the streets all week, because somebody keeps robbing the tax house. Good for her, I say.',
        'They look very hard at whatever is right in front of them. But not one of them can see through a wall.',
      ],
      item: 'elixir',
    },
  },
  talks: [
    { a: 'finch', b: 'wren', scene: 's5t', join: true },
    { a: 'linnet', b: 'wren', scene: 's5l', join: true },
  ],
  quotes: {},
});
for (const d of [...LATER, ...PART_C, ...PART_D, ...PART_E]) add(d);
for (const d of FLOORS) add(d);
for (const d of TRIALS) Object.defineProperty(BATTLES, d.id, { value: d, enumerable: false });
for (const [id, who] of Object.entries(LEADERS))
  for (const f of Object.values(BATTLES[id]!.foes))
    if (f.id && who[f.id]?.length) {
      f.notches = who[f.id];
      f.tougher = TOUGHER[id]?.[f.id];
    }
export const ORDER = [
  'p0',
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
  'c6',
  'c7',
  'c8',
  'c9',
  'c10',
  'c11',
  'c12',
  'c13',
  'c14',
  'c15',
  'c16',
  'c17',
  'c18',
  'c19',
  'c20',
  'c21',
  'c22',
  'c23',
  'c24',
  'c25',
  'c26',
];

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
