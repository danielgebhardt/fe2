/** What stands on special tiles: villages, castles, walls, doors, chests, thrones, fences, a mill. */
import { hash2, noise2, type Rnd } from '../gfx/noise.ts';
import { DZ, type Lamp } from '../gfx/stage.ts';
import { Mesh, newId, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Grid } from './land.ts';
import { gable, home, visited, snowed } from './houses.ts';

type Smoke = [number, number, number][];
const D = DZ; // how deep a tile is
/** little teeth along the top of a wall */
const teeth = (m: Mesh, x0: number, x1: number, y: number, z: number, ramp: Ramp, id: number, n: number) => {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) m.box(x0 + (i + 0.5) * w, y, z, w * 0.6, 0.1, 0.09, { ramp, tone: 0.35, id });
};
/** a steep roof on a round tower: flat faces, so that one side of it is bright and the other dark, and a knob on top */
const cone = (m: Mesh, x: number, y: number, z: number, r: number, h: number, ramp: Ramp, id: number) => {
  m.lathe(
    x,
    y,
    z,
    [
      [r * 1.2, -0.05],
      [r * 1.2, 0],
      [r * 0.5, h * 0.62],
      [0.012, h * 1.25],
    ],
    { ramp, pat: 'tiles', id },
    { seg: 8, flat: true, cap: false },
  );
  m.ball(x, y + h * 1.25, z, r * 0.09 + 0.012, r * 0.12 + 0.016, r * 0.09 + 0.012, { ramp: 'gold', tone: 0.6, id }, 6, 4);
};
const spire = (m: Mesh, x: number, y: number, z: number, r: number, h: number, ramp: Ramp, id: number) =>
  m.at(x, y, z, Math.PI / 4, 1, () =>
    m.lathe(
      0,
      0,
      0,
      [
        [r, 0],
        [0.01, h],
      ],
      { ramp, pat: 'tiles', id },
      { seg: 4, flat: true, cap: false },
    ),
  );
/** the top of a round tower that people can stand on: a parapet with teeth around a floor */
const crownOf = (m: Mesh, x: number, y: number, z: number, r: number, ramp: Ramp, top: Ramp, id: number) => {
  m.lathe(
    x,
    y - 0.1,
    z,
    [
      [r, 0],
      [r * 1.12, 0.07],
      [r * 1.12, 0.17],
    ],
    { ramp, tone: 0.3, id },
    { seg: 14, cap: false },
  );
  m.lathe(
    x,
    y + 0.02,
    z,
    [
      [r * 0.98, 0],
      [r * 0.98, 0.012],
    ],
    { ramp: top, tone: 0.2, id },
    { seg: 14 },
  );
  m.lathe(
    x,
    y + 0.02,
    z,
    [
      [r * 0.94, 0.05],
      [r * 0.94, 0],
    ],
    { ramp, tone: -1.4, id },
    { seg: 14, cap: false },
  );
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + 0.2;
    m.at(x + Math.sin(a) * r * 1.03, y + 0.07, z + Math.cos(a) * r * 1.03, a, 1, () => m.box(0, 0, 0, r * 0.42, 0.13, 0.08, { ramp, tone: 0.5, id }));
  }
};
const flag = (m: Mesh, x: number, y: number, z: number, ramp: Ramp, id: number, k = 1) => {
  m.tube(
    [
      [x, y, z],
      [x, y + 0.42 * k, z],
    ],
    [0.022, 0.018],
    { ramp: 'wood', id },
    { seg: 5 },
  );
  m.face(
    [
      [x, y + 0.4 * k, z],
      [x, y + 0.2 * k, z],
      [x + 0.14 * k, y + 0.23 * k, z],
      [x + 0.28 * k, y + 0.21 * k, z],
      [x + 0.22 * k, y + 0.3 * k, z],
      [x + 0.28 * k, y + 0.39 * k, z],
      [x + 0.14 * k, y + 0.37 * k, z],
    ],
    { ramp, id, sway: 0.5 },
    undefined,
    [-0.3, 0.5, 0.8],
  );
};

/** a village: two tiles wide and two deep, with a gate at the lower right tile (`V`); `x`, `z` = its upper left corner */
export function village(m: Mesh, _rnd: Rnd, x: number, y: number, z: number, smoke: Smoke, burnt = false, seen = false) {
  const id = newId(),
    W: Paint = { ramp: 'stonewarm', pat: 'masonry', id },
    zf = z + 2 * D - 0.2,
    h = 0.3,
    r = (a: Ramp): Ramp => (burnt ? 'black' : a);
  if (burnt) {
    // what a fire leaves: chimneys, blackened walls of uneven height, beams that fell across them, and ash
    const q = newId(),
      wallAt = (cx: number, cz: number, w: number, d: number, k: number) => {
        for (let i = 0; i < 5; i++) {
          const t = (i + 0.5) / 5,
            hh = 0.07 + _rnd() * 0.24;
          m.box(x + cx - w / 2 + t * w, y, z + cz - d / 2, w / 5 + 0.004, hh, 0.06, { ramp: 'rock', pat: 'masonry', tone: -0.7, id: q + k });
          if (i !== 2) m.box(x + cx - w / 2 + t * w, y, z + cz + d / 2, w / 5 + 0.004, hh * 0.6, 0.06, { ramp: 'rock', pat: 'masonry', tone: -0.4, id: q + k });
        }
        for (const s of [-1, 1]) m.box(x + cx + (s * w) / 2, y, z + cz, 0.06, 0.12 + _rnd() * 0.12, d, { ramp: 'rock', tone: -0.5, id: q + k });
        m.box(x + cx + w * 0.28, y, z + cz - d * 0.3, 0.12, 0.42 + _rnd() * 0.12, 0.12, { ramp: 'brick', pat: 'brick', tone: -0.9, id: q + k });
        m.tube(
          [
            [x + cx - w * 0.4, y + 0.03, z + cz + d * 0.35],
            [x + cx + w * 0.3, y + 0.22, z + cz - d * 0.4],
          ],
          [0.03, 0.025],
          { ramp: 'black', id: q + k },
          { seg: 5 },
        );
      };
    m.face(
      [
        [x + 0.12, y + 0.014, zf],
        [x + 1.88, y + 0.014, zf],
        [x + 1.88, y + 0.014, z + 0.16],
        [x + 0.12, y + 0.014, z + 0.16],
      ],
      { ramp: 'black', id: 0, tone: 0.6, pat: 'rock' },
      undefined,
      [0, 1, 0],
    );
    wallAt(0.55, 0.62, 0.62, 0.5, 0);
    wallAt(1.4, 0.6, 0.7, 0.52, 1);
    wallAt(0.46, 1.5, 0.56, 0.5, 2);
    wallAt(1.3, 1.42, 0.6, 0.44, 3);
    smoke.push([x + 0.6, y + 0.3, z + 0.6], [x + 1.4, y + 0.3, z + 1.3]);
  } else {
    // houses, back to front: no two after the same plan, with lanes between them
    const tops = [
      home(m, x + 0.52, y, z + 0.6, { plan: 'gable', w: 0.56, d: 0.66, h: 0.38, dark: seen, roof: 'roofblue' }),
      home(m, x + 1.42, y, z + 0.56, { plan: 'ell', w: 0.78, d: 0.7, h: 0.4, dark: seen, roof: 'roofred', flip: true }),
    ];
    if (!seen) smoke.push(...tops);
    home(m, x + 0.44, y, z + 1.56, { plan: 'long', w: 0.54, d: 0.42, h: 0.28, dark: seen, roof: 'thatch', thatch: true, door: false });
    home(m, x + 1.6, y, z + 1.5, { plan: 'gable', w: 0.44, d: 0.5, h: 0.32, dark: seen, roof: 'roofblue', flip: true });
    // the chapel tower in the middle, with its spire
    const tid = newId(),
      cx = x + 0.99,
      cz = z + 0.86;
    m.box(cx, y, cz, 0.27, 0.92, 0.27, { ramp: 'stonewarm', pat: 'masonry', id: tid });
    m.box(cx, y + 0.92, cz, 0.32, 0.05, 0.32, { ramp: 'stonewarm', tone: 0.6, id: tid });
    m.box(cx, y + 0.64, cz + 0.135, 0.1, 0.17, 0.02, { ramp: 'black', id: tid });
    spire(m, cx, y + 0.97, cz, 0.21, 0.72, 'slate', tid);
    m.box(cx, y + 1.7, cz, 0.02, 0.13, 0.02, { ramp: 'gold', id: tid });
    m.box(cx, y + 1.76, cz, 0.08, 0.022, 0.02, { ramp: 'gold', id: tid });
  }
  // the wall around, low enough to look over
  const wall = (x0: number, x1: number, zz: number) => {
    m.box((x0 + x1) / 2, y - 0.05, zz, x1 - x0, h + 0.05, 0.14, W, { top: { ramp: 'stonewarm', tone: 0.6, id } });
    teeth(m, x0, x1, y + h, zz + 0.04, 'stonewarm', id, Math.round((x1 - x0) / 0.15));
  };
  wall(x + 0.08, x + 1.92, z + 0.12);
  for (const s of [0.1, 1.9]) m.box(x + s, y - 0.05, z + D, 0.13, h + 0.05, 2 * D - 0.3, W, { top: { ramp: 'stonewarm', tone: 0.6, id } });
  wall(x + 0.08, x + 1.22, zf);
  wall(x + 1.78, x + 1.92, zf);
  for (const [cx, cz] of [
    [0.1, 0.12],
    [1.9, 0.12],
    [0.1, 2 * D - 0.2],
  ] as const) {
    m.lathe(
      x + cx,
      y - 0.05,
      z + cz,
      [
        [0.13, 0],
        [0.12, h + 0.2],
      ],
      W,
      { seg: 10 },
    );
    cone(m, x + cx, y + h + 0.16, z + cz, 0.13, 0.24, r('roofred'), id);
  }
  // the yard: trodden ground, a well under its little roof, barrels and a load of hay
  const yz = z + 2 * D - 0.62;
  if (!burnt)
    m.face(
      [
        [x + 0.16, y + 0.012, zf],
        [x + 1.84, y + 0.012, zf],
        [x + 1.84, y + 0.012, z + 1.3],
        [x + 0.16, y + 0.012, z + 1.3],
      ],
      { ramp: 'dirt', id: 0, tone: -0.1 },
      undefined,
      [0, 1, 0],
    );
  if (!burnt) {
    const q = newId();
    m.lathe(
      x + 0.92,
      y,
      yz,
      [
        [0.11, 0],
        [0.11, 0.13],
      ],
      { ramp: 'stone', pat: 'masonry', id: q },
      { seg: 9 },
    );
    m.lathe(
      x + 0.92,
      y + 0.13,
      yz,
      [
        [0.075, 0.004],
        [0.075, 0.005],
      ],
      { ramp: 'black', id: q },
      { seg: 9 },
    );
    for (const s of [-1, 1]) m.box(x + 0.92 + s * 0.11, y + 0.1, yz, 0.03, 0.26, 0.03, { ramp: 'timber', id: q });
    gable(m, x + 0.92, y + 0.34, yz, 0.26, 0.2, 0.1, 'slate', q, { over: 0.03, thick: 0.03 });
    const b = newId();
    for (const [bx, bz] of [
      [0.28, 0.06],
      [0.4, 0.12],
    ] as const)
      m.lathe(
        x + bx,
        y,
        yz + bz,
        [
          [0.055, 0],
          [0.068, 0.07],
          [0.055, 0.14],
        ],
        { ramp: 'wood', id: b },
        { seg: 8 },
      );
    m.ball(x + 1.7, y + 0.05, yz - 0.1, 0.13, 0.13, 0.13, { ramp: 'thatch', pat: 'thatch', id: b }, 8, 5);
  }
  // the gate
  for (const s of [-1, 1]) {
    m.box(x + 1.5 + s * 0.25, y - 0.05, zf, 0.16, 0.68, 0.24, W);
    cone(m, x + 1.5 + s * 0.25, y + 0.63, zf, 0.12, 0.24, r('roofred'), id);
  }
  m.box(x + 1.5, y + 0.4, zf, 0.36, 0.2, 0.2, W);
  m.box(x + 1.5, y - 0.04, zf + 0.02, 0.32, burnt ? 0.1 : 0.42, 0.06, { ramp: 'wood', pat: 'planks', tone: -0.7, id });
  m.box(x + 1.5, y + 0.2, zf + 0.06, 0.32, 0.03, 0.02, { ramp: 'iron', id });
  if (seen) visited(m, x + 1.5, y + 0.66, zf + 0.12, 0, 1.05);
  m.box(x + 1.5, y + 0.4, zf + 0.115, 0.34, 0.035, 0.03, { ramp: 'gold', id });
}

