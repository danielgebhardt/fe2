/** Terrain, weapons, items and classes: numbers only. */
import { BOOK } from './book.ts';
export type Move = 'foot' | 'armor' | 'horse' | 'wild' | 'mage' | 'hound' | 'fly';
export type Terrain = { name: string; def: number; avo: number; heal?: number; cost: Record<Move, number>; see?: boolean };
const T = (
  name: string,
  def: number,
  avo: number,
  foot: number,
  armor: number,
  horse: number,
  wild: number,
  mage: number,
  o: Partial<Terrain> = {},
): Terrain => ({
  name,
  def,
  avo,
  cost: { foot, armor, horse, wild, mage, hound: wild >= 99 ? 99 : wild > 2 ? 2 : 1, fly: foot >= 99 && !o.see ? 99 : 1 },
  ...o,
});
const X = 99;
/** by the letter used in the maps; whatever nobody can cross but a flier has `see` */
export const TERRAIN: Record<string, Terrain> = {
  '.': T('Plain', 0, 0, 1, 1, 1, 1, 1),
  ',': T('Meadow', 0, 0, 1, 1, 1, 1, 1),
  ':': T('Road', 0, 0, 1, 1, 1, 1, 1),
  f: T('Forest', 1, 20, 2, 3, 3, 2, 2),
  F: T('Thicket', 0, 0, X, X, X, X, X, { see: true }),
  h: T('Hill', 1, 20, 2, 3, 4, 2, 3),
  '^': T('Mountain', 2, 30, 4, X, X, 3, X, { see: true }),
  s: T('Sand', 0, 5, 1, 2, 2, 1, 1),
  '~': T('River', 0, 0, X, X, X, X, X, { see: true }),
  w: T('Ford', 0, 0, 2, 3, 3, 2, 2),
  '=': T('Bridge', 0, 0, 1, 1, 1, 1, 1),
  '|': T('Bridge', 0, 0, 1, 1, 1, 1, 1),
  H: T('House', 0, 10, 1, 1, 1, 1, 1),
  V: T('Village', 0, 10, 1, 1, 1, 1, 1),
  v: T('Village', 0, 0, X, X, X, X, X, { see: true }),
  r: T('Ruins', 0, 10, 1, 1, 1, 1, 1),
  T: T('Fort', 2, 20, 1, 2, 2, 1, 1, { heal: 20 }),
  C: T('Gate', 3, 20, 1, 1, 1, 1, 1, { heal: 10 }),
  c: T('Castle', 0, 0, X, X, X, X, X, { see: true }),
  a: T('Armory', 0, 10, 1, 1, 1, 1, 1),
  o: T('Shop', 0, 10, 1, 1, 1, 1, 1),
  '#': T('Wall', 0, 0, X, X, X, X, X),
  _: T('Low window', 1, 20, 3, 3, 3, 3, 3),
  i: T('Floor', 0, 0, 1, 1, 1, 1, 1),
  p: T('Pillar', 1, 20, 2, 3, 3, 2, 2),
  D: T('Door', 0, 0, X, X, X, X, X),
  X: T('Chest', 0, 0, 1, 1, 1, 1, 1),
  x: T('Opened chest', 0, 0, 1, 1, 1, 1, 1),
  S: T('Throne', 3, 30, 1, 1, 1, 1, 1, { heal: 10 }),
  u: T('Stairs', 0, 0, 1, 1, 1, 1, 1),
  K: T('Cliff', 0, 0, X, X, X, X, X, { see: true }),
  e: T('Fence', 0, 0, X, X, X, X, X, { see: true }),
  m: T('Marsh', 0, 10, 2, 3, 3, 2, 2),
  g: T('Graves', 1, 10, 1, 1, 2, 1, 1),
  k: T('Crops', 0, 10, 1, 2, 2, 1, 1),
  M: T('Mill', 0, 0, X, X, X, X, X, { see: true }),
  B: T('Barricade', 0, 0, X, X, X, X, X, { see: true }),
  b: T('Cracked barricade', 0, 0, X, X, X, X, X, { see: true }),
  G: T('Portcullis', 0, 0, X, X, X, X, X, { see: true }),
  ...Object.fromEntries('1234'.split('').map((n) => [n, T(`Plate ${n}`, 0, 0, 1, 1, 1, 1, 1)])),
  O: T('Raised portcullis', 1, 10, 1, 1, 1, 1, 1),
  z: T('Tidal sand', 0, 0, 1, 2, 2, 1, 1),
  P: T('Deck', 0, 10, 1, 1, 1, 1, 1),
  Q: T('Gryphon pen', 0, 10, 1, 1, 1, 1, 1),
  q: T('Empty pen', 0, 10, 1, 1, 1, 1, 1),
  A: T('Chapel', 0, 0, X, X, X, X, X, { see: true }),
  n: T('Chapel steps', 1, 10, 1, 1, 2, 1, 1),
  j: T('House', 0, 0, X, X, X, X, X, { see: true }),
  d: T('Seated dead', 1, 10, 1, 1, 2, 1, 1),
  R: T('Cold brazier', 0, 0, X, X, X, X, X, { see: true }),
  U: T('Burning brazier', 0, 0, X, X, X, X, X, { see: true }),
  Y: T('Lever', 0, 0, X, X, X, X, X),
  y: T('Lever', 0, 0, X, X, X, X, X),
  E: T('Barge', 0, 0, 1, 1, 1, 1, 1),
  J: T('Landing', 0, 0, 1, 1, 1, 1, 1),
  Z: T('Hole', 0, 0, X, X, X, X, X, { see: true }),
  t: T('Standing stone', 0, 0, X, X, X, X, X, { see: true }),
  N: T('Speaking stone', 1, 10, 1, 1, 1, 1, 1),
  l: T('Bell', 1, 10, 1, 1, 1, 1, 1),
  W: T('Winch', 0, 10, 1, 1, 1, 1, 1),
  I: T('Sunken ferry', 0, 0, X, X, X, X, X, { see: true }),
  '%': T('Table', 0, 0, X, X, X, X, X, { see: true }),
  '&': T('Log pile', 0, 0, X, X, X, X, X, { see: true }),
  '!': T('Fire', 0, 0, X, X, X, X, X),
  $: T('The First Banner', 0, 0, 1, 1, 1, 1, 1),
  ';': T('The loose end', 0, 0, 1, 1, 1, 1, 1),
  '[': T('Bookshelf', 1, 20, 2, 3, 3, 2, 2),
  ')': T('People in the snow', 1, 10, 1, 1, 2, 1, 1),
  // the coast and its ice: `*` holds, `/` is gone after the next turn
  '*': T('Ice', 0, 0, 1, 1, 1, 1, 1),
  '/': T('Cracked ice', 0, 0, 1, 1, 1, 1, 1),
  '@': T('Pressed ice', 0, 10, 2, 3, 3, 2, 2),
  '}': T('Sledge', 1, 20, 2, 3, 3, 2, 2),
  '0': T('Nets', 0, -20, 2, 3, 3, 2, 2),
  '9': T('Roof', 1, 10, 3, X, X, 3, 3, { see: true }),
  '<': T('Fishing boat', 0, 10, 1, 2, X, 1, 1, { see: true }),
  '{': T('Sheep wall', 0, 0, X, X, 2, X, X, { see: true }),
  '(': T('Longhouse', 0, 0, X, X, X, X, X, { see: true }),
  '>': T('Lighthouse', 0, 0, X, X, X, X, X, { see: true }),
  L: T("Lord's tent", 2, 10, 1, 1, 1, 1, 1, { heal: 10 }),
};

