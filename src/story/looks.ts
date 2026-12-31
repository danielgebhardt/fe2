/** How everybody looks who isn't one of the heroes: by class, side and a little chance. Bosses have looks of their own. */
import type { Look } from '../figure/body.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Tool, ToolLook } from '../figure/parts.ts';
import type { Mount } from '../figure/beast.ts';
import { ITEMS, type Item } from '../rules/data.ts';
import type { Unit } from '../rules/types.ts';
import { CAST } from './cast.ts';
import { PEOPLE } from './people.ts';
import { villager } from './villager.ts';

type Team = { main: Ramp; second: Ramp; trim: Ramp; cape: Ramp; metal: Ramp };
export const TEAM: Record<string, Team> = {
  enemy: { main: 'crimson', second: 'black', trim: 'bronze', cape: 'crimson', metal: 'iron' },
  brigand: { main: 'leather', second: 'olive', trim: 'crimson', cape: 'hide', metal: 'iron' },
  sworn: { main: 'slate', second: 'black', trim: 'crimson', cape: 'slate', metal: 'iron' },
  ally: { main: 'green', second: 'linen', trim: 'gold', cape: 'green', metal: 'steel' },
  player: { main: 'blue', second: 'cloth', trim: 'gold', cape: 'blue', metal: 'steel' },
  coat: { main: 'crimson', second: 'black', trim: 'bronze', cape: 'crimson', metal: 'iron' },
  fur: { main: 'slate', second: 'leather', trim: 'bronze', cape: 'hide', metal: 'iron' },
  krag: { main: 'brick', second: 'linen', trim: 'leather', cape: 'brick', metal: 'iron' },
  hunter: { main: 'olive', second: 'leather', trim: 'hide', cape: 'hide', metal: 'leather' },
  volunteer: { main: 'yellow', second: 'linen', trim: 'crimson', cape: 'yellow', metal: 'bronze' },
  tourney: { main: 'orange', second: 'white', trim: 'gold', cape: 'orange', metal: 'steel' },
};
export const horse = (coat: Ramp, cloth: Ramp, trim: Ramp, mane: Ramp = 'hairblack', barding?: Ramp): Mount => ({
  kind: 'horse',
  coat,
  cloth,
  trim,
  mane,
  barding,
});
const pick = <T>(a: readonly T[], n: number): T => a[Math.abs(n) % a.length]!;
const SKIN: Ramp[] = ['skin', 'skintan', 'skin', 'skindark', 'skintan'],
  HAIR: Ramp[] = ['hairbrown', 'hairblack', 'hairred', 'hairblond', 'hairbrown'];