export function shop(m: Mesh, x: number, y: number, z: number, kind: 'a' | 'o', smoke: Smoke) {
  const id = newId();
  smoke.push(home(m, x, y, z - 0.12, { plan: 'gable', w: 0.84, d: 0.7, h: 0.5, roof: kind === 'a' ? 'slate' : 'roofgreen', id, door: false }));
  // an awning and a sign
  for (let i = 0; i < 6; i++)
    m.face(
      [
        [x - 0.42 + i * 0.14, y + 0.42, z + 0.24],
        [x - 0.42 + i * 0.14, y + 0.3, z + 0.46],
        [x - 0.28 + i * 0.14, y + 0.3, z + 0.46],
        [x - 0.28 + i * 0.14, y + 0.42, z + 0.24],
      ],
      { ramp: i % 2 ? 'white' : kind === 'a' ? 'crimson' : 'teal', id },
      undefined,
      [0, 0.8, 0.6],
    );
  for (const s of [-0.4, 0.4])
    m.tube(
      [
        [x + s, y, z + 0.45],
        [x + s, y + 0.31, z + 0.45],
      ],
      [0.013, 0.013],
      { ramp: 'timber', id },
      { seg: 4 },
    );
  m.box(x + 0.36, y + 0.62, z + 0.3, 0.03, 0.03, 0.2, { ramp: 'iron', id });
  m.box(x + 0.36, y + 0.4, z + 0.38, 0.17, 0.2, 0.03, { ramp: 'wood', tone: 0.4, id });
  if (kind === 'a') {
    m.box(x + 0.36, y + 0.42, z + 0.4, 0.03, 0.16, 0.02, { ramp: 'steel', tone: 1, id });
    m.box(x + 0.36, y + 0.46, z + 0.4, 0.09, 0.025, 0.02, { ramp: 'gold', id });
  } else m.ball(x + 0.36, y + 0.49, z + 0.4, 0.045, 0.055, 0.02, { ramp: 'red', tone: 0.6, id }, 7, 5);
  // barrels and crates by the door
  for (const [bx, bz] of [
    [-0.33, 0.36],
    [-0.2, 0.4],
  ] as const)
    m.lathe(
      x + bx,
      y,
      z + bz,
      [
        [0.05, 0],
        [0.064, 0.06],
        [0.05, 0.13],
      ],
      { ramp: 'wood', id },
      { seg: 8 },
    );
}