export type Kind = 'sword' | 'lance' | 'axe' | 'bow' | 'anima' | 'light' | 'dark' | 'staff';
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export const RANKS: [Rank, number][] = [
  ['E', 1],
  ['D', 31],
  ['C', 71],
  ['B', 121],
  ['A', 181],
  ['S', 251],
];
export const rankOf = (wexp: number): Rank | null => [...RANKS].reverse().find(([, n]) => wexp >= n)?.[0] ?? null;
export const need = (r: Rank) => RANKS.find(([k]) => k === r)![1];

export type Trait = 'armor' | 'horse' | 'fly' | 'sworn';
export type Item = {
  id: string;
  name: string;
  kind: Kind | 'use' | 'key';
  rank?: Rank;
  mt?: number;
  hit?: number;
  crit?: number;
  wt?: number;
  range?: [number, number];
  uses: number;
  price: number;
  text: string;
  eff?: Trait[];
  brave?: boolean;
  drain?: boolean;
  /** reaches farther than two tiles only at whoever of the company bleeds most (`rules/unwilling.ts`) */ trail?: boolean;
  reverse?: boolean;
  poison?: boolean;
  only?: string;
  /** never wears out */ lasting?: boolean;
  /** the other half of it: stronger while somebody of one's own right beside has that one */ pair?: string;
  magic?: boolean;
  heal?: number;
  wexp?: number;
  look?: string;
  plus?: Partial<Record<string, number>>;
  use?: 'heal' | 'cure' | 'key' | 'chest' | 'door' | 'promote' | 'boost' | 'torch' | 'carry' | 'sell';
  amount?: number;
  stat?: string;
  staff?: 'heal' | 'physic' | 'cure' | 'barrier' | 'rescue' | 'sleep' | 'silence' | 'mend';
};
export const ITEMS: Record<string, Item> = {};
const W = (
  id: string,
  name: string,
  kind: Kind,
  rank: Rank,
  mt: number,
  hit: number,
  crit: number,
  wt: number,
  range: [number, number],
  uses: number,
  price: number,
  text: string,
  o: Partial<Item> = {},
) => (ITEMS[id] = { id, name, kind, rank, mt, hit, crit, wt, range, uses, price, text, ...o });
const R1: [number, number] = [1, 1],
  R12: [number, number] = [1, 2],
  R2: [number, number] = [2, 2];
