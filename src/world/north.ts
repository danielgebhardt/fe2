/** Things of the coast and its ice: slabs that crack, pressed ridges, sledges with their load, nets on their racks, a net loft one can climb, fishing boats, a longhouse, a lighthouse, and dry stone walls between pastures. */
import { DZ as D, type Lamp } from '../gfx/stage.ts';
import type { Grid } from './land.ts';
import { newId, type Mesh, type Paint, type V3 } from '../gfx/mesh.ts';
import { hash2 } from '../gfx/noise.ts';
import { gable, snowed } from './houses.ts';

const pole = (m: Mesh, a: V3, b: V3, r: number, p: Paint, seg = 6) => m.tube([a, b], [r, r * 0.9], p, { seg });
type Up = (x: number, y: number) => number;

/** a crack from one place to another on the ice, in a few bends; dark with a bright lip */
function crack(m: Mesh, up: Up, a: [number, number], b: [number, number], wide: number, seed: number, id: number) {
  const n = 5,
    at = (i: number): [number, number] => {
      const t = i / n,
        k = i === 0 || i === n ? 0 : (hash2(seed, i, 3) - 0.5) * 0.3;
      return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * k, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * k];
    };
  for (let i = 0; i < n; i++) {
    const p = at(i),
      q = at(i + 1),
      w0 = wide * (i === 0 ? 0.5 : 1),
      w1 = wide * (i === n - 1 ? 0.5 : 1),
      dx = q[0] - p[0],
      dy = q[1] - p[1],
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l;
    for (const [k, pa] of [
      [1.9, { ramp: 'snow', tone: 0.9, id }],
      [1, { ramp: 'navy', tone: -1.2, id: id + 1 }],
    ] as [number, Paint][]) {
      const y = 0.012 + (k === 1 ? 0.008 : 0),
        c = (x: number, z: number): V3 => [x, up(x, z) + y, z * D];
      m.face(
        [
          c(p[0] + nx * w0 * k, p[1] + ny * w0 * k),
          c(q[0] + nx * w1 * k, q[1] + ny * w1 * k),
          c(q[0] - nx * w1 * k, q[1] - ny * w1 * k),
          c(p[0] - nx * w0 * k, p[1] - ny * w0 * k),
        ],
        pa,
        undefined,
        [0, 1, 0],
      );
    }
  }
}
/** Ice that is about to go: cracks from the middle to every side, one loose slab standing up a little */
export function cracked(m: Mesh, tx: number, ty: number, up: Up) {
  const id = newId(),
    k = hash2(tx, ty, 19),
    c: [number, number] = [tx + 0.4 + k * 0.2, ty + 0.42 + hash2(tx, ty, 23) * 0.16];
  for (const [i, p] of (
    [
      [tx + 0.02, ty + 0.2 + k * 0.3],
      [tx + 0.98, ty + 0.75 - k * 0.3],
      [tx + 0.3 + k * 0.4, ty + 0.02],
      [tx + 0.62 - k * 0.4, ty + 0.98],
    ] as [number, number][]
  ).entries())
    crack(m, up, c, p, 0.035, tx * 7 + ty * 13 + i, id);
  // the slab that tilts
  const x = c[0] + (k > 0.5 ? 0.24 : -0.24),
    y = up(x, c[1] - 0.22),
    z = (c[1] - 0.22) * D;
  m.face(
    [
      [x - 0.15, y + 0.015, z + 0.1],
      [x + 0.14, y + 0.02, z + 0.12],
      [x + 0.17, y + 0.12, z - 0.09],
      [x - 0.1, y + 0.1, z - 0.13],
    ],
    { ramp: 'snow', tone: 1, id: newId() },
  );
  m.face(
    [
      [x - 0.15, y - 0.02, z + 0.1],
      [x + 0.14, y - 0.02, z + 0.12],
      [x + 0.14, y + 0.02, z + 0.12],
      [x - 0.15, y + 0.015, z + 0.1],
    ],
    { ramp: 'ice', tone: -0.5, id },
  );
}
/** where the ice has been pressed together: blocks heaped on end across the tile */
export function ridge(m: Mesh, tx: number, ty: number, y: number) {
  for (let i = 0; i < 7; i++) {
    const a = hash2(tx * 9 + i, ty, 5),
      b = hash2(tx, ty * 9 + i, 6),
      id = newId(),
      back = i < 4,
      x = tx + (back ? 0.14 + i * 0.25 : 0.24 + (i - 4) * 0.28) + (a - 0.5) * 0.08,
      z = (ty + (back ? 0.16 : 0.44) + b * 0.12) * D,
      h = back ? 0.22 + a * 0.2 : 0.1 + a * 0.1,
      w = 0.24 + b * 0.08;
    m.at(x, y - 0.04, z, (a - 0.5) * 1.6, 1, () =>
      m.box(0, 0, 0, w, h, 0.15, { ramp: 'ice', tone: -0.2 + b * 0.8, id }, { taper: 0.72, top: { ramp: 'snow', tone: 1, id } }),
    );
  }
}
/** a freight sledge with boxes and furs under a lashed cloth: one can crouch behind it */
export function sledge(m: Mesh, tx: number, ty: number, y: number) {
  const k = hash2(tx, ty, 13),
    s = k > 0.5 ? 1 : -1,
    id = newId(),
    x = tx + 0.5,
    z = (ty + 0.3) * D,
    wd: Paint = { ramp: 'wood', tone: 0.2, id };
  for (const q of [-0.15, 0.15]) {
    m.tube(
      [
        [x - s * 0.44, y + 0.03, z + q],
        [x + s * 0.34, y + 0.03, z + q],
        [x + s * 0.46, y + 0.1, z + q],
        [x + s * 0.48, y + 0.22, z + q],
      ],
      [0.028, 0.028, 0.026, 0.022],
      wd,
      { seg: 5 },
    );
    for (const p of [-0.28, 0.02, 0.28]) m.box(x + p, y + 0.03, z + q, 0.04, 0.12, 0.04, { ramp: 'timber', id });
  }
  m.box(x - s * 0.02, y + 0.14, z, 0.84, 0.04, 0.4, { ramp: 'timber', pat: 'planks', id });
  const a = newId();
  m.box(x - s * 0.22, y + 0.18, z, 0.34, 0.26, 0.32, { ramp: 'wood', pat: 'planks', tone: 0.1, id: a }, { top: { ramp: 'wood', tone: 0.8, id: a } });
  m.box(x - s * 0.22, y + 0.27, z + 0.005, 0.35, 0.035, 0.33, { ramp: 'iron', tone: 0.2, id: a }, { noTop: true });
  const c = (['cloth', 'leather', 'navy'] as const)[Math.floor(k * 2.99)]!,
    b = newId();
  m.ball(x + s * 0.17, y + 0.28, z, 0.24, 0.16, 0.18, { ramp: c, tone: 0.1, id: b }, 10, 6);
  for (const p of [-0.08, 0.08]) m.box(x + s * 0.17 + p, y + 0.18, z, 0.025, 0.27, 0.37, { ramp: 'linen', tone: -0.6, id: b });
}
/** nets hung up to dry on low racks, and floats lying about: slow to get through, and nothing to hide behind */
export function nets(m: Mesh, tx: number, ty: number, y: number) {
  const id = newId(),
    x = tx + 0.5;
  for (const [i, dz] of [0.16, 0.62].entries()) {
    const z = (ty + dz) * D,
      h = 0.4 - i * 0.06;
    for (const s of [-0.42, 0.42]) pole(m, [x + s, y - 0.05, z], [x + s * 0.96, y + h + 0.05, z], 0.026, { ramp: 'timber', tone: 0.4, id });
    pole(m, [x - 0.46, y + h, z], [x + 0.46, y + h, z], 0.018, { ramp: 'timber', tone: 0.6, id });
    // the net: threads that sag, so that the ground shows through
    const n = newId(),
      p: Paint = { ramp: i ? 'teal' : 'linen', tone: i ? 0.2 : -0.6, id: n };
    for (let q = 0; q <= 8; q++) {
      const a = -0.4 + q * 0.1,
        l = h * (0.72 + hash2(tx * 5 + q, ty + i, 8) * 0.2);
      m.box(x + a, y + h - l, z + 0.012, 0.014, l, 0.012, p);
    }
    for (let q = 1; q < 4; q++) m.box(x, y + h - q * 0.09, z + 0.014, 0.82, 0.014, 0.012, p);
    for (let q = 0; q < 3; q++)
      m.ball(x - 0.3 + q * 0.29, y + 0.03, z + 0.1 + (q % 2) * 0.04, 0.045, 0.035, 0.04, { ramp: q % 2 ? 'orange' : 'wood', tone: 0.4, id: newId() }, 7, 4);
  }
}
/** how high the roof of a net loft lies, on which one can stand */
export const LOFT = 0.62;
/** A low loft with a flat roof of boards, where nets are mended. `w`, `h` in tiles, from its corner on. A ladder leans on the front. */
export function loft(m: Mesh, tx: number, ty: number, w: number, h: number, y: number) {
  const id = newId(),
    x = tx + w / 2,
    z = (ty + h / 2) * D,
    W = w - 0.06,
    Z = h * D - 0.08,
    zf = z + Z / 2;
  m.box(x, y - 0.1, z, W, LOFT + 0.06, Z, { ramp: 'wood', pat: 'planks', tone: -0.3, id }, { noTop: true });
  m.box(x, y - 0.1, z, W + 0.05, 0.18, Z + 0.05, { ramp: 'stone', pat: 'masonry', id });
  m.box(x, y + LOFT - 0.05, z, W + 0.14, 0.05, Z + 0.12, { ramp: 'timber', tone: 0.1, id }, { top: { ramp: 'wood', pat: 'planks', tone: 0.4, id: id + 1 } });
  // between two tiles a batten lies on the boards, so that one sees where a tile ends
  for (let i = 1; i < w; i++) m.box(tx + i, y + LOFT, z, 0.045, 0.02, Z, { ramp: 'timber', tone: 0.3, id: id + 1 });
  for (let i = 1; i < h; i++) m.box(x, y + LOFT, (ty + i) * D, W, 0.02, 0.045, { ramp: 'timber', tone: 0.3, id: id + 1 });
  // the front: a wide door, a window with light in it, posts
  for (let i = 0; i <= w; i++) m.box(tx + 0.03 + (i * (w - 0.06)) / w, y - 0.06, zf, 0.07, LOFT + 0.04, 0.05, { ramp: 'timber', tone: 0.2, id });
  m.box(tx + 0.5, y - 0.02, zf + 0.004, 0.5, 0.46, 0.03, { ramp: 'timber', pat: 'planks', tone: -0.6, id: newId() });
  for (let i = 1; i < w - 1; i++) m.box(tx + i + 0.5, y + 0.2, zf + 0.006, 0.26, 0.2, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.6, id: newId() });
  // the ladder, on the last tile
  const lx = tx + w - 0.5,
    l = newId();
  for (const s of [-0.11, 0.11]) pole(m, [lx + s, y - 0.02, zf + 0.26], [lx + s, y + LOFT + 0.16, zf + 0.02], 0.022, { ramp: 'wood', tone: 0.9, id: l });
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    m.box(lx, y + t * (LOFT + 0.12), zf + 0.26 - t * 0.22, 0.24, 0.024, 0.024, { ramp: 'wood', tone: 0.7, id: l });
  }
  // a rail with a net over it along the back
  const r = newId(),
    zb = z - Z / 2;
  for (let i = 0; i <= w; i++)
    pole(m, [tx + 0.05 + (i * (w - 0.1)) / w, y + LOFT, zb], [tx + 0.05 + (i * (w - 0.1)) / w, y + LOFT + 0.32, zb], 0.025, {
      ramp: 'timber',
      tone: 0.5,
      id: r,
    });
  pole(m, [tx, y + LOFT + 0.3, zb], [tx + w, y + LOFT + 0.3, zb], 0.02, { ramp: 'timber', tone: 0.7, id: r });
  for (let q = 0; q < w * 8; q++) m.box(tx + 0.08 + q * 0.122, y + LOFT + 0.02, zb + 0.015, 0.014, 0.28, 0.012, { ramp: 'linen', tone: -0.7, id: r });
  for (let q = 1; q < 4; q++) m.box(x, y + LOFT + 0.3 - q * 0.075, zb + 0.017, W, 0.013, 0.012, { ramp: 'linen', tone: -0.7, id: r });
}
/** a small open fishing boat, moored: one can walk over it. `along` = its bow points south */
export function boat(m: Mesh, tx: number, ty: number, along: boolean) {
  const id = newId(),
    k = hash2(tx, ty, 27),
    side = (['navy', 'crimson', 'green', 'teal'] as const)[Math.floor(k * 3.99)]!;
  m.at(tx + 0.5, 0, (ty + 0.5) * D, along ? 0 : Math.PI / 2, 1, () => {
    const hl = along ? D / 2 + 0.1 : 0.58,
      hw = along ? 0.4 : D * 0.42,
      ring = (h: number, q: number, lift: number): V3[] => [
        [-hw * q, h, -hl * 0.5],
        [-hw * q * 0.72, h + lift * 0.6, -hl * 0.94],
        [hw * q * 0.72, h + lift * 0.6, -hl * 0.94],
        [hw * q, h, -hl * 0.5],
        [hw * q, h, hl * 0.4],
        [hw * q * 0.5, h + lift, hl * 0.86],
        [0, h + lift * 1.5, hl * 1.04],
        [-hw * q * 0.5, h + lift, hl * 0.86],
        [-hw * q, h, hl * 0.4],
      ];
    const bands: [V3[], V3[], Paint][] = [
      [ring(-0.42, 0.7, 0.06), ring(-0.06, 0.96, 0.06), { ramp: 'timber', pat: 'planks', tone: -0.4, id }],
      [ring(-0.06, 0.96, 0.06), ring(0.04, 1.02, 0.07), { ramp: side, tone: 0.5, id }],
      [ring(0.04, 1.02, 0.07), ring(0.08, 1.02, 0.08), { ramp: 'wood', tone: 0.9, id }],
    ];
    for (const [a, b, p] of bands)
      for (let i = 0; i < 9; i++) {
        const j = (i + 1) % 9;
        m.face([a[j]!, a[i]!, b[i]!, b[j]!], p, undefined, [(a[i]![0] + a[j]![0]) / 2, 0.05, (a[i]![2] + a[j]![2]) / 2]);
      }
    m.face([...ring(0.0, 0.93, 0.01)].reverse(), { ramp: 'wood', pat: 'planks', tone: 0.3, id: id + 1 }, undefined, [0, 1, 0]);
    for (const z of [-hl * 0.45, hl * 0.3]) m.box(0, 0.03, z, hw * 1.8, 0.035, 0.1, { ramp: 'timber', tone: 0.6, id });
    m.ball(hw * 0.45, 0.06, -hl * 0.68, 0.11, 0.06, 0.09, { ramp: 'linen', tone: -0.5, id: newId() }, 8, 4);
  });
}
/** A dry stone wall between two pastures: a horse jumps it, nobody climbs it with a shield. Tiles that touch are one wall. */
export function fold(m: Mesh, g: Grid, tx: number, ty: number, y: number, snow = false) {
  const id = 234,
    x = tx + 0.5,
    z = (ty + 0.5) * D,
    is = (i: number, j: number) => '{GO'.includes(g.at(tx + i, ty + j)) && tx + i >= 0 && tx + i < g.w && ty + j < g.h,
    put = (px: number, pz: number, w: number, d: number, n: number) => {
      const k = hash2(tx * 5 + n, ty, 3);
      m.box(px, y - 0.05, pz, w, 0.26 + k * 0.03, d, { ramp: 'rockwarm', pat: 'masonry', tone: -0.1, id }, { taper: 0.94 });
      const a = w > d;
      for (let i = 0; i < 4; i++) {
        const t = (i + 0.5) / 4 - 0.5,
          q = hash2(tx * 11 + i + n, ty * 7, 4);
        m.box(px + (a ? t * w : 0), y + 0.2 + k * 0.03, pz + (a ? 0 : t * d), a ? w / 4 - 0.02 : d * 0 + 0.17, 0.06 + q * 0.04, a ? 0.18 : d / 4 - 0.02, {
          ramp: snow ? 'snow' : 'rockwarm',
          tone: 0.5 + q * 0.5,
          id,
        });
      }
    };
  const w = is(-1, 0),
    e = is(1, 0),
    n = is(0, -1),
    s = is(0, 1);
  if (w || e || !(n || s)) {
    const a = w ? tx : tx + 0.08,
      b = e ? tx + 1 : tx + 0.92;
    put((a + b) / 2, z, b - a, 0.2, 0);
  }
  if (n) put(x, z - D / 4, 0.2, D / 2, 1);
  if (s) put(x, z + D / 4, 0.2, D / 2, 2);
}
/** A longhouse with a turf roof over the whole field of tiles; its door is in the middle of the front, and there is light in those windows that are on `lit`. */
export function longhouse(
  m: Mesh,
  tx: number,
  ty: number,
  w: number,
  h: number,
  y: number,
  lit: (x: number, y: number) => boolean,
  smoke: [number, number, number][],
  lamps: Lamp[],
  snow = false,
) {
  const id = newId(),
    x = tx + w / 2,
    z = (ty + h / 2) * D,
    W = w - 0.3,
    Z = h * D - 0.34,
    zf = z + Z / 2,
    H = 0.84,
    rise = 0.62 + h * 0.1;
  m.box(x, y - 0.1, z, W + 0.1, 0.2, Z + 0.1, { ramp: 'stone', pat: 'masonry', id });
  m.box(x, y, z, W, H, Z, { ramp: 'timber', pat: 'planks', tone: 0.2, id });
  // both ends
  for (const s of [-1, 1])
    m.face(
      [
        [x + (s * W) / 2, y + H, z + Z / 2],
        [x + (s * W) / 2, y + H, z - Z / 2],
        [x + (s * W) / 2, y + H + rise, z],
      ],
      { ramp: 'timber', pat: 'planks', tone: -0.2, id },
      undefined,
      [s, 0, 0],
    );
  gable(m, x, y + H, z, W, Z, rise, 'thatch', id + 1, { over: 0.16, thick: 0.09, pat: 'thatch' });
  // snow that has slid off here and stayed there, thick at the ridge and ragged toward the eaves
  if (snow)
    for (const q of [-1, 1]) {
      const n = Math.max(4, Math.round(w * 2.4)),
        at = (i: number) => x - W / 2 + (i / n) * W,
        low = (i: number) => 0.36 + hash2(i, q + 5, tx + 3) * 0.5,
        p = (i: number, t: number): V3 => [at(i), y + H + rise * (1 - t) + 0.13, z + q * (Z / 2) * t];
      for (let i = 0; i < n; i++) {
        const a = low(i),
          b = low(i + 1),
          l: V3[] = [p(i, 0), p(i + 1, 0), p(i + 1, b), [(at(i) + at(i + 1)) / 2, ...(p(i, Math.max(a, b) + 0.06).slice(1) as [number, number])], p(i, a)];
        m.face(q > 0 ? l : l.reverse(), { ramp: 'snow', tone: 0.9 + hash2(i, 7, q) * 0.5, id: id + 3 }, undefined, [0, 0.8, q * 0.5]);
      }
    }
  // carved beams that cross over both ends of the roof
  for (const s of [-1, 1])
    for (const q of [-1, 1])
      pole(m, [x + s * (W / 2 + 0.17), y + H + rise * 0.72, z + q * Z * 0.17], [x + s * (W / 2 + 0.17), y + H + rise + 0.3, z - q * 0.13], 0.035, {
        ramp: 'wood',
        tone: 0.8,
        id,
      });
  // posts, windows and the door
  for (let i = 0; i <= w; i++) m.box(x - W / 2 + (i * W) / w, y - 0.04, zf, 0.09, H + 0.02, 0.06, { ramp: 'timber', tone: 0.5, id });
  const mid = Math.floor(w / 2);
  for (let i = 0; i < w; i++) {
    const wx = tx + i + 0.5;
    if (i === mid) {
      const q = newId();
      m.box(wx, y - 0.02, zf + 0.01, 0.52, 0.72, 0.05, { ramp: 'wood', tone: 0.6, id: q });
      m.box(wx, y - 0.01, zf + 0.03, 0.4, 0.65, 0.03, { ramp: 'timber', pat: 'planks', tone: -0.4, id: q });
      continue;
    }
    const on = lit(tx + i, ty + h - 1);
    m.box(wx, y + 0.24, zf + 0.004, 0.36, 0.36, 0.05, { ramp: 'wood', tone: 0.5, id });
    m.box(wx, y + 0.28, zf + 0.012, 0.28, 0.28, 0.05, on ? { ramp: 'glow', pat: 'glow', tone: 0.6, id } : { ramp: 'black', tone: -0.6, id });
    if (on) lamps.push({ x: wx, y: y + 0.3, z: zf + 0.5, r: 2.2, color: '#ffb060', flicker: 0.04 });
  }
  smoke.push([x + W * 0.2, y + H + rise + 0.12, z]);
}
/** a white lighthouse on its rock with a lamp that burns by day as well, and the keeper's house leaning on it; it takes two tiles across */
export function lighthouse(m: Mesh, tx: number, ty: number, y: number, lamps: Lamp[], snow = false) {
  const id = newId(),
    x = tx + 0.72,
    z = (ty + 0.4) * D;
  for (let i = 0; i < 6; i++)
    m.ball(tx + 0.2 + i * 0.32, y - 0.02, z + 0.2 + (i % 2) * 0.12, 0.24, 0.12, 0.2, { ramp: 'rock', pat: 'rock', tone: -0.1, id: newId() }, 7, 4);
  m.lathe(
    x,
    y - 0.05,
    z,
    [
      [0.5, 0],
      [0.44, 0.3],
      [0.32, 1.7],
      [0.3, 2.0],
    ],
    { ramp: 'plaster', tone: 0.3, id },
    { seg: 14 },
  );
  for (const [h, r] of [
    [0.55, 0.435],
    [1.2, 0.375],
  ] as const)
    m.lathe(
      x,
      y + h,
      z,
      [
        [r, 0],
        [r - 0.035, 0.26],
      ],
      { ramp: 'crimson', tone: 0.3, id },
      { seg: 14 },
    );
  const t = newId();
  m.lathe(
    x,
    y + 1.95,
    z,
    [
      [0.42, 0],
      [0.42, 0.07],
      [0.2, 0.08],
    ],
    { ramp: 'iron', tone: 0.2, id: t },
    { seg: 14 },
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283;
    pole(
      m,
      [x + Math.cos(a) * 0.4, y + 2.02, z + Math.sin(a) * 0.4],
      [x + Math.cos(a) * 0.4, y + 2.2, z + Math.sin(a) * 0.4],
      0.014,
      { ramp: 'iron', id: t },
      4,
    );
  }
  m.lathe(
    x,
    y + 2.03,
    z,
    [
      [0.2, 0],
      [0.2, 0.34],
    ],
    { ramp: 'glow', pat: 'glow', tone: 1, id: t },
    { seg: 10 },
  );
  m.lathe(
    x,
    y + 2.37,
    z,
    [
      [0.3, 0],
      [0.06, 0.24],
      [0.02, 0.34],
    ],
    { ramp: snow ? 'snow' : 'slate', tone: 0.3, id: t },
    { seg: 12 },
  );
  lamps.push({ x, y: y + 2.2, z: z + 0.4, r: 5, color: '#ffd070', flicker: 0.02 });
  // the house beside it
  const hx = tx + 1.45,
    hid = newId();
  m.box(hx, y - 0.05, z + 0.02, 0.9, 0.5, 0.56, { ramp: 'plaster', tone: -0.1, id: hid });
  gable(m, hx, y + 0.45, z + 0.02, 0.9, 0.56, 0.34, 'slate', hid + 1, { over: 0.06 });
  if (snow) snowed(m, hx, y + 0.45, z + 0.02, 0.9, 0.56, 0.34, hid + 1);
  m.box(hx - 0.1, y - 0.02, z + 0.31, 0.2, 0.34, 0.03, { ramp: 'navy', pat: 'planks', tone: 0.3, id: hid });
  m.box(hx + 0.22, y + 0.15, z + 0.31, 0.18, 0.17, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.4, id: hid });
}
/** A room of a wooden house, seen from the side: walls of planks, beams, a hearth with a fire, shelves, a window. `laid` = a long bare table with bowls on it in front. */
export function cabin(m: Mesh, z: number, lamps: Lamp[], laid: boolean, seed: number) {
  const id = newId(),
    X0 = -5,
    X1 = 24,
    cx = (X0 + X1) / 2,
    W = X1 - X0;
  m.box(cx, -0.1, z - 0.3, W, 7, 0.6, { ramp: 'wood', pat: 'planks', tone: -0.1, id });
  m.box(cx, 0, z + 0.05, W, 0.2, 0.12, { ramp: 'stone', pat: 'masonry', id });
  m.box(cx, 2.96, z + 0.1, W, 0.22, 0.2, { ramp: 'timber', pat: 'timber', tone: 0.4, id: newId() });
  for (let x = X0 + 0.6; x < X1; x += 2.4) {
    const p = newId();
    m.box(x, 0, z + 0.1, 0.26, 3, 0.2, { ramp: 'timber', pat: 'timber', tone: 0.5, id: p });
    m.box(x, 3.18, z + 1.6, 0.26, 0.26, 3.4, { ramp: 'timber', pat: 'timber', tone: 0, id: p });
  }
  m.box(cx, 3.5, z + 1.6, W, 0.14, 3.6, { ramp: 'timber', pat: 'planks', tone: -1.4, id });
  // the hearth, of field stones, with a hood and a kettle on its chain
  const h = newId(),
    hx = 11.35;
  m.box(hx, 0, z + 0.3, 1.9, 0.34, 0.8, { ramp: 'rockwarm', pat: 'masonry', id: h });
  for (const s of [-0.8, 0.8]) m.box(hx + s, 0.34, z + 0.26, 0.34, 1.05, 0.6, { ramp: 'rockwarm', pat: 'masonry', tone: 0.1, id: h });
  m.box(hx, 1.36, z + 0.28, 2.05, 0.2, 0.7, { ramp: 'timber', tone: 0.6, id: newId() });
  m.box(hx, 1.56, z + 0.16, 1.7, 1.6, 0.5, { ramp: 'rockwarm', pat: 'masonry', tone: 0.2, id: h }, { taper: 0.6 });
  m.box(hx, 0.34, z + 0.02, 1.3, 1.02, 0.1, { ramp: 'black', id: newId() });
  const f = newId();
  for (const [dx, a, l] of [
    [-0.2, 0.42, 0.34],
    [0.05, 0.62, 0.3],
    [0.26, 0.38, 0.3],
  ] as const)
    m.lathe(
      hx + dx,
      0.36,
      z + 0.3,
      [
        [l * 0.4, 0],
        [l * 0.5, a * 0.3],
        [l * 0.2, a * 0.75],
        [0.01, a],
      ],
      { ramp: 'fire', pat: 'glow', tone: 0, id: f, sway: 0.2 },
      { seg: 7 },
    );
  for (const s of [-1, 1]) m.box(hx + s * 0.1, 0.33, z + 0.42, 0.8, 0.12, 0.12, { ramp: 'bark', tone: -0.3, id: f });
  lamps.push({ x: hx, y: 0.7, z: z + 0.9, r: 4.4, color: '#ff9a4a', flicker: 0.12 });
  m.box(hx, 0.98, z + 0.3, 0.02, 0.4, 0.02, { ramp: 'iron', id });
  m.ball(hx, 0.92, z + 0.3, 0.2, 0.15, 0.16, { ramp: 'black', tone: 0.6, id: newId() }, 9, 6);
  // shelves with jugs and bowls
  for (const [x, y] of [
    [7.1, 1.5],
    [7.1, 2.1],
    [14.6, 1.7],
  ] as const) {
    m.box(x, y, z + 0.16, 1.7, 0.06, 0.3, { ramp: 'timber', tone: 0.9, id: newId() });
    for (let i = 0; i < 5; i++) {
      const k = hash2(i + seed, Math.floor(x * 10 + y * 10), 3),
        w = 0.08 + k * 0.05;
      m.lathe(
        x - 0.68 + i * 0.34,
        y + 0.06,
        z + 0.18,
        k > 0.5
          ? [
              [w * 0.7, 0],
              [w, 0.1],
              [w * 0.5, 0.2],
              [w * 0.6, 0.26],
            ]
          : [
              [w * 0.6, 0],
              [w * 1.3, 0.12],
            ],
        { ramp: (['brick', 'linen', 'teal', 'bronze'] as const)[Math.floor(hash2(i, seed, 5) * 3.99)]!, tone: 0.3, id: newId() },
        { seg: 9 },
      );
    }
  }
  // a window, with a lamp on its sill
  const w = newId();
  m.box(9.1, 1.36, z + 0.03, 1.02, 1.02, 0.08, { ramp: 'timber', tone: 0.8, id: w });
  m.box(9.1, 1.44, z + 0.05, 0.84, 0.86, 0.08, { ramp: 'roofblue', tone: 0.2, id: w });
  m.box(9.1, 1.44, z + 0.08, 0.05, 0.86, 0.06, { ramp: 'timber', tone: 0.8, id: w });
  m.box(9.1, 1.84, z + 0.08, 0.84, 0.05, 0.06, { ramp: 'timber', tone: 0.8, id: w });
  m.box(9.1, 1.32, z + 0.16, 1.1, 0.06, 0.26, { ramp: 'timber', tone: 1, id: w });
  // hams, herbs and nets under the beams
  for (let i = 0; i < 9; i++) {
    const x = 5.4 + i * 1.08;
    m.box(x, 2.5, z + 0.5, 0.015, 0.68, 0.015, { ramp: 'linen', id });
    m.ball(x, 2.44, z + 0.5, 0.1, 0.17, 0.09, { ramp: i % 3 ? 'olive' : 'brick', tone: 0.2, id: newId() }, 7, 5);
  }
  if (!laid) return;
  const t = newId(),
    tz = z + 1.75;
  m.box(9.5, 0.8, tz, 9.6, 0.09, 0.8, { ramp: 'wood', pat: 'planks', tone: 0.6, id: t });
  for (const x of [5.3, 7.9, 11.1, 13.7]) m.box(x, 0, tz, 0.16, 0.8, 0.6, { ramp: 'timber', tone: 0.3, id: t });
  for (let i = 0; i < 6; i++) {
    const x = 6 + i * 1.4,
      b = newId();
    m.lathe(
      x,
      0.89,
      tz + 0.1,
      [
        [0.08, 0],
        [0.2, 0.1],
        [0.22, 0.17],
      ],
      { ramp: i % 2 ? 'linen' : 'brick', tone: 0.4, id: b },
      { seg: 11 },
    );
    m.ball(x, 1.03, tz + 0.1, 0.18, 0.03, 0.15, { ramp: 'gold', tone: -0.3, id: b }, 9, 4);
  }
  m.ball(9.7, 1.02, tz - 0.12, 0.34, 0.16, 0.17, { ramp: 'thatch', tone: -0.2, id: newId() }, 9, 6);
  m.box(11.9, 0.89, tz - 0.1, 0.08, 0.22, 0.08, { ramp: 'white', id: newId() });
  m.ball(11.9, 1.17, tz - 0.1, 0.045, 0.085, 0.045, { ramp: 'glow', pat: 'glow', tone: 1, id: newId() }, 6, 5);
  lamps.push({ x: 11.9, y: 1.2, z: tz + 0.1, r: 2.6, color: '#ffc070', flicker: 0.08 });
}
/** the heap in front of a house of Vardal: a stone for every promise that hasn't been kept yet */
export function cairn(m: Mesh, x: number, y: number, z: number, k = 1) {
  for (let i = 0; i < 16; i++) {
    const t = i / 16,
      a = i * 2.4,
      r = 0.42 * (1 - t) * k;
    m.ball(
      x + Math.cos(a) * r,
      y + (0.08 + t * 0.62) * k,
      z + Math.sin(a) * r * 0.6,
      0.17 * k,
      0.11 * k,
      0.14 * k,
      { ramp: i % 3 ? 'rock' : 'rockwarm', pat: 'rock', tone: 0.2, id: newId() },
      7,
      5,
    );
  }
}