export function classLook(cls: string, t: Team, n: number): Look {
  const b = {
    skin: pick(SKIN, n),
    hair: pick(HAIR, n >> 2),
    style: pick(['short', 'crop', 'messy'] as const, n >> 1),
    main: t.main,
    second: t.second,
    trim: t.trim,
    metal: t.metal,
    boots: 'leather',
    gloves: 'leather',
  } as Look;
  const m: Record<string, Partial<Look>> = {
    soldier: { armor: 1, hat: 'open', hatTrim: t.trim, skirt: 'tunic', shield: 'round', shieldRamp: t.main },
    halberdier: { armor: 2, hat: 'plume', hatTrim: t.trim, skirt: 'tabard', cape: t.cape, capeLen: 0.6 },
    knight: { armor: 3, hat: 'full', hatTrim: t.trim, broad: 1.26, tall: 1.05, skirt: 'tassets', shield: 'tower', shieldRamp: t.main },
    general: { armor: 3, hat: 'horned', hatTrim: t.trim, broad: 1.4, tall: 1.1, skirt: 'tassets', shield: 'tower', shieldRamp: t.main, cape: t.cape },
    cavalier: { armor: 2, hat: 'open', hatTrim: t.trim, skirt: 'tabard', mount: horse(pick(['horsebay', 'horseblack', 'horsebay'], n), t.main, t.trim) },
    paladin: { armor: 3, hat: 'plume', hatTrim: t.trim, skirt: 'tabard', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver', t.metal) },
    greatknight: {
      armor: 3,
      hat: 'horned',
      hatTrim: t.trim,
      broad: 1.25,
      skirt: 'tassets',
      cape: t.cape,
      mount: horse('horseblack', t.main, t.trim, 'hairblack', t.metal),
    },
    fighter: {
      bare: true,
      broad: 1.28,
      tall: 1.05,
      skirt: 'tunic',
      hat: 'band',
      hatTrim: t.trim,
      hatRamp: t.main,
      beard: pick(['full', 'stubble', 'mustache'] as const, n),
    },
    warrior: { broad: 1.34, tall: 1.08, armor: 1, fur: 'hide', skirt: 'tunic', beard: 'full', hat: 'horned', hatTrim: t.trim, cape: t.cape, capeLen: 0.5 },
    brigand: {
      bare: true,
      broad: 1.32,
      tall: 1.03,
      skirt: 'tunic',
      fur: 'hide',
      hat: 'bandana',
      hatRamp: pick(['crimson', 'olive', 'violet'] as const, n),
      beard: pick(['full', 'stubble'] as const, n >> 1),
    },
    reaver: { bare: true, broad: 1.42, tall: 1.08, skirt: 'tunic', fur: 'hide', hat: 'horned', hatTrim: t.trim, beard: 'full', cape: 'hide', capeLen: 0.5 },
    mercenary: { armor: 1, skirt: 'tunic', hat: 'band', hatRamp: t.main, shield: 'buckler', shieldRamp: t.metal, scarf: t.main },
    champion: { armor: 2, skirt: 'tabard', hat: 'winged', hatTrim: t.trim, shield: 'kite', shieldRamp: t.main, cape: t.cape, capeLen: 0.6 },
    duelist: { skirt: 'coat', style: 'topknot', sash: t.trim },
    swordmaster: { skirt: 'coat', style: 'tail', sash: t.trim, cape: t.cape, capeLen: 0.5 },
    thief: { skirt: 'tunic', scarf: t.main, hat: 'hood', hatRamp: t.main, tall: 0.93 },
    rogue: { skirt: 'tunic', scarf: t.main, hat: 'hood', hatRamp: t.main, cape: t.cape, capeLen: 0.5 },
    shade: { skirt: 'coat', scarf: t.main, hat: 'hood', hatRamp: 'black', main: 'black', cape: 'black' },
    archer: { armor: 1, metal: 'leather', skirt: 'tunic', quiver: true, hat: pick(['hood', 'cap'] as const, n), hatRamp: t.main },
    marksman: { armor: 1, metal: 'leather', skirt: 'coat', quiver: true, hat: 'cap', hatRamp: t.main, cape: t.cape, capeLen: 0.5 },
    ranger: { armor: 1, metal: 'leather', skirt: 'tunic', quiver: true, hat: 'hood', hatRamp: t.main, mount: horse('horsebay', t.main, t.trim) },
    gryphon: {
      armor: 1,
      skirt: 'tunic',
      hat: 'winged',
      hatTrim: t.trim,
      mount: { kind: 'gryphon', coat: 'horsebay', mane: 'white', cloth: t.main, trim: t.trim },
    },
    stormrider: {
      armor: 2,
      skirt: 'tunic',
      hat: 'winged',
      hatTrim: t.trim,
      cape: t.cape,
      capeLen: 0.6,
      mount: { kind: 'gryphon', coat: 'hairsilver', mane: 'white', cloth: t.main, trim: t.trim },
    },
    wyvern: {
      armor: 2,
      hat: 'plume',
      hatTrim: t.main,
      skirt: 'tassets',
      scarf: t.main,
      mount: { kind: 'wyvern', coat: 'scalegreen', cloth: t.main, trim: t.trim },
    },
    wyvernlord: {
      armor: 3,
      hat: 'horned',
      hatTrim: t.trim,
      skirt: 'tassets',
      cape: t.cape,
      mount: { kind: 'wyvern', coat: 'scale', cloth: t.main, trim: t.trim },
    },
    wyvernknight: { armor: 2, hat: 'winged', hatTrim: t.trim, skirt: 'tabard', mount: { kind: 'wyvern', coat: 'scalered', cloth: t.main, trim: t.trim } },
    mage: { skirt: 'robe', cape: t.cape, capeLen: 0.5, hat: 'wizard', hatRamp: t.main },
    sage: { skirt: 'robe', cape: t.cape, beard: 'long', hat: 'wizard', hatRamp: t.main },
    spellknight: { armor: 1, skirt: 'coat', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver') },
    cleric: { skirt: 'robe', main: 'white', second: t.main, cape: t.cape, capeLen: 0.45, hat: 'veil', hatRamp: 'white' },
    piper: { skirt: 'coat', sash: t.trim, hat: 'cap', hatRamp: t.main, cape: t.cape, capeLen: 0.5 },
    almoner: { skirt: 'robe', main: 'white', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver') },
    monk: { skirt: 'robe', main: 'linen', second: t.main, hat: 'hood', hatRamp: 'linen' },
    bishop: { skirt: 'robe', main: 'white', second: t.main, cape: t.cape, hat: 'crown', hatTrim: 'gold' },
    hexer: { skirt: 'robe', main: 'black', second: 'violet', cape: 'black', hat: 'hood', hatRamp: 'black' },
    archhexer: { skirt: 'robe', main: 'black', second: 'violet', cape: 'violet', hat: 'skull', hatRamp: 'linen' },
    warden: { armor: 3, skirt: 'tabard', cape: t.cape, hat: 'plume', hatTrim: t.trim, broad: 1.15 },
    squire: { armor: 1, skirt: 'coat', cape: t.cape },
    banneret: { armor: 2, skirt: 'coat', cape: t.cape, mount: horse('horsewhite', t.main, t.trim) },
    ward: { armor: 1, skirt: 'coat', cape: t.cape, capeLen: 0.7 },
    drover: { skirt: 'tunic', fur: 'linen', scarf: t.main },
    huntsman: { armor: 1, metal: 'leather', skirt: 'coat', quiver: true, fur: 'hide', hat: 'hood', hatRamp: t.main, beard: 'full', broad: 1.12 },
    heir: { armor: 2, skirt: 'coat', cape: t.cape },
  };
  return { ...b, ...m[cls] };
}
export const own = (cls: string, t: Partial<Team>, o: Partial<Look>, n = 0): Look => ({ ...classLook(cls, { ...TEAM.enemy!, ...t }, n), ...o });
/** somebody out of the big cloth, by their class */
export function woven(cls: string, trim: Ramp, o: Partial<Look>, n = 0): Look {
  const L = classLook(cls, { main: 'linen', second: 'cloth', trim, cape: 'linen', metal: 'cloth' }, n),
    W: Partial<Look> = {
      skin: 'linen',
      hair: 'cloth',
      boots: 'cloth',
      gloves: 'cloth',
      eyes: 'linen',
      main: 'linen',
      second: 'cloth',
      shieldRamp: 'linen',
      hatRamp: 'cloth',
      fur: undefined,
    };
  return { ...L, ...W, sash: trim, ...(L.mount && { mount: { ...L.mount, coat: 'linen', mane: 'cloth', cloth: 'cloth', trim } }), ...o };
}
/** people who have a look of their own and are none of the company */
export const BOSSES: Record<string, Look> = {
  torsten: own(
    'huntsman',
    { main: 'black', second: 'leather', trim: 'hide', cape: 'hide', metal: 'leather' },
    {
      skin: 'skintan',
      hair: 'hairblack',
      style: 'long',
      hat: 'none',
      beard: 'full',
      beardRamp: 'hairsilver',
      cape: 'hide',
      capeLen: 0.8,
      tall: 1.08,
      broad: 1.16,
    },
  ),
  bolt: own(
    'champion',
    { main: 'yellow', second: 'white', trim: 'crimson', cape: 'crimson', metal: 'gold' },
    { skin: 'skin', hair: 'hairblond', style: 'swept', hat: 'plume', hatTrim: 'crimson', beard: 'mustache', sash: 'crimson', capeLen: 0.9, tall: 1.05 },
  ),
};
/** somebody who is met under another name, and who that is */
export const LIKE: Record<string, string> = {};
/** the animals of those who ride */
export const MOUNTS: Record<string, Mount> = { fern: horse('horsebay', 'teal', 'orange', 'hairblond') };
const cartLook = (n: number): Look =>
  ({
    skin: pick(SKIN, n),
    hair: pick(HAIR, n >> 2),
    style: pick(['messy', 'braids', 'bob'] as const, n),
    main: pick(['teal', 'olive', 'brick'] as const, n),
    second: 'linen',
    trim: 'leather',
    skirt: 'tunic',
    scarf: pick(['brick', 'blue', 'yellow'] as const, n),
    tall: 1,
    mount: {
      kind: 'horse',
      coat: pick(['horsebay', 'horsewhite', 'hairbrown'] as const, n),
      mane: pick(['hairblack', 'hairsilver', 'hairblond'] as const, n),
      cloth: 'linen',
      trim: 'leather',
      cart: pick(['blue', 'crimson', 'green'] as const, n),
    },
  }) as Look;
/** a hunting dog, with nobody on it */
const houndLook = (n: number): Look =>
  ({
    skin: 'skin',
    hair: 'hairbrown',
    style: 'short',
    main: 'green',
    second: 'linen',
    trim: 'leather',
    mount: {
      kind: 'hound',
      coat: pick(['horsebay', 'hairbrown', 'slate', 'horseblack'] as const, n >> 3),
      mane: pick(['linen', 'white'] as const, n >> 5),
      cloth: 'crimson',
      trim: 'gold',
    },
  }) as Look;
/** there is only one */
const GOOSE = {
  skin: 'skin',
  hair: 'white',
  style: 'short',
  main: 'white',
  second: 'white',
  trim: 'orange',
  mount: { kind: 'goose', coat: 'white', mane: 'hairsilver', cloth: 'white', trim: 'orange' },
} as Look;
/** a wooden crate of books, with a rope around it */
const CRATE = {
  skin: 'wood',
  hair: 'wood',
  style: 'short',
  main: 'wood',
  second: 'linen',
  trim: 'leather',
  mount: { kind: 'crate', coat: 'wood', cloth: 'linen', trim: 'timber' },
} as Look;
/** What a promotion puts on somebody, in their own colors. The portrait stays as it is, and no hat hides the face. */
const RAISED: Record<string, (l: Look) => Partial<Look>> = {
  warden: (l) => ({ armor: 3, skirt: 'tabard', cape: l.main, capeLen: 0.9, fur: 'white', hat: 'circlet', hatTrim: l.trim, broad: 1.12 }),
  general: (l) => ({ armor: 3, metal: 'steel', hat: 'horned', hatTrim: l.trim, cape: l.main, capeLen: 0.9, fur: 'hide', broad: (l.broad ?? 1) + 0.08 }),
  greatknight: (l) => ({
    armor: 3,
    skirt: 'tassets',
    cape: l.main,
    capeLen: 0.9,
    broad: (l.broad ?? 1) + 0.08,
    hat: l.hat ? 'horned' : 'plume',
    hatTrim: l.hat ? l.trim : l.main,
  }),
  paladin: (l) => ({ armor: 3, skirt: 'tabard', cape: l.main, capeLen: 0.95, fur: 'white', hat: 'circlet', hatTrim: l.trim }),
  banneret: (l) => ({ armor: 2, cape: 'white', capeLen: 0.95, hat: 'circlet', hatTrim: l.trim }),
  warrior: (l) => ({ armor: 1, metal: 'bronze', fur: 'hide', cape: l.main, capeLen: 0.6, hat: 'horned', hatTrim: l.sash ?? l.trim }),
  champion: (l) => ({ armor: 2, bare: false, metal: 'steel', skirt: 'tabard', shield: 'kite', shieldRamp: l.main, cape: l.main, capeLen: 0.65 }),
  swordmaster: (l) => ({ cape: l.main, capeLen: 0.8, collar: l.trim, armor: 1, metal: 'steel', hat: 'band', hatRamp: l.trim }),
  shade: (l) => ({ skirt: 'coat', second: l.main, main: 'black', cape: 'black', capeLen: 0.85, scarf: l.scarf ?? l.main }),
  rogue: (l) => ({
    armor: 1,
    metal: 'leather',
    cape: l.scarf ?? l.main,
    capeLen: 0.6,
    sash: l.trim,
    boots: 'black',
    hat: 'bandana',
    hatRamp: l.scarf ?? l.main,
  }),
  marksman: (l) => ({ armor: 1, metal: 'bronze', skirt: 'coat', cape: l.main, capeLen: 0.7, collar: l.trim, hat: 'cap', hatRamp: l.main, hatTrim: l.trim }),
  ranger: (l) => ({ armor: 1, cape: l.main, capeLen: 0.6, scarf: l.trim }),
  stormrider: (l) => ({ armor: 2, cape: l.second, capeLen: 0.7, fur: 'white', hat: 'circlet', hatTrim: l.trim }),
  wyvernknight: (l) => ({ armor: 2, skirt: 'tabard', cape: l.main, capeLen: 0.5, hat: 'circlet', hatTrim: l.trim }),
  wyvernlord: (l) => ({ armor: 3, cape: l.main, capeLen: 0.9, fur: 'hide', broad: (l.broad ?? 1) + 0.06, hat: 'horned', hatTrim: l.trim }),
  sage: (l) => ({ cape: l.second, capeLen: 0.9, fur: 'white', sash: l.trim, hat: 'circlet', hatTrim: l.trim }),
  spellknight: (l) => ({ armor: 1, metal: 'steel', skirt: 'coat', cape: l.main, capeLen: 0.9, sash: l.trim }),
  bishop: (l) => ({ cape: l.second, capeLen: 0.9, collar: l.trim, sash: l.trim, hat: 'circlet', hatTrim: l.trim, hatRamp: l.second }),
  almoner: (l) => ({ cape: l.second, capeLen: 0.8, collar: l.trim, sash: l.trim }),
  halberdier: (l) => ({ armor: 2, skirt: 'tabard', cape: l.main, capeLen: 0.6, hat: 'circlet', hatTrim: l.trim }),
  archhexer: (l) => ({ cape: l.second, capeLen: 0.9, collar: l.trim, sash: l.trim, hat: 'circlet', hatTrim: l.trim }),
};
const RIDES = new Set([
  'cavalier',
  'paladin',
  'greatknight',
  'banneret',
  'gryphon',
  'stormrider',
  'wyvern',
  'wyvernknight',
  'wyvernlord',
  'ranger',
  'spellknight',
  'almoner',
]);
const BARDED = new Set(['paladin', 'greatknight', 'banneret', 'stormrider']);
const seedOf = (s: string) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
export function lookOf(u: Pick<Unit, 'id' | 'cls' | 'side' | 'sworn'> & Partial<Pick<Unit, 'look' | 'face'>>, o: { tourney?: boolean } = {}): Look {
  if (u.id.startsWith('double:')) {
    // somebody who has put on their clothes, and is a little too short and too wide for them
    const like = lookOf({ ...u, id: u.id.slice(7) });
    return { ...like, tall: (like.tall ?? 1) * 0.92, broad: (like.broad ?? 1) * 1.1 };
  }
  const h = CAST[LIKE[u.id] ?? u.id];
  if (h) {
    const up = u.cls !== h.cls,
      look: Look = up ? { ...h.look, ...RAISED[u.cls]?.(h.look) } : h.look;
    if (!RIDES.has(u.cls)) return look;
    const fly = u.cls.startsWith('wyvern'),
      own = MOUNTS[u.id],
      m = own && up ? { ...own, barding: BARDED.has(u.cls) ? (look.metal ?? 'steel') : own.barding } : own;
    return {
      ...look,
      skirt: look.skirt === 'robe' ? 'tunic' : look.skirt,
      mount:
        fly && m?.kind !== 'wyvern'
          ? { kind: 'wyvern', coat: 'scale', cloth: h.look.main, trim: h.look.trim }
          : (m ?? horse('horsebay', h.look.main, h.look.trim)),
    };
  }
  // (its driver stands beside it)
  if (u.id === 'firewood') return { ...cartLook(2), mount: { ...cartLook(2).mount!, empty: true } };
  if (u.cls === 'cart') return cartLook({ cart1: 0, cart2: 1, cart3: 2 }[u.id] ?? seedOf(u.id));
  if (u.cls === 'hound') return houndLook(seedOf(u.id));
  if (u.cls === 'goose') return GOOSE;
  if (u.cls === 'crate') return CRATE;
  if (u.look === 'cloth') return woven(u.cls, 'crimson', {}, seedOf(u.id));
  if (BOSSES[u.id]) return BOSSES[u.id]!;
  if (PEOPLE[u.id]) return PEOPLE[u.id]!.look;
  if (u.cls === 'townsfolk') return BOSSES[u.face ?? ''] ?? villager(`villager:${u.id}`).look;
  // (somebody out of the crowd looks the same on the field and in the speech box)
  if (u.face?.startsWith('villager:')) {
    const own = villager(u.face).look,
      main = ({ blue: 'blue', green: 'green', red: 'crimson' } as Record<string, Ramp>)[u.look ?? ''],
      team = TEAM[u.look ?? ''];
    if (team)
      return {
        ...classLook(u.cls, team, seedOf(u.face)),
        skin: own.skin,
        hair: own.hair,
        ...(own.female && { female: true, beard: 'none', style: own.style }),
      };
    // (one of two groups: dressed for what they do, in the color of their own)
    return main ? { ...own, ...classLook(u.cls, { ...TEAM.player!, main, cape: main }, seedOf(u.id)), skin: own.skin, hair: own.hair, style: own.style } : own;
  }
  if (TEAM[u.look ?? '']) {
    const L = classLook(u.cls, TEAM[u.look!]!, seedOf(u.id));
    // (in furs, whoever they are)
    return u.look === 'fur' ? { ...L, fur: 'hide', bare: false, ...(L.hat === 'band' && { hat: 'hood', hatRamp: 'hide' }) } : { ...L, bare: false };
  }
  const t = o.tourney
      ? 'tourney'
      : u.sworn
        ? 'sworn'
        : u.side === 'ally'
          ? 'ally'
          : ['brigand', 'reaver', 'thief', 'fighter'].includes(u.cls)
            ? 'brigand'
            : 'enemy',
    team = u.cls === 'fighter' || u.cls === 'thief' ? { ...TEAM[t]!, main: t === 'brigand' ? ('crimson' as Ramp) : TEAM[t]!.main } : TEAM[t]!,
    L = classLook(u.cls, team, seedOf(u.id));
  return u.sworn ? { ...L, sash: 'white', eyes: 'light' } : L;
}
/** the thing in somebody's hand, as it is drawn */
export function toolOf(id: string | undefined, cls: string): [Tool, ToolLook] {
  const i: Item | undefined = id ? ITEMS[id] : undefined;
  if (cls === 'hound' || cls === 'goose' || cls === 'crate' || cls === 'townsfolk' || cls === 'king') return ['none', {}];
  if (cls === 'piper') return ['pipe', { blade: 'wood', trim: 'gold' }];
  if (!i) return cls === 'cleric' || cls === 'almoner' || cls === 'bishop' ? ['staff', { glow: 'light' }] : ['none', {}];
  const fine: ToolLook = i.id.startsWith('silver')
    ? { blade: 'white', trim: 'gold' }
    : i.id.startsWith('steel')
      ? { blade: 'steel', trim: 'iron' }
      : i.id.startsWith('keen')
        ? { blade: 'ice', trim: 'violet' }
        : i.id.startsWith('iron')
          ? { blade: 'iron', trim: 'bronze' }
          : { blade: 'steel', trim: 'gold' };
  switch (i.kind) {
    case 'sword':
      return i.look === 'rapier' || i.id === 'slimsword' || i.id === 'armorsword'
        ? ['rapier', { ...fine, trim: 'gold' }]
        : i.id === 'horsesword'
          ? ['greatsword', fine]
          : ['sword', i.id === 'windsword' ? { blade: 'ice', trim: 'gold' } : fine];
    case 'lance':
      return i.look === 'javelin' ? ['javelin', fine] : i.id === 'slimlance' ? ['spear', fine] : ['lance', fine];
    case 'axe':
      return i.look === 'handaxe' ? ['handaxe', fine] : ['fighter', 'soldier'].includes(cls) ? ['axe', fine] : ['axe', fine];
    case 'bow':
      return ['bow', { grip: i.id.startsWith('silver') ? 'horsewhite' : i.id.startsWith('steel') ? 'iron' : 'wood' }];
    case 'staff':
      return ['staff', { glow: i.id === 'heal' || i.id === 'mend' ? 'light' : 'magic' }];
    case 'anima':
      return ['tome', { grip: i.look === 'fire' ? 'crimson' : i.look === 'ice' ? 'blue' : 'yellow' }];
    case 'light':
      return ['tome', { grip: 'white' }];
    case 'dark':
      return ['tome', { grip: 'violet' }];
    default:
      return ['none', {}];
  }
}