W('ironsword', 'Iron Sword', 'sword', 'E', 5, 90, 0, 5, R1, 46, 460, 'Plain, light and reliable.');
W('slimsword', 'Slim Sword', 'sword', 'E', 4, 100, 10, 2, R1, 30, 480, 'So light that anyone can swing it fast. It sometimes lands a critical hit.');
W('steelsword', 'Steel Sword', 'sword', 'D', 8, 80, 0, 7, R1, 30, 600, 'Hits harder than iron, but it is heavy.');
W('silversword', 'Silver Sword', 'sword', 'A', 13, 80, 0, 8, R1, 20, 1500, 'A fine blade for an expert.');
W('keensword', 'Keen Edge', 'sword', 'C', 9, 75, 30, 7, R1, 20, 1300, 'Lands critical hits often.');
W('armorsword', 'Estoc', 'sword', 'D', 8, 80, 0, 7, R1, 18, 1260, 'Finds the gaps in armor. Strong against armored foes.', { eff: ['armor'] });
W('horsesword', 'Longblade', 'sword', 'D', 6, 80, 0, 9, R1, 16, 1200, 'Reaches a rider. Strong against horses.', { eff: ['horse'] });
W('lancesword', 'Lancebreaker', 'sword', 'C', 10, 80, 5, 9, R1, 15, 1800, 'Turns the weapon triangle around.', { reverse: true });
W('windsword', 'Gale Sword', 'sword', 'B', 9, 70, 0, 9, R12, 40, 8000, 'Throws a blade of wind at a foe two tiles away.', { magic: true });
W('pennon', 'Pennon Blade', 'sword', 'E', 7, 95, 10, 4, R1, 40, 0, "Tamsin's own sword. Strong against armor and horses. It never wears out.", {
  eff: ['armor', 'horse'],
  only: 'tamsin',
  lasting: true,
  look: 'rapier',
});
W('ironlance', 'Iron Lance', 'lance', 'E', 7, 80, 0, 8, R1, 45, 360, 'Plain and reliable.');
W('slimlance', 'Slim Lance', 'lance', 'E', 5, 85, 10, 4, R1, 30, 450, 'Easy to aim and to carry. It sometimes lands a critical hit.');
W('steellance', 'Steel Lance', 'lance', 'D', 10, 75, 0, 10, R1, 30, 480, 'Hits harder than iron, but it is heavy.');
W('silverlance', 'Silver Lance', 'lance', 'A', 14, 75, 0, 10, R1, 20, 1200, 'A fine lance for an expert.');
W('javelin', 'Javelin', 'lance', 'E', 6, 65, 0, 11, R12, 20, 400, 'Can be thrown at a foe two tiles away.', { look: 'javelin' });
W('steeljavelin', 'Steel Javelin', 'lance', 'C', 9, 65, 0, 12, R12, 20, 1100, 'Can be thrown at a foe two tiles away. Heavier than most, and harder.', {
  look: 'javelin',
});
W('silverjavelin', 'Silver Javelin', 'lance', 'A', 12, 70, 0, 11, R12, 15, 2200, 'Can be thrown at a foe two tiles away. For an expert.', {
  look: 'javelin',
});
W('horselance', 'Horseslayer', 'lance', 'D', 7, 70, 0, 13, R1, 16, 1040, 'Strong against horses.', { eff: ['horse'] });
W('keenlance', 'Keen Lance', 'lance', 'C', 10, 70, 30, 9, R1, 20, 1200, 'Lands critical hits often.');
W('clifflance', 'Cliff Lance', 'lance', 'D', 8, 85, 5, 4, R1, 35, 1900, 'Light enough to hold in the wind. Strong against fliers.', { eff: ['fly'] });
W('ironaxe', 'Iron Axe', 'axe', 'E', 8, 75, 0, 10, R1, 45, 270, 'Strong, but easy to dodge.');
W('steelaxe', 'Steel Axe', 'axe', 'D', 11, 70, 0, 12, R1, 30, 360, 'Hits very hard when it hits.');
W('silveraxe', 'Silver Axe', 'axe', 'A', 15, 70, 0, 12, R1, 20, 1000, 'A fine axe for an expert.');
W('handaxe', 'Hand Axe', 'axe', 'E', 7, 60, 0, 12, R12, 20, 300, 'Can be thrown at a foe two tiles away.', { look: 'handaxe' });
W('steelhandaxe', 'Steel Hand Axe', 'axe', 'C', 10, 60, 0, 13, R12, 20, 1000, 'Can be thrown at a foe two tiles away. It comes back, more or less.', {
  look: 'handaxe',
});
W('silverhandaxe', 'Silver Hand Axe', 'axe', 'A', 13, 65, 0, 12, R12, 15, 2000, 'Can be thrown at a foe two tiles away. For an expert.', {
  look: 'handaxe',
});
W('hammer', 'Hammer', 'axe', 'D', 10, 55, 0, 15, R1, 20, 800, 'Strong against armored foes.', { eff: ['armor'] });
W('halberd', 'Halberd', 'axe', 'D', 10, 60, 0, 15, R1, 18, 810, 'Strong against horses.', { eff: ['horse'] });
W('keenaxe', 'Keen Axe', 'axe', 'C', 11, 65, 30, 11, R1, 20, 1000, 'Lands critical hits often.');
W('ironbow', 'Iron Bow', 'bow', 'E', 6, 85, 0, 5, R2, 45, 540, 'Hits from two tiles away. Strong against fliers.', { eff: ['fly'] });
W('steelbow', 'Steel Bow', 'bow', 'D', 9, 75, 0, 6, R2, 30, 720, 'A stiffer bow. Strong against fliers.', { eff: ['fly'] });
W('shortbow', 'Short Bow', 'bow', 'D', 5, 85, 10, 3, R2, 22, 440, 'Quick to draw, light, and good for a lucky shot. Strong against fliers.', { eff: ['fly'] });
W('longbow', 'Longbow', 'bow', 'D', 5, 75, 0, 10, [2, 3], 20, 2000, 'Hits from up to three tiles away. Strong against fliers.', { eff: ['fly'] });
W(
  'huntbow',
  'Hunting Bow',
  'bow',
  'E',
  7,
  80,
  0,
  6,
  [2, 4],
  40,
  900,
  'Hits from two tiles away, and whoever of the other side has lost the most blood from up to four. Strong against fliers.',
  {
    eff: ['fly'],
    trail: true,
  },
);
W(
  'sealbow',
  'Seal Bow',
  'bow',
  'E',
  8,
  90,
  5,
  5,
  R2,
  45,
  2400,
  'Horn and driftwood, bound with sinew. It shoots straight in any wind. Strong against fliers.',
  {
    eff: ['fly'],
  },
);
W('silverbow', 'Silver Bow', 'bow', 'A', 13, 75, 0, 6, R2, 20, 1600, 'A fine bow for an expert. Strong against fliers.', { eff: ['fly'] });
W('ember', 'Ember', 'anima', 'E', 5, 90, 0, 4, R12, 40, 560, 'A tongue of flame.', { magic: true, look: 'fire' });
W('bolt', 'Skybolt', 'anima', 'D', 8, 80, 5, 6, R12, 35, 700, 'Calls lightning down on one foe.', { magic: true, look: 'bolt' });
W('blaze', 'Blaze', 'anima', 'C', 10, 85, 0, 8, R12, 30, 1200, 'A pillar of fire.', { magic: true, look: 'fire' });
W('frost', 'Rime', 'anima', 'B', 12, 75, 0, 9, R12, 25, 1800, 'Spears of ice.', { magic: true, look: 'ice' });
W('gleam', 'Gleam', 'light', 'E', 4, 95, 5, 6, R12, 35, 630, 'A lance of light.', { magic: true, look: 'light' });
W('dawnray', 'Dawnray', 'light', 'C', 8, 90, 10, 8, R12, 25, 1500, 'The first light of morning, all at once.', { magic: true, look: 'light' });
W('gloom', 'Gloom', 'dark', 'E', 7, 80, 0, 8, R12, 45, 900, 'Shadows with teeth.', { magic: true, look: 'dark' });
W('leech', 'Leech', 'dark', 'C', 9, 75, 0, 10, R12, 20, 2000, 'The caster heals by the harm it does.', { magic: true, drain: true, look: 'dark' });
W('nettle', 'Nettle Word', 'dark', 'D', 9, 90, 15, 5, R12, 35, 7000, 'A word that stings. It lands critical hits now and then.', { magic: true, look: 'dark' });
// one of each: every town has a single one to sell (`special` in story/route.ts)
W('oldfaithful', 'Old Faithful', 'lance', 'E', 8, 90, 5, 7, R1, 80, 1800, 'An old lance with a new shaft. It lasts almost twice as long as any other.');
W('riverblade', 'River Blade', 'sword', 'D', 9, 90, 10, 6, R1, 45, 4000, 'Thin as reeds and hard to see coming. The smith made only one.');
W('twicesigned', 'Twice-Signed Sword', 'sword', 'C', 7, 75, 0, 9, R1, 30, 9500, 'Whoever attacks with it strikes twice, one blow right after the other.', {
  brave: true,
});
W('anchor', 'Little Anchor', 'axe', 'D', 13, 70, 0, 14, R1, 35, 6000, 'It held a boat once. Strong against armor and horses.', { eff: ['armor', 'horse'] });
W('gatebow', 'Gatehouse Bow', 'bow', 'D', 9, 80, 5, 8, [2, 3], 40, 8000, 'Hits from up to three tiles away, and hard. Strong against fliers.', {
  eff: ['fly'],
});
W('undertow', 'Undertow', 'anima', 'D', 9, 85, 0, 7, R12, 35, 7500, 'A wave out of nowhere. The caster heals by the harm it does.', {
  magic: true,
  drain: true,
  look: 'ice',
});
W('harpoon', 'Harpoon', 'lance', 'D', 10, 80, 5, 9, R12, 40, 9000, 'Can be thrown at a foe two tiles away, and hits harder than any javelin.', {
  look: 'javelin',
});
W('lantern', "Watchman's Lantern", 'light', 'D', 8, 90, 0, 7, [1, 3], 35, 8500, 'Its light reaches foes up to three tiles away.', {
  magic: true,
  look: 'light',
});
W('crookedlance', 'Crooked Lance', 'lance', 'D', 11, 85, 5, 9, R1, 35, 7500, 'Nobody can tell where it will come from. Turns the weapon triangle around.', {
  reverse: true,
});
// from side battles
W('nearside', 'Nearside Lance', 'lance', 'D', 9, 85, 5, 7, R1, 45, 2400, 'Half of a pair. Stronger while somebody with the Offside Lance stands beside you.', {
  pair: 'offside',
});
W('offside', 'Offside Lance', 'lance', 'D', 9, 85, 5, 7, R1, 45, 2400, 'Half of a pair. Stronger while somebody with the Nearside Lance stands beside you.', {
  pair: 'nearside',
});
W('boathook', 'Boat Hook', 'axe', 'D', 11, 75, 0, 11, R12, 40, 6000, 'A long pole with an iron hook. It also reaches a foe two tiles away.');
W('wardenlance', "Warden's Lance", 'lance', 'C', 12, 80, 10, 9, R1, 45, 6000, 'The lance of the lords of Ferrers. Strong against armor and horses.', {
  eff: ['armor', 'horse'],
});
W('winglance', 'Wing Lance', 'lance', 'C', 8, 80, 0, 8, R1, 30, 9000, 'Eleven riders gave it to their captain. It strikes twice when you attack.', {
  brave: true,
});
W('rosamund', "Rosamund's Sword", 'sword', 'D', 13, 95, 10, 5, R1, 40, 0, "It belonged to Tamsin's mother. It never wears out.", {
  only: 'tamsin',
  lasting: true,
});
W('rosamundold', "Rosamund's Sword", 'sword', 'D', 13, 95, 10, 5, R1, 40, 0, 'It is new, and it was expensive.', { lasting: true });
W('poacherbow', "Poacher's Bow", 'bow', 'C', 11, 80, 10, 7, [2, 3], 40, 7000, 'It reaches as far as the old oak, three tiles. Strong against fliers.', {
  eff: ['fly'],
});
W('candlelight', 'Candlelight', 'light', 'C', 11, 95, 10, 6, R12, 35, 9000, 'Somebody wrote it down who had to read at night. It is very hard to blow out.', {
  magic: true,
  look: 'light',
});
W('marginalia', 'Marginalia', 'anima', 'C', 7, 85, 10, 7, R12, 30, 9000, 'A note at the edge of another spell. Whoever attacks with it strikes twice.', {
  magic: true,
  brave: true,
  look: 'bolt',
});
W('curtainrod', 'Curtain Rod', 'lance', 'D', 12, 85, 10, 10, R1, 40, 9500, 'It is from the palace, and it is made of solid steel. Strong against fliers.', {
  eff: ['fly'],
});
W('pieknife', 'Pie Knife', 'sword', 'E', 6, 100, 15, 2, R1, 45, 7000, 'It has been sharpened a great deal. Whoever attacks with it strikes twice.', {
  brave: true,
});
W('pan', 'Frying Pan', 'axe', 'E', 4, 75, 0, 6, R1, 60, 40, 'It was made for eggs.');
W('beak', 'Beak', 'axe', 'E', 9, 95, 10, 2, R1, 99, 0, 'It looks harmless on a pond.', { lasting: true, look: 'teeth' });
W('wingbeat', 'Wingbeat', 'axe', 'E', 6, 80, 0, 4, [1, 2], 99, 0, 'It throws a lot of water, and most of it hits.', { lasting: true, look: 'teeth' });
W('teeth', 'Teeth', 'sword', 'E', 6, 90, 5, 2, R1, 99, 0, 'They never wear out.', { lasting: true, look: 'teeth' });
const S = (
  id: string,
  name: string,
  rank: Rank,
  uses: number,
  price: number,
  range: [number, number],
  staff: Item['staff'],
  text: string,
  heal = 0,
  wexp = 2,
) => (ITEMS[id] = { id, name, kind: 'staff', rank, uses, price, range, staff, text, heal, wexp });
S('heal', 'Heal', 'E', 30, 600, R1, 'heal', 'Restores health to an ally next to you.', 10);
S('mend', 'Mend', 'D', 20, 1000, R1, 'mend', 'Restores a lot of health to an ally next to you.', 20, 3);
S('physic', 'Physic', 'B', 15, 3750, [1, 9], 'physic', 'Restores health to an ally far away.', 10, 5);
S('bell', 'Morning Bell', 'D', 30, 6000, [1, 4], 'physic', 'Restores health to an ally up to four tiles away.', 10, 3);
S('restore', 'Restore', 'C', 10, 1200, R1, 'cure', 'Cures poison.', 0, 4);
S('barrier', 'Ward', 'C', 15, 2250, R1, 'barrier', "Raises an ally's resistance for a while.", 0, 4);
const U = (id: string, name: string, uses: number, price: number, use: Item['use'], text: string, o: Partial<Item> = {}) =>
  (ITEMS[id] = { id, name, kind: 'use', uses, price, use, text, ...o });
