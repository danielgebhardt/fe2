/** A whole map as one picture in depth: the ground and everything that stands on it. */
import * as THREE from 'three';
import { DZ, type Ground, type Lamp, type Stage } from '../gfx/stage.ts';
import { Mesh } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { hash2, noise2, rng } from '../gfx/noise.ts';
import { finish, grid, Land, type Grid } from './land.ts';
import { leaves, bush, flower, pine, reeds, tree, tuft } from './plants.ts';
import * as B from './houses.ts';
import * as P from './places.ts';
import * as W from './works.ts';
import * as N from './north.ts';

export type MapPicture = {
  rows: string[];
  /** seen from further away, so that things on it need less detail */ small?: boolean;
  /** houses and villages that have been visited, as "x,y" */ seen?: Set<string>;
  levels?: string[];
  seed?: number;
  ground?: string;
  /** how many tiles of country around the map, across and down */ margin?: [number, number];
  /** the back of a fight, not a map: how small what stands on a row looks from afar, and what else is put there */ far?: (y: number) => number;
  decor?: (m: Mesh, at: { land: Land; lamps: Lamp[]; style: P.Style; leaf: Ramp[]; pine: Ramp; snow: boolean; roof: Ramp }) => void;
};
/** what a kind of country is made of */
export const GROUNDS: Record<
  string,
  {
    g: Ground;
    leaf: Ramp[];
    pine: Ramp;
    rock: Ramp;
    snow?: boolean;
    style: P.Style;
    bare?: boolean;
    /** no torches on the walls */ unlit?: boolean;
    /** bridges of white stone */ white?: boolean;
    /** streets and squares of flat stones */ paved?: boolean;
    roof: Ramp;
  }
