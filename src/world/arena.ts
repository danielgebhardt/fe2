/** The place a fight is shown in: a strip of the same country the map shows, seen from the side, chosen by the ground the two stand on. */
import type { Sky, Stage } from '../gfx/stage.ts';
import { DZ } from '../gfx/stage.ts';
import { Field, type MapPicture } from './field.ts';
import { noise2, rng } from '../gfx/noise.ts';
import { bush, pine, tree } from './plants.ts';
import { camp, causeway, cave, cellar, crags, crossing, crypt, feast, goods, hall, hay, home, pavilion, rampart, ruin, street } from './rooms.ts';
import { chapel, mill, pen, sails } from './places.ts';
import { barge, monolith } from './works.ts';
import { boat, cabin, cairn, fold, lighthouse, loft, longhouse, nets, ridge, sledge } from './north.ts';

const W = 19,
  H = 21;
/** the row the fighters stand on */
export const LINE = 6.1;
export const MIDDLE = W / 2;
type Deco = NonNullable<MapPicture['decor']>;
/** how things shrink towards the horizon: the rows behind the fighters stand for ground that is much farther away */
const far = (y: number) => (y < 0.9 ? 0.4 : y < 1.9 ? 0.55 : y < 2.9 ? 0.75 : 1);
/** pictures for talks only, by name: none of them is a letter of the map */
export const VIEWS = [
  'sea',
  'sands',
  'cliff',
  'pens',
  'bridge',
  'mill',
  'fort',
  'ruin',
  'feast',
  'cellar',
  'mere',
  'stones',
  'barge',
  'sitting',
  'ice',
  'lead',
  'krag',
  'harbor',
  'kitchen',
  'room',
  'fold',
];
/** what lies behind and before the two who fight, by the ground they stand on */
export function backdrop(c: string, ground: string, seed: number): MapPicture {
  const m = Array.from({ length: H }, () => Array(W).fill('.') as string[]),
    r = rng(seed * 977 + c.charCodeAt(0) * 31),
    deco: Deco[] = [],
    pick = Math.floor(r() * 97);
  const put = (y: number, s: string | ((x: number) => string)) => {
      for (let x = 0; x < W; x++) m[y]![x] = typeof s === 'string' ? s : s(x);
    },
    some = (y: number, s: string, p: number) => {
      for (let x = 0; x < W; x++) if (r() < p) m[y]![x] = s;
    };
  const done = (): MapPicture => ({ rows: m.map((q) => q.join('')), margin: [6, 1], far, decor: (mesh, at) => deco.forEach((d) => d(mesh, at)) });
  if (c === 'cellar') {
    for (let y = 0; y < H; y++) put(y, 'i');
    deco.push((q, a) => cellar(q, 1.4 * DZ, a.style.wall, a.lamps, rng(seed + 5)));
    return done();
  }
  if (c === 'kitchen' || c === 'room') {
    for (let y = 0; y < H; y++) put(y, 'i');
    deco.push((q, a) => cabin(q, 1.4 * DZ, a.lamps, c === 'kitchen', seed));
    return done();
  }
  if (ground === 'keep' || ground === 'tower' || ground === 'loft' || ground === 'palace') {
    for (let y = 0; y < H; y++) put(y, 'i');
    if (c === 'S') m[2]![9] = 'S';
    else if (c === 'X' || c === 'x') m[3]![12] = c;
    deco.push((q, a) => hall(q, 1.4 * DZ, a.style, a.lamps));
    if (c === 'feast') deco.push((q, a) => feast(q, 3.1 * DZ, a.lamps));
    return done();
  }
  if (ground === 'tomb') {
    for (let y = 0; y < H; y++) put(y, 'i');
    if ('~w'.includes(c)) for (let y = 3; y < 5; y++) put(y, '~');
    deco.push((q, a) => crypt(q, 1.2 * DZ, a.style.wall, a.lamps, seed));
    return done();
  }
  if (ground === 'cave') {
    for (let y = 0; y < H; y++) put(y, 'i');
    if ('~w=|'.includes(c)) {
      put(3, '~');
      put(4, (x) => (x % 7 > 1 ? '~' : 'i'));
    } else {
      put(3, (x) => (x > 11 && x < 17 ? '~' : 'i'));
      put(4, (x) => (x > 12 && x < 16 ? '~' : 'i'));
    }
    deco.push((q, a) => cave(q, 0.6 * DZ, a.style, a.lamps, rng(seed + 5)));
    return done();
  }
  const up = (a: { land: { height: (x: number, y: number) => number } }, x: number, y: number) => a.land.height(x, y);
  /** a far line of woods along the horizon, open in places */
  const line = (open: number) =>
    deco.push((q, a) => {
      const n = rng(seed + 3);
      for (let i = 0; i < 58; i++) {
        const x = -5.5 + i * 0.52 + n() * 0.3,
          y = -0.75 + n() * 0.35;
        if (noise2(x * 0.42, seed * 1.7, 13) < open) continue;
        const s = 0.3 + n() * 0.16;
        if (noise2(x * 0.3, seed, 19) > 0.5 || a.snow) pine(q, n, x, up(a, x, y), y * DZ, s, a.pine, a.snow);
        else tree(q, n, x, up(a, x, y), y * DZ, s * 1.15, a.leaf[Math.floor(n() * a.leaf.length)]!);
      }
    });
  /** bushes and grass close to the eye, in the corners, never before the fighters */
  const near = () =>
    deco.push((q, a) => {
      const n = rng(seed + 9);
      for (const [x, y, k] of [
        [7.15, 11.3, 1.15],
        [11.95, 10.7, 1],
        [7.9, 12.6, 1.3],
        [11.2, 12.9, 1.3],
        [4.4, 8.9, 1],
        [14.9, 9.1, 1.05],
        [2, 9.6, 1.2],
        [17.4, 8.8, 1],
      ] as const) {
        const px = x + (n() - 0.5) * 0.4,
          py = y + (n() - 0.5) * 0.4,
          h = up(a, px, py);
        if (h < -0.05) continue;
        if (n() > 0.7)
          for (let i = 0; i < 3; i++)
            q.ball(
              px + (i - 1) * 0.26,
              h + 0.06,
              (py + n() * 0.3) * DZ,
              0.13 + n() * 0.12,
              0.1 + n() * 0.1,
              0.12,
              { ramp: a.snow ? 'snow' : 'rockwarm', pat: a.snow ? 'none' : 'rock', id: 228 },
              7,
              5,
            );
        else bush(q, n, px, h, py * DZ, k, a.snow ? 'snow' : a.leaf[0], !a.snow && n() > 0.5 ? (n() > 0.5 ? 'blossom' : 'white') : undefined);
      }
    });
  if (ground === 'tourney') {
    put(3, 'e');
    for (let y = 5; y < 9; y++) put(y, 's');
    line(0.3);
    near();
    deco.push((q, a) => {
      const n = rng(seed);
      [-1.5, 2, 5.4, 8.9, 12.4, 15.9, 19.4].forEach((x, i) => {
        const px = x + n() * 0.5,
          py = 1 + (i % 2) * 0.7;
        pavilion(q, px, up(a, px, py), py * DZ, (['crimson', 'blue', 'yellow', 'green', 'violet'] as const)[(i * 2 + seed) % 5]!, 0.8 + n() * 0.16);
      });
    });
    return done();
  }
  if (c === 'sands') {
    // wet sand as far as one can see, and the posts that show the way across
    put(0, '~');
    for (let y = 1; y < H; y++) put(y, 'z');
    m[2] = m[2]!.map((_, x) => (noise2(x * 0.4, seed, 5) > 0.5 ? '~' : 'z'));
    m[4] = m[4]!.map((_, x) => (x > 12 || x < 4 ? '~' : 'z'));
    deco.push((q, a) => {
      for (const [x, y, k] of [
        [9.1, 0.95, 0.34],
        [9.9, 1.7, 0.5],
        [9, 2.7, 0.75],
        [10.6, 4, 1.1],
      ] as const) {
        const h = up(a, x, y),
          z = y * DZ;
        q.tube(
          [
            [x, h - 0.2, z],
            [x + 0.05 * k, h + 1.5 * k, z],
          ],
          [0.06 * k, 0.045 * k],
          { ramp: 'timber', id: 226 },
          { seg: 6 },
        );
        q.face(
          [
            [x + 0.05 * k, h + 1.46 * k, z + 0.01],
            [x + 0.05 * k, h + 1.2 * k, z + 0.01],
            [x + 0.55 * k, h + 1.3 * k, z + 0.03],
          ],
          { ramp: 'crimson', id: 226, sway: 0.6 },
          undefined,
          [0, 0.3, 1],
        );
      }
    });
    return done();
  }
  if (ground === 'city' || ground === 'snowcity') {
    // the streets and the square; a bridge has the houses of the island behind it
    const over = 'bridge=|~'.includes(c);
    const cloth = c === '$' || c === ';';
    for (let y = 2; y < H; y++) put(y, cloth && y > 3 ? '$' : c === '.' || cloth || ground === 'snowcity' ? '.' : ':');
    // those who had to sit down, all over the square
    if (c === 'sitting') {
      put(3, (x) => (x % 3 ? ')' : '.'));
      put(4, (x) => (x < 5 || x > 14 ? (x % 2 ? ')' : '.') : '.'));
    }
    if (over) {
      for (let y = 3; y < 6; y++) put(y, '~');
      for (let y = 8; y < H; y++) put(y, '=|'.includes(c) ? '~' : ':');
      deco.push((q) => causeway(q, 10, -0.05, 2.75 * DZ, 6.15 * DZ));
    }
    deco.push((q, a) => street(q, (x, y) => up(a, x, y), 2 * DZ, a.snow, seed));
    return done();
  }
  if (ground === 'floe') {
    // ice as far as one can see, pressed up into ridges here and there, and the lighthouse on its island
    for (let y = 0; y < H; y++) put(y, (x) => (noise2(x * 0.45, y * 0.9 + seed, 7) > 0.52 ? '.' : '*'));
    if (c === 'lead') for (let y = 2; y < 5; y++) put(y, '~');
    const shore = ',>.f'.includes(c);
    if (shore) line(0.5);
    deco.push((q, a) => {
      const n = rng(seed + 4);
      if (c !== 'lead' && !shore) q.at(9.1, up(a, 9, 1), 0.4 * DZ, 0, 1.05, () => lighthouse(q, 0, 0, 0, a.lamps, true));
      for (let i = 0; i < 9; i++) {
        const x = -3 + i * 2.7 + n(),
          y = c === 'lead' ? 0.4 : 1.2 + n() * 1.6;
        q.at(x, up(a, x, y), y * DZ, 0, 1.1 + n() * 0.6, () => ridge(q, -0.5, 0, 0));
      }
      // pieces that float
      if (c === 'lead')
        for (let i = 0; i < 11; i++) {
          const x = 1 + i * 1.7 + n(),
            y = 2.5 + n() * 2.2;
          q.at(x, -0.06, y * DZ, n() * 3, 1, () =>
            q.box(0, 0, 0, 0.7 + n() * 0.6, 0.1, 0.4 + n() * 0.3, { ramp: 'ice', tone: 0.6, id: 225 }, { top: { ramp: 'snow', tone: 0.9, id: 225 } }),
          );
        }
      else
        for (const [x, y] of [
          [6.6, 4.4],
          [13.9, 4.1],
        ] as const)
          q.at(x, up(a, x, y), y * DZ, 0, 1.5, () => sledge(q, -0.5, 0, 0));
    });
    return done();
  }
  if (c === 'krag') {
    // Krag Hall from outside: the longhouse, its lit windows, and the cairn before the door
    line(0.35);
    put(5, ':');
    deco.push((q, a) => {
      q.at(10.1, up(a, 9.7, 1.4), 1.5 * DZ, 0, 1.12, () => longhouse(q, -3.5, -1, 7, 2, 0, (x) => (x * 7 + seed) % 3 !== 0, [], a.lamps, a.snow));
      cairn(q, 7.6, up(a, 7.6, 4.2), 4.2 * DZ, 1.25);
    });
    return done();
  }
  if (c === 'harbor' || 'ox09'.includes(c)) {
    for (let y = 0; y < 4; y++) put(y, '~');
    put(4, '=');
    put(5, ':');
    put(6, ':');
    deco.push((q) => {
      for (const [x, y] of [
        [7.2, 2.5],
        [9.7, 1.9],
        [13.2, 2.6],
        [2.6, 2.2],
        [17, 2.1],
      ] as const)
        q.at(x, 0, y * DZ, 0, 1.6, () => boat(q, -0.5 + (x > 9 ? 0 : 0), -0.5, false));
      q.at(5.9, 0, 5 * DZ, 0, 1.5, () => nets(q, -0.5, 0, 0));
      q.at(12.4, 0, 4.4 * DZ, 0, 1.9, () => loft(q, -1.5, -0.5, 3, 1, 0));
    });
    return done();
  }
  if (c === 'fold' || c === '{') {
    line(0.35);
    deco.push((q, a) => {
      const rows = { w: 60, h: 3, at: (_x: number, y: number) => (y === 1 ? '{' : '.') };
      q.at(-3, up(a, 9, 3), 3.1 * DZ, 0, 1.5, () => {
        for (let x = 0; x < 17; x++) if (x % 9 !== 7) fold(q, rows as never, x, 1, 0, a.snow);
      });
    });
    return done();
  }
  near();
  if (c === 'mere' || c === 'm') {
    // water between tufts of reed, and dead trees that lean
    line(0.55);
    for (let y = 1; y < 9; y++) put(y, 'm');
    for (const y of [2, 3, 4, 8]) m[y] = m[y]!.map((_, x) => (noise2(x * 0.42, y * 0.6 + seed, 5) > 0.5 ? '~' : 'm'));
    if (c === 'mere')
      deco.push((q, a) => {
        const n = rng(seed);
        home(q, 11.6, up(a, 11.6, 2.2), 2.2 * DZ, 0.9, 'thatch', false, n, a.lamps, seed);
      });
    return done();
  }
  if (c === 'sea' || c === 'cliff' || c === 'pens') {
    // open water to the horizon, and the edge of the land in front of it
    const high = c !== 'sea';
    for (let y = 0; y < (high ? 4 : 5); y++) put(y, '~');
    if (!high) {
      put(5, 's');
      put(6, ':');
    }
    deco.push((q) => {
      const n = rng(seed + 4),
        stack = (x: number, y: number, w: number, h: number) => {
          const id = 220 + Math.floor(n() * 6),
            r0 = Array.from({ length: 4 }, () => 0.8 + n() * 0.4);
          q.lathe(
            x,
            -0.5,
            y * DZ,
            [
              [w * r0[0]! * 1.2, 0],
              [w * r0[1]!, 0.5 + h * 0.3],
              [w * 0.82 * r0[2]!, 0.5 + h * 0.75],
              [w * 0.5 * r0[3]!, 0.5 + h],
              [0.02, 0.5 + h * 1.04],
            ],
            { ramp: 'rockwarm', pat: 'crag', id },
            { seg: 8, flat: true, sz: 0.6 },
          );
          for (let i = 0; i < 7; i++) q.ball(x + (n() - 0.5) * w * 0.9, h * 0.98, y * DZ, 0.13, 0.05, 0.1, { ramp: 'leaf', tone: n() - 0.5, id }, 6, 4);
        };
      stack(10.9, 1, 0.55, 1.2);
      stack(11.7, 1.7, 0.8, 1.9);
      stack(7.9, 0.6, 0.22, 0.5);
      stack(3.6, 1.1, 0.9, 1.8);
      stack(15.6, 0.8, 0.5, 1.1);
    });
    if (high)
      deco.push((q, a) => {
        const n = rng(seed + 6);
        for (let i = 0; i < 30; i++) {
          const x = -4 + i * 0.95 + n() * 0.4,
            h = up(a, x, 4.35);
          q.ball(x, h - 0.02, 4.2 * DZ, 0.42 + n() * 0.3, 0.16 + n() * 0.2, 0.3, { ramp: 'rockwarm', pat: 'crag', tone: n() * 0.5, id: 219 }, 7, 5);
        }
        const how = c === 'pens' ? 'shut' : 'open';
        for (const [x, y, k] of [
          [5.6, 5.3, 1.5],
          [8.3, 5.05, 1.4],
          [10.8, 5.25, 1.45],
          [13.6, 5, 1.4],
        ] as const)
          q.at(x, up(a, x, y), y * DZ, 0, k, () => pen(q, n, 0, 0, 0, how));
      });
    return done();
  }
  if (c === 'bridge') {
    line(0.3);
    for (let y = 2; y < 5; y++) put(y, '~');
    put(5, 's');
    put(6, 's');
    for (let y = 0; y < 2; y++) m[y]![11] = m[y]![10] = ':';
    deco.push((q) => crossing(q, 10, -0.05, 1.75 * DZ, 5.15 * DZ));
    return done();
  }
  if (c === 'mill') {
    put(1, 'k');
    put(2, 'k');
    put(3, 'k');
    put(5, ':');
    put(6, ':');
    line(0.4);
    deco.push((q, a) => {
      const x = 9.6,
        y = 3.1,
        k = 2.5;
      q.grain = 1.6;
      q.at(x, up(a, x, y), y * DZ, 0, k, () => {
        mill(q, 0, 0, 0, []);
        q.at(0, 1.14, 0.56, 0, 1, () => sails(q, 0.002));
      });
      q.grain = 1;
      for (const h of [5.4, 13.6]) goods(q, h, up(a, h, 3.9), 3.9 * DZ, rng(seed));
    });
    return done();
  }
  if (c === 'fort') {
    put(5, ':');
    put(6, ':');
    some(3, 'g', 0);
    deco.push((q, a) => rampart(q, 1.9 * DZ, 'stone', 'slate', up(a, 9.5, 2), true));
    return done();
  }
  if (c === 'stones' || c === 't' || c === 'N') {
    // the old stones, each a good deal taller than a rider
    line(0.4);
    some(0, 'f', 0.3);
    deco.push((q, a) => {
      for (const [x, y, k] of [
        [1.2, 2.6, 1.7],
        [4.1, 1.7, 1.5],
        [7, 1.1, 1.35],
        [9.6, 0.9, 1.3],
        [12.2, 1.1, 1.35],
        [15.1, 1.7, 1.5],
        [18, 2.6, 1.7],
      ] as const)
        monolith(q, x, y, up(a, x + 0.5, y), k, !a.snow);
    });
    return done();
  }
  if (c === 'barge') {
    // the towpath, the river, and a barge that lies in it
    line(0.3);
    for (let y = 2; y < 5; y++) put(y, '~');
    put(5, 's');
    put(6, ':');
    deco.push((q) => q.at(9.6, 0.06, 3.1 * DZ, Math.PI / 2, 1.5, () => barge(q, 2, 4, [0, 0], 3)));
    return done();
  }
  if (c === 'ruin') {
    line(0.35);
    put(6, ':');
    for (let y = 4; y < 6; y++) m[y]![9] = ':';
    deco.push((q, a) => ruin(q, 9.5, up(a, 9.5, 2.6), 2.5 * DZ, a.style.wall));
    return done();
  }
  if (c === 'f' || c === 'F') {
    put(0, 'f');
    put(1, 'f');
    put(2, 'f');
    some(3, 'f', 0.5);
    some(10, 'f', 0.2);
    for (let x = 7; x < 12; x++) m[10]![x] = '.';
  } else if (c === '^' || c === 'h' || c === 'K') {
    line(0.55);
    put(2, (x) => (x % 5 === 1 ? 'h' : '.'));
    some(1, 'f', 0.15);
    deco.push((q, a) => crags(q, a.snow ? 'rock' : 'rockwarm', a.snow, seed, 0.75, 1.9));
  } else if (c === ':') {
    put(6, ':');
    line(0.42);
    some(1, 'f', 0.16);
    deco.push((q, a) => {
      const n = rng(seed + 2),
        x = pick % 2 ? 12.1 : 6.8;
      home(q, x, up(a, x, 1.6), 1.6 * DZ, 0.78, a.roof, false, n, a.lamps, seed);
      hay(q, x + 2, up(a, x + 2, 2.3), 2.3 * DZ, 0.8);
    });
  } else if (c === '=' || c === '|' || c === 'J') {
    for (let y = 3; y < H; y++) put(y, '~');
    put(6, '=');
    some(1, 'f', 0.3);
    line(0.36);
  } else if (c === '~' || c === 'w' || c === 'I') {
    for (let y = 2; y < 5; y++) put(y, '~');
    put(5, (x) => (x % 3 ? 's' : '~'));
    put(6, 's');
    put(7, 's');
    for (let y = 8; y < H; y++) put(y, '~');
    line(0.3);
  } else if (c === 'z') {
    for (let y = 1; y < 3; y++) put(y, '~');
    for (let y = 3; y < H; y++) put(y, 'z');
  } else if (c === 'P' || c === 'E') {
    for (let y = 0; y < H; y++) put(y, y === 5 || y === 6 || y === 7 ? '=' : '~');
  } else if (c === 's' || c === 'W') {
    line(0.3);
    for (let y = 1; y < 4; y++) put(y, '~');
    for (let y = 4; y < 9; y++) put(y, 's');
  } else if (c === 'k') {
    put(1, 'k');
    put(2, 'k');
    put(3, 'k');
    put(4, 'k');
    line(0.4);
    deco.push((q, a) => {
      for (const x of [3.4, 14.8]) hay(q, x, up(a, x, 4.6), 4.6 * DZ, 0.9);
    });
  } else if (c === 'g') {
    some(3, 'g', 0.5);
    some(4, 'g', 0.4);
    some(1, 'f', 0.4);
    line(0.3);
  } else if ('HVaorMQqjl'.includes(c)) {
    put(5, ':');
    put(6, ':');
    line(0.35);
    some(0, 'f', 0.3);
    const smoke = seed < 0;
    deco.push((q, a) => {
      const n = rng(Math.abs(seed));
      [
        [-1.2, 1.1, 0.9],
        [2.4, 1.7, 1],
        [6.2, 1.0, 0.86],
        [9.7, 1.9, 1],
        [13.2, 1.1, 0.9],
        [16.8, 1.7, 1],
        [20.4, 1.1, 0.9],
      ].forEach(([x, y, k], i) =>
        home(
          q,
          x!,
          up(a, x!, y!),
          y! * DZ,
          k!,
          (['roofred', a.roof === 'roofred' ? 'roofblue' : a.roof, 'thatch'] as const)[(i + Math.abs(seed)) % 3]!,
          smoke && i % 2 === 1,
          n,
          a.lamps,
          i + Math.abs(seed),
        ),
      );
      for (const x of [4.6, 11.6]) goods(q, x, up(a, x, 3.1), 3.1 * DZ, n);
    });
  } else if ('TCc#iXxSuD'.includes(c)) {
    put(5, ':');
    put(6, ':');
    deco.push((q, a) => rampart(q, 1.9 * DZ, a.style.wall, a.style.banner === 'slate' ? 'violet' : a.style.banner, up(a, 9.5, 2)));
  } else if (c === 'n' || c === 'A') {
    put(5, ':');
    for (let y = 2; y < 5; y++) m[y]![10] = ':';
    line(0.4);
    some(0, 'f', 0.4);
    put(3, (x) => (x % 5 === 2 && Math.abs(x - 10) > 3 ? 'f' : m[3]![x]!));
    deco.push((q, a) => chapel(q, 7.25, up(a, 10, 1.6), -0.6 * DZ));
  } else if (c === 'L') {
    line(0.3);
    some(1, 'f', 0.2);
    deco.push((q, a) => {
      const n = rng(seed);
      for (const [x, y, k, b] of [
        [3.2, 2, 1, 'blue'],
        [7.2, 1.2, 0.8, 'crimson'],
        [12.3, 1.5, 0.86, 'teal'],
        [16, 2.1, 1, 'blue'],
      ] as const)
        pavilion(q, x, up(a, x, y), y * DZ, b, k * 0.95);
      camp(q, 9.6, up(a, 9.6, 4), 4 * DZ, a.lamps);
      goods(q, 5.6, up(a, 5.6, 3.4), 3.4 * DZ, n);
      goods(q, 13.6, up(a, 13.6, 3.2), 3.2 * DZ, n);
    });
  } else if (pick % 4 === 0) {
    line(0.32);
    some(1, 'f', 0.3);
    some(2, 'f', 0.1);
  } else if (pick % 4 === 1) {
    line(0.45);
    some(2, 'h', 0.4);
    some(1, 'f', 0.14);
    deco.push((q, a) => crags(q, a.snow ? 'rock' : 'rockwarm', a.snow, seed, 0.2, 1.1));
  } else if (pick % 4 === 2) {
    put(1, '~');
    put(2, (x) => (x > 3 && x < 16 ? '~' : '.'));
    line(0.25);
  } else {
    line(0.4);
    put(3, (x) => (x < 7 || x > 12 ? 'e' : '.'));
    some(1, 'f', 0.18);
  }
  return done();
}
export const SKIES: Record<string, Sky> = {
  day: { top: '#3f7fc8', mid: '#7fb8e4', low: '#d6ecf0', cloud: '#eef4f6', clouds: 0.9, hills: ['#4f8f86', '#86b3cc'], rise: 0.1 },
  morning: { top: '#5a7ec4', mid: '#a9bfe4', low: '#ffe9cf', cloud: '#fdeee6', clouds: 0.8, hills: ['#5b8d8c', '#a3b2d0'], rise: 0.1 },
  gold: { top: '#5b78bd', mid: '#c3b7d2', low: '#ffdca6', cloud: '#fff0d8', clouds: 0.8, hills: ['#7c8a78', '#b79fb0'], rise: 0.1 },
  smoke: { top: '#5a5f86', mid: '#a08d9c', low: '#e5b795', cloud: '#b7a2a6', clouds: 1.5, hills: ['#5e5a6c', '#94808f'], rise: 0.1 },
  dusk: { top: '#3a3570', mid: '#a4567c', low: '#ffae76', cloud: '#e98f7e', clouds: 0.9, hills: ['#4b3a62', '#7c4a72'], rise: 0.1 },
  night: { top: '#0a1030', mid: '#1a2858', low: '#39508a', cloud: '#2b3b70', clouds: 0.6, stars: 1, hills: ['#141f44', '#22336a'], rise: 0.1 },
  snowdusk: { top: '#3d4a86', mid: '#7f86b8', low: '#d9b6c4', cloud: '#c3b4cf', clouds: 1.1, hills: ['#5a6698', '#8a90b8'], rise: 0.1 },
  snow: { top: '#8fa6cc', mid: '#bccbe2', low: '#eef3f8', cloud: '#f4f7fb', clouds: 1.2, hills: ['#8298b8', '#b6c6dc'], rise: 0.1 },
  hall: { top: '#0a0812', mid: '#0a0812', low: '#0a0812', cloud: '#0a0812', clouds: 0 },
  tomb: { top: '#05070e', mid: '#05070e', low: '#05070e', cloud: '#05070e', clouds: 0 },
  mist: { top: '#a9b8bd', mid: '#c0cbca', low: '#d5dbd4', cloud: '#dfe4de', clouds: 1.4, hills: ['#a3b2b0', '#b7c3c0'], rise: 0.1 },
  cave: { top: '#070a14', mid: '#070a14', low: '#070a14', cloud: '#070a14', clouds: 0 },
};
/** the light over the open sea, where no hills stand in front of the brightest part of the sky */
const HAZE: Record<string, string> = { gold: '#e2b58e', morning: '#d8c3bc', day: '#a9cfe2', dusk: '#d98a72' };
export function arena(stage: Stage, c: string, ground: string, mood: string, seed = 3, front = 1): Field {
  const back = backdrop(c, ground, seed);
  for (let i = 1; i < front; i++) back.rows.push(back.rows[back.rows.length - 1]!);
  const f = new Field(stage, { ...back, ground, seed: Math.abs(seed) + 11 });
  const sky = SKIES[mood] ?? SKIES.day!;
  stage.sky =
    ['sea', 'sands', 'cliff', 'pens'].includes(c) || (ground === 'floe' && !',>.f'.includes(c))
      ? { ...sky, hills: undefined, low: HAZE[mood] ?? sky.low }
      : sky;
  return f;
}