U('vulnerary', 'Tonic', 3, 300, 'heal', 'Restores 10 health.', { amount: 10 });
U('elixir', 'Elixir', 3, 3000, 'heal', 'Restores all health.', { amount: 99 });
U('antitoxin', 'Antitoxin', 3, 450, 'cure', 'Cures poison.');
U('torch', 'Torch', 3, 500, 'torch', 'In the dark, whoever lights it sees three tiles farther for five turns.');
U('chestkey', 'Chest Key', 1, 300, 'chest', 'Opens one chest.');
U('doorkey', 'Door Key', 1, 50, 'door', 'Opens one door.');
U('lockpick', 'Lockpick', 15, 1200, 'key', 'A thief opens chests and doors with it.', { only: 'thief' });
for (const [id, name, stat, n, text] of [
  ['silkheart', 'Heart Charm', 'hp', 7, 'Raises health by 7 for good.'],
  ['powerring', 'Ring of Might', 'pow', 2, 'Raises strength or magic by 2 for good.'],
  ['secretbook', 'Old Fencing Book', 'skl', 2, 'Raises skill by 2 for good.'],
  ['swiftband', 'Swift Band', 'spd', 2, 'Raises speed by 2 for good.'],
  ['luckycoin', 'Lucky Coin', 'lck', 2, 'Raises luck by 2 for good.'],
  ['dragonscale', 'Wyvern Scale', 'def', 2, 'Raises defense by 2 for good.'],
  ['talisman', 'Talisman', 'res', 2, 'Raises resistance by 2 for good.'],
  ['boots', 'Seven-League Boots', 'mov', 2, 'Raises movement by 2 for good.'],
  ['bodyband', 'Body Band', 'con', 2, 'Raises build by 2 for good.'],
] as const)
  U(id, name, 1, 8000, 'boost', text, { stat, amount: n });