const WALL = '#cCDGO_';
export type Style = {
  wall: Ramp;
  top: Ramp;
  floor: Ramp;
  /** laid with boards instead of stones */ boards?: boolean;
  inside: boolean;
  cave: boolean;
  banner: Ramp;
};
/** a tower stands where a wall turns, and where one ends unless a corner is right beside it */
function towerAt(g: Grid, tx: number, ty: number) {
  const is = (x: number, y: number) => WALL.includes(g.at(x, y)),
    near = (x: number, y: number) =>
      [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]
        .filter(([i, j]) => is(x + i!, y + j!))
        .map(([i, j]) => [x + i!, y + j!] as const);
  const corner = (x: number, y: number) => {
    const n = near(x, y);
    return n.length === 2 && n[0]![0] !== n[1]![0] && n[0]![1] !== n[1]![1];
  };
  const n = near(tx, ty);
  return n.length === 0 || corner(tx, ty) || (n.length === 1 && !corner(...n[0]!));
}
/** a low window in a wall: whoever takes the time can climb over it */
export function sill(m: Mesh, g: Grid, tx: number, ty: number, y: number, s: Style) {
  const along = WALL.includes(g.at(tx - 1, ty)) && WALL.includes(g.at(tx + 1, ty)),
    z = (ty + 0.5) * D,
    x = tx + 0.5,
    id = 240,
    pa: Paint = { ramp: s.wall, pat: 'masonry', id };
  m.box(x, y, z, along ? 1 : 0.3, 0.24, along ? D * 0.3 : D, pa, { top: { ramp: 'wood', tone: 0.8, id } });
  // the posts at both ends
  for (const q of [-1, 1])
    m.box(along ? x + q * 0.46 : x, y, along ? z : z + q * D * 0.46, along ? 0.1 : 0.32, 0.62, along ? D * 0.34 : D * 0.1, { ramp: 'wood', id });
}
/** a stretch of wall on one tile */
export function wall(m: Mesh, g: Grid, tx: number, ty: number, y: number, s: Style, rnd: Rnd) {
  const z = (ty + 0.5) * D,
    x = tx + 0.5,
    id = 240,
    is = (i: number, j: number) => WALL.includes(g.at(tx + i, ty + j)),
    out = (i: number, j: number) => tx + i < 0 || ty + j < 0 || tx + i >= g.w || ty + j >= g.h;
  // below a gate in a wall that runs away from the eye it is low, or it would hide the gate and whoever stands in it
  const under = 'GO'.includes(g.at(tx, ty - 1)) && !WALL.includes(g.at(tx - 1, ty - 1)) && !out(0, -1);
  const h = s.cave ? 0.9 : s.inside ? 0.86 : under ? 0.16 : 0.8,
    pa: Paint = { ramp: s.wall, pat: s.cave ? 'rock' : 'masonry', id };
  if (s.inside || s.cave) {
    // a wall below a room is cut down to its foot, one between two rooms is thin, so that whoever stands behind them is seen whole
    const face = !is(0, 1) && !out(0, 1),
      open = !is(0, -1) && !out(0, -1),
      low = open && !face,
      thin = open && face,
      H = low ? 0.1 : h,
      zb = z - D / 2,
      zf = z + D / 2,
      solid = [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => !is(i, j) && !out(i, j))),
      dark: Paint = solid && !s.cave ? { ramp: s.wall, pat: 'cobble', tone: -1.55, id } : { ramp: s.top, pat: 'glow', tone: -2.5, id };
    if (thin) {
      m.box(x, y - 0.4, zb + D * 0.25, 1.004, 0.5, D * 0.5, pa, { top: dark });
      m.box(x, y - 0.4, zf - D * 0.25, 1.004, h + 0.4, D * 0.5 + 0.004, pa, { top: dark });
    } else m.box(x, y - 0.4, z, 1.004, H + 0.4, D + 0.004, pa, { top: dark });
    if (s.cave) {
      if (face)
        for (let i = 0; i < 4; i++)
          m.ball(
            tx + (i + 0.5) / 4,
            y + rnd() * 0.5,
            zf - 0.03,
            0.17,
            0.2 + rnd() * 0.18,
            0.13,
            { ramp: s.wall, pat: 'rock', id, tone: rnd() * 0.5 - 0.2 },
            7,
            5,
          );
      if (open)
        for (let i = 0; i < 5; i++)
          m.ball(
            tx + (i + 0.5) / 5,
            y + 0.06,
            zb + 0.02,
            0.13 + rnd() * 0.04,
            0.07 + rnd() * 0.05,
            0.09,
            { ramp: s.wall, pat: 'rock', id, tone: rnd() * 0.5 },
            6,
            4,
          );
      return;
    }
    // a ledge along every edge that can be seen
    const L: Paint = { ramp: s.wall, tone: 0.9, id };
    if (face) {
      m.box(x, y + h - 0.02, zf - 0.04, 1, 0.06, 0.12, L);
      m.box(x, y, zf + 0.02, 1, 0.09, 0.05, { ramp: s.wall, tone: -0.4, id });
    }
    if (open) {
      m.box(x, y + 0.08, zb + 0.04, 1, 0.05, 0.1, L);
      if (thin) m.box(x, y + h - 0.02, zf - D * 0.5 + 0.04, 1, 0.05, 0.08, L);
    }
    if (!is(-1, 0) && !out(-1, 0)) m.box(tx + 0.05, y + H - 0.02, z, 0.1, 0.05, D, L);
    if (!is(1, 0) && !out(1, 0)) m.box(tx + 0.95, y + H - 0.02, z, 0.1, 0.05, D, L);
    return;
  }
  m.box(x, y - 0.4, z, 1, h + 0.4, is(0, 1) ? D : D * 0.86, pa, { top: { ramp: s.wall, pat: 'cobble', tone: 0.9, id } });
  // a parapet along the sides, where the wall runs away from the eye
  for (const q of [-1, 1])
    if (!is(q, 0)) {
      m.box(x + q * 0.45, y + h, z, 0.1, 0.09, D, { ramp: s.wall, tone: 0.2, id }, { top: { ramp: s.wall, tone: 1.3, id } });
      for (let i = 0; i < 4; i++)
        m.box(
          x + q * 0.45,
          y + h + 0.09,
          z - D / 2 + (i + 0.5) * (D / 4),
          0.1,
          0.09,
          D * 0.13,
          { ramp: s.wall, tone: 0.2, id },
          { top: { ramp: s.wall, tone: 1.6, id } },
        );
    }
  const top = y + h;
  if (!is(0, 1)) teeth(m, tx, tx + 1, top, z + D * 0.43 - 0.05, s.wall, id, 5);
  if (!is(0, -1)) teeth(m, tx, tx + 1, top, z - D * 0.43 + 0.05, s.wall, id, 5);
  // a tower where a wall ends or turns
  const lr = [is(-1, 0), is(1, 0)].filter(Boolean).length;
  if (towerAt(g, tx, ty)) {
    const zt = z + 0.04;
    m.lathe(
      x,
      y - 0.4,
      zt,
      [
        [0.46, 0],
        [0.43, 1.42],
      ],
      pa,
      { seg: 14 },
    );
    crownOf(m, x, y + 1.06, zt, 0.43, s.wall, s.top, id);
    m.box(x, y + 0.62, zt + 0.43, 0.07, 0.2, 0.03, { ramp: 'black', id });
  }
  if (!is(0, 1) && lr === 2 && rnd() > 0.72) banner(m, x, y + 0.62, z + D * 0.43 + 0.02, s.banner, id);
}
/** a tall pole with a long flag, as they stand around a tourney */
export function pennant(m: Mesh, x: number, y: number, z: number, ramp: Ramp) {
  const id = newId();
  m.lathe(
    x,
    y - 0.05,
    z,
    [
      [0.06, 0],
      [0.03, 0.08],
    ],
    { ramp: 'stone', id },
    { seg: 6 },
  );
  m.tube(
    [
      [x, y, z],
      [x, y + 0.85, z],
    ],
    [0.03, 0.024],
    { ramp: 'wood', tone: 0.4, id },
    { seg: 5 },
  );
  flag(m, x, y + 0.84, z, ramp, id, 1.5);
}
export function banner(m: Mesh, x: number, y: number, z: number, ramp: Ramp, id: number) {
  m.box(x, y + 0.1, z + 0.02, 0.3, 0.025, 0.04, { ramp: 'gold', id });
  m.face(
    [
      [x - 0.12, y + 0.1, z + 0.03],
      [x - 0.12, y - 0.4, z + 0.03],
      [x, y - 0.31, z + 0.03],
      [x + 0.12, y - 0.4, z + 0.03],
      [x + 0.12, y + 0.1, z + 0.03],
    ],
    { ramp, id },
    undefined,
    [0, 0.3, 1],
  );
  m.face(
    [
      [x - 0.035, y, z + 0.035],
      [x, y - 0.07, z + 0.035],
      [x + 0.035, y, z + 0.035],
      [x, y + 0.05, z + 0.035],
    ],
    { ramp: 'gold', id, tone: 0.5 },
    undefined,
    [0, 0.3, 1],
  );
}
export function floor(m: Mesh, tx: number, ty: number, y: number, s: Style) {
  const a = tx,
    b = tx + 1,
    c = ty * D,
    d = (ty + 1) * D;
  m.face(
    [
      [a, y, d],
      [b, y, d],
      [b, y, c],
      [a, y, c],
    ],
    s.boards ? { ramp: s.floor, pat: 'planks', tone: -0.5, id: 0 } : { ramp: s.floor, pat: 'floor', id: 0 },
    undefined,
    [0, 1, 0],
  );
}
export function carpet(m: Mesh, tx: number, ty: number, y: number) {
  const a = tx + 0.08,
    b = tx + 0.92,
    c = ty * D,
    d = (ty + 1) * D;
  m.face(
    [
      [a, y, d],
      [b, y, d],
      [b, y, c],
      [a, y, c],
    ],
    { ramp: 'carpet', pat: 'carpet', id: 0 },
    [
      [-0.42, 0],
      [0.42, 0],
      [0.42, D],
      [-0.42, D],
    ],
    [0, 1, 0],
  );
}
export function torch(m: Mesh, x: number, y: number, z: number, lamps: Lamp[], warm = '#ff9a4a') {
  const id = newId();
  m.box(x, y, z + 0.03, 0.05, 0.14, 0.05, { ramp: 'iron', id });
  m.lathe(
    x,
    y + 0.12,
    z + 0.06,
    [
      [0.02, 0],
      [0.05, 0.06],
    ],
    { ramp: 'iron', tone: 0.4, id },
    { seg: 7 },
  );
  for (const [k, r, t] of [
    [0.0, 0.11, 0],
    [0.04, 0.075, 1],
    [0.07, 0.045, 1.6],
  ] as const)
    m.card([x, y + 0.28 + k, z + 0.08 + k * 0.4], [0, 0, 1], r * 2, r * 2.7, { ramp: 'fire', pat: 'glow', tone: t - 1.2, id, sway: 0.5 });
  lamps.push({ x, y: y + 0.3, z: z + 0.35, r: 3.4, color: warm, flicker: 0.05 });
}
/** a bowl of iron on three legs: cold, or with a fire in it */
export function brazier(m: Mesh, x: number, y: number, z: number, lit: boolean, lamps: Lamp[]) {
  const id = newId(),
    p: Paint = { ramp: 'iron', id };
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 6.283 + 0.5;
    m.tube(
      [
        [x + Math.sin(a) * 0.24, y, z + Math.cos(a) * 0.2],
        [x + Math.sin(a) * 0.1, y + 0.42, z + Math.cos(a) * 0.08],
      ],
      [0.028, 0.024],
      p,
      { seg: 5 },
    );
  }
  m.lathe(
    x,
    y + 0.38,
    z,
    [
      [0.06, 0],
      [0.2, 0.08],
      [0.27, 0.2],
      [0.24, 0.21],
    ],
    { ...p, tone: 0.5 },
    { seg: 10 },
  );
  for (let i = 0; i < 5; i++)
    m.ball(x + Math.sin(i * 2.4) * 0.11, y + 0.57, z + Math.cos(i * 2.4) * 0.1, 0.08, 0.05, 0.07, { ramp: 'black', id, tone: 0.5 }, 6, 4);
  if (!lit) return;
  // three tongues, one inside the other
  for (const [r, h, t] of [
    [0.2, 0.52, -1],
    [0.14, 0.38, 0.4],
    [0.08, 0.24, 1.6],
  ] as const)
    m.lathe(
      x,
      y + 0.56,
      z + 0.02 + (0.2 - r) * 0.8,
      [
        [r * 0.7, 0],
        [r, h * 0.22],
        [r * 0.72, h * 0.5],
        [r * 0.3, h * 0.8],
        [0.004, h],
      ],
      { ramp: 'fire', tone: t, id, sway: 0.7 },
      { seg: 8 },
    );
  lamps.push({ x, y: y + 0.9, z: z + 0.3, r: 4.2, color: '#ffa050', flicker: 0.05 });
}
/** a wheel on a post: its spokes stand differently once it has been turned */
export function lever(m: Mesh, x: number, y: number, z: number, turned: boolean) {
  const id = newId(),
    wd: Paint = { ramp: 'wood', id };
  m.box(x, y, z, 0.5, 0.1, 0.4, { ramp: 'stone', id, tone: -0.3 });
  for (const s of [-1, 1]) m.box(x + s * 0.19, y + 0.1, z, 0.09, 0.62, 0.12, { ...wd, tone: -0.4 });
  const a0 = turned ? 0.39 : 0,
    cy = y + 0.66,
    ring: V3[] = Array.from({ length: 13 }, (_, i) => [x + Math.cos((i / 12) * 6.283) * 0.27, cy + Math.sin((i / 12) * 6.283) * 0.27, z + 0.12]);
  m.tube(ring, Array(13).fill(0.034), { ramp: turned ? 'gold' : 'iron', id, tone: 0.6 }, { seg: 5 });
  for (let i = 0; i < 4; i++) {
    const a = a0 + (i / 4) * 3.1416,
      c = Math.cos(a),
      s = Math.sin(a);
    m.tube(
      [
        [x - c * 0.36, cy - s * 0.36, z + 0.12],
        [x + c * 0.36, cy + s * 0.36, z + 0.12],
      ],
      [0.024, 0.024],
      { ...wd, tone: 0.5 },
      { seg: 4 },
    );
  }
  m.ball(x, cy, z + 0.14, 0.07, 0.07, 0.05, { ramp: 'iron', id, tone: 0.8 }, 7, 5);
}
/** a carpet on a tall frame, as they hang in a palace; it is pushed to one side once somebody has gone behind it */
export function arras(m: Mesh, x: number, y: number, z: number, open: boolean) {
  const id = newId(),
    wd: Paint = { ramp: 'wood', id, tone: -0.3 },
    cloth = newId(),
    w = open ? 0.24 : 0.72,
    cx = open ? x - 0.24 : x;
  for (const s of [-1, 1]) {
    m.box(x + s * 0.42, y, z, 0.07, 1.2, 0.08, wd);
    m.box(x + s * 0.42, y, z, 0.12, 0.07, 0.34, wd);
    m.ball(x + s * 0.42, y + 1.24, z, 0.05, 0.05, 0.05, { ramp: 'gold', id, tone: 0.6 }, 6, 4);
  }
  m.box(x, y + 1.12, z, 0.92, 0.06, 0.07, { ...wd, tone: 0.3 });
  m.box(cx, y + 0.1, z + 0.02, w, 1.02, 0.05, { ramp: 'crimson', id: cloth, tone: -0.2 });
  for (const h of [0.1, 0.98]) m.box(cx, y + h, z + 0.055, w, 0.09, 0.02, { ramp: 'gold', id: cloth, tone: 0 });
  if (open) for (const q of [-0.07, 0.02]) m.box(cx + q, y + 0.12, z + 0.05, 0.03, 0.98, 0.02, { ramp: 'crimson', id: cloth, tone: -1.4 });
  else {
    // a tree with a bird on either side of it
    m.box(cx, y + 0.34, z + 0.055, 0.05, 0.34, 0.02, { ramp: 'gold', id: cloth, tone: -0.4 });
    m.ball(cx, y + 0.76, z + 0.05, 0.17, 0.14, 0.03, { ramp: 'olive', id: cloth, tone: 0.4 }, 8, 5);
    for (const s of [-1, 1]) m.ball(cx + s * 0.22, y + 0.46, z + 0.05, 0.07, 0.05, 0.03, { ramp: 'linen', id: cloth, tone: 0.2 }, 6, 4);
  }
}
/** somebody in old mail who sat down nine hundred years ago, hands on the knees, and is still waiting */
export function seated(m: Mesh, x: number, y: number, z: number, k: number, n: number) {
  const id = newId(),
    r = (i: number) => hash2(n, i, 41) - 0.5,
    mail: Paint = { ramp: 'iron', pat: 'mail', tone: -0.7 + r(1) * 0.8, id },
    cloth: Paint = { ramp: r(2) > 0 ? 'slate' : 'olive', tone: -0.9, id },
    bone: Paint = { ramp: 'linen', tone: -1.1, id },
    lean = r(3) * 0.12,
    nod = r(4) * 0.05;
  m.at(x + r(5) * 0.08, y, z + r(6) * 0.06, r(7) * 0.25, k, () => {
    m.lathe(
      0,
      0,
      -0.02,
      [
        [0.23, 0],
        [0.2, 0.12],
        [0.15, 0.3],
        [0.2, 0.46],
        [0.08, 0.52],
      ],
      mail,
      { seg: 9, sz: 0.72 },
    );
    for (const s of [-1, 1]) {
      m.tube(
        [
          [s * 0.09, 0.08, 0.04],
          [s * 0.17, 0.2, 0.24],
          [s * 0.14, 0.01, 0.36],
        ],
        [0.075, 0.066, 0.05],
        cloth,
        { seg: 6 },
      );
      m.tube(
        [
          [s * 0.19, 0.43, -0.02],
          [s * 0.25, 0.27, 0.08],
          [s * 0.16, 0.24, 0.23],
        ],
        [0.055, 0.045, 0.034],
        mail,
        { seg: 6 },
      );
    }
    m.ball(lean, 0.6 + nod, 0.03, 0.09, 0.1, 0.09, bone, 8, 6);
    m.lathe(
      lean,
      0.61 + nod,
      0.015,
      [
        [0.115, 0],
        [0.11, 0.06],
        [0.06, 0.125],
        [0.012, 0.16],
      ],
      { ramp: 'bronze', tone: -0.8 + r(8), id },
      { seg: 9 },
    );
    if (r(9) > 0.1)
      m.tube(
        [
          [0.29, 0, 0.12],
          [0.31, 0.95, 0.06],
        ],
        [0.018, 0.016],
        { ramp: 'timber', id },
        { seg: 5 },
      );
    if (r(10) > 0.05) m.ball(-0.16, 0.47, 0.02, 0.09, 0.03, 0.07, { ramp: 'olive', id, tone: 0.2 }, 6, 4);
  });
}
export function pillar(m: Mesh, x: number, y: number, z: number, s: Style) {
  const id = newId(),
    p: Paint = { ramp: s.cave ? s.wall : 'marble', pat: s.cave ? 'rock' : 'none', id };
  if (s.cave) {
    m.lathe(
      x,
      y - 0.1,
      z,
      [
        [0.36, 0],
        [0.24, 0.35],
        [0.16, 0.7],
        [0.03, 1.15],
      ],
      p,
      { seg: 7, flat: true },
    );
    m.lathe(
      x + 0.24,
      y - 0.1,
      z + 0.22,
      [
        [0.16, 0],
        [0.09, 0.25],
        [0.01, 0.5],
      ],
      p,
      { seg: 6, flat: true },
    );
    return;
  }
  m.box(x, y, z, 0.5, 0.1, 0.5, { ...p, tone: -0.2 });
  m.box(x, y + 0.1, z, 0.42, 0.06, 0.42, p);
  m.lathe(
    x,
    y + 0.16,
    z,
    [
      [0.18, 0],
      [0.165, 0.5],
      [0.155, 1.0],
    ],
    p,
    { seg: 12 },
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + 0.3;
    m.tube(
      [
        [x + Math.sin(a) * 0.17, y + 0.2, z + Math.cos(a) * 0.17],
        [x + Math.sin(a) * 0.15, y + 1.12, z + Math.cos(a) * 0.15],
      ],
      [0.016, 0.016],
      { ...p, tone: -0.7 },
      { seg: 4 },
    );
  }
  m.lathe(
    x,
    y + 1.14,
    z,
    [
      [0.16, 0],
      [0.24, 0.08],
      [0.24, 0.12],
    ],
    { ...p, tone: 0.5 },
    { seg: 12 },
  );
  m.box(x, y + 1.26, z, 0.5, 0.08, 0.5, { ...p, tone: 0.4 });
  m.box(x, y + 1.34, z, 0.36, 0.05, 0.36, { ...p, tone: -0.3 }, { top: { ...p, tone: -0.9 } });
}
/** what stands against the wall of a room, flat enough that people pass in front of it: a shelf of books, arms on a rack, a tapestry, casks */
export function dressing(m: Mesh, tx: number, ty: number, y: number, pick: number, s: Style, rnd: Rnd) {
  const id = newId(),
    x = tx + 0.5,
    z = ty * D + 0.02;
  if (pick === 0) {
    m.box(x, y, z + 0.08, 0.84, 0.74, 0.16, { ramp: 'timber', pat: 'timber', id }, { top: { ramp: 'wood', tone: 0.6, id } });
    for (let r = 0; r < 3; r++) {
      m.box(x, y + 0.06 + r * 0.22, z + 0.165, 0.76, 0.17, 0.01, { ramp: 'black', id });
      for (let q = 0; q < 11; q++)
        if (rnd() > 0.14)
          m.box(x - 0.35 + q * 0.07, y + 0.06 + r * 0.22, z + 0.172, 0.055, 0.11 + rnd() * 0.05, 0.02, {
            ramp: (['crimson', 'teal', 'gold', 'slate', 'wood', 'violet'] as const)[Math.floor(rnd() * 6)]!,
            tone: rnd() * 0.5 - 0.3,
            id,
          });
    }
  } else if (pick === 1) {
    for (const h of [0.2, 0.56]) m.box(x, y + h, z + 0.05, 0.8, 0.05, 0.06, { ramp: 'wood', tone: 0.3, id });
    for (let q = 0; q < 4; q++) {
      const px = x - 0.3 + q * 0.2;
      m.box(px, y + 0.04, z + 0.1, 0.03, 0.66, 0.03, { ramp: 'timber', tone: 0.4, id });
      m.box(px, y + 0.68, z + 0.1, 0.07, 0.14, 0.02, { ramp: 'steel', tone: 0.6, id });
    }
  } else if (pick === 2) {
    m.box(x, y + 0.8, z + 0.05, 0.62, 0.03, 0.04, { ramp: 'gold', id });
    m.face(
      [
        [x - 0.27, y + 0.8, z + 0.06],
        [x - 0.27, y + 0.2, z + 0.06],
        [x, y + 0.08, z + 0.06],
        [x + 0.27, y + 0.2, z + 0.06],
        [x + 0.27, y + 0.8, z + 0.06],
      ],
      { ramp: s.banner, id },
      undefined,
      [0, 0.4, 1],
    );
    for (const q of [-0.23, 0.23]) m.box(x + q, y + 0.24, z + 0.07, 0.03, 0.55, 0.012, { ramp: 'gold', id });
    m.face(
      [
        [x, y + 0.64, z + 0.075],
        [x - 0.11, y + 0.48, z + 0.075],
        [x, y + 0.3, z + 0.075],
        [x + 0.11, y + 0.48, z + 0.075],
      ],
      { ramp: 'gold', tone: 0.5, id },
      undefined,
      [0, 0.4, 1],
    );
  } else {
    for (const [bx, bz, k] of [
      [-0.24, 0.13, 1],
      [0.04, 0.11, 1.1],
      [0.29, 0.14, 0.9],
    ] as const) {
      m.lathe(
        x + bx,
        y,
        z + bz,
        [
          [0.1 * k, 0],
          [0.125 * k, 0.14 * k],
          [0.1 * k, 0.3 * k],
        ],
        { ramp: 'wood', tone: 0.2, id },
        { seg: 9 },
      );
      for (const h of [0.06, 0.22])
        m.lathe(
          x + bx,
          y + h * k,
          z + bz,
          [
            [0.118 * k, 0],
            [0.118 * k, 0.03],
          ],
          { ramp: 'iron', id },
          { seg: 9, cap: false },
        );
    }
  }
}
export function door(m: Mesh, x: number, y: number, z: number, side: boolean, s: Style) {
  const id = newId(),
    w = side ? 0.22 : 0.98,
    d = side ? D * 0.98 : 0.22;
  m.box(x, y, z, w, 0.72, d, { ramp: 'wood', pat: 'planks', tone: -0.3, id }, { top: { ramp: 'timber', id } });
  // seen from the side a door is mostly its lintel: oak with iron bands
  if (side) {
    m.box(x, y + 0.72, z, 0.34, 0.12, D, { ramp: 'wood', pat: 'planks', tone: 0.2, id });
    for (const q of [-0.38, 0, 0.38]) m.box(x, y + 0.72, z + q * D, 0.38, 0.14, 0.07, { ramp: 'iron', tone: 0.2, id });
    m.ball(x, y + 0.86, z, 0.05, 0.04, 0.05, { ramp: 'gold', tone: 0.6, id }, 7, 4);
  } else m.box(x, y + 0.72, z, 1, 0.14, 0.34, { ramp: s.wall, tone: 0.4, id });
  if (!side) {
    for (const h of [0.14, 0.52]) m.box(x, y + h, z + 0.12, 0.96, 0.06, 0.03, { ramp: 'iron', tone: 0.3, id });
    m.box(x, y, z + 0.115, 0.03, 0.72, 0.03, { ramp: 'black', id });
    for (const q of [-0.09, 0.09]) m.ball(x + q, y + 0.36, z + 0.14, 0.03, 0.03, 0.02, { ramp: 'gold', tone: 0.6, id }, 6, 4);
  }
}
/** a plate in the ground that gives way under a foot */
export function plate(m: Mesh, x: number, y: number, z: number) {
  const id = newId();
  m.box(x, y - 0.02, z, 0.86, 0.05, D * 0.86, { ramp: 'steel', tone: -0.6, id }, { top: { ramp: 'steel', tone: -0.2, id } });
  m.box(x, y + 0.03, z, 0.66, 0.05, D * 0.66, { ramp: 'gold', tone: -0.2, id: id + 1 }, { top: { ramp: 'gold', tone: 0.3, id: id + 1 } });
}
/** a portcullis between the walls: down it is a grid of iron, raised only its spikes show under the arch */
export function portcullis(m: Mesh, x: number, y: number, z: number, open: boolean, s: Style, ends: [boolean, boolean]) {
  const id = newId(),
    st: Paint = { ramp: s.wall, pat: 'masonry', id },
    ir = (tone: number): Paint => ({ ramp: 'steel', tone, id: id + 1 }),
    low = open ? 0.6 : 0,
    f = z + D * 0.36;
  // the arch is thin and stands at the back, so that the bars in front of it are seen from above
  m.box(x, y + 0.72, z + D * 0.1, 1.004, 0.2, D * 0.3, st, { top: { ramp: s.wall, tone: 0.7, id } });
  teeth(m, x - 0.5, x + 0.5, y + 0.92, z + D * 0.18, s.wall, id, 4);
  // posts only where the opening ends, so that two tiles make one wide gate
  for (const [on, q] of [
    [ends[0], -0.46],
    [ends[1], 0.46],
  ] as const)
    if (on) {
      m.box(x + q, y - 0.3, z, 0.16, 1.3, D * 0.9, st);
      m.box(x + q, y + 1, z, 0.22, 0.08, D, { ramp: s.wall, tone: 0.8, id });
    }
  for (let i = 0; i < 5; i++) {
    const q = x - 0.4 + i * 0.2;
    m.box(q, y + low, f, 0.06, 0.74 - low, 0.05, ir(i % 2 ? -0.1 : 0.3));
    if (open)
      m.lathe(
        q,
        y + low - 0.09,
        f,
        [
          [0.004, 0],
          [0.04, 0.1],
        ],
        ir(1),
        { seg: 4, cap: false },
      );
  }
  if (!open) {
    m.box(x, y + 0.02, z, 1, 0.02, D * 0.6, { ramp: 'black', tone: 0.4, id: id + 2 });
    for (const h of [0.1, 0.33, 0.56]) m.box(x, y + h, f + 0.03, 1, 0.055, 0.04, ir(0.9));
  }
}
/** the same in a wall that runs away from the eye: no arch, which would hide the way through; shut it is a heavy leaf across the road, open the leaf stands back against the wall */
export function sidegate(m: Mesh, x: number, y: number, z: number, open: boolean, s: Style) {
  const id = newId(),
    st: Paint = { ramp: s.wall, pat: 'masonry', id },
    wood = (tone: number): Paint => ({ ramp: 'wood', pat: 'planks', tone, id: id + 1 }),
    iron = (tone: number): Paint => ({ ramp: 'steel', tone, id: id + 2 });
  m.box(x, y - 0.03, z, 1.1, 0.05, D * 0.9, { ramp: 'dirt', pat: 'cobble', tone: 0.5, id: id + 3 });
  for (const q of [-1, 1]) {
    const h = q < 0 ? 0.94 : 0.2;
    m.box(x, y - 0.3, z + q * D * 0.44, 1.1, h + 0.3, D * 0.16, st);
    m.box(x, y + h, z + q * D * 0.44, 1.18, 0.08, D * 0.24, { ramp: s.wall, tone: 0.8, id });
  }
  if (open)
    for (const q of [-1, 1]) {
      m.box(x + q * 0.8, y - 0.02, z - D * 0.4, 0.5, 0.66, 0.08, wood(0.2), { top: wood(1) });
      for (const h of [0.14, 0.46]) m.box(x + q * 0.8, y + h, z - D * 0.4 + 0.05, 0.5, 0.06, 0.03, iron(0.6));
    }
  else {
    m.box(x, y - 0.02, z, 0.42, 0.62, D * 0.74, wood(-0.1), { top: wood(1.1) });
    for (const q of [-0.26, 0, 0.26]) m.box(x, y + 0.6, z + q * D, 0.5, 0.05, 0.09, iron(0.8));
    for (const q of [-1, 1]) m.box(x + q * 0.22, y + 0.6, z, 0.05, 0.05, D * 0.74, iron(1.1));
  }
}
/** carts, benches and sharpened poles piled up across a way; cracked, half of it lies on the ground */
export function barricade(m: Mesh, rnd: Rnd, x: number, y: number, z: number, cracked: boolean) {
  const id = newId(),
    w = (tone: number): Paint => ({ ramp: 'wood', pat: 'planks', tone, id }),
    t = (tone: number): Paint => ({ ramp: 'timber', tone, id: id + 1 }),
    h = cracked ? 0.2 : 0.42;
  m.box(x - 0.2, y - 0.04, z + 0.02, 0.46, h * 0.9, 0.3, w(-0.2), { top: w(0.5) });
  m.box(x + 0.26, y - 0.04, z - 0.04, 0.4, h * 0.7, 0.34, w(0.2), { top: w(0.8) });
  if (!cracked) m.box(x + 0.05, y + h * 0.8, z, 0.5, 0.2, 0.24, w(0), { top: w(0.7) });
  for (let i = 0; i < 6; i++) {
    const q = x - 0.42 + i * 0.168,
      a = (rnd() - 0.5) * 0.14,
      len = cracked && i % 2 ? 0.12 : 0.5 + rnd() * 0.14;
    m.tube(
      [
        [q, y - 0.04, z - 0.06],
        [q + a, y + len, z + 0.3],
      ],
      [0.034, 0.03],
      t(i % 2 ? 0.3 : -0.1),
      { seg: 5 },
    );
    if (!(cracked && i % 2))
      m.lathe(
        q + a,
        y + len - 0.02,
        z + 0.3,
        [
          [0.032, 0],
          [0.003, 0.11],
        ],
        { ramp: 'linen', tone: -0.2, id: id + 1 },
        { seg: 5, cap: false },
      );
  }
  m.tube(
    [
      [x - 0.46, y + h * 0.55, z + 0.2],
      [x + 0.46, y + h * (cracked ? 0.2 : 0.7), z + 0.22],
    ],
    [0.03, 0.03],
    t(0.6),
    { seg: 5 },
  );
  if (cracked) for (let i = 0; i < 5; i++) m.box(x - 0.4 + rnd() * 0.8, y, z + 0.3 + rnd() * 0.12, 0.16, 0.035, 0.05, w(rnd() - 0.3));
}
/** a pen of poles for one young gryphon: shut with something brown in it, open and empty, or with its gate torn off */
export function pen(m: Mesh, rnd: Rnd, x: number, y: number, z: number, how: 'shut' | 'open' | 'gone') {
  const id = newId(),
    w = (tone: number): Paint => ({ ramp: 'wood', tone, id }),
    back = z - D * 0.4,
    front = z + D * 0.16,
    L = 0.44;
  m.face(
    [
      [x - L, y + 0.014, front],
      [x + L, y + 0.014, front],
      [x + L, y + 0.014, back],
      [x - L, y + 0.014, back],
    ],
    { ramp: 'thatch', tone: -0.4, id: 0 },
    undefined,
    [0, 1, 0],
  );
  for (let i = 0; i < 5; i++)
    m.tube(
      [
        [x - L + i * 0.22, y - 0.04, back],
        [x - L + i * 0.22, y + 0.52, back],
      ],
      [0.03, 0.026],
      w(i % 2 ? 0.2 : -0.1),
      { seg: 5 },
    );
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      m.tube(
        [
          [x + s * L, y - 0.04, back + ((front - back) * i) / 2],
          [x + s * L, y + 0.5, back + ((front - back) * i) / 2],
        ],
        [0.03, 0.026],
        w(0.1),
        { seg: 5 },
      );
  for (const h of [0.2, 0.42]) {
    m.tube(
      [
        [x - L, y + h, back],
        [x + L, y + h, back],
      ],
      [0.022, 0.022],
      w(0.5),
      { seg: 5 },
    );
    for (const s of [-1, 1])
      m.tube(
        [
          [x + s * L, y + h, back],
          [x + s * L, y + h, front],
        ],
        [0.022, 0.022],
        w(0.5),
        { seg: 5 },
      );
  }
  if (how === 'shut') {
    const g = newId(),
      f: Paint = { ramp: 'horsebay', id: g },
      wh: Paint = { ramp: 'white', id: g };
    m.ball(x + 0.04, y + 0.16, z - 0.14, 0.2, 0.17, 0.17, f, 10, 7);
    for (const s of [-1, 1]) m.ball(x + 0.04 + s * 0.16, y + 0.2, z - 0.16, 0.07, 0.13, 0.15, { ...f, tone: 0.5 }, 7, 5);
    m.ball(x - 0.02, y + 0.39, z - 0.04, 0.12, 0.12, 0.11, wh, 9, 6);
    m.ball(x - 0.02, y + 0.36, z + 0.08, 0.045, 0.04, 0.06, { ramp: 'gold', tone: 0.4, id: g }, 6, 4);
    for (const s of [-1, 1]) m.ball(x - 0.02 + s * 0.06, y + 0.42, z + 0.055, 0.02, 0.026, 0.014, { ramp: 'black', id: g }, 5, 3);
    for (const h of [0.08, 0.26]) m.box(x, y + h, front, 0.88, 0.05, 0.035, w(0.4));
    for (let i = 0; i < 4; i++) m.box(x - 0.33 + i * 0.22, y, front + 0.01, 0.045, 0.34, 0.035, w(0));
    m.ball(x + 0.38, y + 0.22, front + 0.04, 0.045, 0.05, 0.03, { ramp: 'iron', tone: 0.6, id }, 6, 4);
  } else if (how === 'open') {
    // the gate stands wide open, and the company's banner says who did it
    for (const h of [0.08, 0.26])
      m.tube(
        [
          [x - L, y + h, front],
          [x - L - 0.12, y + h, front + 0.4],
        ],
        [0.024, 0.024],
        w(0.4),
        { seg: 5 },
      );
    for (let i = 0; i < 3; i++) m.box(x - L - 0.03 - i * 0.04, y, front + 0.1 + i * 0.13, 0.04, 0.34, 0.045, w(0));
    visited(m, x + L, y + 0.4, front + 0.04, 0.3, 0.9);
    for (let i = 0; i < 4; i++)
      m.ball(x - 0.25 + rnd() * 0.5, y + 0.02, z - 0.2 + rnd() * 0.3, 0.05, 0.008, 0.02, { ramp: i % 2 ? 'white' : 'horsebay', id: id + 1 }, 5, 3);
  } else {
    for (let i = 0; i < 3; i++)
      m.tube(
        [
          [x - 0.4 + rnd() * 0.3, y + 0.03, front + 0.1 + rnd() * 0.15],
          [x + 0.1 + rnd() * 0.3, y + 0.04, front + rnd() * 0.2],
        ],
        [0.024, 0.02],
        w(-0.6),
        { seg: 5 },
      );
    for (const s of [-0.16, 0.16])
      m.face(
        [
          [x + s - 0.03, y + 0.016, front + 0.42],
          [x + s + 0.03, y + 0.016, front + 0.42],
          [x + s + 0.03, y + 0.016, z - 0.1],
          [x + s - 0.03, y + 0.016, z - 0.1],
        ],
        { ramp: 'dirt', tone: -0.9, id: 0 },
        undefined,
        [0, 1, 0],
      );
  }
}
/** water left in a hollow of the sand: wet sand around it, shallow at its edge, deeper in the middle, with a little foam where the last wave stopped */
function pool(m: Mesh, rnd: Rnd, x: number, h: number, y: number) {
  const n = 18,
    a = 0.2 + rnd() * 0.22,
    b = 0.15 + rnd() * 0.14,
    turn = (rnd() - 0.5) * 0.7,
    p1 = rnd() * 6,
    p2 = rnd() * 6,
    two = rnd() > 0.5 ? a * 0.55 : 0;
  const at = (i: number, k: number): V3 => {
    const t = -(i / n) * 6.283,
      q = k * (1 + 0.24 * Math.sin(t * 2 + p1) + 0.15 * Math.sin(t * 3 + p2) + 0.07 * Math.sin(t * 5 + p1)),
      u = Math.cos(t) * a * q + (two ? Math.cos(t) * Math.abs(Math.cos(t)) * two * k : 0),
      v = Math.sin(t) * b * q;
    return [x + u * Math.cos(turn) - v * Math.sin(turn), h, (y + u * Math.sin(turn) * 0.5 + v * Math.cos(turn)) * D];
  };
  const ring = (k: number, l: number, dz = 0): V3[] =>
      Array.from({ length: n }, (_, i) => {
        const [u, , w] = at(i, k);
        return [u, h + l, w + dz];
      }),
    flat = (k: number, l: number, ramp: Ramp, tone: number, dz = 0) => m.face(ring(k, l, dz), { ramp, tone, id: 0 }, undefined, [0, 1, 0]);
  flat(1.38, 0.014, 'sand', -0.7);
  flat(1.16, 0.018, 'sand', -1.3);
  flat(1, 0.022, 'tide', 0.9);
  flat(0.86, 0.026, 'tide', 0, -0.01);
  flat(0.56, 0.03, 'tide', -1, -0.02);
  for (let i = 0; i < n; i++)
    if (noise2(i * 0.8 + p1, p2, 61) > 0.56) {
      const p = at(i, 0.98),
        q = at(i + 1, 0.98),
        r = at(i + 1, 0.9),
        s = at(i, 0.9);
      m.face(
        [p, q, r, s].map(([u, , w]) => [u, h + 0.032, w] as V3),
        { ramp: 'ice', tone: 0.8, id: 0 },
        undefined,
        [0, 1, 0],
      );
    }
}
/** what the sea leaves behind: pools, weed, shells and stones */
export function strand(m: Mesh, rnd: Rnd, tx: number, ty: number, up: (x: number, y: number) => number, edge: boolean) {
  const r = rnd(),
    x = tx + 0.25 + rnd() * 0.5,
    y = ty + 0.25 + rnd() * 0.5,
    h = up(x, y);
  if (r < (edge ? 0.12 : 0.13) && noise2(tx * 0.45, ty * 0.45, 67) > 0.42) pool(m, rnd, x, h, y);
  else if (r < 0.4)
    for (let i = 0; i < 4; i++) {
      const u = x + (rnd() - 0.5) * 0.4,
        v = y + (rnd() - 0.5) * 0.3;
      m.ball(u, h + 0.012, v * D, 0.07 + rnd() * 0.05, 0.018, 0.03, { ramp: 'olive', tone: rnd() - 0.8, id: 0 }, 6, 3);
    }
  else if (r < 0.5) {
    const id = newId();
    m.ball(x, h + 0.02, y * D, 0.11, 0.08, 0.09, { ramp: 'rock', pat: 'rock', tone: -0.3, id }, 7, 5);
    m.ball(x + 0.14, h + 0.01, (y + 0.08) * D, 0.06, 0.04, 0.05, { ramp: 'rock', tone: 0, id }, 6, 4);
  } else if (r < 0.6)
    for (let i = 0; i < 2; i++) m.ball(x + i * 0.2, h + 0.014, (y + i * 0.1) * D, 0.03, 0.02, 0.026, { ramp: i ? 'white' : 'linen', tone: 0.6, id: 0 }, 5, 3);
}
/** a warship with one mast, its bow towards the viewer; `x`, `z` = its middle, `w`, `l` = how wide and long the deck is */
export function sloop(m: Mesh, x: number, y: number, z: number, w: number, l: number, afloat: boolean) {
  const id = newId(),
    W: Paint = { ramp: 'wood', pat: 'planks', id },
    dk = 0.42,
    N = 12,
    half = (t: number) => (w / 2 + 0.06) * (t < 0.72 ? 0.9 + 0.1 * Math.sin(Math.min(1, t / 0.5) * 1.57) : Math.cos(((t - 0.72) / 0.28) * 1.45) ** 0.7),
    Z = (t: number) => z - l / 2 - 0.12 + t * (l + 0.75);
  // the hull in strakes: dark below, a white stripe, a red rail
  const lv: [number, number, Ramp, number][] = [
    [0, 0.62, 'timber', -0.6],
    [0.16, 0.86, 'timber', 0],
    [0.3, 0.97, 'navy', 0.2],
    [0.4, 1, 'white', 0],
    [0.46, 1.01, 'crimson', 0.2],
    [0.58, 1.03, 'crimson', 0.6],
  ];
  for (let k = 0; k < lv.length - 1; k++) {
    const [h0, b0] = lv[k]!,
      [h1, b1, rp, tn] = lv[k + 1]!;
    for (const s of [-1, 1])
      for (let i = 0; i < N; i++) {
        const t0 = i / N,
          t1 = (i + 1) / N,
          P = (t: number, h: number, b: number): V3 => [x + s * half(t) * b, y + h + (t > 0.8 ? (t - 0.8) * 0.9 * h : 0), Z(t)];
        m.face([P(t0, h0, b0), P(t1, h0, b0), P(t1, h1, b1), P(t0, h1, b1)], { ramp: rp, tone: tn, id, pat: k < 2 ? 'planks' : 'none' }, undefined, [
          s,
          0.1,
          t0 > 0.7 ? 1 : 0.15,
        ]);
      }
    m.box(x, y + h0, Z(0), half(0) * 2 * b1, h1 - h0, 0.05, { ramp: rp, tone: tn, id });
  }
  m.face(
    [
      ...Array.from({ length: N + 1 }, (_, i): V3 => [x - half(i / N) * 0.98, y + dk, Z(i / N)]),
      ...Array.from({ length: N + 1 }, (_, i): V3 => [x + half(1 - i / N) * 0.98, y + dk, Z(1 - i / N)]),
    ],
    { ...W, tone: 0.5 },
    undefined,
    [0, 1, 0],
  );
  for (const s of [-1, 1])
    for (let i = 0; i < N - 2; i++) {
      const a = i / N,
        b = (i + 1) / N;
      m.tube(
        [
          [x + s * half(a) * 1.03, y + 0.59, Z(a)],
          [x + s * half(b) * 1.03, y + 0.59, Z(b)],
        ],
        [0.035, 0.035],
        { ramp: 'wood', tone: 0.9, id },
        { seg: 5 },
      );
    }
  // the bowsprit, the mast with its sail furled, stays, a pennant and the regent's grey flag at the stern
  m.tube(
    [
      [x, y + 0.55, Z(0.94)],
      [x, y + 0.85, Z(1) + 0.55],
    ],
    [0.035, 0.018],
    { ramp: 'timber', tone: 0.3, id },
    { seg: 6 },
  );
  const mz = z - l * 0.06,
    q = newId();
  m.tube(
    [
      [x, y + dk - 0.05, mz],
      [x, y + 2.3, mz],
    ],
    [0.06, 0.035],
    { ramp: 'timber', tone: 0.4, id: q },
    { seg: 7 },
  );
  m.tube(
    [
      [x - 0.8, y + 1.72, mz + 0.04],
      [x + 0.8, y + 1.72, mz + 0.04],
    ],
    [0.03, 0.03],
    { ramp: 'timber', tone: 0.5, id: q },
    { seg: 6 },
  );
  for (let i = 0; i < 7; i++) m.ball(x - 0.66 + i * 0.22, y + 1.63, mz + 0.06, 0.13, 0.085, 0.08, { ramp: 'linen', tone: i % 2 ? 0.2 : -0.2, id: q }, 7, 5);
  for (const s of [-1, 1]) {
    m.tube(
      [
        [x + s * 0.76, y + 1.72, mz],
        [x + s * half(0.4), y + 0.6, mz + 0.1],
      ],
      [0.008, 0.008],
      { ramp: 'timber', id: q },
      { seg: 4 },
    );
    m.tube(
      [
        [x, y + 2.2, mz],
        [x + s * half(0.3), y + 0.6, mz - 0.2],
      ],
      [0.008, 0.008],
      { ramp: 'timber', id: q },
      { seg: 4 },
    );
  }
  flag(m, x, y + 2.25, mz, 'slate', newId(), 1);
  flag(m, x, y + 0.6, Z(0) + 0.03, 'slate', newId(), 1.2);
  if (!afloat)
    for (const s of [-1, 1])
      for (const t of [0.25, 0.6])
        m.tube(
          [
            [x + s * (half(t) + 0.4), y - 0.05, Z(t)],
            [x + s * half(t), y + 0.42, Z(t)],
          ],
          [0.03, 0.03],
          { ramp: 'timber', tone: -0.3, id },
          { seg: 5 },
        );
}
export function chest(m: Mesh, x: number, y: number, z: number, open: boolean) {
  const id = newId(),
    wd: Paint = { ramp: 'wood', id, tone: 0.1 },
    gd: Paint = { ramp: 'gold', id, tone: 0.4 };
  m.box(x, y, z, 0.52, 0.22, 0.34, wd, { top: { ramp: 'black', id } });
  for (const q of [-0.2, 0.2]) m.box(x + q, y, z + 0.005, 0.06, 0.225, 0.35, gd);
  m.box(x, y + 0.19, z + 0.005, 0.53, 0.035, 0.35, gd, { noTop: true });
  if (open) {
    m.box(x, y + 0.22, z - 0.2, 0.52, 0.26, 0.09, wd);
    for (const q of [-0.2, 0.2]) m.box(x + q, y + 0.22, z - 0.195, 0.06, 0.265, 0.1, gd);
    return;
  }
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI,
      b = ((i + 1) / n) * Math.PI,
      f = (t: number): [number, number] => [y + 0.225 + Math.sin(t) * 0.15, z + Math.cos(t) * 0.17],
      [ya, za] = f(a),
      [yb, zb] = f(b);
    for (const [x0, x1, p] of [
      [-0.26, -0.23, wd],
      [-0.23, -0.17, gd],
      [-0.17, 0.17, wd],
      [0.17, 0.23, gd],
      [0.23, 0.26, wd],
    ] as const)
      m.face(
        [
          [x + x0, ya, za],
          [x + x1, ya, za],
          [x + x1, yb, zb],
          [x + x0, yb, zb],
        ],
        p,
      );
  }
  m.box(x, y + 0.16, z + 0.18, 0.08, 0.1, 0.03, { ...gd, tone: 1 });
}
export function throne(m: Mesh, x: number, y: number, z: number, s: Style) {
  const id = newId(),
    g: Paint = { ramp: 'gold', id },
    r: Paint = { ramp: 'carpet', id };
  m.box(x, y, z + 0.05, 1.5, 0.08, 1.15, { ramp: s.wall, tone: 0.5, id });
  m.box(x, y + 0.08, z - 0.05, 1.1, 0.08, 0.8, { ramp: s.wall, tone: 0.7, id });
  m.box(x, y + 0.16, z - 0.2, 0.44, 0.26, 0.4, g);
  m.box(x, y + 0.42, z - 0.18, 0.36, 0.04, 0.34, r);
  m.box(x, y + 0.16, z - 0.42, 0.46, 0.95, 0.09, g);
  m.box(x, y + 0.46, z - 0.37, 0.34, 0.54, 0.03, r);
  for (const q of [-0.23, 0.23]) {
    m.box(x + q, y + 0.42, z - 0.2, 0.06, 0.14, 0.38, g);
    m.ball(x + q, y + 0.6, z - 0.02, 0.045, 0.045, 0.045, { ...g, tone: 0.8 }, 7, 5);
    m.ball(x + q, y + 1.15, z - 0.42, 0.05, 0.06, 0.05, { ...g, tone: 0.8 }, 7, 5);
  }
  m.lathe(
    x,
    y + 1.08,
    z - 0.42,
    [
      [0.12, 0],
      [0.02, 0.2],
    ],
    g,
    { seg: 4 },
  );
}
export function stairs(m: Mesh, x: number, y: number, z: number, s: Style) {
  for (let i = 0; i < 5; i++)
    m.box(x, y - 0.02, z - D / 2 + (i + 0.5) * (D / 5), 0.9, 0.05 + (4 - i) * 0, D / 5 - 0.03, { ramp: s.wall, tone: 0.6 - i * 0.45, id: 230 });
}
export function castle(m: Mesh, g: Grid, tx: number, ty: number, y: number, s: Style, gate: boolean) {
  const id = 236,
    x = tx + 0.5,
    z = (ty + 0.5) * D,
    is = (i: number, j: number) => 'cC'.includes(g.at(tx + i, ty + j)),
    H = 1.25,
    pa: Paint = { ramp: s.wall, pat: 'masonry', id };
  m.box(x, y - 0.4, z, 1, H + 0.4, D, pa, { top: { ramp: s.top, pat: 'floor', tone: 0.8, id } });
  // behind the wall walk of the front lie the roofs of the keep, one slope after another
  if (is(0, 1)) {
    const h0 = y + H,
      h1 = h0 + 0.62,
      zf = z + D / 2,
      zb = z - D / 2,
      p: Paint = { ramp: 'roofblue', pat: 'tiles', id };
    m.box(x, h0, z, 1, 0.14, D, pa);
    m.face(
      [
        [tx, h0 + 0.12, zf],
        [tx + 1, h0 + 0.12, zf],
        [tx + 1, h1, zb],
        [tx, h1, zb],
      ],
      p,
      [
        [tx, 0],
        [tx + 1, 0],
        [tx + 1, 1.4],
        [tx, 1.4],
      ],
    );
    m.box(x, h1 - 0.03, zb, 1, 0.08, 0.1, { ramp: 'roofblue', tone: 0.7, id });
  }
  if (!is(0, 1)) teeth(m, tx, tx + 1, y + H, z + D / 2 - 0.05, s.wall, id, 5);
  if (!is(0, -1)) teeth(m, tx, tx + 1, y + H, z - D / 2 + 0.05, s.wall, id, 5);
  if (!is(-1, 0) || !is(1, 0)) {
    const r = 0.42;
    m.lathe(
      x,
      y - 0.4,
      z,
      [
        [r, 0],
        [r * 0.95, H + 1.05],
      ],
      pa,
      { seg: 14 },
    );
    cone(m, x, y + H + 0.62, z, r, 0.85, 'roofblue', id);
    m.box(x, y + H + 0.3, z + r * 0.95, 0.1, 0.18, 0.03, { ramp: 'glow', pat: 'glow', tone: -1, id });
    flag(m, x, y + H + 1.42, z, s.banner, id);
  } else if (is(0, 1) && (tx + ty * 3) % 4 === 0) {
    m.box(x, y + H, z, 0.7, 0.5, 0.7, pa);
    gable(m, x, y + H + 0.5, z, 0.7, 0.7, 0.42, 'roofblue', id);
    m.box(x, y + H + 0.16, z + 0.36, 0.1, 0.18, 0.03, { ramp: 'glow', pat: 'glow', tone: -1, id });
  }
  if (!is(0, 1) && !gate && tx % 2 === 0) m.box(x, y + 0.55, z + D / 2 + 0.005, 0.11, 0.24, 0.03, { ramp: 'glow', pat: 'glow', tone: -1.1, id });
  if (gate) {
    const zf = z + D / 2;
    for (const q of [-1, 1]) {
      m.box(x + q * 0.42, y - 0.1, zf + 0.06, 0.2, 1.5, 0.24, pa);
      m.lathe(
        x + q * 0.42,
        y + 1.4,
        zf + 0.06,
        [
          [0.17, 0],
          [0.01, 0.4],
        ],
        { ramp: 'roofblue', pat: 'tiles', id },
        { seg: 4, flat: true, cap: false },
      );
    }
    m.box(x, y, zf + 0.03, 0.66, 0.86, 0.05, { ramp: 'wood', pat: 'planks', tone: -0.5, id });
    m.box(x, y + 0.84, zf + 0.06, 0.7, 0.1, 0.12, { ramp: 'gold', id });
    for (const h of [0.2, 0.55]) m.box(x, y + h, zf + 0.07, 0.66, 0.05, 0.02, { ramp: 'iron', tone: 0.4, id });
    banner(m, x, y + 1.18, zf + 0.02, s.banner, id);
  }
}
/** a chapel five tiles wide and three deep, its front toward the viewer: a nave under a steep roof, an aisle on each side, a bell tower on the left and a deep porch; `x`, `z` = its upper left corner */
export function chapel(m: Mesh, x: number, y: number, z: number) {
  const id = newId(),
    W: Paint = { ramp: 'stonewarm', pat: 'masonry', id },
    cap: Paint = { ramp: 'stonewarm', tone: 0.7, id },
    cx = x + 2.5,
    zb = z + 0.15,
    zf = z + 2 * D + 0.1,
    H = 1.15,
    R = 1.15,
    n = 1.12;
  const glow = (gx: number, gy: number, gz: number, w: number, h: number) => {
    m.box(gx, gy - 0.03, gz, w + 0.07, h + 0.06, 0.02, cap);
    m.box(gx, gy, gz + 0.012, w, h, 0.02, { ramp: 'glow', pat: 'glow', tone: -0.7, id });
    m.lathe(
      gx,
      gy + h,
      gz + 0.002,
      [
        [w / 2, 0],
        [0.01, w * 0.7],
      ],
      { ramp: 'glow', pat: 'glow', tone: -0.7, id },
      { seg: 8, cap: false },
    );
  };
  // the aisles, lower, with a lean-to roof each
  for (const s of [-1, 1]) {
    const o = cx + s * 1.78,
      len = zf + 0.42 - zb;
    m.box(o, y - 0.2, zb + len / 2, 1.24, 0.84, len, W);
    const u = cx + s * (n - 0.02),
      v = cx + s * 2.48,
      a = y + 1.06,
      b = y + 0.6;
    const q: V3[] = [
      [v, b, zb - 0.04],
      [v, b, zb + len + 0.08],
      [u, a, zb + len + 0.08],
      [u, a, zb - 0.04],
    ];
    m.face(
      s > 0 ? q : [...q].reverse(),
      { ramp: 'slate', pat: 'tiles', id },
      s > 0
        ? [
            [0, 0],
            [len, 0],
            [len, 1.4],
            [0, 1.4],
          ]
        : [
            [0, 1.4],
            [len, 1.4],
            [len, 0],
            [0, 0],
          ],
      [s * 0.4, 1, 0],
    );
    m.face(
      [
        [Math.min(u, v), y + 0.55, zb + len],
        [Math.max(u, v), y + 0.55, zb + len],
        s > 0 ? [v, b, zb + len] : [u, a, zb + len],
        s > 0 ? [u, a, zb + len] : [v, b, zb + len],
      ],
      W,
      undefined,
      [0, 0, 1],
    );
    m.tube(
      [
        [v, b, zb + len + 0.07],
        [u, a, zb + len + 0.07],
      ],
      [0.035, 0.035],
      cap,
      { seg: 5 },
    );
    glow(o + s * 0.05, y + 0.22, zb + len, 0.16, 0.22);
  }
  // the nave: walls, the front with its rose window, and the roof whose ridge runs away from the viewer
  m.box(cx, y - 0.2, (zb + zf) / 2, 2 * n, H + 0.2, zf - zb, W);
  m.face(
    [
      [cx - n, y + H, zf],
      [cx + n, y + H, zf],
      [cx, y + H + R, zf],
    ],
    W,
    undefined,
    [0, 0, 1],
  );
  for (const s of [-1, 1]) {
    const e: V3[] = [
      [cx + s * (n + 0.1), y + H - 0.1, zb - 0.05],
      [cx + s * (n + 0.1), y + H - 0.1, zf + 0.1],
      [cx, y + H + R + 0.02, zf + 0.1],
      [cx, y + H + R + 0.02, zb - 0.05],
    ];
    m.face(
      s > 0 ? e : [...e].reverse(),
      { ramp: 'roofblue', pat: 'tiles', id },
      s > 0
        ? [
            [0, 0],
            [2.4, 0],
            [2.4, 1.7],
            [0, 1.7],
          ]
        : [
            [0, 1.7],
            [2.4, 1.7],
            [2.4, 0],
            [0, 0],
          ],
      [s, 0.9, 0],
    );
    m.tube(
      [
        [cx + s * (n + 0.1), y + H - 0.1, zf + 0.1],
        [cx, y + H + R + 0.03, zf + 0.1],
      ],
      [0.05, 0.05],
      cap,
      { seg: 6 },
    );
  }
  m.box(cx, y + H + R, (zb + zf) / 2, 0.09, 0.07, zf - zb + 0.2, { ramp: 'roofblue', tone: 0.8, id });
  const ry = y + H + 0.2,
    ring = (r: number, d: number): V3[] =>
      Array.from({ length: 14 }, (_, i) => [cx + Math.cos((i / 14) * 6.283) * r, ry + Math.sin((i / 14) * 6.283) * r, zf + d]);
  m.face(ring(0.37, 0.012), cap, undefined, [0, 0, 1]);
  m.face(ring(0.3, 0.02), { ramp: 'glow', pat: 'glow', tone: -0.4, id }, undefined, [0, 0, 1]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 3.1416;
    m.tube(
      [
        [cx - Math.cos(a) * 0.3, ry - Math.sin(a) * 0.3, zf + 0.03],
        [cx + Math.cos(a) * 0.3, ry + Math.sin(a) * 0.3, zf + 0.03],
      ],
      [0.014, 0.014],
      cap,
      { seg: 4 },
    );
  }
  m.ball(cx, ry, zf + 0.03, 0.06, 0.06, 0.03, cap, 7, 5);
  m.box(cx, y + H + R + 0.06, zf + 0.06, 0.035, 0.3, 0.035, { ramp: 'gold', tone: 0.5, id });
  m.box(cx, y + H + R + 0.2, zf + 0.06, 0.17, 0.035, 0.035, { ramp: 'gold', tone: 0.5, id });
  // the doors under a round arch, and three broad steps down to the yard
  m.box(cx, y - 0.02, zf, 0.86, 0.82, 0.06, cap);
  m.lathe(
    cx,
    y + 0.78,
    zf + 0.001,
    [
      [0.43, 0],
      [0.01, 0.34],
    ],
    cap,
    { seg: 9, cap: false },
  );
  m.box(cx, y, zf + 0.03, 0.64, 0.8, 0.04, { ramp: 'wood', pat: 'planks', tone: -0.3, id });
  m.box(cx, y, zf + 0.056, 0.025, 0.8, 0.01, { ramp: 'black', id });
  for (const h of [0.2, 0.56]) m.box(cx, y + h, zf + 0.056, 0.6, 0.045, 0.015, { ramp: 'iron', tone: 0.3, id });
  for (const s of [-1, 1]) m.ball(cx + s * 0.07, y + 0.4, zf + 0.07, 0.025, 0.03, 0.02, { ramp: 'gold', tone: 0.8, id }, 6, 4);
  for (let i = 0; i < 3; i++)
    m.box(cx, y - 0.1, zf + 0.14 + i * 0.16, 2.9 - i * 0.05, 0.16 - i * 0.045, 0.2, { ramp: 'stonewarm', pat: 'floor', tone: 0.3 - i * 0.1, id });
  // the bell tower stands at the front left corner; in its open top hangs the bell
  const tx = x + 0.62,
    tz = zf - 0.12,
    q = newId(),
    T: Paint = { ramp: 'stonewarm', pat: 'masonry', id: q },
    C: Paint = { ramp: 'stonewarm', tone: 0.7, id: q },
    h = 2.1;
  m.box(tx, y - 0.2, tz, 0.96, h + 0.2, 0.96, T);
  for (const k of [0.95, h]) m.box(tx, y + k, tz, 1.06, 0.08, 1.06, C);
  m.box(tx, y + 1.2, tz + 0.485, 0.14, 0.34, 0.02, { ramp: 'black', id: q });
  m.box(tx, y + 0.3, tz + 0.485, 0.14, 0.3, 0.02, { ramp: 'black', id: q });
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(tx + a * 0.38, y + h + 0.08, tz + b * 0.38, 0.18, 0.62, 0.18, T);
  m.box(tx, y + h + 0.68, tz, 1.08, 0.09, 1.08, C);
  spire(m, tx, y + h + 0.77, tz, 0.74, 1, 'roofblue', q);
  m.box(tx, y + h + 1.7, tz, 0.03, 0.24, 0.03, { ramp: 'gold', tone: 0.5, id: q });
  m.box(tx, y + h + 1.82, tz, 0.13, 0.03, 0.03, { ramp: 'gold', tone: 0.5, id: q });
  m.box(tx, y + h + 0.6, tz, 0.7, 0.06, 0.07, { ramp: 'timber', id: q });
  m.lathe(
    tx,
    y + h + 0.2,
    tz,
    [
      [0.25, 0],
      [0.2, 0.1],
      [0.14, 0.3],
      [0.05, 0.4],
    ],
    { ramp: 'gold', tone: 0.1, id: newId() },
    { seg: 12 },
  );
  m.ball(tx, y + h + 0.18, tz, 0.05, 0.06, 0.05, { ramp: 'iron', id: q }, 6, 4);
}
/** the houses of a town, wall to wall; `x`, `y` = a tile of the block, drawn by itself so that any shape of block works */
export function townhouse(m: Mesh, rnd: Rnd, g: Grid, tx: number, ty: number, y: number, smoke: Smoke, snow = false) {
  const is = (i: number, j: number) => g.at(tx + i, ty + j) === 'j',
    k = hash2(tx, ty, 31),
    front = !is(0, 1),
    h = 0.62 + hash2(tx, ty, 7) * 0.26,
    pair = hash2(tx >> 1, ty, 53),
    roof = pair > 0.62 ? 'slate' : pair < 0.1 ? 'thatch' : 'roofred',
    wall = (['plaster', 'linen', 'stonewarm', 'plaster'] as const)[Math.floor(hash2(tx, ty, 5) * 4)]!,
    id = newId(),
    x = tx + 0.5,
    z = (ty + 0.5) * D,
    w = 0.98;
  m.box(x, y - 0.1, z, w, h + 0.1, D * 0.92, { ramp: wall, pat: wall === 'stonewarm' ? 'masonry' : 'none', id });
  gable(m, x, y + h, z, w - 0.06, D * 0.86, 0.34 + k * 0.12, roof, id, { over: 0.05, pat: roof === 'thatch' ? 'thatch' : 'tiles' });
  if (snow) snowed(m, x, y + h, z, w - 0.06, D * 0.86, 0.34 + k * 0.12, id);
  if (rnd() > 0.5) {
    const c = x + (rnd() - 0.5) * 0.5;
    m.box(c, y + h + 0.1, z - 0.1, 0.12, 0.42, 0.12, { ramp: 'stone', pat: 'masonry', id });
    if (rnd() > 0.5) smoke.push([c, y + h + 0.54, z - 0.1]);
  }
  if (!front) return;
  const zf = z + D * 0.46,
    t: Paint = { ramp: 'timber', tone: -0.1, id };
  for (const s of [-0.46, 0.46]) m.box(x + s, y - 0.04, zf, 0.05, h + 0.04, 0.03, t);
  m.box(x, y + h * 0.52, zf, w, 0.05, 0.03, t);
  const lit = hash2(tx, ty, 17) > 0.5;
  for (const s of [-0.22, 0.22]) {
    m.box(x + s, y + h * 0.62, zf + 0.002, 0.2, 0.2, 0.03, t);
    m.box(x + s, y + h * 0.62 + 0.025, zf + 0.014, 0.15, 0.15, 0.03, lit ? { ramp: 'glow', pat: 'glow', tone: -0.6, id } : { ramp: 'navy', tone: -0.4, id });
  }
  if (k > 0.35) m.box(x - 0.2, y - 0.02, zf + 0.005, 0.2, 0.34, 0.03, { ramp: 'wood', pat: 'planks', tone: -0.4, id });
  if (k > 0.35) m.box(x + 0.22, y + 0.1, zf + 0.004, 0.2, 0.18, 0.03, t);
}
/** a gate in the mountains, or a gate house on its own */
export function gatehouse(m: Mesh, x: number, y: number, z: number, ramp: Ramp, roof: Ramp, ban: Ramp) {
  const id = newId(),
    pa: Paint = { ramp, pat: 'masonry', id };
  for (const q of [-1, 1]) {
    m.box(x + q * 0.38, y - 0.2, z, 0.3, 1.25, 0.6, pa);
    teeth(m, x + q * 0.38 - 0.16, x + q * 0.38 + 0.16, y + 1.05, z + 0.26, ramp, id, 2);
    m.lathe(
      x + q * 0.38,
      y + 1.05,
      z,
      [
        [0.2, 0],
        [0.01, 0.5],
      ],
      { ramp: roof, pat: 'tiles', id },
      { seg: 4, flat: true, cap: false },
    );
  }
  m.box(x, y + 0.6, z, 0.5, 0.34, 0.5, pa);
  teeth(m, x - 0.24, x + 0.24, y + 0.94, z + 0.22, ramp, id, 3);
  m.box(x, y - 0.05, z + 0.05, 0.46, 0.65, 0.06, { ramp: 'wood', pat: 'planks', tone: -0.6, id });
  banner(m, x, y + 0.86, z + 0.26, ban, id);
}
export function fence(m: Mesh, g: Grid, tx: number, ty: number, y: number) {
  const id = 233,
    x = tx + 0.5,
    z = (ty + 0.5) * D,
    is = (i: number, j: number) => tx + i < g.w && ty + j < g.h && g.at(tx + i, ty + j) === 'e',
    w: Paint = { ramp: 'wood', id },
    post = (px: number, pz: number) => {
      const k = hash2(Math.round(px * 2), Math.round(pz * 2), 9);
      m.at(px, y - 0.05, pz, k - 0.5, 1, () => m.box(0, 0, 0, 0.085, 0.38 + k * 0.1, 0.085, { ramp: 'wood', id, tone: k * 0.6 }));
    },
    lean = (hash2(tx, ty, 4) - 0.5) * 0.07;
  post(x, z);
  if (is(1, 0)) {
    post(x + 0.5, z);
    for (const h of [0.13, 0.27])
      m.tube(
        [
          [x, y + h + 0.025 + lean, z + 0.03],
          [x + 1, y + h + 0.025 - lean, z + 0.03],
        ],
        [0.03, 0.026],
        { ...w, tone: lean * 8 },
        { seg: 5 },
      );
  }
  if (is(0, 1)) {
    post(x, z + D / 2);
    m.box(x, y + 0.25, z + D / 2, 0.05, 0.06, D, w);
  }
}
export function mill(m: Mesh, x: number, y: number, z: number, smoke: Smoke) {
  void smoke;
  const id = newId();
  m.lathe(
    x,
    y - 0.05,
    z,
    [
      [0.48, 0],
      [0.46, 0.16],
    ],
    { ramp: 'stone', pat: 'masonry', id },
    { seg: 10 },
  );
  m.lathe(
    x,
    y + 0.1,
    z,
    [
      [0.43, 0],
      [0.31, 1.12],
    ],
    { ramp: 'plaster', id },
    { seg: 10, flat: true },
  );
  m.lathe(
    x,
    y + 1.2,
    z,
    [
      [0.4, 0],
      [0.4, 0.04],
      [0.22, 0.26],
      [0.02, 0.42],
    ],
    { ramp: 'thatch', pat: 'thatch', id },
    { seg: 10 },
  );
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283;
    m.tube(
      [
        [x + Math.sin(a) * 0.43, y + 0.12, z + Math.cos(a) * 0.43],
        [x + Math.sin(a) * 0.32, y + 1.2, z + Math.cos(a) * 0.32],
      ],
      [0.022, 0.02],
      { ramp: 'timber', id },
      { seg: 4 },
    );
  }
  m.box(x, y, z + 0.42, 0.2, 0.36, 0.06, { ramp: 'wood', tone: -0.6, id });
  m.box(x, y + 0.72, z + 0.36, 0.12, 0.14, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.9, id });
  m.tube(
    [
      [x, y + 1.18, z + 0.2],
      [x, y + 1.14, z + 0.52],
    ],
    [0.035, 0.035],
    { ramp: 'timber', id },
    { seg: 6 },
  );
}
/** the sails turn, so they are a mesh of their own: made around the origin */
export function sails(m: Mesh, lift = 0.02) {
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * 6.283 + 0.3,
      c = Math.cos(a),
      s = Math.sin(a),
      P = (u: number, v: number, w = 0): V3 => [c * u - s * v, s * u + c * v, w];
    m.tube([P(0, 0), P(0.86, 0)], [0.022, 0.014], { ramp: 'timber', id: 232 }, { seg: 4 });
    m.face(
      [P(0.16, 0.01, 0.01), P(0.84, 0.01, 0.01), P(0.84, 0.2, 0.03), P(0.16, 0.2, 0.03)],
      { ramp: 'cloth', id: 232, tone: 0.2 },
      undefined,
      [-0.3, 0.6, 0.7],
    );
    for (let i = 0; i < 6; i++)
      m.tube([P(0.18 + i * 0.13, 0, 0.01 + lift), P(0.18 + i * 0.13, 0.2, 0.03 + lift)], [0.009, 0.009], { ramp: 'timber', id: 232 }, { seg: 3 });
    m.tube([P(0.16, 0.2, 0.04), P(0.84, 0.2, 0.04)], [0.009, 0.009], { ramp: 'timber', id: 232 }, { seg: 3 });
  }
  m.ball(0, 0, 0.02, 0.05, 0.05, 0.05, { ramp: 'iron', id: 232 }, 7, 5);
}
export function crops(m: Mesh, rnd: Rnd, up: (x: number, y: number) => number, tx: number, ty: number, g?: Grid) {
  // rows with a furrow between them, ragged at the edge of the field, thin in places, and darker where the wind has laid them down
  const open = (i: number, j: number) => !!g && !'kM'.includes(g.at(tx + i, ty + j));
  for (let r = 0; r < 5; r++)
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8 + (rnd() - 0.5) * 0.07,
        v = (r + 0.5) / 5 + (rnd() - 0.5) * 0.05,
        x = tx + u,
        y = ty + v,
        n = noise2(x * 0.9, y * 0.9, 47),
        e = Math.min(open(-1, 0) ? u : 1, open(1, 0) ? 1 - u : 1, open(0, -1) ? v : 1, open(0, 1) ? 1 - v : 1);
      if (e < noise2(x * 2.6, y * 2.6, 48) * 0.42 - 0.06 || (n < 0.24 && rnd() > 0.4)) continue;
      m.card([x, up(x, y) + 0.15, y * D], [-0.3, 0.8, 0.4], 0.2, (0.28 + rnd() * 0.08) * (e < 0.2 ? 0.8 : 1), {
        ramp: 'leaf',
        pat: 'reed',
        id: 0,
        sway: 0.9,
        tone: 0.5 + (n > 0.62 ? 0.35 : n < 0.36 ? -0.55 : 0) - (r === 4 ? 0.25 : 0),
      });
    }
}
export function graves(m: Mesh, rnd: Rnd, x: number, y: number, z: number) {
  for (const [dx, dz] of [
    [-0.25, -0.3],
    [0.2, -0.25],
    [-0.05, 0.25],
    [0.32, 0.3],
  ] as const) {
    const id = newId(),
      a = (rnd() - 0.5) * 0.3;
    m.at(x + dx, y - 0.03, z + dz, a, 1, () => {
      m.box(0, 0, 0, 0.19, 0.24, 0.07, { ramp: 'stone', id });
      m.lathe(
        0,
        0.24,
        0,
        [
          [0.095, 0],
          [0.06, 0.07],
          [0.0, 0.09],
        ],
        { ramp: 'stone', id, tone: 0.3 },
        { seg: 8, sz: 0.4 },
      );
    });
  }
}
export function tent(m: Mesh, x: number, y: number, z: number, ramp: Ramp, k = 1) {
  const id = newId(),
    n = 10,
    r = 0.5 * k,
    h = 0.34 * k,
    H = 0.98 * k,
    at = (i: number, q: number, yy: number): V3 => {
      const a = (i / n) * 6.283;
      return [x + Math.sin(a) * r * q, y + yy, z + Math.cos(a) * r * q];
    };
  for (let i = 0; i < n; i++) {
    const p: Paint = { ramp: i % 2 ? ramp : 'white', id };
    if (i !== 0 && i !== n - 1) m.face([at(i, 0.94, 0), at(i + 1, 0.94, 0), at(i + 1, 1, h), at(i, 1, h)], p);
    m.face([at(i, 1.1, h - 0.02), at(i + 1, 1.1, h - 0.02), at(i + 1, 0.5, h + (H - h) * 0.42), at(i, 0.5, h + (H - h) * 0.42)], p);
    m.face([at(i, 0.5, h + (H - h) * 0.42), at(i + 1, 0.5, h + (H - h) * 0.42), [x, y + H, z]], p);
  }
  m.lathe(
    x,
    y,
    z,
    [
      [r * 0.8, 0.01],
      [r * 0.8, 0.02],
    ],
    { ramp: 'black', id },
    { seg: n },
  );
  flag(m, x, y + H, z, ramp, id, 0.8);
}
