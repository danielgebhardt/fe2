/** Things that single battles are about: a bell in its frame, standing stones, a winch, a hole in a floor, a laid table, a pile of logs, and barges. */
import { DZ as D, type Lamp } from '../gfx/stage.ts';
import type { Grid } from './land.ts';
import { newId, type Mesh, type Paint, type V3 } from '../gfx/mesh.ts';
import { hash2 } from '../gfx/noise.ts';
import type { Ramp } from '../gfx/palette.ts';

const pole = (m: Mesh, a: V3, b: V3, r: number, p: Paint, seg = 6) => m.tube([a, b], [r, r * 0.9], p, { seg });

/** a bell under a small roof on four posts, with its rope tied up once it is silent; people stand in front of it */
export function belfry(m: Mesh, x: number, y: number, z: number, quiet: boolean, roof: Ramp) {
  const id = newId(),
    wd: Paint = { ramp: 'timber', tone: 0.3, id },
    back = z - 0.36,
    top = 1.42;
  // a foot of stone, and the frame
  m.box(x, y, back, 0.98, 0.12, 0.44, { ramp: 'stone', pat: 'masonry', id }, { top: { ramp: 'stone', tone: 0.8, id } });
  for (const s of [-1, 1]) for (const t of [-0.15, 0.15]) pole(m, [x + s * 0.4, y + 0.1, back + t], [x + s * 0.34, y + top, back + t * 0.7], 0.042, wd);
  for (const s of [-1, 1]) pole(m, [x + s * 0.4, y + 0.5, back + 0.12], [x + s * 0.36, y + 0.96, back - 0.12], 0.026, { ...wd, tone: -0.2 });
  pole(m, [x - 0.42, y + top, back], [x + 0.42, y + top, back], 0.05, wd);
  // the roof: two slopes with a ridge along it
  const r = newId();
  for (const s of [-1, 1])
    m.face(
      [
        [x - 0.58, y + top + 0.02, back + s * 0.38],
        [x + 0.58, y + top + 0.02, back + s * 0.38],
        [x + 0.5, y + top + 0.42, back],
        [x - 0.5, y + top + 0.42, back],
      ],
      { ramp: roof, pat: 'tiles', tone: s > 0 ? 0.2 : -0.6, id: r },
      undefined,
      [0, 0.7, s],
    );
  for (const s of [-1, 1])
    m.face(
      [
        [x + s * 0.55, y + top + 0.03, back - 0.34],
        [x + s * 0.55, y + top + 0.03, back + 0.34],
        [x + s * 0.5, y + top + 0.4, back],
      ],
      { ramp: 'wood', pat: 'planks', tone: -0.2, id: r },
      undefined,
      [s, 0, 0.2],
    );
  // the bell
  const b = newId();
  m.lathe(
    x,
    y + 0.72,
    back + 0.02,
    [
      [0.27, 0],
      [0.245, 0.04],
      [0.2, 0.16],
      [0.165, 0.34],
      [0.13, 0.46],
      [0.05, 0.53],
      [0.012, 0.56],
    ],
    { ramp: quiet ? 'iron' : 'gold', tone: quiet ? -0.3 : 0.3, id: b },
    { seg: 14 },
  );
  m.ball(x, y + 0.7, back + 0.02, 0.055, 0.06, 0.055, { ramp: 'iron', tone: -0.4, id: b }, 7, 5);
  // its rope: hanging down to the ringer, or wound around a post
  const rope: Paint = { ramp: 'linen', tone: -0.1, id: newId() };
  if (quiet) for (let i = 0; i < 4; i++) m.ball(x + 0.385, y + 0.42 + i * 0.055, back + 0.13, 0.07, 0.026, 0.07, rope, 8, 4);
  else
    m.tube(
      [
        [x + 0.06, y + 0.7, back + 0.04],
        [x + 0.1, y + 0.4, back + 0.12],
        [x + 0.06, y + 0.16, back + 0.16],
      ],
      [0.016, 0.016, 0.022],
      rope,
      { seg: 5 },
    );
}
/** how high somebody stands on the flat stone */
export const SLAB = 0.13;
/** the flat stone in the middle of the ring, from which one speaks to all of them; worn hollow where they stood */
export function slab(m: Mesh, tx: number, ty: number, y: number) {
  const id = newId(),
    x = tx + 0.5,
    z = (ty + 0.54) * D;
  m.lathe(
    x,
    y - 0.08,
    z,
    [
      [0.62, 0],
      [0.6, SLAB + 0.03],
      [0.55, SLAB + 0.08],
      [0.02, SLAB + 0.075],
    ],
    { ramp: 'rock', pat: 'crag', tone: 0.9, id },
    { seg: 9, flat: true, sz: 0.66 },
  );
  for (let i = 0; i < 7; i++) {
    const a = 2.2 + i * 0.9,
      r = 0.6 + hash2(tx, i, 3) * 0.08;
    m.ball(x + Math.cos(a) * r, y + 0.01, z + Math.sin(a) * r * 0.66, 0.07, 0.05, 0.06, { ramp: i % 2 ? 'olive' : 'rock', tone: -0.2, id: id + 1 }, 5, 3);
  }
}
/** one of the old stones, a head taller than a rider and never quite straight */
export function monolith(m: Mesh, tx: number, ty: number, y: number, k = 1, moss = true) {
  const id = newId(),
    h = (q: number) => hash2(tx, ty, q),
    x = tx + 0.5 + (h(1) - 0.5) * 0.1,
    z = (ty + 0.56) * D,
    H = (1.35 + h(2) * 0.55) * k,
    w = (0.3 + h(3) * 0.08) * k;
  m.lathe(
    x,
    y - 0.1,
    z,
    [
      [w * 1.12, 0],
      [w * 1.06, H * 0.3],
      [w * 0.96, H * 0.62],
      [w * 0.8, H * 0.9],
      [w * 0.42, H * 1.03],
      [0.02, H * 1.05],
    ],
    { ramp: 'rock', pat: 'crag', tone: 0.2, id },
    { seg: 7, flat: true, sz: 0.62 },
  );
  if (moss)
    for (let i = 0; i < 6; i++)
      m.ball(
        x + (h(i + 5) - 0.5) * w * 1.5,
        y + H * (0.86 + h(i + 11) * 0.08),
        z + w * 0.3,
        0.09 * k,
        0.035 * k,
        0.07 * k,
        { ramp: 'olive', tone: h(i) - 0.4, id },
        6,
        4,
      );
  for (let i = 0; i < 4; i++)
    m.ball(
      x + (i - 1.5) * 0.2 * k,
      y + 0.01,
      z + (0.24 + h(i + 20) * 0.08) * k,
      0.07 * k,
      0.05 * k,
      0.06 * k,
      { ramp: 'rock', pat: 'rock', tone: -0.3, id: id + 1 },
      6,
      4,
    );
}
/** a drum on two trestles with a long handle; the rope goes down into the water */
export function winch(m: Mesh, x: number, y: number, z: number) {
  const id = newId(),
    wd: Paint = { ramp: 'timber', tone: 0.4, id },
    back = z - 0.3;
  for (const s of [-1, 1]) {
    pole(m, [x + s * 0.32, y, back - 0.2], [x + s * 0.32, y + 0.5, back], 0.045, wd);
    pole(m, [x + s * 0.32, y, back + 0.2], [x + s * 0.32, y + 0.5, back], 0.045, wd);
  }
  pole(m, [x - 0.42, y + 0.48, back], [x + 0.42, y + 0.48, back], 0.04, { ramp: 'iron', id }, 7);
  for (let i = 0; i < 7; i++) {
    const a = x - 0.21 + i * 0.07;
    m.tube(
      [
        [a, y + 0.48, back],
        [a + 0.066, y + 0.48, back],
      ],
      [0.15 + (i % 2) * 0.012, 0.15 + (i % 2) * 0.012],
      { ramp: 'linen', tone: i % 2 ? 0.1 : -0.5, id: id + 1 },
      { seg: 10 },
    );
  }
  for (const s of [-1, 1]) {
    pole(m, [x + s * 0.42, y + 0.48, back], [x + s * 0.42, y + 0.68, back + 0.17], 0.026, { ramp: 'iron', tone: 0.4, id }, 6);
    pole(m, [x + s * 0.42, y + 0.68, back + 0.17], [x + s * 0.56, y + 0.68, back + 0.17], 0.032, { ...wd, tone: 1 }, 6);
  }
}
/** what can be seen of a ferry that lies on the bottom: her mast, a corner of the stern, and the rope that goes down to her */
export function wreck(m: Mesh, tx: number, ty: number) {
  const id = newId(),
    x = tx + 0.5,
    z = (ty + 0.5) * D,
    wd: Paint = { ramp: 'timber', tone: -0.6, id };
  pole(m, [x, -0.3, z], [x + 0.26, 1.35, z - 0.05], 0.055, wd, 7);
  pole(m, [x - 0.18, 0.86, z], [x + 0.56, 1.06, z - 0.06], 0.035, wd);
  pole(m, [x - 0.16, 0.86, z], [x - 0.3, -0.1, z + 0.12], 0.012, { ramp: 'linen', tone: -0.4, id: id + 1 }, 4);
  pole(m, [x + 0.54, 1.05, z], [x + 0.72, -0.1, z + 0.14], 0.012, { ramp: 'linen', tone: -0.4, id: id + 1 }, 4);
  // the stern
  for (const [i, h] of [0.2, 0.28, 0.24].entries())
    pole(m, [x - 0.95 + i * 0.13, -0.2, z + 0.1 + i * 0.03], [x - 1.02 + i * 0.13, h, z + 0.08 + i * 0.03], 0.05, { ...wd, tone: -0.2, id: id + 2 });
  pole(m, [x - 1.08, 0.17, z + 0.12], [x - 0.68, 0.24, z + 0.2], 0.035, { ...wd, tone: 0.3, id: id + 2 });
}
/** where a floor has fallen away: the dark below, broken boards around it */
export function hole(m: Mesh, tx: number, ty: number, y: number, open: (dx: number, dy: number) => boolean) {
  const id = newId(),
    e = 0.02,
    x0 = tx + (open(-1, 0) ? 0 : 0.05),
    x1 = tx + 1 - (open(1, 0) ? 0 : 0.05),
    z0 = (ty + (open(0, -1) ? 0 : 0.05)) * D,
    z1 = (ty + 1 - (open(0, 1) ? 0 : 0.05)) * D;
  m.face(
    [
      [x0, y + e, z1],
      [x1, y + e, z1],
      [x1, y + e, z0],
      [x0, y + e, z0],
    ],
    { ramp: 'black', tone: -2, id },
    undefined,
    [0, 1, 0],
  );
  if (!open(0, -1)) {
    // the thickness of the floor shows on the far side
    m.face(
      [
        [x0, y + e + 0.002, z0 + 0.16],
        [x1, y + e + 0.002, z0 + 0.16],
        [x1, y + e + 0.002, z0],
        [x0, y + e + 0.002, z0],
      ],
      { ramp: 'timber', pat: 'planks', tone: -1, id },
      undefined,
      [0, 1, 0],
    );
    for (let i = 0; i < 4; i++) {
      const a = x0 + 0.1 + i * 0.24,
        l = 0.12 + hash2(tx * 4 + i, ty, 41) * 0.2;
      m.box(a, y + 0.01, z0 + l / 2, 0.13, 0.03, l, { ramp: 'wood', tone: 0.3 - (i % 2) * 0.5, id: id + 1 });
    }
  }
  if (!open(0, 1))
    for (let i = 0; i < 3; i++) {
      const l = 0.07 + hash2(tx * 3 + i, ty, 43) * 0.1;
      m.box(x0 + 0.16 + i * 0.3, y + 0.01, z1 - l / 2, 0.15, 0.03, l, { ramp: 'wood', tone: 0.5 - (i % 2) * 0.4, id: id + 1 });
    }
}
/** a landing: planks on posts from the bank out over the water, open at its end, with a bollard and a coil of rope */
export function landing(m: Mesh, tx: number, ty: number, /** which side the land is on */ west: boolean) {
  const id = newId(),
    s = west ? -1 : 1,
    cx = tx + 0.5 + s * 0.09,
    cz = (ty + 0.5) * D,
    d = D * 0.78,
    w = 1.12;
  m.box(cx, 0.02, cz, w, 0.06, d, { ramp: 'timber', tone: -0.3, id }, { top: { ramp: 'wood', pat: 'planks', tone: 0.1, id } });
  for (const t of [-1, 1]) {
    m.box(cx, -0.05, cz + t * d * 0.46, w, 0.1, 0.07, { ramp: 'timber', id });
    for (const u of [-0.38, 0.3])
      pole(m, [cx - s * u, -0.7, cz + t * d * 0.44], [cx - s * u, 0.05, cz + t * d * 0.44], 0.055, { ramp: 'timber', tone: -0.3, id });
  }
  // the bollard at the end, and what is always lying about beside it
  const x = tx + 0.5 - s * 0.36,
    z = cz - d * 0.4,
    q = newId();
  pole(m, [x, -0.5, z], [x, 0.36, z], 0.07, { ramp: 'timber', tone: 0.5, id: q });
  m.box(x, 0.36, z, 0.17, 0.04, 0.17, { ramp: 'timber', tone: 0.8, id: q });
  for (let k = 0; k < 2; k++)
    m.box(x + s * 0.24, 0.08 + k * 0.045, z + 0.03, 0.24 - k * 0.06, 0.04, 0.17 - k * 0.04, { ramp: 'linen', tone: -0.6 - k * 0.3, id: newId() });
}

