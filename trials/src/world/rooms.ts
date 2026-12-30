/** Backs for fights and talks, seen from the side: the wall of a hall, of a cave, of a castle, and what a village street or a meadow has standing about. People are taller there than on the map, so everything is built to their size. */
import { hash2, noise2, rng, type Rnd } from '../gfx/noise.ts';
import { DZ, type Lamp } from '../gfx/stage.ts';
import { Mesh, newId, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { gable, home as dwelling, snowed } from './houses.ts';

import { banner, type Style, seated } from './places.ts';

const X0 = -5,
  X1 = 24;

/** a pointed window: glass with lead between, and a stone frame around */
function lancet(m: Mesh, x: number, y: number, z: number, w: number, h: number, glass: Ramp, stone: Ramp, id: number) {
  const arc = (r: number, hh: number): [number, number][] => {
    const p: [number, number][] = [
      [-r, 0],
      [r, 0],
      [r, hh],
    ];
    for (let i = 1; i <= 4; i++) {
      const t = i / 4;
      p.push([r * Math.cos(t * 1.45) ** 0.8, hh + r * 1.5 * Math.sin(t * 1.5708)]);
    }
    for (let i = 3; i >= 1; i--) {
      const t = i / 4;
      p.push([-r * Math.cos(t * 1.45) ** 0.8, hh + r * 1.5 * Math.sin(t * 1.5708)]);
    }
    p.push([-r, hh]);
    return p;
  };
  m.face(
    arc(w / 2 + 0.1, h).map(([a, b]) => [x + a, y - 0.08 + b * 1.02, z + 0.01] as V3),
    { ramp: stone, tone: 0.5, id },
    undefined,
    [0, 0.3, 1],
  );
  m.face(
    arc(w / 2, h).map(([a, b]) => [x + a, y + b, z + 0.03] as V3),
    { ramp: glass, pat: 'glow', tone: -0.6, id },
    undefined,
    [0, 0, 1],
  );
  const top = h + w * 0.75;
  m.box(x, y, z + 0.04, 0.035, top, 0.02, { ramp: 'iron', tone: -0.8, id });
  for (let i = 1; i * 0.3 < h + 0.1; i++) m.box(x, y + i * 0.3, z + 0.04, w, 0.025, 0.02, { ramp: 'iron', tone: -0.8, id });
  m.box(x, y - 0.14, z + 0.06, w + 0.34, 0.08, 0.16, { ramp: stone, tone: 0.7, id });
}
/** fire in an iron basket on the wall */
function sconce(m: Mesh, x: number, y: number, z: number, lamps: Lamp[], r = 4.2) {
  const id = newId();
  m.box(x, y - 0.12, z + 0.03, 0.09, 0.3, 0.05, { ramp: 'iron', id });
  m.lathe(
    x,
    y + 0.08,
    z + 0.12,
    [
      [0.04, 0],
      [0.11, 0.12],
    ],
    { ramp: 'iron', tone: 0.4, id },
    { seg: 8 },
  );
  for (const [k, q, t] of [
    [0, 0.16, 0],
    [0.06, 0.11, 1],
    [0.1, 0.06, 1.6],
  ] as const)
    m.card([x, y + 0.34 + k, z + 0.13 + k * 0.4], [0, 0, 1], q * 2, q * 2.9, { ramp: 'fire', pat: 'glow', tone: t - 1.2, id, sway: 0.4 });
  lamps.push({ x, y: y + 0.4, z: z + 0.7, r, color: '#ff9a4a', flicker: 0.05 });
}

/** the long wall of a hall: pillars, high windows, banners between them, and the beams of the roof */
export function hall(m: Mesh, z: number, s: Style, lamps: Lamp[]) {
  const id = newId(),
    H = 7,
    W = X1 - X0,
    cx = (X0 + X1) / 2,
    stone: Paint = { ramp: s.wall, pat: 'masonry', id };
  m.box(cx, -0.1, z - 0.3, W, H, 0.6, stone);
  m.box(cx, 0, z + 0.05, W, 0.16, 0.12, { ramp: s.wall, tone: 0.4, id });
  // oak panelling up to a man's chest
  m.box(cx, 0.16, z + 0.03, W, 0.82, 0.06, { ramp: 'timber', pat: 'timber', tone: 0.3, id });
  for (let x = X0; x < X1; x += 0.46) m.box(x, 0.16, z + 0.07, 0.05, 0.82, 0.04, { ramp: 'timber', tone: 0.9, id });
  m.box(cx, 0.98, z + 0.08, W, 0.07, 0.12, { ramp: 'wood', tone: 0.3, id });
  m.box(cx, 3.05, z + 0.06, W, 0.1, 0.14, { ramp: s.wall, tone: 0.7, id });
  for (let k = -3; k <= 6; k++) {
    const x = 9.5 + (k - 0.5) * 2.9,
      pid = newId();
    m.box(x, 0, z + 0.16, 0.5, 0.26, 0.34, { ramp: 'stone', tone: 0.3, id: pid });
    m.box(x, 0.26, z + 0.12, 0.36, 2.62, 0.24, { ramp: 'stone', pat: 'masonry', id: pid });
    m.box(x, 2.88, z + 0.16, 0.52, 0.2, 0.36, { ramp: 'stone', tone: 0.6, id: pid });
    // a beam comes forward from every pillar, on a bracket
    m.box(x, 3.32, z + 1.6, 0.3, 0.3, 3.4, { ramp: 'timber', pat: 'timber', tone: -0.1, id: pid });
    m.face(
      [
        [x - 0.09, 3.32, z + 0.2],
        [x + 0.09, 3.32, z + 0.2],
        [x + 0.09, 3.32, z + 0.95],
        [x - 0.09, 3.32, z + 0.95],
      ],
      { ramp: 'timber', id: pid },
    );
    m.face(
      [
        [x - 0.09, 2.62, z + 0.25],
        [x + 0.09, 2.62, z + 0.25],
        [x + 0.09, 3.32, z + 0.95],
        [x - 0.09, 3.32, z + 0.95],
      ],
      { ramp: 'timber', tone: 0.3, id: pid },
    );
    sconce(m, x, 1.75, z + 0.24, lamps);
    const xm = x + 1.45;
    if (k & 1) lancet(m, xm, 1.5, z, 0.78, 0.86, 'roofblue', s.wall, id);
    else {
      const b = newId();
      m.box(xm, 2.86, z + 0.1, 0.98, 0.05, 0.06, { ramp: 'gold', tone: 0.3, id: b });
      m.face(
        [
          [xm - 0.42, 2.84, z + 0.1],
          [xm - 0.42, 1.36, z + 0.1],
          [xm, 1.12, z + 0.1],
          [xm + 0.42, 1.36, z + 0.1],
          [xm + 0.42, 2.84, z + 0.1],
        ],
        { ramp: s.banner, id: b },
        undefined,
        [0, 0.2, 1],
      );
      for (const q of [-0.36, 0.36]) m.box(xm + q, 1.42, z + 0.12, 0.035, 1.42, 0.012, { ramp: 'gold', id: b });
      m.face(
        [
          [xm, 2.44, z + 0.13],
          [xm - 0.17, 2.16, z + 0.13],
          [xm, 1.82, z + 0.13],
          [xm + 0.17, 2.16, z + 0.13],
        ],
        { ramp: 'gold', tone: 0.4, id: b },
        undefined,
        [0, 0.2, 1],
      );
    }
  }
  m.box(cx, 3.62, z + 1.6, W, 0.14, 3.6, { ramp: 'timber', pat: 'planks', tone: -1.4, id });
  // a runner of carpet where people meet
  const y = 0.034,
    a = 5.35 * DZ,
    b = 6.95 * DZ;
  m.face(
    [
      [X0, y, b],
      [X1, y, b],
      [X1, y, a],
      [X0, y, a],
    ],
    { ramp: 'carpet', id: 0 },
    undefined,
    [0, 1, 0],
  );
  for (const [p, q] of [
    [a + 0.06, a + 0.13],
    [b - 0.13, b - 0.06],
  ] as const)
    m.face(
      [
        [X0, y + 0.004, q],
        [X1, y + 0.004, q],
        [X1, y + 0.004, p],
        [X0, y + 0.004, p],
      ],
      { ramp: 'gold', tone: -0.2, id: 0 },
      undefined,
      [0, 1, 0],
    );
}

/** living rock all around: a wall that leans over, stone hanging down, casks and a lantern of the people who use the place */
export function cave(m: Mesh, z: number, s: Style, lamps: Lamp[], rnd: Rnd) {
  const id = newId(),
    N = 3.4,
    H = 6.4,
    nx = Math.round((X1 - X0) * N),
    ny = Math.round(H * N),
    P = (i: number, j: number): V3 => {
      const x = X0 + i / N + (hash2(i, j, 5) - 0.5) * 0.16,
        y = j / N + (hash2(i, j, 6) - 0.5) * 0.14 - 0.1,
        n = noise2(x * 0.55, y * 0.7, 41),
        r = Math.abs(noise2(x * 0.9 + 7, y * 0.5, 43) - 0.5) * 2;
      return [x, y, z + (n - 0.5) * 1.5 + (r - 0.4) * 0.7 + Math.max(0, y - 1.9) ** 1.5 * 0.55];
    };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = P(i, j),
        b = P(i + 1, j),
        c = P(i + 1, j + 1),
        d = P(i, j + 1),
        t = -0.1 - Math.max(0, j / N - 1.6) * 0.5,
        p: Paint = { ramp: s.wall, pat: 'crag', id, tone: t };
      if ((i + j) & 1) {
        m.face([a, b, c], p);
        m.face([a, c, d], p);
      } else {
        m.face([a, b, d], p);
        m.face([b, c, d], p);
      }
    }
  for (let i = 0; i < 16; i++) {
    const x = X0 + ((i + rnd()) / 16) * (X1 - X0),
      h = 0.5 + rnd() * 0.9,
      zz = z + 1.2 + rnd() * 0.9;
    m.lathe(
      x,
      3.9 - h,
      zz,
      [
        [0.01, 0],
        [0.08 + h * 0.05, h * 0.5],
        [0.16 + h * 0.1, h],
      ],
      { ramp: s.wall, pat: 'crag', tone: -0.9, id: newId() },
      { seg: 6, flat: true },
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = X0 + ((i + rnd()) / 9) * (X1 - X0),
      h = 0.3 + rnd() * 0.5;
    if (Math.abs(x - 9.5) < 1.2) continue;
    m.lathe(
      x,
      -0.05,
      z + 0.9 + rnd() * 0.5,
      [
        [0.2 + h * 0.15, 0],
        [0.09, h * 0.5],
        [0.01, h],
      ],
      { ramp: s.wall, pat: 'crag', id: newId() },
      { seg: 6, flat: true },
    );
  }
  for (const x of [3.2, 8.1, 12.4, 17]) goods(m, x, 0, z + 1.35, rnd);
  for (const x of [0.4, 5.6, 10.4, 15.2]) {
    const l = newId();
    m.tube(
      [
        [x, 3.6, z + 1.7],
        [x, 2.35, z + 1.7],
      ],
      [0.014, 0.014],
      { ramp: 'iron', id: l },
      { seg: 4 },
    );
    m.box(x, 2.05, z + 1.7, 0.2, 0.26, 0.2, { ramp: 'glow', pat: 'glow', tone: -0.7, id: l });
    m.box(x, 2.31, z + 1.7, 0.26, 0.05, 0.26, { ramp: 'iron', id: l });
    m.box(x, 2.0, z + 1.7, 0.26, 0.05, 0.26, { ramp: 'iron', id: l });
    lamps.push({ x, y: 2.1, z: z + 2.2, r: 4.6, color: '#ffa04e', flicker: 0.03 });
  }
}
/** casks, crates and a sack, one on the other */
export function goods(m: Mesh, x: number, y: number, z: number, rnd: Rnd) {
  const id = newId(),
    cask = (cx: number, cz: number, k = 1) => {
      m.lathe(
        cx,
        y,
        cz,
        [
          [0.17 * k, 0],
          [0.225 * k, 0.24 * k],
          [0.17 * k, 0.5 * k],
        ],
        { ramp: 'wood', pat: 'timber', id },
        { seg: 12 },
      );
      for (const h of [0.08, 0.38])
        m.lathe(
          cx,
          y + h * k,
          cz,
          [
            [0.2 * k, 0],
            [0.205 * k, 0.045 * k],
          ],
          { ramp: 'iron', id },
          { seg: 12 },
        );
    };
  const crate = (cx: number, cy: number, cz: number, k: number) => {
    m.box(cx, cy, cz, k, k, k, { ramp: 'wood', pat: 'planks', tone: -0.1, id });
    for (const q of [-1, 1]) m.box(cx + q * k * 0.45, cy, cz + k * 0.51, k * 0.12, k, 0.02, { ramp: 'timber', tone: 0.5, id });
    for (const q of [0, 1]) m.box(cx, cy + q * k * 0.88, cz + k * 0.51, k, k * 0.12, 0.02, { ramp: 'timber', tone: 0.6, id });
  };
  if (rnd() > 0.4) {
    cask(x - 0.24, z);
    cask(x + 0.24, z + 0.05);
    if (rnd() > 0.4) crate(x + 0.7, y, z, 0.42);
  } else {
    crate(x - 0.26, y, z, 0.5);
    crate(x + 0.28, y, z + 0.05, 0.42);
    crate(x - 0.12, y + 0.5, z, 0.36);
    cask(x + 0.76, z + 0.04, 0.9);
  }
}
/** the front of a castle, with a gate in the middle and a tower on either side; `old` = nobody has lived there for a hundred years: no roofs, no lights, no flags, and gaps in the stone */
export function rampart(m: Mesh, z: number, wall: Ramp, ban: Ramp, y: number, old = false) {
  const id = newId(),
    W = X1 - X0,
    cx = (X0 + X1) / 2,
    H = 2.5,
    p: Paint = { ramp: wall, pat: 'masonry', id };
  m.box(cx, y - 0.2, z - 0.3, W, H + 0.2, 0.7, p);
  m.box(cx, y + H, z + 0.02, W, 0.1, 0.22, { ramp: wall, tone: 0.6, id });
  for (let x = X0; x < X1; x += 0.52)
    if (!old || noise2(x * 1.3, 4, 71) < 0.5)
      m.box(x, y + H + 0.1, z + 0.02, 0.3, old ? 0.16 + hash2(Math.round(x * 9), 3, 5) * 0.16 : 0.3, 0.2, { ramp: wall, tone: 0.25, id });
  for (const [x, k] of [
    [9.5 - 1.25, 1],
    [9.5 + 1.25, 1],
    [9.5 - 5.6, 1.25],
    [9.5 + 5.6, 1.25],
    [9.5 - 10.4, 1.1],
    [9.5 + 10.4, 1.1],
  ] as const) {
    const t = newId(),
      r = 0.56 * k,
      q: Paint = { ramp: wall, pat: 'masonry', id: t };
    if (old) {
      broken(m, x, y - 0.2, z + 0.1, r, H + 0.75 + hash2(Math.round(x), 1, 9) * 0.7, wall, t);
      m.box(x, y + 1.7, z + 0.1 + r, 0.12, 0.42, 0.04, { ramp: 'black', id: t });
      continue;
    }
    m.lathe(
      x,
      y - 0.2,
      z + 0.1,
      [
        [r * 1.1, 0],
        [r, 0.4],
        [r, H + 0.95],
      ],
      q,
      { seg: 16 },
    );
    m.lathe(
      x,
      y + H + 0.7,
      z + 0.1,
      [
        [r, 0],
        [r * 1.16, 0.12],
        [r * 1.16, 0.3],
      ],
      { ramp: wall, tone: 0.5, id: t },
      { seg: 16 },
    );
    m.lathe(
      x,
      y + H + 1,
      z + 0.1,
      [
        [r * 1.26, 0],
        [0.01, 1.35],
      ],
      { ramp: 'roofblue', pat: 'tiles', id: t },
      { seg: 16, cap: false },
    );
    m.box(x, y + 1.7, z + 0.1 + r, 0.13, 0.42, 0.04, { ramp: 'glow', pat: 'glow', tone: -1.2, id: t });
  }
  const g = newId();
  m.box(9.5, y, z + 0.1, 1.5, 1.55, 0.14, { ramp: 'black', id: g });
  m.box(9.5, y - 0.05, z + 0.2, 1.36, 1.5, 0.05, { ramp: 'wood', pat: 'planks', tone: -0.6, id: g });
  for (const h of [0.3, 0.8, 1.25]) m.box(9.5, y + h, z + 0.24, 1.36, 0.07, 0.03, { ramp: 'iron', id: g });
  m.box(9.5, y + 1.5, z + 0.22, 1.7, 0.22, 0.2, { ramp: wall, tone: 0.6, id: g });
  if (old) {
    for (let i = 0; i < 26; i++) {
      const px = X0 + hash2(i, 2, 7) * W,
        h = hash2(i, 5, 7) ** 2 * 1.5;
      if (Math.abs(px - 9.5) < 0.95) continue;
      for (let k = 0; k < 5; k++)
        m.ball(
          px + (hash2(i, k, 8) - 0.5) * 0.5,
          y + 0.1 + (h * k) / 5,
          z + 0.12,
          0.2 - k * 0.02,
          0.17,
          0.08,
          { ramp: 'leaf', pat: 'leaf', tone: hash2(i, k, 9) - 0.6, id: 227 },
          7,
          5,
        );
    }
    return;
  }
  for (const x of [9.5 - 3.4, 9.5 + 3.4, 9.5 - 8, 9.5 + 8]) {
    m.push(new (m.m.constructor as typeof import('three').Matrix4)().makeScale(2.4, 2.4, 1).setPosition(x, y + 1.9, z + 0.08), () =>
      banner(m, 0, 0, 0, ban, newId()),
    );
    for (const q of [-0.9, 0.9]) m.box(x + q, y + 1.35, z + 0.055, 0.1, 0.4, 0.03, { ramp: 'black', id });
  }
}
/** a house as large as the people in front of it need */
export function home(m: Mesh, x: number, y: number, z: number, k: number, roof: Ramp, burnt: boolean, rnd: Rnd, lamps: Lamp[], plan = 0) {
  if (!burnt) {
    // the houses of the map, as big as people need them here
    m.grain = 2.5;
    m.at(x, y, z - 0.35, 0, [2.75 * k, 3.05 * k, 1.7 * k], () =>
      dwelling(m, 0, 0, 0, {
        ...(
          [
            { plan: 'ell', w: 0.94, d: 0.86, h: 0.42 },
            { plan: 'gable', w: 0.68, d: 0.8, h: 0.44 },
            { plan: 'hall', w: 1.02, d: 0.62, h: 0.42 },
            { plan: 'ell', w: 0.98, d: 0.86, h: 0.42, flip: true },
          ] as const
        )[((plan % 4) + 4) % 4]!,
        roof,
        thatch: roof === 'thatch',
      }),
    );
    m.grain = 1;
    return;
  }
  const id = newId(),
    w = 1.9 * k,
    d = 1.0 * k,
    h = 1.5 * k,
    rise = 0.6 * k,
    f = z + d / 2,
    pl: Paint = { ramp: burnt ? 'leather' : 'plaster', tone: burnt ? -0.8 : 0, id },
    tb: Paint = { ramp: 'timber', pat: 'timber', id };
  m.box(x, y - 0.1, z, w + 0.1, 0.32, d + 0.1, { ramp: 'stone', pat: 'masonry', id });
  m.box(x, y + 0.2, z, w, h, d, pl, { noTop: true });
  for (const s of [1, -1] as const)
    m.face(
      s > 0
        ? [
            [x + w / 2, y + 0.2 + h, z + d / 2],
            [x + w / 2, y + 0.2 + h, z - d / 2],
            [x + w / 2, y + 0.2 + h + rise, z],
          ]
        : [
            [x - w / 2, y + 0.2 + h, z - d / 2],
            [x - w / 2, y + 0.2 + h, z + d / 2],
            [x - w / 2, y + 0.2 + h + rise, z],
          ],
      pl,
    );
  for (const q of [-0.5, -0.17, 0.17, 0.5]) m.box(x + q * w * 0.97, y + 0.2, f, 0.09, h, 0.05, tb);
  for (const q of [0, 0.5, 0.95]) m.box(x, y + 0.2 + h * q, f, w, 0.08, 0.05, tb);
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const a = x + s * (0.2 + i * 0.13) * w * 0.97,
        b = x + s * (0.32 + i * 0.13) * w * 0.97;
      m.face(
        [
          [a, y + 0.24, f + 0.03],
          [a + 0.08, y + 0.24, f + 0.03],
          [b, y + 0.2 + h * 0.5, f + 0.03],
          [b - 0.08, y + 0.2 + h * 0.5, f + 0.03],
        ],
        { ...tb, pat: 'none' },
        undefined,
        [0, 0, 1],
      );
    }
  m.box(x, y - 0.02, f + 0.03, 0.42 * k, 1.08 * k, 0.06, { ramp: 'wood', pat: 'planks', tone: -0.5, id });
  m.ball(x + 0.13 * k, y + 0.5 * k, f + 0.08, 0.03, 0.03, 0.03, { ramp: 'gold', id }, 6, 4);
  for (const s of [-1, 1]) {
    const wx = x + s * 0.335 * w;
    m.box(wx, y + 0.2 + h * 0.58, f + 0.01, 0.34 * k, 0.34 * k, 0.05, { ramp: burnt ? 'fire' : 'glow', pat: 'glow', tone: burnt ? 0 : -1, id });
    for (const q of [
      [0, 0.17, 0.36, 0.03],
      [0, 0, 0.44, 0.06],
    ] as const)
      m.box(wx + q[0], y + 0.2 + h * 0.58 + q[1] * k, f + 0.05, q[2] * k, q[3], 0.04, { ramp: 'timber', tone: 0.4, id });
    m.box(wx, y + 0.2 + h * 0.58, f + 0.05, 0.03, 0.34 * k, 0.03, { ramp: 'timber', id });
  }
  gable(m, x, y + 0.2 + h, z, w, d, rise, burnt ? 'black' : roof, id, { over: 0.2, thick: 0.12 });
  m.box(x + w * 0.28, y + h + 0.4, z - 0.2 * k, 0.28 * k, 0.95 * k, 0.28 * k, { ramp: 'brick', pat: 'brick', id });
  m.box(x + w * 0.28, y + h + 0.4 + 0.95 * k, z - 0.2 * k, 0.36 * k, 0.07, 0.36 * k, { ramp: 'stone', tone: 0.4, id });
  if (burnt) {
    for (let i = 0; i < 7; i++) {
      const fx = x + (rnd() - 0.5) * w * 0.95,
        fy = y + 0.2 + h + rnd() * rise * 0.7,
        s = 0.24 + rnd() * 0.3;
      for (const [q, t] of [
        [1, -0.2],
        [0.64, 1],
        [0.34, 1.8],
      ] as const)
        m.card([fx, fy + s * 0.8 * (1.3 - q * 0.3), f + 0.1 + (1 - q) * 0.05], [0, 0, 1], s * q, s * 1.9 * q, {
          ramp: 'fire',
          pat: 'leaf',
          tone: t,
          id: newId(),
          sway: 0.9,
        });
    }
    lamps.push({ x, y: y + 1.9 * k, z: f + 0.8, r: 5, color: '#ff7a3a', flicker: 0.08 });
  }
}
/** a cart with sacks, a trough, a heap of hay: what stands about in a street */
export function hay(m: Mesh, x: number, y: number, z: number, k = 1) {
  const id = newId();
  m.lathe(
    x,
    y - 0.02,
    z,
    [
      [0.5 * k, 0],
      [0.56 * k, 0.2 * k],
      [0.4 * k, 0.6 * k],
      [0.03, 0.95 * k],
    ],
    { ramp: 'thatch', pat: 'thatch', id },
    { seg: 12 },
  );
  m.tube(
    [
      [x, y + 0.8 * k, z],
      [x, y + 1.2 * k, z],
    ],
    [0.03, 0.025],
    { ramp: 'wood', id },
    { seg: 5 },
  );
}
export function camp(m: Mesh, x: number, y: number, z: number, lamps: Lamp[]) {
  const id = newId();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283;
    m.ball(x + Math.cos(a) * 0.36, y + 0.03, z + Math.sin(a) * 0.3, 0.08, 0.07, 0.08, { ramp: 'rock', id }, 6, 4);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 0.8;
    m.tube(
      [
        [x - Math.cos(a) * 0.28, y + 0.04, z - Math.sin(a) * 0.22],
        [x + Math.cos(a) * 0.08, y + 0.2, z + Math.sin(a) * 0.05],
      ],
      [0.045, 0.04],
      { ramp: 'bark', id },
      { seg: 6 },
    );
  }
  for (const [q, t] of [
    [0.34, -0.3],
    [0.23, 0.9],
    [0.12, 1.8],
  ] as const)
    for (const s of [-0.3, 0.25, 0])
      m.card([x + s * q, y + 0.12 + q * (1.05 - Math.abs(s)), z + 0.03 + (0.34 - q) * 0.2], [0, 0, 1], q * 0.8, q * 1.9, {
        ramp: 'fire',
        pat: 'leaf',
        tone: t,
        id: id + 1,
        sway: 0.7,
      });
  newId();
  lamps.push({ x, y: y + 0.5, z: z + 0.4, r: 4.4, color: '#ff9446', flicker: 0.07 });
}
/** a large tent with its flap open */
export function pavilion(m: Mesh, x: number, y: number, z: number, ramp: Ramp, k = 1) {
  const id = newId(),
    n = 14,
    r = 1.05 * k,
    h = 0.95 * k,
    H = 2.3 * k,
    at = (i: number, q: number, yy: number): V3 => {
      const a = (i / n) * 6.283;
      return [x + Math.sin(a) * r * q, y + yy, z + Math.cos(a) * r * q];
    };
  for (let i = 0; i < n; i++) {
    const p: Paint = { ramp: i % 2 ? ramp : 'linen', id },
      open = i === 0 || i === n - 1;
    if (!open) m.face([at(i, 0.95, 0), at(i + 1, 0.95, 0), at(i + 1, 1, h), at(i, 1, h)], p);
    m.face([at(i, 1.08, h - 0.1), at(i + 1, 1.08, h - 0.1), at(i + 1, 1.04, h + 0.05), at(i, 1.04, h + 0.05)], { ...p, tone: 0.4 });
    m.face([at(i, 1.04, h + 0.05), at(i + 1, 1.04, h + 0.05), at(i + 1, 0.46, h + (H - h) * 0.4), at(i, 0.46, h + (H - h) * 0.4)], p);
    m.face([at(i, 0.46, h + (H - h) * 0.4), at(i + 1, 0.46, h + (H - h) * 0.4), [x, y + H, z]], p);
  }
  m.lathe(
    x,
    y,
    z,
    [
      [r * 0.85, 0.01],
      [r * 0.85, h],
    ],
    { ramp: 'black', id },
    { seg: n },
  );
  m.tube(
    [
      [x, y + H, z],
      [x, y + H + 0.55 * k, z],
    ],
    [0.03, 0.025],
    { ramp: 'wood', id },
    { seg: 5 },
  );
  m.face(
    [
      [x, y + H + 0.54 * k, z],
      [x, y + H + 0.26 * k, z],
      [x + 0.5 * k, y + H + 0.38 * k, z],
    ],
    { ramp, id, sway: 0.6 },
    undefined,
    [-0.3, 0.5, 0.8],
  );
}
/** a range of bare peaks behind everything, as a screen of facets: `y` = where it stands, `H` = its highest tips */
export function crags(m: Mesh, ramp: Ramp, snow: boolean, seed: number, y: number, H: number) {
  const id = newId(),
    N = 5,
    nx = (X1 - X0) * N,
    ny = 7,
    top = (x: number) => {
      let h = 0;
      for (let k = -1; k <= 13; k++) {
        const c = X0 + Math.round((k + 0.5 + (hash2(k, seed, 2) - 0.5) * 0.7) * 2.3 * N) / N,
          t = 0.45 + hash2(k, seed, 3) * 0.55;
        h = Math.max(h, t - (Math.abs(x - c) * (0.52 + hash2(k, seed, x > c ? 4 : 5) * 0.3)) / H);
      }
      return Math.max(0.1, h) * H + (noise2(x * 3.1, seed, 8) - 0.5) * 0.16;
    };
  const P = (i: number, j: number): V3 => {
    const x = X0 + i / N,
      t = j / ny,
      h = top(x),
      fold = Math.abs(((x * 1.35 + noise2(x, t * 2, 7) * 0.9) % 1) - 0.5) * 2;
    return [x + (hash2(i, j, 9) - 0.5) * 0.1, h * t - 0.05, (y - t * 0.75) * DZ + (1 - t) * fold * 0.62];
  };
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = P(i, j),
        b = P(i + 1, j),
        c = P(i + 1, j + 1),
        d = P(i, j + 1),
        hi = (a[1] + d[1]) / 2,
        w = snow && hi > 0.5 + hash2(i, j, 4) * 0.35,
        p: Paint = { ramp: w ? 'snow' : ramp, pat: w ? 'none' : 'crag', id, tone: -0.3 + hi * 0.25 };
      if ((i + j) & 1) {
        m.face([a, b, c], p);
        m.face([a, c, d], p);
      } else {
        m.face([a, b, d], p);
        m.face([b, c, d], p);
      }
    }
}
/** a round tower whose top has fallen in: every course ends at a height of its own */
function broken(m: Mesh, x: number, y: number, z: number, r: number, H: number, wall: Ramp, id: number) {
  const n = 18,
    p: Paint = { ramp: wall, pat: 'masonry', id },
    P = (i: number, k: number, h: number): V3 => {
      const a = (i / n) * 6.283;
      return [x + Math.sin(a) * r * k, y + h, z + Math.cos(a) * r * k];
    },
    top = (i: number) => H - 0.15 * Math.floor(noise2((i % n) * 0.55 + x, 3, 73) * 6);
  for (let i = 0; i < n; i++) {
    const h = top(i),
      out = Math.sin(((i + 0.5) / n) * 6.283),
      front = Math.cos(((i + 0.5) / n) * 6.283);
    m.face([P(i, 1.08, 0), P(i + 1, 1.08, 0), P(i + 1, 1, 0.4), P(i, 1, 0.4)], p, undefined, [out, 0.1, front]);
    m.face([P(i, 1, 0.4), P(i + 1, 1, 0.4), P(i + 1, 1, h), P(i, 1, h)], p, undefined, [out, 0, front]);
    m.face([P(i, 0.78, h), P(i + 1, 0.78, h), P(i + 1, 0.78, H - 1.3), P(i, 0.78, H - 1.3)], { ...p, tone: -0.9 }, undefined, [-out, 0, -front]);
    m.face([P(i, 1, h), P(i + 1, 1, h), P(i + 1, 0.78, h), P(i, 0.78, h)], { ramp: wall, tone: 0.7, id }, undefined, [0, 1, 0]);
  }
}
/** one old tower in a meadow, without its roof, with flower pots on what is left of it */
export function ruin(m: Mesh, x: number, y: number, z: number, wall: Ramp) {
  const id = newId(),
    r = 1.7;
  broken(m, x, y - 0.2, z, r, 4, wall, id);
  m.box(x, y, z + r - 0.03, 0.86, 1.5, 0.12, { ramp: wall, tone: 0.6, id });
  m.box(x, y - 0.02, z + r + 0.02, 0.66, 1.38, 0.1, { ramp: 'wood', pat: 'planks', tone: -0.3, id });
  for (const h of [0.3, 1]) m.box(x, y + h, z + r + 0.08, 0.64, 0.06, 0.03, { ramp: 'iron', id });
  for (const s of [-1, 1]) {
    const wx = x + s * 0.86,
      wz = z + r * 0.86;
    m.box(wx, y + 2, wz, 0.34, 0.5, 0.1, { ramp: 'black', id });
    m.box(wx, y + 1.9, wz + 0.06, 0.52, 0.08, 0.2, { ramp: wall, tone: 0.7, id });
    pot(m, wx - 0.12, y + 1.98, wz + 0.1, 'crimson');
    pot(m, wx + 0.13, y + 1.98, wz + 0.1, 'yellow');
  }
  for (const [s, c] of [
    [-0.72, 'white'],
    [0.74, 'crimson'],
  ] as const)
    pot(m, x + s, y, z + r + 0.2, c, 1.7);
  for (const [dx, dz, k] of [
    [-2.3, 0.6, 0.3],
    [-1.95, 1.1, 0.2],
    [2.2, 0.9, 0.34],
    [2.7, 0.5, 0.22],
  ] as const)
    m.box(x + dx, y - 0.05, z + dz, k * 1.5, k, k, { ramp: wall, pat: 'masonry', id: newId() });
}
function pot(m: Mesh, x: number, y: number, z: number, bloom: Ramp, k = 1) {
  const id = newId();
  m.lathe(
    x,
    y,
    z,
    [
      [0.05 * k, 0],
      [0.08 * k, 0.12 * k],
    ],
    { ramp: 'brick', id },
    { seg: 8 },
  );
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    m.ball(
      x + Math.cos(a) * 0.06 * k,
      y + (0.17 + (i % 3) * 0.035) * k,
      z + Math.sin(a) * 0.05 * k,
      0.045 * k,
      0.045 * k,
      0.045 * k,
      { ramp: i % 2 ? bloom : 'leaf', tone: 0.3, id },
      6,
      4,
    );
  }
}
/** a long table laid for a feast, in front of the wall of a hall */
export function feast(m: Mesh, z: number, lamps: Lamp[]) {
  const id = newId(),
    y = 0,
    W = 11,
    x = 9.5,
    h = 0.86;
  m.box(x, y + h, z, W, 0.07, 0.9, { ramp: 'linen', tone: 0.4, id });
  m.box(x, y + h - 0.3, z + 0.45, W, 0.3, 0.03, { ramp: 'linen', id });
  for (let i = 0; i < 9; i++) m.box(x - W / 2 + 0.6 + i * 1.22, y, z + 0.3, 0.12, h - 0.2, 0.12, { ramp: 'timber', id });
  for (let i = -4; i <= 4; i++) {
    const px = x + i * 1.18,
      q = newId();
    m.lathe(
      px,
      y + h + 0.07,
      z + 0.2,
      [
        [0.2, 0],
        [0.24, 0.03],
      ],
      { ramp: 'gold', id: q },
      { seg: 12 },
    );
    if (i % 3 === 0) {
      m.ball(px, y + h + 0.24, z, 0.3, 0.17, 0.2, { ramp: 'orange', tone: -0.5, id: q }, 9, 6);
      for (const s of [-1, 1]) m.ball(px + s * 0.26, y + h + 0.2, z + 0.08, 0.09, 0.07, 0.07, { ramp: 'orange', tone: 0, id: q }, 6, 4);
    } else if (i % 3 === 1)
      for (let k = 0; k < 6; k++)
        m.ball(
          px + ((k % 3) - 1) * 0.1,
          y + h + 0.13 + (k > 2 ? 0.09 : 0),
          z + 0.1,
          0.07,
          0.07,
          0.07,
          { ramp: k % 2 ? 'crimson' : 'green', tone: 0.3, id: q },
          7,
          5,
        );
    else {
      m.lathe(
        px,
        y + h + 0.05,
        z,
        [
          [0.09, 0],
          [0.12, 0.16],
          [0.05, 0.34],
          [0.07, 0.42],
        ],
        { ramp: 'steel', id: q },
        { seg: 10 },
      );
    }
    const cx = px + 0.59;
    if (i < 4) {
      m.lathe(
        cx,
        y + h + 0.05,
        z - 0.1,
        [
          [0.09, 0],
          [0.025, 0.05],
          [0.025, 0.34],
          [0.07, 0.38],
        ],
        { ramp: 'gold', id: q },
        { seg: 8 },
      );
      m.box(cx, y + h + 0.43, z - 0.1, 0.05, 0.2, 0.05, { ramp: 'white', id: q });
      m.card([cx, y + h + 0.73, z - 0.08], [0, 0, 1], 0.09, 0.2, { ramp: 'fire', pat: 'glow', tone: 1, id: q, sway: 0.3 });
      if (i % 2 === 0) lamps.push({ x: cx, y: y + h + 0.8, z: z + 0.4, r: 2.6, color: '#ffb45a', flicker: 0.04 });
    }
  }
}
/** a cellar under a castle: a low vault on thick pillars, casks, straw, and one barred door */
export function cellar(m: Mesh, z: number, wall: Ramp, lamps: Lamp[], rnd: Rnd) {
  const id = newId(),
    W = X1 - X0,
    cx = (X0 + X1) / 2,
    gap = 3.6,
    H = 2.7;
  m.box(cx, -0.1, z - 0.3, W, 6, 0.6, { ramp: wall, pat: 'masonry', tone: -0.3, id });
  for (let k = -3; k <= 3; k++) {
    const x = 9.5 + (k + 0.5) * gap,
      q = newId();
    m.box(x, -0.05, z + 0.42, 0.72, H * 0.5, 0.8, { ramp: wall, pat: 'masonry', id: q });
    m.box(x, H * 0.5 - 0.05, z + 0.42, 0.86, 0.12, 0.94, { ramp: wall, tone: 0.6, id: q });
    // the arches that carry the ceiling, from one pillar to the next
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI,
        b = ((i + 1) / n) * Math.PI,
        R = gap / 2 - 0.36,
        at = (t: number, r: number): [number, number] => [x + gap / 2 - Math.cos(t) * r, H * 0.5 + 0.06 + Math.sin(t) * r * 0.74],
        [ax, ay] = at(a, R),
        [bx, by] = at(b, R),
        top = H + 3;
      m.face(
        [
          [ax, ay, z + 0.85],
          [bx, by, z + 0.85],
          [bx, top, z + 0.85],
          [ax, top, z + 0.85],
        ],
        { ramp: wall, pat: 'masonry', tone: 0.1, id: q },
        undefined,
        [0, 0, 1],
      );
      m.face(
        [
          [ax, ay, z + 0.85],
          [bx, by, z + 0.85],
          [bx, by, z],
          [ax, ay, z],
        ],
        { ramp: wall, tone: -0.8, id: q },
        undefined,
        [0, -1, 0.3],
      );
    }
  }
  for (const x of [9.5 - 7.2, 9.5 - 3.6, 9.5 + 3.6, 9.5 + 7.2]) goods(m, x - 0.2, 0, z + 0.5, rnd);
  const d = newId();
  m.box(9.5, 0, z + 0.03, 1.3, 1.75, 0.08, { ramp: 'stone', tone: 0.4, id: d });
  m.box(9.5, 0, z + 0.06, 1.06, 1.6, 0.08, { ramp: 'black', id: d });
  for (let i = 0; i < 6; i++) m.box(9.5 - 0.44 + i * 0.176, 0, z + 0.12, 0.045, 1.6, 0.045, { ramp: 'iron', tone: 0.4, id: d });
  for (const h of [0.4, 1.1]) m.box(9.5, h, z + 0.14, 1.06, 0.07, 0.03, { ramp: 'iron', tone: 0.6, id: d });
  for (const x of [9.5 - 1.8, 9.5 + 1.8]) sconce(m, x, 0.95, z + 0.82, lamps, 4.6);
  for (let i = 0; i < 26; i++) {
    const x = X0 + rnd() * W,
      zz = z + 1.1 + rnd() * 1.2;
    m.card([x, 0.05, zz], [0, 1, 0.2], 0.4, 0.24, { ramp: 'thatch', pat: 'blade', id: 0 });
  }
}
/** a bridge that leads away over a river, with a toll gate at its near end */
export function crossing(m: Mesh, x: number, y: number, z0: number, z1: number) {
  const id = newId(),
    w = 2.3,
    n = 26,
    d = (z1 - z0) / n,
    P = (k: number): number => y + 0.12 + Math.sin(k * Math.PI) * 0.16,
    X = (k: number): number => x + (0.5 - k) * 2.8; // aslant, or its rails would hide behind each other
  for (let i = 0; i < n; i++)
    m.box(X((i + 0.5) / n), P((i + 0.5) / n), z0 + (i + 0.5) * d, w, 0.07, d * 0.88, { ramp: 'wood', tone: (i % 3) * 0.25 - 0.2, id });
  for (const s of [-1, 1]) {
    for (let i = 0; i <= 5; i++) {
      const k = i / 5,
        z = z0 + (z1 - z0) * k;
      m.box(X(k) + s * w * 0.5, P(k) - 0.7, z, 0.14, 1.5, 0.14, { ramp: 'timber', pat: 'timber', id });
      if (i < 5) {
        const q = z0 + (z1 - z0) * (k + 0.2);
        for (const h of [0.42, 0.72])
          m.tube(
            [
              [X(k) + s * w * 0.5, P(k) + h, z],
              [X(k + 0.2) + s * w * 0.5, P(k + 0.2) + h, q],
            ],
            [0.045, 0.045],
            { ramp: 'wood', tone: 0.4, id },
            { seg: 5 },
          );
      }
    }
  }
}
/** a bridge of white stone that comes toward the eye, with a parapet on both sides */
export function causeway(m: Mesh, x: number, y: number, z0: number, z1: number) {
  const id = newId(),
    w = 2.6,
    n = 14,
    d = (z1 - z0) / n,
    X = (k: number): number => x + (0.5 - k) * 2.4,
    P = (k: number): number => y + 0.16 + Math.sin(k * Math.PI) * 0.2,
    white: Paint = { ramp: 'marble', id };
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      z = z0 + (i + 0.5) * d;
    m.box(X(k), P(k) - 0.5, z, w, 0.56, d * 1.02, { ...white, pat: 'masonry', tone: -0.1 });
    for (const s of [-1, 1]) {
      m.box(X(k) + s * w * 0.5, P(k), z, 0.2, 0.42, d * 1.02, { ...white, pat: 'masonry', tone: s < 0 ? 0 : -0.2 });
      m.box(X(k) + s * w * 0.5, P(k) + 0.42, z, 0.28, 0.08, d * 1.02, { ...white, tone: 0.4 });
      if (i % 5 === 1) {
        m.box(X(k) + s * w * 0.5, P(k) - 0.4, z, 0.36, 1.2, 0.3, { ...white, tone: 0.2 });
        m.ball(X(k) + s * w * 0.5, P(k) + 0.92, z, 0.17, 0.17, 0.17, { ...white, tone: 0.5 }, 8, 6);
      }
    }
  }
}
/** a street of the capital: houses wall to wall, those farther up the hill looking over their roofs, and the palace above all of them */
export function street(m: Mesh, up: (x: number, y: number) => number, z: number, snow: boolean, seed: number) {
  const r = rng(seed * 13 + 5),
    white: Paint = { ramp: snow ? 'snow' : 'slate', id: 0 };
  // the palace: far away, and pale because of it
  {
    const id = newId(),
      y = up(9.5, 0) + 1.9,
      at = z - 2.6,
      stone: Paint = { ramp: 'stone', tone: 0.7, id };
    m.box(9.7, y, at, 4.2, 1.35, 0.6, stone);
    for (const [x, h, w] of [
      [7.7, 1.9, 0.6],
      [9.1, 2.2, 0.66],
      [10.4, 2.05, 0.5],
      [11.7, 1.7, 0.62],
    ] as const) {
      m.box(x, y, at + 0.1, w, h, 0.7, stone);
      m.lathe(
        x,
        y + h,
        at + 0.1,
        [
          [w * 0.66, 0],
          [w * 0.3, 0.45],
          [0.02, 0.95],
        ],
        { ...white, tone: snow ? 0 : 0.5, id },
        { seg: 8, flat: true },
      );
      for (const k of [0.35, 0.62]) m.box(x, y + h * k, at + 0.46, 0.1, 0.22, 0.02, { ramp: 'navy', tone: 0.3, id });
    }
  }
  // two rows of houses, the one behind a good deal higher up
  for (const [back, lift, k] of [
    [1.5, 1.05, 0.64],
    [0, 0, 0.8],
  ] as const) {
    let x = -4 - r();
    while (x < 23) {
      const w = (1.5 + r() * 0.7) * k,
        floors = r() > 0.45 ? 3 : 2,
        h = floors * 0.82 * k + 0.1,
        id = newId(),
        X = x + w / 2,
        Z = z - back,
        y = up(Math.min(18, Math.max(0, X)), 2) + lift,
        wall = (['plaster', 'linen', 'stonewarm', 'plaster'] as const)[Math.floor(r() * 4)]!,
        roof = (['roofred', 'slate', 'roofred', 'roofblue'] as const)[Math.floor(r() * 4)]!,
        rise = (0.75 + r() * 0.3) * k,
        f = Z + 0.5,
        timber: Paint = { ramp: 'timber', pat: 'timber', id };
      m.box(X, y - 0.3 - lift, Z, w - 0.02, h + 0.3 + lift, 1, { ramp: wall, pat: wall === 'stonewarm' ? 'masonry' : 'none', tone: back ? -0.2 : 0, id });
      m.grain = 1.8;
      gable(m, X, y + h, Z, w - 0.14, 1, rise, roof, id, { over: 0.08, thick: 0.08, pat: 'tiles' });
      m.grain = 1;
      if (snow) snowed(m, X, y + h, Z, w - 0.14, 1, rise, id);
      if (r() > 0.4) {
        const c = X + (r() - 0.5) * w * 0.5;
        m.box(c, y + h + rise * 0.4, Z - 0.1, 0.24, rise * 0.95, 0.24, { ramp: 'stone', pat: 'masonry', id });
        if (snow) m.box(c, y + h + rise * 1.35, Z - 0.1, 0.26, 0.07, 0.26, { ...white, id });
      }
      for (const s of [-0.5, 0.5]) m.box(X + s * (w - 0.1), y - 0.05, f, 0.09, h + 0.05, 0.05, timber);
      const doorway = !back && r() > 0.3 ? (r() > 0.5 ? 0.24 : -0.24) : 0;
      for (let i = 0; i < floors; i++) {
        const base = y + 0.1 + i * 0.82 * k;
        if (i) m.box(X, base - 0.06, f, w - 0.04, 0.09, 0.06, timber);
        for (const s of [-0.24, 0.24]) {
          if (!i && s === doorway) {
            m.box(X + s * w, y - 0.05, f + 0.01, 0.42, 0.78, 0.05, timber);
            m.box(X + s * w, y - 0.05, f + 0.03, 0.32, 0.7, 0.05, { ramp: 'wood', pat: 'planks', tone: -0.5, id });
            continue;
          }
          const lit = r() > 0.62;
          m.box(X + s * w, base + 0.18 * k, f + 0.01, 0.36 * k, 0.42 * k, 0.05, timber);
          m.box(
            X + s * w,
            base + 0.23 * k,
            f + 0.03,
            0.27 * k,
            0.32 * k,
            0.05,
            lit ? { ramp: 'glow', pat: 'glow', tone: -0.6, id } : { ramp: 'navy', tone: -0.2, id },
          );
          m.box(X + s * w, base + 0.14 * k, f + 0.05, 0.42 * k, 0.05, 0.1, snow ? { ...white, id } : timber);
        }
      }
      x += w;
    }
  }
}
/** the hall of the first king's army: rows of people who sat down and never got up, in the light of one torch */
export function crypt(m: Mesh, z: number, wall: Ramp, lamps: Lamp[], seed: number) {
  const id = newId(),
    W = X1 - X0,
    cx = (X0 + X1) / 2;
  m.box(cx, -0.1, z - 0.3, W, 6, 0.6, { ramp: wall, pat: 'masonry', tone: -1.6, id });
  m.box(cx, 0, z + 0.05, W, 0.3, 0.2, { ramp: wall, tone: -0.6, id });
  for (let k = -2; k <= 5; k++) {
    const x = 9.5 + (k - 1.5) * 3.7,
      p = newId();
    m.box(x, 0, z + 0.3, 0.8, 0.3, 0.6, { ramp: 'stone', tone: -0.4, id: p });
    m.box(x, 0.3, z + 0.26, 0.58, 3.4, 0.42, { ramp: 'stone', pat: 'masonry', tone: -0.9, id: p });
    m.box(x, 3.7, z + 0.3, 0.9, 0.3, 0.6, { ramp: 'stone', tone: -0.7, id: p });
    // green where the water has stood
    m.box(x, 0.3, z + 0.27, 0.6, 0.5, 0.43, { ramp: 'olive', tone: -1, id: p });
  }
  for (const [row, dz, off] of [
    [0, 0.75, 0],
    [1, 1.7, 0.55],
  ] as const)
    for (let i = 0; i < 22; i++) {
      const x = X0 + 0.8 + i * 1.08 + off;
      if (Math.abs(x - 9.5) < 0.9) continue;
      seated(m, x, 0, z + dz, 1.02 + row * 0.1, seed + i * 7 + row * 31);
    }
  for (const x of [5.4, 13.6]) sconce(m, x, 1.75, z + 0.52, lamps);
}