> = {
  green: {
    g: { ground: 'grass', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' },
    leaf: ['leaf', 'leaf', 'leafblue'],
    pine: 'pine',
    rock: 'rockwarm',
    roof: 'roofred',
    style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  snow: {
    g: { ground: 'snow', road: 'rockwarm', sand: 'snow', bank: 'rock', cliff: 'rock', floor: 'ice' },
    leaf: ['leafblue'],
    pine: 'pine',
    rock: 'rock',
    snow: true,
    roof: 'slate',
    style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  /** the frozen sea and its shore */
  floe: {
    g: { ground: 'snow', road: 'rockwarm', sand: 'seaice', bank: 'seaice', cliff: 'rock', floor: 'seaice' },
    leaf: ['leafblue'],
    pine: 'pine',
    rock: 'rock',
    snow: true,
    roof: 'slate',
    style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  /** the same two countries seen from far away, with ice on the sea between them */
  snowsea: {
    g: { ground: 'snow', road: 'rockwarm', sand: 'seaice', bank: 'rock', cliff: 'rock', floor: 'ice' },
    leaf: ['leafblue'],
    pine: 'pine',
    rock: 'rock',
    snow: true,
    roof: 'slate',
    style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  thawsea: {
    g: { ground: 'grassdry', road: 'mud', sand: 'seaice', bank: 'mud', cliff: 'rock', floor: 'mud' },
    leaf: ['olive', 'olive', 'leaf'],
    pine: 'pine',
    rock: 'rock',
    roof: 'slate',
    style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  /** the first weeks after the snow: last year's grass, mud, hardly a leaf */
  thaw: {
    g: { ground: 'grassdry', road: 'mud', sand: 'rockwarm', bank: 'mud', cliff: 'rock', floor: 'mud' },
    leaf: ['olive', 'olive', 'leaf'],
    pine: 'pine',
    rock: 'rock',
    roof: 'slate',
    style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
  keep: {
    g: { ground: 'floor', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    style: { wall: 'stonewarm', top: 'black', floor: 'floorwarm', inside: true, cave: false, banner: 'violet' },
  },
  tower: {
    g: { ground: 'floor', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    style: { wall: 'stone', top: 'black', floor: 'floor', inside: true, cave: false, banner: 'orange' },
  },
  loft: {
    g: { ground: 'floor', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    style: { wall: 'stone', top: 'black', floor: 'wood', boards: true, inside: true, cave: false, banner: 'orange' },
  },
  /** the king's house: warm stone, dark walls, everything a little too big */
  palace: {
    g: { ground: 'floorwarm', road: 'floorwarm', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floorwarm' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    style: { wall: 'stonewarm', top: 'black', floor: 'floorwarm', inside: true, cave: false, banner: 'violet' },
  },
  /** streets and a square, with trees in it here and there */
  city: {
    g: { ground: 'grassdry', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['autumn', 'leaf', 'autumn'],
    pine: 'pine',
    rock: 'rock',
    roof: 'slate',
    white: true,
    paved: true,
    style: { wall: 'stone', top: 'stone', floor: 'floor', inside: false, cave: false, banner: 'slate' },
  },
  /** the same city under the first snow */
  snowcity: {
    g: { ground: 'snow', road: 'stone', sand: 'snow', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['leafblue'],
    pine: 'pine',
    rock: 'rock',
    snow: true,
    roof: 'slate',
    white: true,
    style: { wall: 'stone', top: 'stone', floor: 'floor', inside: false, cave: false, banner: 'slate' },
  },
  marsh: {
    g: { ground: 'grassdry', road: 'mud', sand: 'mud', bank: 'mud', cliff: 'rockwarm', floor: 'mud' },
    leaf: ['olive', 'leaf', 'olive'],
    pine: 'pine',
    rock: 'rock',
    roof: 'thatch',
    style: { wall: 'stone', top: 'stone', floor: 'floor', inside: false, cave: false, banner: 'slate' },
  },
  tomb: {
    g: { ground: 'floor', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    unlit: true,
    style: { wall: 'stone', top: 'black', floor: 'floor', inside: true, cave: false, banner: 'slate' },
  },
  cave: {
    g: { ground: 'mud', road: 'rockwarm', sand: 'sand', bank: 'rock', cliff: 'rock', floor: 'mud' },
    leaf: ['leaf'],
    pine: 'pine',
    rock: 'rock',
    bare: true,
    roof: 'slate',
    style: { wall: 'rockwarm', top: 'black', floor: 'mud', inside: true, cave: true, banner: 'teal' },
  },
  tourney: {
    g: { ground: 'grass', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' },
    leaf: ['leaf', 'leaf', 'leafblue', 'leaf'],
    pine: 'pine',
    rock: 'rockwarm',
    roof: 'roofred',
    style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'orange' },
  },
  /** October and November: dry grass, and most of the leaves have turned */
  autumn: {
    g: { ground: 'grassdry', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' },
    leaf: ['autumn', 'autumn', 'leaf'],
    pine: 'pine',
    rock: 'rockwarm',
    roof: 'roofblue',
    style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'slate' },
  },
};

/** how high a ship lies, and its deck above the ground's zero */
const shipAt = (dry: boolean) => (dry ? -0.12 : -0.42);
export const deckAt = (dry: boolean) => shipAt(dry) + 0.44;

/** A map worked out as numbers, without the graphics card: this is what takes long, so it can be done bit by bit, and kept. */
export class Groundwork {
  land!: Land;
  g!: Grid;
  splat!: THREE.DataTexture;
  flow!: THREE.DataTexture;
  geo!: THREE.BufferGeometry;
  smoke: [number, number, number][] = [];
  lamps: Lamp[] = [];
  sails: [number, number, number][] = [];
  constructor(
    public map: MapPicture,
    /** the ground, if it keeps its shape */ land?: Land,
  ) {
    if (land) this.land = land;
  }
  *work(): Generator<void, this> {
    const { map } = this,
      kept = !!this.land;
    this.g = grid(map.rows, map.levels);
    if (!kept) {
      this.land = new Land(this.g, map.margin ?? [6, 6]);
      yield;
      this.splat = yield* this.land.splats();
      this.flow = this.land.flow(() => [0.15, 1]);
      yield;
    }
    this.geo = yield* this.shape();
    return this;
  }
  /** everything that stands there, a few tiles at a time */
  private *shape(): Generator<void, THREE.BufferGeometry> {
    const g = this.g,
      land = this.land,
      map = this.map,
      m = new Mesh(),
      rnd = rng(map.seed ?? 7),
      k = GROUNDS[map.ground ?? 'green']!,
      S = k.style,
      [M, L] = (map.margin ?? [6, 6]).map((n) => n - 1) as [number, number],
      inside = S.inside;
    yield* land.grounds(m);
    const full = map.small ? 0.5 : 1;
    const up = (x: number, y: number) => land.height(x, y);
    const wood = (x: number, y: number, z: number, s0: number, pines: boolean, s = s0 * (map.far?.(z / DZ) ?? 1)) =>
      pines || k.snow ? pine(m, rnd, x, y, z, s, k.pine, k.snow) : tree(m, rnd, x, y, z, s, k.leaf[Math.floor(rnd() * k.leaf.length)]!);
    for (let y = -L; y < g.h + L; y++)
      for (let x = -M; x < g.w + M; x++) {
        leaves(1);
        yield;
        leaves(full); // (something else may be built in between)
        const c = g.at(x, y),
          on = x >= 0 && y >= 0 && x < g.w && y < g.h;
        const put = (dx: number, dy: number) => [x + dx, up(x + dx, y + dy), (y + dy) * DZ] as const;
        const near = (s: string) =>
          [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([i, j]) => s.includes(g.at(x + i!, y + j!)));
        if (map.far && !on) continue;
        if (inside && !on) {
          P.wall(m, g, x, y, 0, S, rnd);
          continue;
        }
        // around the lists: tents, pennants and open grass, and the wood only behind them
        const far = Math.max(-x, x - g.w + 1, -y, y - g.h + 1);
        if (!on && map.ground === 'tourney' && far <= 3) {
          const r = rnd();
          if (far === 2 && (x + y * 2) % 3 === 0 && r > 0.25)
            P.tent(m, ...put(0.5, 0.45), (['crimson', 'blue', 'green', 'violet'] as const)[Math.floor(r * 40) % 4]!, 0.95);
          else if (far === 1 && (x + y) % 4 === 0) P.pennant(m, ...put(0.5, 0.5), (['crimson', 'yellow', 'blue'] as const)[Math.floor(r * 30) % 3]!);
          else if (far === 3 && r > 0.55) wood(...put(0.4 + rnd() * 0.2, 0.4 + rnd() * 0.3), 0.85, false);
          if (far < 3 || r < 0.55)
            for (let q = 0; q < 4; q++) {
              const px = x + rnd(),
                py = y + rnd();
              if (noise2(px * 1.1, py * 1.1, 77) > 0.5) tuft(m, px, up(px, py), py * DZ, k.g.ground, 0.85 + rnd() * 0.5);
            }
          continue;
        }
        if (c === 'f' || (!on && ((c === '.' && noise2(x * 0.5, y * 0.5, 3) > 0.62) || 'ek'.includes(c)))) {
          const pines = noise2(x * 0.23 + 9, y * 0.23, 21) + (rnd() - 0.5) * 0.22 > 0.56;
          for (const [dx, dy, s] of [
            [0.3, 0.34, 0.86],
            [0.76, 0.54, 0.76],
            [0.38, 0.86, 0.68],
          ] as const)
            if (on || rnd() > 0.12)
              wood(
                ...put(dx + (rnd() - 0.5) * (on ? 0.12 : 0.36), dy + (rnd() - 0.5) * (on ? 0.1 : 0.3)),
                s * (on ? 0.92 + rnd() * 0.18 : 0.78 + rnd() * 0.5),
                pines,
              );
        } else if (c === 'F') {
          for (const [dx, dy, s] of [
            [0.18, 0.22, 0.85],
            [0.7, 0.3, 0.95],
            [0.3, 0.66, 0.9],
            [0.84, 0.76, 0.85],
          ] as const)
            wood(...put(dx + rnd() * 0.06, dy + rnd() * 0.06), s * (0.92 + rnd() * 0.16), rnd() > 0.5);
        } else if (k.white && c === '|') W.arch(m, x, y, g);
        else if (c === '=' || c === '|') B.bridge(m, x, y, c === '=', g);
        else if (c === 'I') W.wreck(m, x, y);
        else if (c === 'J') W.landing(m, x, y, !'~JE<'.includes(g.at(x - 1, y)));
        else if (c === '<' && on) N.boat(m, x, y, '~<J'.includes(g.at(x, y + 1)) || !'~<J'.includes(g.at(x + 1, y)));
        else if (c === '@') N.ridge(m, x, y, up(x + 0.5, y + 0.5));
        else if (c === '/') N.cracked(m, x, y, up);
        else if (c === '{') N.fold(m, g, x, y, up(x + 0.5, y + 0.5), k.snow);
        else if (c === '0' && on) N.nets(m, x, y, up(x + 0.5, y + 0.5));
        if (!on && 'cC'.includes(c)) P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, false);
        if (on) {
          if (c === '}') N.sledge(m, x, y, up(x + 0.5, y + 0.5));
          else if ('9(>'.includes(c)) {
            // one building over a whole field of tiles
            const there = (i: number, j: number) => map.rows[j]?.[i] === c; // (at the edge the ground goes on as it was, the building doesn't)
            if (!there(x - 1, y) && !there(x, y - 1)) {
              let w = 1,
                h = 1;
              while (there(x + w, y)) w++;
              while (there(x, y + h)) h++;
              const at = up(x + w / 2, y + h / 2);
              if (c === '9') N.loft(m, x, y, w, h, at);
              else if (c === '(') N.longhouse(m, x, y, w, h, at, (i, j) => !!map.seen?.has(`${i},${j}`), this.smoke, this.lamps, k.snow);
              else N.lighthouse(m, x, y, at, this.lamps, k.snow);
            }
          } else if (c === 'H') B.house(m, rnd, ...put(0.5, 0.56), this.smoke, k.snow ? 'slate' : undefined, k.snow, map.seen?.has(`${x},${y}`));
          else if (c === 'T') B.fort(m, rnd, ...put(0.5, 0.5));
          else if (c === 'V') P.village(m, rnd, x - 1, up(x, y), (y - 1) * DZ, this.smoke, false, map.seen?.has(`${x},${y}`));
          else if (c === 'r') P.village(m, rnd, x - 1, up(x, y), (y - 1) * DZ, this.smoke, true);
          else if (c === 'a' || c === 'o') P.shop(m, ...put(0.5, 0.5), c, this.smoke);
          else if (c === '_') P.sill(m, g, x, y, up(x + 0.5, y + 0.5), S);
          else if (c === '#') P.wall(m, g, x, y, up(x + 0.5, y + 0.5), S, rnd);
          else if (c === 'c') P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, false);
          else if (c === 'C') {
            if ('cC'.includes(g.at(x - 1, y))) P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, true);
            else P.gatehouse(m, ...put(0.5, 0.4), S.wall, k.roof, S.banner);
          } else if (c === 'D')
            P.door(m, ...put(0.5, 0.5), '#D'.includes(g.at(x, y - 1)) && '#D'.includes(g.at(x, y + 1)) && !'#D'.includes(g.at(x - 1, y)), S);
          else if ((c === 'G' || c === 'O') && g.at(x, y - 1) === '#' && g.at(x, y + 1) === '#') P.sidegate(m, ...put(0.5, 0.5), c === 'O', S);
          else if (c === 'G' || c === 'O') P.portcullis(m, ...put(0.5, 0.5), c === 'O', S, [!'GO'.includes(g.at(x - 1, y)), !'GO'.includes(g.at(x + 1, y))]);
          else if ('1234'.includes(c)) P.plate(m, ...put(0.5, 0.5));
          else if (c === 'B' || c === 'b') P.barricade(m, rnd, ...put(0.5, 0.5), c === 'b');
          else if (c === 'X' || c === 'x') P.chest(m, ...put(0.5, 0.5), c === 'x');
          else if (c === 'S') P.throne(m, ...put(0.5, 0.42), S);
          else if (c === 'p') P.pillar(m, ...put(0.5, 0.45), S);
          else if (c === 'u') P.stairs(m, ...put(0.5, 0.5), S);
          else if (c === 'A') {
            if (g.at(x - 1, y) !== 'A' && g.at(x, y - 1) !== 'A') P.chapel(m, x, up(x + 0.5, y + 2.5), y * DZ);
          } else if (c === 'j') P.townhouse(m, rnd, g, x, y, up(x + 0.5, y + 0.5), this.smoke, k.snow);
          else if (c === 'Q' || c === 'q') P.pen(m, rnd, ...put(0.5, 0.5), c === 'q' ? 'gone' : map.seen?.has(`${x},${y}`) ? 'open' : 'shut');
          else if (c === 'P') {
            if (g.at(x - 1, y) !== 'P' && g.at(x, y - 1) !== 'P') {
              let w = 1,
                h = 1;
              while (x + w < g.w && g.at(x + w, y) === 'P') w++;
              while (y + h < g.h && g.at(x, y + h) === 'P') h++;
              if (w > h) W.hulk(m, x, y, w, h, shipAt(g.tidal), w > 7);
              else P.sloop(m, x + w / 2, shipAt(g.tidal), (y + h / 2) * DZ, w, h * DZ, !g.tidal);
            }
          } else if (c === 'z') P.strand(m, rnd, x, y, up, near('~P'));
          else if (c === 'e') P.fence(m, g, x, y, up(x + 0.5, y + 0.5));
          else if (c === 'k' && !k.snow) P.crops(m, rnd, up, x, y, g);
          else if (c === 'g') P.graves(m, rnd, ...put(0.5, 0.5));
          else if (c === 'd') for (let i = 0; i < 4; i++) P.seated(m, ...put(0.27 + (i % 2) * 0.48, 0.24 + (i >> 1) * 0.46), 0.86, x * 13 + y * 29 + i);
          else if (c === 'R' || c === 'U') {
            P.brazier(m, ...put(0.5, 0.5), c === 'U', this.lamps);
            // (it stands on the cloth, if that lies around it)
            if (near('$')) W.weave(m, x, y, up, () => true);
          } else if (c === 'Y' || c === 'y') (map.ground === 'palace' ? P.arras : P.lever)(m, ...put(0.5, 0.5), c === 'y');
          else if (c === 'l') W.belfry(m, ...put(0.5, 0.5), !!map.seen?.has(`${x},${y}`), k.roof);
          else if (c === 't') W.monolith(m, x, y, up(x + 0.5, y + 0.5), 1, !k.snow);
          else if (c === 'N') W.slab(m, x, y, up(x + 0.5, y + 0.5));
          else if (c === 'W') W.winch(m, ...put(0.5, 0.5));
          else if (c === '%')
            W.table(m, x, y, up(x + 0.5, y + 0.5), g.at(x, y - 1) === '%', g.at(x, y + 1) === '%', g.at(x - 1, y) === '%', g.at(x + 1, y) === '%');
          else if (c === '&') W.logs(m, ...put(0.5, 0.5));
          else if (c === 'Z') W.hole(m, x, y, up(x + 0.5, y + 0.5) + 0.012, (i, j) => g.at(x + i, y + j) === 'Z');
          else if (c === '!') W.blaze(m, ...put(0.5, 0.5), this.lamps);
          else if (c === '$' || c === ';') {
            W.weave(m, x, y, up, (i, j) => '$;RU'.includes(g.at(x + i, y + j)));
            if (c === ';') W.thread(m, ...put(0.5, 0.5));
          } else if (c === '[') W.bookcase(m, ...put(0.5, 0.45));
          else if (c === ')') for (let i = 0; i < 4; i++) W.sitting(m, ...put(0.27 + (i % 2) * 0.46, 0.26 + (i >> 1) * 0.44), x * 13 + y * 29 + i);
          else if (c === 'L') P.tent(m, ...put(0.5, 0.45), 'crimson');
          else if (c === 'M') {
            const [a, b, z] = put(0.5, 0.45);
            P.mill(m, a, b, z, this.smoke);
            this.sails.push([a, b + 1.14, z + 0.54]);
          }
          if (k.paved && c === ':' && [-1, 0, 1].every((i) => [-1, 0, 1].every((j) => ':|=#jH'.includes(g.at(x + i, y + j)))))
            P.floor(m, x, y, up(x + 0.5, y + 0.5) + 0.012, S);
          // paved ground, and a carpet that runs from the throne to the door
          if (('_iXxDpuSL%!['.includes(c) || (inside && 'RUYyd'.includes(c))) && !S.cave) {
            P.floor(m, x, y, up(x + 0.5, y + 0.5) + 0.012, S);
            if (inside && 'iu'.includes(c)) {
              let q = y - 1;
              while (q >= 0 && 'iD'.includes(g.at(x, q))) q--;
              if (g.at(x, q) === 'S') P.carpet(m, x, y, up(x + 0.5, y + 0.5) + 0.03);
            }
          }
          if (inside && !k.unlit && !S.cave && !map.far && 'iX'.includes(c) && g.at(x, y - 1) === '#' && (((x * 5 + (y - 1) * 3) % 4) + 4) % 4 !== 1) {
            const q = Math.floor(hash2(x, y, 23) * 6.5);
            if (q < 4 && !(c === 'X' && q !== 2)) P.dressing(m, x, y, up(x + 0.5, y + 0.5), q, S, rnd);
          }
          if (inside && !k.unlit && !map.far && c === '#' && 'iXxS'.includes(g.at(x, y + 1)) && y + 1 < g.h && (x * 5 + y * 3) % 4 === 1)
            P.torch(m, x + 0.5, up(x + 0.5, y + 0.5) + 0.42, (y + 1) * DZ + 0.02, this.lamps, S.cave ? '#ffa25a' : '#ff9a4a');
        }
        if ('.:fhkg'.includes(c) && !k.bare) {
          for (let q = 0; q < (c === ':' ? 1 : k.snow ? 1 : 5); q++) {
            const dx = rnd(),
              dy = rnd(),
              px = x + dx,
              py = y + dy;
            if (land.path(px, py) > 0.36 || land.wet(px, py) > 0.33 || (map.far && py > 6 && py < 6.55)) continue; // (nothing in front of the feet of those who fight)
            if (noise2(px * 1.1, py * 1.1, 77) > (k.snow ? (map.far ? 9 : 0.8) : 0.5))
              tuft(m, px, up(px, py), py * DZ, k.snow ? 'bark' : k.g.ground, (k.snow ? 0.6 : 0.85) + rnd() * 0.5);
          }
          if (c === '.' && !k.snow && noise2(x * 0.7, y * 0.7, 55) > 0.66)
            for (let q = 0; q < 4; q++) {
              const px = x + rnd(),
                py = y + rnd();
              if (land.path(px, py) < 0.3 && land.wet(px, py) < 0.3) flower(m, px, up(px, py), py * DZ, rnd() > 0.5 ? 'white' : 'yellow');
            }
          if (c === '.' && rnd() > 0.93 && !map.far) bush(m, rnd, ...put(0.2 + rnd() * 0.6, 0.15), 0.6, k.snow ? 'snow' : k.leaf[0]);
        }
        if (c === '~' && !k.bare && !k.snow && near('.fs'))
          for (let q = 0; q < 10; q++) {
            const px = x + rnd(),
              py = y + rnd(),
              w = land.wet(px, py);
            if (w > 0.4 && w < 0.56 && noise2(px * 1.3, py * 1.3, 31) > 0.5) reeds(m, px, up(px, py), py * DZ, 0.8 + rnd() * 0.4);
          }
        if (c === 'm' && !map.far) {
          // black pools between tufts, a different size on every tile, and reeds standing in them
          for (let q = 0; q < 3; q++) {
            const px = x + 0.24 + (q === 1 ? 0.5 : 0.06 + q * 0.12) + (rnd() - 0.5) * 0.22,
              py = y + 0.22 + q * 0.29 + (rnd() - 0.5) * 0.1,
              r = 0.17 + rnd() * 0.13,
              h = up(px, py);
            if (land.wet(px, py) > 0.33) continue;
            m.ball(px, h - 0.012, py * DZ, r + 0.07, 0.022, (r + 0.05) * 0.72, { ramp: 'mud', tone: 0.6, id: 230 }, 11, 4);
            m.ball(px, h - 0.004, py * DZ, r, 0.022, r * 0.68, { ramp: 'teal', tone: -0.6, id: 231 }, 11, 4);
            m.ball(px - r * 0.3, h + 0.012, (py - 0.03) * DZ, r * 0.4, 0.008, r * 0.12, { ramp: 'teal', tone: 1.8, id: 231 }, 8, 3);
            for (let i = 0; i < 3; i++) {
              const a = rnd() * 6.283;
              reeds(m, px + Math.cos(a) * r, h, (py + Math.sin(a) * r * 0.7) * DZ, 0.6 + rnd() * 0.45);
            }
          }
        }
        if (c === 'w')
          for (let q = 0; q < 4; q++) {
            const px = x + 0.3 + (q % 2) * 0.32 + (rnd() - 0.5) * 0.14,
              py = y + (q + 0.5) / 4;
            m.ball(px, -0.17, py * DZ, 0.19 + rnd() * 0.06, 0.09, 0.17 + rnd() * 0.04, { ramp: k.rock, pat: 'rock', id: 229 }, 7, 4);
          }
      }
    map.decor?.(m, { land, lamps: this.lamps, style: S, leaf: k.leaf, pine: k.pine, snow: !!k.snow, roof: k.roof });
    if (!inside && !map.far) B.mountains(m, g, land, [M, L], k.rock, k.snow, (x, y, s) => pine(m, rnd, x, up(x, y) + 0.05, y * DZ, s, k.pine, k.snow));
    leaves(1);
    yield;
    return m.build();
  }
}

export class Field {
  g: Grid;
  land: Land;
  mesh: THREE.Mesh;
  smoke: [number, number, number][] = [];
  lamps: Lamp[] = [];
  /** where the sails of a mill turn */
  hubs: THREE.Object3D[] = [];
  private paint: ReturnType<Stage['paint']>;
  constructor(
    public stage: Stage,
    public map: MapPicture,
    ready?: Groundwork,
  ) {
    const w = ready ?? finish(new Groundwork(map).work()),
      k = GROUNDS[map.ground ?? 'green']!;
    this.land = w.land;
    this.g = w.g;
    stage.mapSize.set(this.g.w, this.g.h);
    stage.bounds = [-2, -2, this.g.w + 2, this.g.h + 2];
    stage.setGround(k.g);
    stage.u.splat.value = w.splat;
    stage.u.flow.value = w.flow;
    stage.water.on = this.land.hasWater;
    this.paint = stage.paint();
    this.mesh = new THREE.Mesh(w.geo, this.paint.main);
    this.mesh.frustumCulled = false;
    this.mesh.userData.shadow = this.paint.shadow;
    stage.world.add(this.mesh);
    stage.lamps = this.lamps;
    this.stand(w);
    stage.dirty();
  }
  private stand(w: Groundwork) {
    this.smoke = w.smoke;
    this.lamps.push(...w.lamps);
    this.mesh.geometry = w.geo;
    for (const at of w.sails) {
      const q = new Mesh();
      P.sails(q);
      const s = new Spinner(this.stage, q.build());
      s.at.set(...at);
      this.hubs.push(s.root);
    }
  }
  /** a door has opened, a chest is empty: the things are put up again (the ground keeps its shape) */
  change(rows: string[], seen = this.map.seen) {
    this.map.rows = rows;
    this.map.seen = seen;
    const w = finish(new Groundwork(this.map, this.land).work());
    this.g = w.g;
    this.mesh.geometry.dispose();
    this.lamps.length = 0;
    for (const h of this.hubs) (h.userData.spin as Spinner).remove();
    this.hubs = [];
    this.stand(w);
    this.stage.dirty();
  }
  /** the ground has another shape now: the tide has come or gone */
  reland(rows: string[]) {
    const s = this.stage,
      was = [s.u.splat.value, s.u.flow.value] as THREE.Texture[];
    this.map.rows = rows;
    this.land = new Land(grid(rows, this.map.levels), this.map.margin ?? [6, 6]);
    this.g = this.land.g;
    s.u.splat.value = this.land.splat();
    s.u.flow.value = this.land.flow(() => [0.15, 1]);
    s.water.on = this.land.hasWater;
    for (const t of was) t?.dispose();
  }
  /** sails turn with the wind */
  step(time: number) {
    this.hubs.forEach((h, i) => (h.userData.spin as Spinner).turn(time * 0.7 + i));
  }
}
/** one stiff thing that turns: painted with the people, so that the still picture stays still */
class Spinner {
  root: THREE.Mesh;
  at = new THREE.Vector3();
  private u: Record<string, THREE.IUniform>;
  constructor(stage: Stage, geo: THREE.BufferGeometry) {
    const p = stage.paint({ bones: true, kind: 2 });
    this.u = p.main.uniforms;
    this.u.idBase!.value = 232;
    const b = this.u.bones!.value as THREE.Vector4[];
    b[0]!.set(1, 0, 0, 0);
    b[1]!.set(0, 1, 0, 0);
    b[2]!.set(0, 0, 1, 0);
    this.root = new THREE.Mesh(geo, p.main);
    this.root.frustumCulled = false;
    this.root.userData.shadow = p.shadow;
    this.root.userData.spin = this;
    stage.folk.add(this.root);
    this.turn(0);
  }
  remove() {
    this.root.removeFromParent();
    this.root.geometry.dispose();
    (this.root.material as THREE.Material).dispose();
    (this.root.userData.shadow as THREE.Material).dispose();
  }
  turn(a: number) {
    const m = new THREE.Matrix4().makeRotationZ(a).setPosition(this.at);
    (this.u.model!.value as THREE.Matrix4).copy(m);
    (this.u.modelN!.value as THREE.Matrix3).setFromMatrix4(new THREE.Matrix4().makeRotationZ(a));
  }
}