/** how high the deck of a barge lies over the ground's zero */
export const BARGE = 0.02;
/** a long flat river barge around its own middle: planks, a low rail with gaps to step over, bundles and shoes, and a tiller on the tile where it is steered */
export function barge(m: Mesh, w: number, l: number, tiller: [number, number], seed: number) {
  const id = newId(),
    L = l * D,
    hw = w / 2,
    hl = L / 2,
    lo = -0.44,
    dk = BARGE,
    hull: Paint = { ramp: 'timber', pat: 'planks', tone: -0.5, id };
  // the hull: straight sides, both ends drawn in and up
  const ring = (h: number, k: number, up: number): V3[] => [
    [-hw * k, h, -hl + 0.16],
    [-hw * k * 0.7, h + up, -hl - 0.2],
    [hw * k * 0.7, h + up, -hl - 0.2],
    [hw * k, h, -hl + 0.16],
    [hw * k, h, hl - 0.16],
    [hw * k * 0.7, h + up, hl + 0.26],
    [-hw * k * 0.7, h + up, hl + 0.26],
    [-hw * k, h, hl - 0.16],
  ];
  const bands: [V3[], V3[], Paint][] = [
    [ring(lo, 0.86, 0.1), ring(-0.12, 0.99, 0.08), hull],
    [ring(-0.12, 0.99, 0.08), ring(dk, 1.02, 0.08), { ramp: 'navy', tone: 0.3, id }],
    [ring(dk, 1.02, 0.08), ring(dk + 0.09, 1.02, 0.1), { ramp: 'wood', tone: 0.9, id }],
  ];
  for (const [a, b, p] of bands)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        mid: V3 = [(a[i]![0] + a[j]![0]) / 2, 0, (a[i]![2] + a[j]![2]) / 2];
      m.face([a[j]!, a[i]!, b[i]!, b[j]!], p, undefined, [mid[0], 0.05, mid[2]]);
    }
  m.face([...ring(dk + 0.005, 0.98, 0.02)].reverse(), { ramp: 'wood', pat: 'planks', tone: 0.35, id: id + 1 }, undefined, [0, 1, 0]);
  // ribs across the deck, so that one sees where a tile ends
  for (let i = 1; i < l; i++) m.box(0, dk, -hl + i * D, w * 0.96, 0.02, 0.05, { ramp: 'timber', tone: 0.2, id: id + 1 });
  const at = (i: number, j: number): [number, number] => [-hw + i + 0.5, -hl + (j + 0.5) * D];
  // bundles, baskets and a heap of shoes, on the corners and never in the middle of a tile
  let n = seed;
  for (let j = 0; j < l; j++)
    for (const i of [0, w - 1]) {
      n++;
      if ((i === tiller[0] && j === tiller[1]) || hash2(n, seed, 7) < 0.35) continue;
      const [x, z] = at(i, j),
        s = i ? 1 : -1,
        q = newId();
      if (n % 3 === 0)
        for (let k = 0; k < 5; k++)
          m.ball(
            x + s * (0.2 + (k % 2) * 0.12),
            dk + 0.04 + (k >> 2) * 0.05,
            z - 0.28 + k * 0.05,
            0.075,
            0.04,
            0.04,
            { ramp: k % 2 ? 'horsebay' : 'leather', tone: k * 0.15 - 0.2, id: q },
            7,
            4,
          );
      else if (n % 3 === 1) {
        m.ball(x + s * 0.27, dk + 0.12, z - 0.24, 0.17, 0.14, 0.13, { ramp: 'cloth', tone: -0.2, id: q }, 9, 6);
        m.ball(x + s * 0.27, dk + 0.26, z - 0.23, 0.05, 0.05, 0.05, { ramp: 'cloth', tone: 0.4, id: q }, 6, 4);
      } else {
        m.box(x + s * 0.26, dk, z - 0.24, 0.32, 0.2, 0.24, { ramp: 'wood', pat: 'planks', id: q }, { top: { ramp: 'wood', tone: 0.8, id: q } });
        m.box(x + s * 0.26, dk + 0.08, z - 0.235, 0.33, 0.035, 0.25, { ramp: 'iron', tone: 0.2, id: q }, { noTop: true });
      }
    }
  // the tiller: a long beam on a post, painted at its end
  const [tx, tz] = at(...tiller),
    q = newId(),
    end = tiller[1] === 0 ? -1 : 1;
  pole(m, [tx + 0.3, dk, tz + end * 0.22], [tx + 0.3, dk + 0.44, tz + end * 0.22], 0.05, { ramp: 'timber', tone: 0.6, id: q });
  pole(m, [tx + 0.3, dk + 0.42, tz + end * 0.5], [tx + 0.12, dk + 0.5, tz - end * 0.2], 0.04, { ramp: 'wood', tone: 0.9, id: q });
  pole(m, [tx + 0.12, dk + 0.5, tz - end * 0.2], [tx + 0.09, dk + 0.515, tz - end * 0.32], 0.05, { ramp: 'crimson', tone: 0.6, id: q });
}