U('thedoor', 'The Door', 1, 4000, 'carry', 'The door of a candle shop. As long as somebody carries it, arrows do no harm to them.');
U('crest', "Knight's Crest", 1, 10000, 'promote', 'Promotes somebody of level 10 or higher.');
U('ruby', 'Ruby', 1, 5000, 'sell', 'Worth 2,500 gold in a shop.');
U('bluegem', 'Sapphire', 1, 10000, 'sell', 'Worth 5,000 gold in a shop.');
U('purse', "Purser's Purse", 1, 12000, 'sell', 'Very heavy, and none of it was his. Worth 6,000 gold in a shop.');

export const STATS = ['hp', 'pow', 'skl', 'spd', 'lck', 'def', 'res', 'con'] as const;
export type Stat = (typeof STATS)[number];
export type Stats = Record<Stat, number>;
export const stats = (hp: number, pow: number, skl: number, spd: number, lck: number, def: number, res: number, con: number): Stats => ({
  hp,
  pow,
  skl,
  spd,
  lck,
  def,
  res,
  con,
});

export type Class = {
  id: string;
  name: string;
  text: string;
  tier: 1 | 2;
  move: number;
  type: Move;
  kinds: Partial<Record<Kind, number>>;
  base: Stats;
  cap: Stats;
  /** how fast foes of this class grow, in percent */ grow: Stats;
  /** added at promotion */ gain?: Stats;
  to?: string[];
  traits?: Trait[];
  crit?: number;
  power: number;
  canto?: boolean;
  /** lets somebody beside them act once more */ plays?: boolean;
  /** not a person: it is carried, and fire is the end of it */ thing?: boolean;
  steal?: boolean;
  lock?: boolean;
  magic?: boolean;
  figure: string;
  raze?: boolean;
};
export const CLASSES: Record<string, Class> = {};
const C = (
  id: string,
  name: string,
  tier: 1 | 2,
  move: number,
  type: Move,
  kinds: Class['kinds'],
  base: number[],
  grow: number[],
  text: string,
  o: Partial<Class> = {},
) => {
  const s = (a: number[]) => stats(...(a as [number, number, number, number, number, number, number, number]));
  CLASSES[id] = {
    id,
    name,
    text,
    tier,
    move,
    type,
    kinds,
    base: s(base),
    grow: s(grow),
    cap: tier === 1 ? stats(60, 20, 20, 20, 30, 20, 20, 20) : stats(60, 26, 27, 27, 30, 25, 24, 25),
    power: 3,
    figure: id,
    ...o,
  };
};
/**
 * How far each number of a class can go. On the scale of 40 levels nobody ever stands still, with or without a crest: the first class has room for all of them, and the second for exactly what the promotion
 * adds on top of it. So it makes no difference in the end when somebody is promoted (`tests/outside.test.ts`). The shorter scale has the limits of the class itself.
 */
