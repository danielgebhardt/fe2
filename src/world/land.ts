/**
 * The ground of a map: from letters on a grid to soft fields (how much road, water, sand is here), a surface with banks and ledges,
 * and the pictures of those fields that the ground shader reads.
 */
import * as THREE from 'three';
import { DZ } from '../gfx/stage.ts';
import { clamp, fbm2, noise2, smooth } from '../gfx/noise.ts';
import { Mesh, type V3 } from '../gfx/mesh.ts';

/** does a piece of work to its end that could also be done bit by bit */
export function finish<T>(work: Generator<void, T>): T {
  for (;;) {
    const r = work.next();
    if (r.done) return r.value;
  }
}

export const RES = 16; // samples of the fields on a tile
const CELL = 8; // corners of the surface on a tile

export type Grid = {
  w: number;
  h: number;
  at: (x: number, y: number) => string;
  level: (x: number, y: number) => number;
  /** the same, but what lies under a ship */ bed: (x: number, y: number) => string;
  tidal: boolean;
};
export const grid = (rows: string[], levels?: string[]): Grid => {
  const h = rows.length,
    w = rows[0]!.length;
  const c = (v: number, m: number) => clamp(v, 0, m - 1);
  /** beyond the map the edge goes on, but a range opens into wooded valleys here and there */
  const at = (x: number, y: number) => {
    const q = rows[c(y, h)]![c(x, w)]!;
    return q === '^' && (x < -1 || x > w) && noise2(x * 0.31, y * 0.27, 71) > 0.67 ? 'f' : q;
  };
  const u = under(rows);
  return {
    w,
    h,
    at,
    bed: (x, y) => u(at(x, y)),
    tidal: rows.some((r) => r.includes('z')),
    level: (x, y) => (levels ? Number(levels[c(y, h)]![c(x, w)]) || 0 : 0),
  };
};

/** a bank is no more than a rim where water runs under a roof */
const WATER = '~w=|';
const ROAD = ':';
const SAND = 'sz*/@'; // (ice lies as sand does, in the color its country gives it)
/** a ship lies in whatever is around it: on the sand while the water is out, in the water otherwise */
const under = (rows: string[]) => {
  const dry = rows.some((r) => r.includes('z'));
  const ice = rows.some((r) => r.includes('*'));
  return (c: string) => (c === 'P' ? (dry ? 'z' : '~') : 'EJI<'.includes(c) ? '~' : c === '}' && ice ? '*' : c);
};

/** a field that is 1 on tiles that count and falls off softly around them */
class Field {
  w: number;
  h: number;
  d: Float32Array;
  constructor(
    public g: Grid,
    on: (x: number, y: number) => number,
    radius: number,
    public pad = 2,
  ) {
    this.w = (g.w + pad * 2) * RES;
    this.h = (g.h + pad * 2) * RES;
    let a = new Float32Array(this.w * this.h),
      any = false;
    const row = new Float32Array(this.w);
    for (let y = 0; y < this.h; y++) {
      if (y % RES === 0)
        for (let x = 0, ty = y / RES - pad; x < this.w; x += RES) {
          const v = on(x / RES - pad, ty);
          if (v) any = true;
          row.fill(v, x, x + RES);
        }
      a.set(row, y * this.w);
    }
    this.d = a;
    if (!any) return; // nothing of the kind on this map
    // two box blurs in each direction are close to a round one
    const r = Math.max(1, Math.round(radius * RES));
    for (let k = 0; k < 2; k++) {
      a = blur(a, this.w, this.h, r, true);
      a = blur(a, this.w, this.h, r, false);
    }
    this.d = a;
  }
  at(x: number, y: number) {
    const u = clamp((x + this.pad) * RES - 0.5, 0, this.w - 1.001),
      v = clamp((y + this.pad) * RES - 0.5, 0, this.h - 1.001);
    const i = Math.floor(u),
      j = Math.floor(v),
      f = u - i,
      g = v - j,
      q = j * this.w + i,
      d = this.d;
    return (d[q]! * (1 - f) + d[q + 1]! * f) * (1 - g) + (d[q + this.w]! * (1 - f) + d[q + this.w + 1]! * f) * g;
  }
}
/** each place becomes the middle of its neighbors, `r` to both sides; beyond the edge the edge goes on */
function blur(a: Float32Array, w: number, h: number, r: number, across: boolean) {
  const o = new Float32Array(a.length),
    k = 2 * r + 1;
  if (across)
    for (let j = 0; j < h; j++) {
      const t = j * w,
        end = t + w - 1;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += a[t + clamp(i, 0, w - 1)]!;
      for (let i = 0; i < w; i++) {
        o[t + i] = sum / k;
        const p = t + i + r + 1,
          q = t + i - r;
        sum += a[p > end ? end : p]! - a[q < t ? t : q]!;
      }
    }
  else {
    // all columns at once, row after row: the way it lies in memory
    const sum = new Float64Array(w),
      last = (h - 1) * w;
    for (let j = -r; j <= r; j++) {
      const t = clamp(j, 0, h - 1) * w;
      for (let i = 0; i < w; i++) sum[i]! += a[t + i]!;
    }
    for (let j = 0; j < h; j++) {
      const t = j * w,
        p = Math.min(last, (j + r + 1) * w),
        q = Math.max(0, (j - r) * w);
      for (let i = 0; i < w; i++) {
        o[t + i] = sum[i]! / k;
        sum[i]! += a[p + i]! - a[q + i]!;
      }
    }
  }
  return o;
}