/** a long table with a white cloth, laid for more people than will sit down; tiles that touch are one table */
export function table(m: Mesh, tx: number, ty: number, y: number, n: boolean, s: boolean, w: boolean, e: boolean) {
  const id = 7000, // (one id for the whole table, so that no line runs between its tiles)
    x0 = tx + (w ? 0 : 0.1),
    x1 = tx + 1 - (e ? 0 : 0.1),
    z0 = (ty + (n ? 0 : 0.12)) * D,
    z1 = (ty + 1 - (s ? 0 : 0.12)) * D,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    h = 0.42,
    cloth: Paint = { ramp: 'linen', tone: 0.6, id };
  m.box(cx, y + h, cz, x1 - x0, 0.045, z1 - z0, { ramp: 'linen', tone: -0.2, id }, { top: cloth });
  if (!s) m.box(cx, y + 0.17, z1 - 0.01, x1 - x0, 0.26, 0.02, { ramp: 'linen', tone: -0.5, id });
  for (const [a, open] of [
    [x0 + 0.01, w],
    [x1 - 0.01, e],
  ] as const)
    if (!open) m.box(a, y + 0.17, cz, 0.02, 0.26, z1 - z0, { ramp: 'linen', tone: -0.7, id });
  // legs under the cloth
  for (const [a, open] of [
    [x0 + 0.1, w],
    [x1 - 0.1, e],
  ] as const)
    if (!open) m.box(a, y, z1 - 0.08, 0.07, h, 0.07, { ramp: 'timber', tone: -0.6, id: id + 1 });
  const k = (i: number) => hash2(tx, ty, 60 + i),
    top = y + h + 0.045;
  // plates, a jug or a candle, and something to eat
  for (const [i, q] of [-1, 1].entries()) {
    const px = cx + (k(i) - 0.5) * 0.2,
      pz = cz + q * (z1 - z0) * 0.3;
    m.ball(px, top + 0.005, pz, 0.1, 0.012, 0.09, { ramp: 'stone', tone: 0.9, id: id + 2 + i }, 10, 3);
    m.ball(px + (k(i + 2) - 0.5) * 0.04, top + 0.03, pz, 0.045, 0.03, 0.04, { ramp: k(i + 4) > 0.5 ? 'bark' : 'olive', tone: 0.4, id: id + 4 + i }, 7, 4);
  }
  const jx = cx + (k(7) > 0.5 ? 0.26 : -0.26);
  if (k(6) > 0.45) {
    pole(m, [jx, top, cz], [jx, top + 0.2, cz], 0.022, { ramp: 'linen', tone: 1, id: id + 6 }, 6);
    m.ball(jx, top + 0.235, cz, 0.018, 0.034, 0.018, { ramp: 'gold', tone: 2, id: id + 6 }, 5, 4);
    m.ball(jx, top + 0.01, cz, 0.06, 0.018, 0.06, { ramp: 'bronze', id: id + 7 }, 8, 4);
  } else {
    m.ball(jx, top + 0.07, cz, 0.055, 0.075, 0.055, { ramp: 'bronze', id: id + 8 }, 8, 6);
    pole(m, [jx, top + 0.12, cz], [jx, top + 0.18, cz], 0.03, { ramp: 'bronze', tone: 0.4, id: id + 8 }, 7);
  }
}
/** logs on two stakes, ready to go */
export function logs(m: Mesh, x: number, y: number, z: number) {
  const id = newId();
  for (const [i, [dz, h]] of (
    [
      [0.27, 0],
      [0, 0],
      [-0.27, 0],
      [0.135, 0.23],
      [-0.135, 0.23],
      [0, 0.46],
    ] as const
  ).entries()) {
    const r = 0.135,
      a = x - 0.47 + (i % 3) * 0.03,
      b = x + 0.46 - (i % 2) * 0.04;
    pole(m, [a, y + r + h, z + dz], [b, y + r + h, z + dz], r, { ramp: 'bark', pat: 'bark', tone: (i % 3) * 0.3 - 0.2, id: id + i }, 8);
    for (const e of [a - 0.004, b + 0.004]) m.ball(e, y + r + h, z + dz, 0.012, r * 0.86, r * 0.86, { ramp: 'wood', tone: 0.9, id: id + i }, 4, 7);
  }
  for (const s of [-1, 1]) pole(m, [x + s * 0.27, y, z + 0.45], [x + s * 0.27, y + 0.36, z + 0.42], 0.04, { ramp: 'timber', tone: 0.5, id: id + 7 });
}