export const capOf = (c: Class): Stats => {
  if (!BOOK.long) return c.cap;
  const room = stats(90, 50, 50, 50, 50, 50, 50, 20);
  if (c.tier === 2) for (const s of STATS) room[s] += c.gain?.[s] ?? 0;
  return room;
};
//                                                          hp pw sk sp lk df rs cn    growths
C(
  'squire',
  'Squire',
  1,
  5,
  'foot',
  { sword: 1 },
  [16, 4, 5, 6, 0, 3, 1, 6],
  [70, 40, 50, 55, 40, 30, 25, 0],
  'A young noble who fights at the front and carries the banner.',
  { to: ['banneret'] },
);
C(
  'banneret',
  'Banneret',
  2,
  7,
  'horse',
  { sword: 71, lance: 31 },
  [20, 7, 8, 9, 0, 6, 4, 8],
  [70, 40, 50, 55, 40, 30, 25, 0],
  'A knight who leads others under a banner of their own.',
  { gain: stats(4, 3, 2, 2, 0, 3, 4, 2), traits: ['horse'], canto: true },
);
C(
  'heir',
  'Heir',
  1,
  5,
  'foot',
  { lance: 1 },
  [18, 6, 5, 5, 0, 5, 1, 8],
  [75, 45, 40, 40, 35, 35, 20, 0],
  'The next lord of a great house, trained with the lance.',
  { to: ['warden'] },
);
C(
  'warden',
  'Warden',
  2,
  6,
  'foot',
  { lance: 71, axe: 31 },
  [22, 9, 8, 7, 0, 8, 4, 10],
  [75, 45, 40, 40, 35, 35, 20, 0],
  'A lord of the country in full armor.',
  { gain: stats(4, 3, 2, 2, 0, 3, 3, 2) },
);
// the two who lead: what they become later is a matter of the story
C(
  'ward',
  'Ward',
  1,
  5,
  'foot',
  { sword: 1 },
  [17, 4, 5, 6, 0, 3, 2, 7],
  [70, 40, 50, 50, 40, 30, 30, 0],
  'Raised in a house that is not their own, and taught the sword there.',
);
C(
  'drover',
  'Drover',
  1,
  5,
  'foot',
  { axe: 1 },
  [19, 6, 3, 5, 0, 3, 0, 9],
  [80, 50, 40, 45, 35, 25, 15, 0],
  'Has kept sheep, dogs and strangers in order, and swings an axe.',
);
C(
  'huntsman',
  'Huntsman',
  1,
  5,
  'foot',
  { bow: 1, axe: 1 },
  [20, 5, 5, 5, 0, 4, 1, 9],
  [80, 45, 45, 45, 25, 25, 15, 0],
  'Follows a trail for days. A bow from far away, an axe up close.',
);
C('soldier', 'Soldier', 1, 5, 'foot', { lance: 1 }, [18, 4, 1, 1, 0, 3, 0, 7], [70, 45, 35, 35, 20, 25, 10, 0], 'A trained man or woman with a spear.', {
  to: ['halberdier', 'general'],
  power: 2,
});
C('halberdier', 'Halberdier', 2, 6, 'foot', { lance: 71, axe: 31 }, [22, 8, 6, 6, 0, 7, 3, 10], [75, 50, 45, 40, 25, 25, 15, 0], 'A master of long weapons.', {
  gain: stats(4, 3, 3, 3, 0, 2, 2, 1),
});
C(
  'knight',
  'Knight',
  1,
  4,
  'armor',
  { lance: 1 },
  [18, 5, 3, 1, 0, 9, 0, 13],
  [80, 45, 35, 25, 25, 40, 10, 0],
  'Heavy armor turns most blades. Slow, and weak to magic.',
  { to: ['general', 'greatknight'], traits: ['armor'] },
);
C('general', 'General', 2, 5, 'armor', { lance: 71, axe: 31, sword: 31 }, [23, 9, 6, 4, 0, 13, 3, 15], [85, 50, 40, 25, 25, 45, 15, 0], 'A walking fortress.', {
  gain: stats(4, 3, 3, 3, 0, 4, 3, 2),
  traits: ['armor'],
});
C(
  'greatknight',
  'Great Knight',
  2,
  6,
  'horse',
  { lance: 71, axe: 31, sword: 31 },
  [21, 9, 6, 6, 0, 11, 2, 13],
  [80, 45, 40, 35, 25, 40, 15, 0],
  'Heavy armor on a heavy horse.',
  { gain: stats(3, 2, 2, 3, 0, 2, 2, 1), traits: ['armor', 'horse'], canto: true },
);
C(
  'cavalier',
  'Cavalier',
  1,
  7,
  'horse',
  { sword: 1, lance: 1 },
  [18, 5, 4, 5, 0, 5, 0, 9],
  [75, 40, 40, 40, 30, 25, 15, 0],
  'Rides far, strikes and rides on.',
  { to: ['paladin', 'greatknight'], traits: ['horse'], canto: true },
);
C(
  'paladin',
  'Paladin',
  2,
  8,
  'horse',
  { sword: 71, lance: 71 },
  [22, 7, 6, 7, 0, 8, 4, 11],
  [75, 40, 45, 40, 30, 25, 20, 0],
  'A knight on horseback who is at home anywhere.',
  { gain: stats(3, 2, 2, 2, 0, 3, 3, 2), traits: ['horse'], canto: true },
);
C('fighter', 'Fighter', 1, 5, 'foot', { axe: 1 }, [20, 6, 2, 4, 0, 2, 0, 11], [85, 55, 35, 35, 30, 15, 10, 0], 'All strength and very little armor.', {
  to: ['warrior', 'champion'],
});
C(
  'warrior',
  'Warrior',
  2,
  6,
  'foot',
  { axe: 71, bow: 31 },
  [25, 9, 5, 6, 0, 5, 3, 13],
  [85, 55, 40, 35, 30, 20, 15, 0],
  'An axe up close and a bow for the rest.',
  { gain: stats(5, 2, 2, 2, 0, 3, 3, 2) },
);
C(
  'champion',
  'Champion',
  2,
  6,
  'foot',
  { sword: 71, axe: 71 },
  [22, 7, 9, 9, 0, 7, 3, 11],
  [80, 45, 50, 45, 30, 25, 15, 0],
  'Has seen every kind of fight and won most of them.',
  { gain: stats(4, 1, 3, 2, 0, 2, 2, 1) },
);
C('mercenary', 'Mercenary', 1, 5, 'foot', { sword: 1 }, [18, 4, 8, 8, 0, 4, 0, 9], [80, 40, 50, 45, 30, 25, 10, 0], 'Quick, precise and paid for it.', {
  to: ['champion', 'ranger'],
});
C(
  'duelist',
  'Duelist',
  1,
  5,
  'foot',
  { sword: 1 },
  [16, 4, 9, 10, 0, 2, 0, 7],
  [70, 35, 50, 55, 35, 15, 15, 0],
  'Strikes twice before most people strike once.',
  { to: ['swordmaster', 'shade'] },
);
C(
  'swordmaster',
  'Swordmaster',
  2,
  6,
  'foot',
  { sword: 121 },
  [21, 6, 11, 12, 0, 5, 3, 8],
  [70, 35, 55, 55, 35, 15, 20, 0],
  'Finds the one opening that ends a fight. Lands critical hits more often.',
  { gain: stats(5, 2, 2, 1, 0, 3, 2, 1), crit: 15 },
);
C(
  'archer',
  'Archer',
  1,
  5,
  'foot',
  { bow: 1 },
  [18, 4, 3, 3, 0, 3, 0, 7],
  [70, 40, 50, 40, 35, 20, 15, 0],
  "Hits from two tiles away, but can't strike back up close.",
  { to: ['marksman', 'ranger'] },
);
C(
  'marksman',
  'Marksman',
  2,
  6,
  'foot',
  { bow: 121 },
  [21, 7, 6, 5, 0, 5, 2, 9],
  [70, 45, 60, 40, 35, 20, 15, 0],
  'Never wastes an arrow. Lands critical hits more often.',
  { gain: stats(3, 3, 3, 3, 0, 2, 2, 1), crit: 10 },
);
C('ranger', 'Ranger', 2, 7, 'horse', { bow: 71, sword: 31 }, [21, 6, 7, 7, 0, 5, 3, 10], [75, 40, 50, 45, 35, 20, 15, 0], 'A bow, a blade and a fast horse.', {
  gain: stats(3, 2, 2, 2, 0, 2, 2, 1),
  traits: ['horse'],
  canto: true,
});
C(
  'thief',
  'Thief',
  1,
  6,
  'foot',
  { sword: 1 },
  [16, 3, 1, 9, 0, 2, 0, 6],
  [60, 30, 45, 60, 45, 15, 20, 0],
  'Opens locks, and takes what a slower foe carries.',
  { to: ['shade', 'rogue'], steal: true, lock: true, power: 2 },
);
C('rogue', 'Rogue', 2, 6, 'foot', { sword: 71 }, [19, 5, 3, 12, 0, 4, 2, 7], [60, 30, 45, 60, 45, 15, 25, 0], 'Needs no key for any lock.', {
  gain: stats(2, 1, 1, 0, 0, 2, 2, 1),
  steal: true,
  lock: true,
  power: 2,
});
C(
  'shade',
  'Shade',
  2,
  6,
  'foot',
  { sword: 71 },
  [18, 6, 5, 12, 0, 4, 2, 7],
  [65, 40, 50, 60, 35, 15, 20, 0],
  'Nobody sees a shade twice. Lands critical hits more often.',
  { gain: stats(3, 2, 1, 1, 0, 2, 2, 1), crit: 10, lock: true },
);
C(
  'gryphon',
  'Gryphon Rider',
  1,
  7,
  'fly',
  { lance: 1 },
  [16, 4, 5, 6, 0, 4, 2, 6],
  [65, 35, 45, 50, 40, 20, 35, 0],
  'Flies over anything. Bows are deadly to them.',
  { to: ['stormrider', 'wyvernknight'], traits: ['fly'], canto: true },
);
C(
  'stormrider',
  'Storm Rider',
  2,
  8,
  'fly',
  { lance: 71, sword: 31 },
  [20, 6, 7, 9, 0, 5, 6, 7],
  [65, 35, 45, 55, 40, 20, 40, 0],
  'First over the wall and first back.',
  { gain: stats(5, 2, 2, 2, 0, 2, 2, 1), traits: ['fly'], canto: true },
);
C(
  'wyvern',
  'Wyvern Rider',
  1,
  7,
  'fly',
  { lance: 1 },
  [20, 7, 3, 5, 0, 8, 0, 10],
  [80, 45, 35, 35, 25, 35, 10, 0],
  'Scales, teeth and a long lance. Bows are deadly to them.',
  { to: ['wyvernlord', 'wyvernknight'], traits: ['fly'], canto: true },
);
C(
  'wyvernlord',
  'Wyvern Lord',
  2,
  8,
  'fly',
  { lance: 71, sword: 31 },
  [25, 9, 5, 7, 0, 10, 1, 11],
  [80, 50, 40, 40, 25, 40, 10, 0],
  'Rules whatever sky it is in.',
  { gain: stats(4, 2, 2, 2, 0, 2, 0, 1), traits: ['fly'], canto: true },
);
C(
  'wyvernknight',
  'Lancer of the Heights',
  2,
  8,
  'fly',
  { lance: 121 },
  [22, 8, 7, 9, 0, 7, 2, 10],
  [75, 45, 45, 45, 25, 30, 15, 0],
  'Dives too fast to be parried.',
  { gain: stats(3, 2, 3, 3, 0, 1, 1, 1), traits: ['fly'], canto: true, crit: 5 },
);
C('mage', 'Mage', 1, 5, 'mage', { anima: 1 }, [16, 4, 2, 3, 0, 1, 4, 5], [55, 50, 45, 45, 25, 10, 40, 0], 'Commands fire, frost and lightning. Easily hurt.', {
  to: ['sage', 'spellknight'],
  magic: true,
});
C(
  'sage',
  'Sage',
  2,
  6,
  'mage',
  { anima: 71, light: 31, staff: 31 },
  [20, 6, 4, 5, 0, 4, 9, 7],
  [55, 55, 45, 45, 25, 15, 45, 0],
  'Knows every spell worth knowing, and how to undo it.',
  { gain: stats(4, 1, 1, 0, 0, 3, 3, 1), magic: true },
);
C('spellknight', 'Spell Knight', 2, 7, 'horse', { anima: 71, staff: 1 }, [20, 6, 4, 6, 0, 5, 7, 7], [60, 45, 45, 50, 25, 20, 40, 0], 'Casts at a gallop.', {
  gain: stats(4, 2, 2, 2, 0, 2, 2, 2),
  magic: true,
  traits: ['horse'],
  canto: true,
});
C('cleric', 'Cleric', 1, 5, 'mage', { staff: 1 }, [16, 2, 2, 3, 0, 0, 6, 4], [50, 45, 35, 40, 50, 10, 50, 0], "Heals, and doesn't fight.", {
  to: ['bishop', 'almoner'],
  magic: true,
  power: 2,
});
C(
  'piper',
  'Piper',
  1,
  5,
  'foot',
  {},
  [15, 1, 3, 8, 0, 1, 2, 5],
  [60, 10, 40, 65, 60, 20, 35, 0],
  "Doesn't fight. Whoever hears the pipe can act once more. Pipers are never promoted.",
  {
    plays: true,
  },
);
C(
  'almoner',
  'Almoner',
  2,
  7,
  'horse',
  { staff: 71, anima: 1 },
  [20, 5, 5, 7, 0, 4, 9, 6],
  [50, 45, 40, 45, 50, 15, 50, 0],
  'A healer on horseback who can defend herself.',
  { gain: stats(3, 2, 1, 2, 0, 3, 3, 1), magic: true, traits: ['horse'], canto: true },
);
C('monk', 'Monk', 1, 5, 'mage', { light: 1 }, [18, 3, 3, 4, 0, 2, 6, 7], [55, 45, 45, 40, 35, 12, 45, 0], 'Carries light into dark places.', {
  to: ['bishop', 'sage'],
  magic: true,
});
C(
  'bishop',
  'Bishop',
  2,
  6,
  'mage',
  { light: 71, staff: 31 },
  [21, 5, 5, 5, 0, 4, 9, 8],
  [55, 50, 45, 40, 40, 15, 50, 0],
  'Light and healing. Strong against the Sworn.',
  { gain: stats(3, 2, 1, 1, 0, 3, 2, 1), magic: true },
);
C('hexer', 'Hexer', 1, 5, 'mage', { dark: 1 }, [18, 5, 2, 2, 0, 2, 5, 8], [65, 50, 35, 30, 15, 20, 40, 0], 'Knows words that should have stayed forgotten.', {
  to: ['archhexer'],
  magic: true,
});
C(
  'archhexer',
  'Arch-Hexer',
  2,
  6,
  'mage',
  { dark: 121, staff: 1 },
  [23, 8, 5, 5, 0, 5, 9, 9],
  [65, 55, 40, 35, 15, 25, 45, 0],
  'The dark answers to them, for now.',
  { gain: stats(3, 2, 3, 3, 0, 2, 3, 1), magic: true },
);
C('cart', 'Cart', 1, 5, 'foot', {}, [30, 0, 0, 1, 0, 8, 5, 20], [80, 0, 0, 10, 20, 25, 20, 0], "A pony cart. It finds its own way and doesn't fight.", {
  power: 1,
});
C('townsfolk', 'Townsperson', 1, 4, 'foot', {}, [20, 0, 1, 3, 4, 3, 2, 6], [60, 0, 10, 20, 30, 20, 20, 0], 'Somebody with a name on a piece of paper.', {
  power: 1,
});
C('king', 'King', 1, 5, 'foot', {}, [18, 1, 3, 7, 8, 2, 4, 3], [50, 10, 30, 50, 50, 15, 30, 0], 'Ten years old. Remembers what everybody is called.', {
  power: 1,
});
C('crate', 'Crate of Books', 1, 0, 'foot', {}, [20, 0, 0, 0, 0, 0, 0, 7], [0, 0, 0, 0, 0, 0, 0, 0], 'Heavy, and it burns well. Somebody has to carry it.', {
  power: 1,
  thing: true,
});
C('hound', 'Hound', 1, 7, 'hound', { sword: 1 }, [16, 4, 5, 8, 0, 2, 0, 5], [60, 35, 45, 50, 20, 12, 10, 0], 'Runs through a forest as if it were a meadow.', {
  power: 2,
});
C('goose', 'Goose', 2, 5, 'fly', { axe: 71 }, [40, 14, 14, 14, 10, 8, 10, 9], [60, 30, 30, 30, 20, 20, 20, 0], 'At home on a pond. Bites.', {
  power: 5,
});
C('brigand', 'Brigand', 1, 5, 'wild', { axe: 1 }, [20, 5, 1, 5, 0, 3, 0, 12], [80, 50, 25, 30, 15, 12, 5, 0], 'At home in the mountains. Burns villages.', {
  to: ['reaver'],
  power: 3,
  raze: true,
});
C(
  'reaver',
  'Reaver',
  2,
  6,
  'wild',
  { axe: 121 },
  [24, 8, 5, 8, 0, 5, 1, 13],
  [80, 55, 35, 40, 15, 15, 5, 0],
  'Fights like a landslide. Lands critical hits more often.',
  { gain: stats(4, 2, 2, 2, 0, 2, 2, 1), crit: 15, raze: true },
);