export class Land {
  water: Field;
  road: Field;
  sand: Field;
  shade: Field;
  hasWater: boolean;
  private lift: Field;
  private lifted: boolean;
  private hill: Field;
  private hilly = false;
  private flat: Field;
  private tidal = false;
  constructor(
    public g: Grid,
    public margin: [number, number] = [6, 6],
  ) {
    const pad = Math.max(...margin) + 1;
    const is = (s: string) => (x: number, y: number) => (s.includes(g.bed(x, y)) ? 1 : 0);
    this.water = new Field(g, is(WATER), 0.42, pad);
    this.road = new Field(
      g,
      (x, y) => {
        const c = g.at(x, y);
        if (ROAD.includes(c)) return 1;
        return 0;
      },
      0.34,
      pad,
    );
    this.sand = new Field(
      g,
      (x, y) =>
        SAND.includes(g.bed(x, y)) ||
        (WATER.includes(g.bed(x, y)) &&
          [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].some(([i, j]) => SAND.includes(g.bed(x + i!, y + j!))))
          ? 1
          : 0,
      0.4,
      pad,
    );
    this.shade = new Field(g, (x, y) => ('F'.includes(g.at(x, y)) ? 1 : 'f'.includes(g.at(x, y)) ? 0.62 : g.bed(x, y) === 'z' ? 0.5 : 0), 0.2, pad);
    this.flat = new Field(g, (x, y) => (g.bed(x, y) === 'z' ? 1 : 0), 0.4, pad);
    this.tidal = g.tidal;
    this.lift = new Field(g, (x, y) => g.level(x, y), 0.07, pad);
    this.hill = new Field(g, is('h'), 0.3, pad);
    this.lifted = false;
    this.hasWater = false;
    for (let y = 0; y < g.h; y++)
      for (let x = 0; x < g.w; x++) {
        if (g.level(x, y)) this.lifted = true;
        if (WATER.includes(g.bed(x, y))) this.hasWater = true;
        if (g.at(x, y) === 'h') this.hilly = true;
      }
  }
  /** how watery a place is, with the bank a little uneven */
  wet(x: number, y: number) {
    return this.water.at(...this.bend(x, y, 0.3)) + (fbm2(x * 2.6, y * 2.6, 5) - 0.5) * 0.12;
  }
  /** how much road, winding a little */
  path(x: number, y: number) {
    return this.road.at(...this.bend(x, y, 0.36));
  }
  beach(x: number, y: number) {
    return this.sand.at(...this.bend(x, y, 0.3));
  }
  /** nudges a place about, so that nothing follows the grid */
  private bend(x: number, y: number, k: number): [number, number] {
    return [
      x + (noise2(x * 0.85, y * 0.85, 61) - 0.5) * k + (noise2(x * 2.3, y * 2.3, 63) - 0.5) * k * 0.4,
      y + (noise2(x * 0.85, y * 0.85, 62) - 0.5) * k + (noise2(x * 2.3, y * 2.3, 64) - 0.5) * k * 0.4,
    ];
  }
  /** height of the surface in the world, at a place in tiles */
  height(x: number, y: number) {
    let h = 0;
    if (this.lifted) {
      const e = this.lift.at(x + (noise2(x * 2.1, y * 2.1, 8) - 0.5) * 0.3, y + (noise2(x * 2.1, y * 2.1, 9) - 0.5) * 0.25),
        f = Math.floor(e);
      h += (f + smooth(0.3, 0.7, e - f)) * LEVEL;
    }
    if (this.hilly) {
      const u = this.hill.at(x + (noise2(x * 1.6, y * 1.6, 71) - 0.5) * 0.4, y + (noise2(x * 1.6, y * 1.6, 72) - 0.5) * 0.4);
      h += smooth(0.12, 0.95, u) * (0.34 + noise2(x * 1.9, y * 1.9, 73) * 0.22);
    }
    // sands that the sea has left lie lower than the shore, in long ripples
    if (this.tidal) {
      const q = this.flat.at(x, y);
      if (q > 0.02) h -= smooth(0.2, 0.9, q) * (0.1 + 0.02 * Math.sin(y * 9 + noise2(x * 0.7, y * 0.7, 31) * 7));
    }
    const w = this.wet(x, y);
    if (w > 0.3) h -= smooth(0.4, 0.62, w) * 0.3 + smooth(0.6, 1, w) * 0.42;
    return h;
  }
  ground(m: Mesh) {
    finish(this.grounds(m));
  }
  /** the same, a row at a time */
  *grounds(m: Mesh): Generator<void> {
    const g = this.g,
      [M, L] = this.margin,
      nx = (g.w + 2 * M) * CELL,
      ny = (g.h + 2 * L) * CELL,
      base = m.count;
    const hs = new Float32Array((nx + 3) * (ny + 3));
    const H = (i: number, j: number) => hs[(j + 1) * (nx + 3) + i + 1]!;
    for (let j = -1; j <= ny + 1; j++) {
      for (let i = -1; i <= nx + 1; i++) hs[(j + 1) * (nx + 3) + i + 1] = this.height(i / CELL - M, j / CELL - L);
      yield;
    }
    for (let j = 0; j <= ny; j++) {
      yield;
      for (let i = 0; i <= nx; i++) {
        const x = i / CELL - M,
          y = j / CELL - L;
        const n: V3 = [(H(i - 1, j) - H(i + 1, j)) * CELL * 0.5, 1, ((H(i, j - 1) - H(i, j + 1)) * CELL * 0.5) / DZ];
        m.vert([x, H(i, j), y * DZ], n, [x, y], { ramp: 'grass', pat: 'ground', id: 0 });
      }
    }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = base + j * (nx + 1) + i,
          b = a + 1,
          c = a + nx + 1,
          d = c + 1;
        m.tri(a, c, d);
        m.tri(a, d, b);
      }
  }
  /** the fields as a picture for the shader: road, water, sand, shade */
  splat(extra?: (x: number, y: number) => number): THREE.DataTexture {
    return finish(this.splats(extra));
  }
  /** the same, a row at a time */
  *splats(extra?: (x: number, y: number) => number): Generator<void, THREE.DataTexture> {
    const w = this.g.w * RES,
      h = this.g.h * RES,
      data = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++) {
      yield;
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / RES,
          y = (j + 0.5) / RES,
          q = (j * w + i) * 4;
        // (path, wet and beach, with the nudge they share worked out once)
        const a = noise2(x * 0.85, y * 0.85, 61) - 0.5,
          b = noise2(x * 2.3, y * 2.3, 63) - 0.5,
          c = noise2(x * 0.85, y * 0.85, 62) - 0.5,
          d = noise2(x * 2.3, y * 2.3, 64) - 0.5,
          u = x + a * 0.3 + b * 0.3 * 0.4,
          v = y + c * 0.3 + d * 0.3 * 0.4;
        data[q] = clamp(this.road.at(x + a * 0.36 + b * 0.36 * 0.4, y + c * 0.36 + d * 0.36 * 0.4)) * 255;
        data[q + 1] = clamp(this.water.at(u, v) + (fbm2(x * 2.6, y * 2.6, 5) - 0.5) * 0.12) * 255;
        data[q + 2] = clamp(this.sand.at(u, v)) * 255;
        data[q + 3] = clamp(this.shade.at(x, y) + (extra?.(x, y) ?? 0)) * 255;
      }
    }
    return tex(data, w, h);
  }
  /** which way the water runs and how far the bank is */
  flow(run: (x: number, y: number) => [number, number]): THREE.DataTexture {
    const k = 4,
      w = this.g.w * k,
      h = this.g.h * k,
      data = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / k,
          y = (j + 0.5) / k,
          [u, v] = run(x, y);
        data.set([clamp(u * 0.5 + 0.5) * 255, clamp(v * 0.5 + 0.5) * 255, clamp(this.water.at(x, y)) * 255, 255], (j * w + i) * 4);
      }
    return tex(data, w, h);
  }
}
/** how much one step of the map's heights is */
export const LEVEL = 0.62;
const tex = (data: Uint8Array, w: number, h: number) => {
  const t = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, w, h, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
};