/** a bridge of white stone from north to south: slabs, a parapet at its outer edges and piers in the water */
export function arch(m: Mesh, tx: number, ty: number, g: Grid) {
  const id = 251,
    y = 0.02,
    cz = (ty + 0.5) * D,
    on = (s: number) => g.at(tx + s, ty) === '|',
    a = tx + (on(-1) ? 0 : 0.1),
    b = tx + (on(1) ? 1 : 0.9),
    end = (s: number) => !'|~'.includes(g.at(tx, ty + s));
  m.box(
    (a + b) / 2,
    y - 0.16,
    cz,
    b - a,
    0.22,
    D + (end(-1) || end(1) ? 0.3 : 0),
    { ramp: 'stone', tone: 0.6, id },
    { top: { ramp: 'stone', pat: 'floor', tone: 1.1, id } },
  );
  for (const s of [-1, 1]) {
    if (on(s)) continue;
    const x = tx + 0.5 + s * 0.44;
    m.box(x, y + 0.06, cz, 0.12, 0.24, D, { ramp: 'white', tone: -1, id }, { top: { ramp: 'white', tone: -0.2, id } });
    if (ty % 2 === 0 || end(-1) || end(1)) m.box(x, y + 0.06, cz, 0.18, 0.36, 0.2, { ramp: 'white', tone: -0.6, id: id + 1 });
    if (ty % 2) m.box(tx + 0.5 + s * 0.2, y - 0.75, cz, 0.5, 0.62, 0.3, { ramp: 'stone', tone: -0.4, id });
  }
}
/** something burns here that was a shelf a moment ago */
export function blaze(m: Mesh, x: number, y: number, z: number, lamps: Lamp[]) {
  const id = newId(),
    n = (k: number) => hash2(Math.floor(x), Math.floor(z * 3), k);
  for (let i = 0; i < 4; i++) {
    const a = n(i) * 6.28,
      r = 0.1 + n(i + 9) * 0.2;
    m.box(x + Math.sin(a) * r, y, z + Math.cos(a) * r * 0.7, 0.34 - i * 0.04, 0.09, 0.08, { ramp: 'black', tone: 0.5 + n(i + 3), id });
  }
  for (let i = 0; i < 5; i++) {
    const px = x + (n(i + 20) - 0.5) * 0.62,
      pz = z + (n(i + 30) - 0.5) * 0.4,
      k = 0.75 + n(i + 40) * 0.55;
    for (const [r, h, t] of [
      [0.17, 0.62, -0.9],
      [0.11, 0.44, 0.5],
      [0.06, 0.26, 1.7],
    ] as const)
      m.lathe(
        px,
        y + 0.02,
        pz + (0.17 - r) * 0.8,
        [
          [r * 0.8 * k, 0],
          [r * k, h * 0.2 * k],
          [r * 0.7 * k, h * 0.5 * k],
          [r * 0.28 * k, h * 0.8 * k],
          [0.004, h * k],
        ],
        { ramp: 'fire', tone: t, id, sway: 0.8, pat: 'glow' },
        { seg: 6 },
      );
  }
  lamps.push({ x, y: y + 0.5, z, r: 2.4, color: '#ff8a3a', flicker: 0.5 });
}
/** somebody woven: a line for each row of stitches */
const FOLK = ['.##.', '.##.', '####', '####', '.##.', '#..#'];
/** a piece of a very big cloth that lies on the ground: gray, with a crimson hem, and rows of people woven into it */
export function weave(m: Mesh, tx: number, ty: number, up: (x: number, y: number) => number, more: (dx: number, dy: number) => boolean) {
  const N = 10,
    id = 243,
    lift = 0.05;
  const hem = (i: number, j: number) => Math.min(more(-1, 0) ? 99 : i, more(1, 0) ? 99 : N - 1 - i, more(0, -1) ? 99 : j, more(0, 1) ? 99 : N - 1 - j);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = tx + i / N,
        y = ty + j / N,
        e = hem(i, j),
        q = (i + (tx % 2) * 2) % 5,
        man = j > 1 && j < 8 && q < 4 && FOLK[j - 2]![q] === '#',
        p: Paint =
          e === 0
            ? { ramp: 'gold', tone: -0.8, id }
            : e < 3
              ? { ramp: 'crimson', tone: -0.2, id }
              : man
                ? { ramp: 'slate', tone: -0.3 + hash2(tx * 2 + Math.floor((i + (tx % 2) * 2) / 5), ty, 5) * 0.9, id }
                : { ramp: 'linen', tone: (j % 2 ? -0.75 : -0.5) + hash2(tx, ty, 9) * 0.2, id },
        P = (a: number, b: number): V3 => [a, up(a, b) + lift + Math.sin(a * 2.1 + b * 1.3) * 0.012, b * D];
      m.face([P(x, y + 1 / N), P(x + 1 / N, y + 1 / N), P(x + 1 / N, y), P(x, y)], p, undefined, [0, 1, 0]);
    }
}
/** the one thread of it that stands up by itself: blue, and thin, and moving a little */
export function thread(m: Mesh, x: number, y: number, z: number) {
  const id = newId(),
    at: V3[] = [
      [x - 0.3, y + 0.07, z + 0.12],
      [x - 0.08, y + 0.09, z + 0.1],
      [x + 0.02, y + 0.3, z],
      [x - 0.07, y + 0.6, z - 0.02],
      [x + 0.05, y + 0.92, z],
      [x + 0.2, y + 1.02, z + 0.02],
    ];
  m.tube(at, [0.05, 0.055, 0.055, 0.05, 0.05, 0.045], { ramp: 'blue', tone: 1.3, id, sway: 0.5, pat: 'glow' }, { seg: 5 });
}
/** a case of books that stands in the middle of a room */
export function bookcase(m: Mesh, x: number, y: number, z: number) {
  const id = newId(),
    n = (k: number) => hash2(Math.floor(x), Math.floor(z * 3), k);
  m.box(x, y, z, 0.9, 0.98, 0.34, { ramp: 'timber', pat: 'timber', id }, { top: { ramp: 'wood', tone: 0.5, id } });
  for (let r = 0; r < 3; r++) {
    m.box(x, y + 0.08 + r * 0.29, z + 0.172, 0.8, 0.23, 0.01, { ramp: 'black', id });
    for (let q = 0; q < 10; q++)
      if (n(r * 10 + q) > 0.12)
        m.box(x - 0.36 + q * 0.08, y + 0.08 + r * 0.29, z + 0.18, 0.064, 0.15 + n(r * 10 + q + 40) * 0.06, 0.02, {
          ramp: (['crimson', 'teal', 'gold', 'slate', 'wood', 'violet'] as const)[Math.floor(n(r * 10 + q + 80) * 6)]!,
          tone: n(r * 10 + q + 120) * 0.6 - 0.2,
          id,
        });
  }
  // a few that nobody has put back
  if (n(200) > 0.4) m.box(x - 0.2, y + 0.98, z, 0.26, 0.07, 0.2, { ramp: 'crimson', tone: 0.2, id: id + 1 });
  if (n(201) > 0.4) m.box(x + 0.22, y + 0.98, z + 0.02, 0.2, 0.12, 0.18, { ramp: 'slate', tone: 0.4, id: id + 1 });
}
/** somebody who has sat down in the snow, in what they had on that morning; the snow has begun to stay on them */
export function sitting(m: Mesh, x: number, y: number, z: number, n: number) {
  const id = newId(),
    r = (i: number) => hash2(n, i, 57),
    coat: Paint = { ramp: (['olive', 'brick', 'teal', 'leather', 'slate', 'violet'] as const)[Math.floor(r(1) * 6)]!, tone: -0.1 + r(2) * 0.5, id },
    legs: Paint = { ramp: 'leather', tone: -0.6, id },
    skin: Paint = { ramp: (['skin', 'skintan', 'skindark'] as const)[Math.floor(r(3) * 3)]!, id },
    hair: Paint = { ramp: (['hairbrown', 'hairblack', 'hairblond', 'hairred', 'hairsilver'] as const)[Math.floor(r(4) * 5)]!, id };
  m.at(x + (r(5) - 0.5) * 0.08, y, z + (r(6) - 0.5) * 0.06, (r(7) - 0.5) * 0.5, 0.88, () => {
    m.lathe(
      0,
      0,
      -0.02,
      [
        [0.23, 0],
        [0.2, 0.12],
        [0.15, 0.3],
        [0.18, 0.44],
        [0.07, 0.52],
      ],
      coat,
      { seg: 9, sz: 0.74 },
    );
    for (const s of [-1, 1]) {
      m.tube(
        [
          [s * 0.09, 0.08, 0.04],
          [s * 0.16, 0.2, 0.24],
          [s * 0.13, 0.03, 0.36],
        ],
        [0.075, 0.066, 0.05],
        legs,
        { seg: 6 },
      );
      m.tube(
        [
          [s * 0.17, 0.42, -0.02],
          [s * 0.23, 0.27, 0.08],
          [s * 0.12, 0.22, 0.22],
        ],
        [0.055, 0.048, 0.036],
        coat,
        { seg: 6 },
      );
      m.ball(s * 0.15, 0.47, -0.03, 0.07, 0.03, 0.06, { ramp: 'snow', tone: 0.3, id: id + 1 }, 6, 4);
    }
    m.ball(0, 0.62, 0.03, 0.1, 0.11, 0.1, skin, 8, 6);
    m.ball(0, 0.66, -0.005, 0.115, 0.1, 0.105, hair, 8, 6);
    m.ball(0, 0.745, -0.01, 0.075, 0.035, 0.07, { ramp: 'snow', tone: 0.4, id: id + 1 }, 6, 4);
  });
}
/** a broad river boat of war, moored across the stream: a deck one can walk on, a painted side, lanterns at its corners and masts along its far edge */
export function hulk(m: Mesh, x0: number, y0: number, w: number, h: number, y: number, flag: boolean) {
  const id = newId(),
    dk = y + 0.44,
    x = x0 + w / 2,
    z0 = y0 * D + 0.04,
    z1 = (y0 + h) * D - 0.04,
    cz = (z0 + z1) / 2,
    d = z1 - z0;
  m.box(x, y - 0.2, cz, w - 0.16, 0.44, d - 0.06, { ramp: 'timber', pat: 'planks', tone: -0.8, id });
  m.box(x, y + 0.2, cz, w - 0.06, 0.1, d, { ramp: 'navy', id });
  m.box(x, y + 0.3, cz, w - 0.04, 0.06, d + 0.02, { ramp: flag ? 'gold' : 'white', tone: -0.4, id });
  m.box(x, y + 0.36, cz, w - 0.02, 0.07, d + 0.04, { ramp: 'crimson', id }, { top: { ramp: 'wood', pat: 'planks', tone: 0.4, id } });
  // a low edge that anybody can step over
  for (const s of [-1, 1]) m.box(x, dk - 0.01, cz + s * (d / 2 - 0.02), w - 0.02, 0.05, 0.06, { ramp: 'timber', tone: 0.3, id });
  for (const s of [-1, 1]) m.box(x + s * (w / 2 - 0.04), dk - 0.01, cz, 0.06, 0.05, d, { ramp: 'timber', tone: 0.3, id });
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    const px = x + i * (w / 2 - 0.08),
      pz = cz + j * (d / 2 - 0.06);
    m.box(px, dk, pz, 0.09, 0.3, 0.09, { ramp: 'timber', tone: 0.2, id });
    m.box(px, dk + 0.3, pz, 0.12, 0.11, 0.11, { ramp: 'glow', tone: 0.4, id: id + 1 });
  }
  // the masts stand behind the deck, so that they hide nobody; their sails are furled
  const masts = w > 6 ? [-0.25, 0.25] : [0];
  for (const k of masts) {
    const px = x + k * w,
      q = newId(),
      pz = z0 + 0.03,
      H = flag ? 2.3 : 1.9;
    m.tube(
      [
        [px, dk - 0.1, pz],
        [px, dk + H, pz],
      ],
      [0.06, 0.035],
      { ramp: 'timber', tone: 0.4, id: q },
      { seg: 6 },
    );
    m.tube(
      [
        [px - 0.7, dk + H * 0.74, pz],
        [px, dk + H * 0.76, pz + 0.02],
        [px + 0.7, dk + H * 0.74, pz],
      ],
      [0.05, 0.11, 0.05],
      { ramp: 'linen', tone: 0.2, id: q },
      { seg: 7 },
    );
    m.box(px + 0.2, dk + H - 0.16, pz, 0.4, 0.13, 0.02, { ramp: flag ? 'crimson' : 'slate', id: q });
  }
  // coils of rope, a barrel
  m.lathe(
    x0 + 0.28,
    dk,
    z0 + 0.2,
    [
      [0.14, 0],
      [0.15, 0.05],
      [0.06, 0.09],
    ],
    { ramp: 'linen', tone: -0.6, id: id + 2 },
    { seg: 9 },
  );
  m.lathe(
    x0 + w - 0.3,
    dk,
    z0 + 0.2,
    [
      [0.12, 0],
      [0.15, 0.13],
      [0.12, 0.27],
      [0.004, 0.27],
    ],
    { ramp: 'wood', tone: -0.2, id: id + 2 },
    { seg: 9 },
  );
}
