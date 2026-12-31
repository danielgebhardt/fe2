/** The map as it is seen: the ground, everybody on it, lit tiles, the way somebody will walk, and the camera. Knows no rules. */
import * as THREE from 'three';
import { DZ, type Stage } from '../gfx/stage.ts';
import { Mesh, PAT } from '../gfx/mesh.ts';
import { Prop } from '../figure/prop.ts';
import { bush } from '../world/plants.ts';
import { row, type Ramp } from '../gfx/palette.ts';
import { deckAt, Field, type Groundwork, type MapPicture } from '../world/field.ts';
import { rng } from '../gfx/noise.ts';
import { Figure } from '../figure/figure.ts';
import { march, styleOf, wait } from '../figure/motion.ts';
import { lookOf, toolOf } from '../story/looks.ts';
import type { Battle, Unit } from '../rules/types.ts';
import type { Drift } from '../rules/feats.ts';
import { LOFT } from '../world/north.ts';
import { SLAB, BARGE, barge } from '../world/works.ts';
import type { Def } from '../story/battles.ts';
import { isWeapon, item, canUse, spots } from '../rules/battle.ts';
import { MOODS } from './moods.ts';
import { sfx } from '../audio/sfx.ts';

/** where the picture is free again below the goal of a battle */
export const below = (box: HTMLElement) =>
  Math.max(innerWidth > innerHeight * 1.05 ? 44 : 54, (box.querySelector('.goal')?.getBoundingClientRect().bottom ?? 0) + 6);
export type Tint = 'move' | 'hit' | 'help' | 'danger' | 'place' | 'goal';
const TINTS: Record<Tint, [number, number, number]> = {
  move: [70, 140, 255],
  hit: [245, 74, 70],
  help: [84, 214, 130],
  danger: [226, 52, 150],
  place: [120, 200, 255],
  goal: [255, 205, 90],
};
const SIDE: Record<string, Ramp> = { player: 'blue', enemy: 'red', ally: 'green' };
export const HEIGHT = 1.34;
const FEET = 0.7;

export class Piece {
  fig: Figure;
  ring: Flat;
  style = 'none';
  x: number;
  y: number;
  yaw = 0;
  way: [number, number][] = [];
  speed = 5.4;
  t = Math.random() * 3;
  walked = 0;
  keen = false;
  hidden = false;
  fade = 0;
  nudge = new THREE.Vector3();
  hurt = 0;
  tool = '';
  private done: (() => void) | null = null;
  flies: boolean;
  rides: boolean;
  private face: number;
  /** what they were when this was made: after a promotion they look different */
  readonly cls: string;
  constructor(
    public view: MapView,
    public u: Unit,
  ) {
    this.cls = u.cls;
    const look = lookOf(u, { tourney: view.def.friendly }),
      kind = look.mount?.kind;
    this.x = u.x;
    this.y = u.y;
    this.flies = kind === 'gryphon' || kind === 'wyvern';
    this.rides = !!kind;
    this.fig = new Figure(view.stage, look, true, kind ? HEIGHT * 0.97 : HEIGHT);
    this.fig.tip = 0.42;
    this.face = kind ? (u.side === 'enemy' ? -0.95 : 0.95) : u.side === 'enemy' ? -0.18 : 0.18;
    this.yaw = this.face;
    this.ring = new Flat(view.stage, 0);
    this.ring.ring(SIDE[u.side]!, u.boss ? 0.47 : kind ? 0.45 : 0.36, u.boss);
    this.arm();
  }
  /** takes the first weapon it can use into its hand */
  arm() {
    const c =
        this.u.items.find((q) => isWeapon(item(q)) && canUse(this.u, item(q))) ?? this.u.items.find((q) => item(q).kind === 'staff' && canUse(this.u, item(q))),
      k = c?.id ?? '-';
    if (k === this.tool) return;
    this.tool = k;
    const [t, l] = toolOf(c?.id, this.u.cls);
    this.fig.hold(t, l);
    this.style = styleOf(t, !!this.fig.look.shield);
  }
  walk(way: [number, number][]): Promise<void> {
    this.way = way.slice(1);
    this.walked = 0;
    if (!this.way.length) return Promise.resolve();
    return new Promise((r) => (this.done = r));
  }
  get moving() {
    return this.way.length > 0;
  }
  turnTo(x: number, y: number) {
    const dx = x - this.x,
      dy = y - this.y;
    if (dx || dy) this.yaw = Math.abs(dx) >= Math.abs(dy) * 0.9 ? Math.sign(dx) * 1.25 : dy > 0 ? 0 : Math.PI * 0.93;
  }
  rest() {
    this.yaw = this.face;
  }
  place(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.way = [];
  }
  step(dt: number) {
    this.t += dt;
    const f = this.fig,
      land = this.view.field.land;
    if (this.way.length) {
      let left = dt * (this.rides ? 8.2 : this.speed) * this.view.haste;
      while (left > 0 && this.way.length) {
        const [tx, ty] = this.way[0]!,
          dx = tx - this.x,
          dy = ty - this.y,
          d = Math.hypot(dx, dy),
          was = this.walked;
        this.yaw = turn(this.yaw, Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) * 1.3 : dy > 0 ? 0 : Math.PI * 0.97, dt * 16);
        const go = Math.min(d, left);
        if (d > 1e-6) {
          this.x += (dx / d) * go;
          this.y += (dy / d) * go;
        }
        this.walked += go;
        left -= go;
        const n = this.rides ? 1 : 0.5;
        if (!this.flies && Math.floor(this.walked / n) !== Math.floor(was / n)) sfx(this.rides ? 'hoof' : 'step');
        if (d <= go + 1e-6) {
          this.x = tx;
          this.y = ty;
          this.way.shift();
        }
      }
      if (!this.way.length) {
        const r = this.done;
        this.done = null;
        queueMicrotask(() => r?.());
      }
    }
    const go = this.way.length > 0,
      air = this.flies ? 0.34 + Math.sin(this.t * 2.2) * 0.03 : 0,
      gx = this.x + 0.5,
      gy = this.y + this.stand(dt),
      h = land.height(gx, gy) + this.view.deck(this.x, this.y);
    f.pose = go && !this.rides ? march(this.style, this.walked * 0.9) : wait(this.style, this.t, this.keen);
    if (this.rides) {
      const g = f.gait;
      g.breath = Math.sin(this.t * 2.4) * 0.5 + 0.5;
      g.run += ((go || this.keen ? (go ? 1 : 0.0) : 0) - g.run) * Math.min(1, dt * 10);
      g.phase += dt * 1.7;
      if (!go) g.phase = this.keen ? g.phase : 0;
      if (this.flies) {
        g.wings = 1;
        g.flap += dt * (go ? 2.4 : this.keen ? 1.9 : 1.3);
      } else if (this.keen && !go) g.breath *= 2.2;
    }
    this.hurt = Math.max(0, this.hurt - dt);
    f.at.set(gx + this.nudge.x + (this.hurt ? Math.sin(this.hurt * 70) * 0.05 : 0), h + air + this.nudge.y, gy * DZ + this.nudge.z);
    f.yaw = this.yaw;
    f.visible = !this.hidden && !(this.fade > 0 && Math.floor(this.fade * 22) % 2 === 1);
    f.wind.set(1.6, 0, 0);
    f.update(dt);
    const deep = this.inside(this.x, this.y),
      L = deep ? 1 : 0;
    f.lift = L;
    this.brush(gx, h, gy, deep && 'fF'.includes(this.view.field.g.at(Math.round(this.x), Math.round(this.y))));
    this.ring.mesh.visible = !this.hidden;
    this.ring.mesh.position.set(gx + this.nudge.x, this.bed(gx, gy) + 0.03 + L * 0.7, gy * DZ + 0.03 + this.nudge.z + L * 0.7);
    this.ring.move();
  }
  /** in a gate or a fort people stand at its door, not inside its walls */
  private foot = NaN;
  private stand(dt: number) {
    const x = Math.round(this.x),
      y = Math.round(this.y),
      g = this.view.field.g,
      c = g.at(x, y),
      to = 'THVMaoQq'.includes(c) || (c === 'C' && 'cC'.includes(g.at(x - 1, y))) ? 0.98 : FEET;
    this.foot = Number.isNaN(this.foot) ? to : this.foot + Math.max(-dt * 1.6, Math.min(dt * 1.6, to - this.foot));
    return this.foot;
  }
  /** a wood or a throne would hide whoever is in it: they are drawn in front of it, with some green about their feet */
  private inside(x: number, y: number) {
    const c = this.view.field.g.at(Math.round(x), Math.round(y));
    return this.flies ? 'C'.includes(c) : 'fFkSC'.includes(c);
  }
  /** the ring lies on the highest ground under it, so that no slope cuts into it */
  private bed(x: number, y: number) {
    const l = this.view.field.land,
      r = 0.36;
    return (
      Math.max(l.height(x, y), l.height(x - r, y), l.height(x + r, y), l.height(x, y - r * 0.7), l.height(x, y + r * 0.7)) + this.view.deck(this.x, this.y)
    );
  }
  private leaves: Prop | null = null;
  private brush(gx: number, h: number, gy: number, on: boolean) {
    if (!this.leaves) {
      if (!on) return;
      this.leaves = new Prop(this.view.stage, underbrush(this.view.def.ground?.startsWith('snow') ? 'snow' : 'leaf'), 2);
    }
    const q = this.leaves;
    q.mesh.visible = on && !this.hidden;
    if (q.mesh.visible) {
      q.at.set(gx, h, gy * DZ);
      q.lift = 1.05;
      q.update();
    }
  }
  remove() {
    this.fig.remove();
    this.ring.remove();
    this.leaves?.remove();
  }
}
let brush: { r: Ramp; g: THREE.BufferGeometry } | null = null;
const underbrush = (r: Ramp) => {
  if (brush?.r === r) return brush.g;
  const m = new Mesh(),
    rnd = rng(5);
  bush(m, rnd, -0.3, 0, 0.16, 0.5, r);
  bush(m, rnd, 0.27, 0, 0.2, 0.55, r);
  bush(m, rnd, -0.02, 0, 0.27, 0.36, r);
  brush = { r, g: m.build() };
  return brush.g;
};
const turn = (a: number, b: number, k: number) => {
  let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return Math.abs(d) <= k ? b : a + Math.sign(d) * k;
};

/** something flat that shines on the ground: rings, the cursor, the way to go */
export class Flat {
  mesh: THREE.Mesh;
  private g = new THREE.BufferGeometry();
  constructor(
    public stage: Stage,
    private lift = 0.05,
  ) {
    const p = stage.paint({ kind: 0 });
    this.mesh = new THREE.Mesh(this.g, p.main);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = true;
    stage.folk.add(this.mesh);
  }
  private base = new Float32Array(0);
  private last = '';
  /** the shared material doesn't look at the place of a mesh, so a shape is moved by writing it anew */
  move() {
    const q = this.mesh.position,
      k = `${q.x.toFixed(3)},${q.y.toFixed(3)},${q.z.toFixed(3)}`;
    if (k === this.last || !this.base.length) return;
    this.last = k;
    const a = this.g.attributes.position as THREE.BufferAttribute,
      d = a.array as Float32Array;
    for (let i = 0; i < d.length; i += 3) {
      d[i] = this.base[i]! + q.x;
      d[i + 1] = this.base[i + 1]! + q.y;
      d[i + 2] = this.base[i + 2]! + q.z;
    }
    a.needsUpdate = true;
  }
  /** triangles, three corners each: x, z (in tiles) with a ramp and tone each */
  set(tri: [number, number][], ramps: [Ramp, number][]) {
    const n = tri.length,
      pos = new Float32Array(n * 3),
      mat = new Float32Array(n * 4);
    tri.forEach(([x, y], i) => {
      pos.set([x, this.lift, y * DZ], i * 3);
      const [r, t] = ramps[Math.floor(i / 3)] ?? ramps[ramps.length - 1]!;
      mat.set([row(r), t, PAT.glow, 0], i * 4);
    });
    this.last = '';
    this.g.dispose();
    this.g = new THREE.BufferGeometry();
    this.mesh.geometry = this.g;
    this.g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.g.setAttribute('mat', new THREE.BufferAttribute(mat, 4));
    this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3));
    this.g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    this.g.setAttribute('ext', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    this.base = pos.slice();
    this.move();
  }
  ring(r: Ramp, R: number, double = false) {
    const t: [number, number][] = [],
      c: [Ramp, number][] = [],
      n = 20,
      band = (a: number, b: number, k: number) => {
        for (let i = 0; i < n; i++) {
          const p = (i / n) * 6.283,
            q = ((i + 1) / n) * 6.283,
            at = (s: number, d: number): [number, number] => [Math.sin(d) * s, Math.cos(d) * s * 0.78];
          t.push(at(a, p), at(b, p), at(b, q), at(a, p), at(b, q), at(a, q));
          c.push([r, k], [r, k]);
        }
      };
    band(0, R * 0.8, -2.6);
    band(R * 0.8, R, 0.1);
    if (double) band(R * 1.12, R * 1.22, 0.4);
    this.set(t, c);
  }
  /** four corners around a tile */
  corners(r: Ramp, s = 0.5, w = 0.07, l = 0.2) {
    const t: [number, number][] = [],
      c: [Ramp, number][] = [];
    for (const [i, j] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ] as const) {
      const q = (x0: number, y0: number, x1: number, y1: number, k: number) => {
        const P = (x: number, y: number): [number, number] => [i * x, j * y];
        t.push(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y0), P(x1, y1), P(x0, y1));
        c.push([r, k], [r, k]);
      };
      q(s - l - 0.03, s - w - 0.03, s + 0.03, s + 0.03, -3.4);
      q(s - w - 0.03, s - l - 0.03, s + 0.03, s + 0.03, -3.4);
      q(s - l, s - w, s, s, 0.6);
      q(s - w, s - l, s, s, 0.6);
    }
    this.set(t, c);
  }
  /** many small frames at once, each at a height of its own */
  frames(at: [number, number, number][], r: Ramp, s = 0.44, l = 0.17, w = 0.055) {
    const t: [number, number][] = [],
      c: [Ramp, number][] = [],
      ys: number[] = [];
    for (const [x, h, y] of at)
      for (const [i, j] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ] as const)
        for (const [x0, y0, x1, y1] of [
          [s - l, s - w, s, s],
          [s - w, s - l, s, s],
        ] as const) {
          const P = (a: number, b: number): [number, number] => [x + i * a, y + j * b];
          t.push(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y0), P(x1, y1), P(x0, y1));
          c.push([r, 1.2], [r, 1.2]);
          for (let q = 0; q < 6; q++) ys.push(h);
        }
    this.mesh.position.set(0, 0, 0);
    this.set(t, c);
    for (let i = 0; i < ys.length; i++) this.base[i * 3 + 1] = ys[i]!;
    this.last = '';
    this.move();
  }
  arrow(way: [number, number][]) {
    const t: [number, number][] = [],
      c: [Ramp, number][] = [],
      p = way.map(([x, y]) => [x + 0.5, y + 0.62] as [number, number]);
    if (p.length < 2) {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;
    const strip = (w: number, k: Ramp, tn: number, head: number, cut: number) => {
      const q = p.map((v) => [...v] as [number, number]),
        e = q[q.length - 1]!,
        b = q[q.length - 2]!,
        dx = Math.sign(e[0] - b[0]),
        dy = Math.sign(e[1] - b[1]);
      const tip: [number, number] = [e[0] + dx * 0.16, e[1] + dy * 0.16];
      e[0] -= dx * cut;
      e[1] -= dy * cut;
      for (let i = 1; i < q.length; i++) {
        const [x0, y0] = q[i - 1]!,
          [x1, y1] = q[i]!,
          lx = Math.sign(x1 - x0),
          ly = Math.sign(y1 - y0),
          a0 = i === 1 ? -0.26 : 0,
          ox = ly * w,
          oy = lx * w,
          s: [number, number] = [x0 - lx * (w * (i > 1 ? 1 : 0) + a0 * 0), y0 - ly * (w * (i > 1 ? 1 : 0))];
        t.push([s[0] - ox, s[1] - oy], [s[0] + ox, s[1] + oy], [x1 + ox, y1 + oy], [s[0] - ox, s[1] - oy], [x1 + ox, y1 + oy], [x1 - ox, y1 - oy]);
        c.push([k, tn], [k, tn]);
      }
      t.push(
        [tip[0] + dx * head * 0.35, tip[1] + dy * head * 0.35],
        [e[0] - dx * 0.02 + dy * head, e[1] - dy * 0.02 + dx * head],
        [e[0] - dx * 0.02 - dy * head, e[1] - dy * 0.02 - dx * head],
      );
      c.push([k, tn]);
    };
    strip(0.13, 'blue', -2.8, 0.36, 0.16);
    strip(0.085, 'light', -0.8, 0.27, 0.14);
    this.set(t, c);
  }
  remove() {
    this.mesh.removeFromParent();
    this.g.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/** how much country has to be there around a map, so that no screen sees its edge */
function around(s: Stage, def: Def, rows: string[], ppt: number): [number, number] {
  const k = (ppt * s.zoom) / devicePixelRatio,
    vw = innerWidth / k,
    vh = innerHeight / k,
    wide = innerWidth > innerHeight;
  return [
    Math.min(12, Math.max(3, Math.ceil((vw - rows[0]!.length) / 2) + 2)) + (wide ? Math.ceil(170 / k) + (def.inside ? 5 : 0) : 0),
    Math.min(13, Math.max(def.id === 'world' ? Math.ceil(214 / k) + 1 : 6, Math.ceil((vh - rows.length) / 2) + 3)),
  ];
}
/** what has to be built for a map */
export const picture = (s: Stage, def: Def, rows: string[], ppt: number, seen?: Set<string>): MapPicture => ({
  rows,
  seen,
  small: ppt < 28,
  levels: def.levels,
  ground: def.ground,
  seed: def.seed ?? def.id.charCodeAt(1) * 7 + 3,
  margin: around(s, def, rows, ppt),
});

export class MapView {
  field: Field;
  pieces = new Map<string, Piece>();
  marks: THREE.DataTexture;
  private md: Uint8Array;
  w: number;
  h: number;
  haste = 1;
  cursor: Flat;
  arrow: Flat;
  goals: Flat[] = [];
  private hints: Flat | null = null;
  private hinted = '';
  private aimed = '';
  /** where the camera wants to be */
  want: [number, number] | null = null;
  private glide = 7;
  /** room taken by bars and sheets, in CSS pixels */
  pad = { top: 60, bottom: 120 };
  padRight = 0;
  constructor(
    public stage: Stage,
    public def: Def,
    rows: string[],
    ppt = 32,
    seen?: Set<string>,
    slot = 0,
    /** the land, if somebody has worked it out before */ ready?: (map: MapPicture) => Groundwork,
  ) {
    stage.fresh(slot);
    stage.pitch = Math.PI / 4;
    stage.ppt = ppt;
    const map = picture(stage, def, rows, ppt, seen);
    this.field = new Field(stage, map, ready?.(map));
    stage.mood = MOODS[def.mood] ?? MOODS.day!;
    this.w = rows[0]!.length;
    this.h = rows.length;
    this.md = new Uint8Array(this.w * this.h * 8);
    this.heights();
    this.marks = new THREE.DataTexture(this.md as Uint8Array<ArrayBuffer>, this.w, this.h * 2, THREE.RGBAFormat);
    this.marks.needsUpdate = true;
    stage.marks = this.marks;
    this.cursor = new Flat(stage, 0.06);
    this.cursor.corners('light');
    this.cursor.mesh.visible = false;
    this.arrow = new Flat(stage, 0.07);
    this.arrow.mesh.visible = false;
    const top = (x: number, y: number) => this.field.land.height(x + 0.5, y + 0.5);
    if (def.goal.kind === 'leave' || def.goal.kind === 'bring' || def.goal.kind === 'winch' || def.goal.kind === 'herd') {
      const f = new Flat(stage, 0.05);
      f.frames(
        def.goal.tiles.map(([x, y]) => [x + 0.5, top(x, y) + 0.06, y + 0.5]),
        'gold',
        0.45,
        0.28,
        0.085,
      );
      this.goals.push(f);
    } else if (def.goal.kind !== 'bells')
      for (const [x, y] of spots(def.goal)) {
        const f = new Flat(stage, 0.05);
        f.corners('gold', 0.46, 0.05, 0.92);
        f.mesh.position.set(x + 0.5, top(x, y) + 0.03, (y + 0.5) * DZ);
        this.goals.push(f);
      }
  }
  /** what is still to be done stands in gold corners, and loses them once it is done */
  aims(tiles: [number, number][]) {
    if (this.def.goal.kind === 'fetch' && this.goals[0]) this.goals[0].mesh.visible = true;
    const k = tiles.join(';');
    if (k === this.aimed) return;
    this.aimed = k;
    if (!tiles.length) {
      if (this.goals[0]) this.goals[0].mesh.visible = false;
      return;
    }
    this.goals[0] ??= new Flat(this.stage, 0.05);
    this.goals[0].frames(
      tiles.map(([x, y]) => [x + 0.5, this.field.land.height(x + 0.5, y + 0.5) + 0.06, y + 0.5]),
      'gold',
      // (whoever guards a corner stands on it, and it lies on a hem of gold)
      ...(this.def.goal.kind === 'corners' ? ([0.5, 0.34, 0.13] as const) : ([0.5, 0.28, 0.085] as const)),
    );
  }
  /** tiles that will be different next turn wear blue corners */
  hint(tiles: [number, number][]) {
    const k = tiles.join(';');
    if (k === this.hinted) return;
    this.hinted = k;
    if (!tiles.length) {
      if (this.hints) this.hints.mesh.visible = false;
      return;
    }
    this.hints ??= new Flat(this.stage, 0.05);
    this.hints.mesh.visible = true;
    this.hints.frames(
      tiles.map(([x, y]) => [
        x + 0.5,
        Math.max(this.field.land.height(x + 0.5, y + 0.5), this.stage.water.on ? this.stage.water.y : -9) + this.deck(x, y) + 0.05,
        y + 0.5,
      ]),
      'blue',
    );
  }
  /** foes will stand here next: red corners */
  private comers: Flat | null = null;
  private coming = '';
  expect(tiles: [number, number][]) {
    const k = tiles.join(';');
    if (k === this.coming) return;
    this.coming = k;
    if (!tiles.length) {
      if (this.comers) this.comers.mesh.visible = false;
      return;
    }
    this.comers ??= new Flat(this.stage, 0.05);
    this.comers.mesh.visible = true;
    this.comers.frames(
      tiles.map(([x, y]) => [x + 0.5, this.field.land.height(x + 0.5, y + 0.5) + this.deck(x, y) + 0.06, y + 0.5]),
      'red',
      0.46,
      0.24,
      0.08,
    );
  }
  /** the ground itself is another one now: where water stands, what is sand */
  relay(rows: string[], land: boolean) {
    if (land) {
      this.field.reland(rows);
      this.heights();
      this.marks.needsUpdate = true;
    }
    this.hinted = '-';
  }
  /** enough country around the map that its end is never seen on this screen */
  private need(rows: string[]) {
    return around(this.stage, this.def, rows, this.stage.ppt);
  }
  /** a screen that has been turned sees further: more country is added, so that no black edge shows */
  private widen() {
    const f = this.field,
      [m, l] = f.map.margin ?? [6, 6],
      [a, b] = this.need(f.map.rows);
    if (a <= m && b <= l) return;
    f.map.margin = [Math.max(a, m), Math.max(b, l)];
    f.reland(f.map.rows);
    f.change(f.map.rows);
    this.heights();
    this.marks.needsUpdate = true;
  }
  /** bridges and floors lie a little above the ground */
  deck(x: number, y: number) {
    const raft = this.rafts.find((q) => q && x > q.x - 0.99 && x < q.x + q.w - 0.01 && y > q.y - 0.99 && y < q.y + q.h - 0.01);
    if (raft && x === Math.round(x)) return BARGE - this.field.land.height(x + 0.5, y + FEET);
    const f = (a: number, b: number) => {
      if (this.rafts.some((q) => q && a >= q.x && a < q.x + q.w && b >= q.y && b < q.y + q.h)) return BARGE - this.field.land.height(a + 0.5, b + FEET);
      const c = this.field.g.at(a, b);
      return c === 'P'
        ? deckAt(this.field.g.tidal) - this.field.land.height(a + 0.5, b + FEET)
        : c === '9'
          ? LOFT
          : c === '|' || c === '=' || c === 'J' || c === '<'
            ? 0.1 - this.field.land.height(a + 0.5, b + FEET)
            : c === 'N'
              ? SLAB
              : c === '$' || c === ';'
                ? 0.05
                : 'iXxDpuS!'.includes(c)
                  ? 0.02
                  : 0;
    };
    const x0 = Math.floor(x),
      y0 = Math.floor(y),
      u = x - x0,
      v = y - y0;
    return (f(x0, y0) * (1 - u) + f(Math.ceil(x), y0) * u) * (1 - v) + (f(x0, Math.ceil(y)) * (1 - u) + f(Math.ceil(x), Math.ceil(y)) * u) * v;
  }
  /** the boats of a battle: where each one lies now, and the thing itself */
  private rafts: ({ x: number; y: number; w: number; h: number; prop: Prop } | null)[] = [];
  private sailing = false;
  float(b: Battle) {
    const d = this.def.boats;
    if (!d || !b.boats) return;
    d.list.forEach((o, i) => {
      const s = b.boats![i]!;
      if (s.y === undefined || s.off) {
        this.rafts[i]?.prop.mesh.geometry.dispose();
        this.rafts[i]?.prop.remove();
        this.rafts[i] = null;
        return;
      }
      if (!this.rafts[i]) {
        const m = new Mesh();
        barge(m, o.w, o.h, o.tiller, i * 5 + 2);
        this.rafts[i] = { x: o.x, y: s.y, w: o.w, h: o.h, prop: new Prop(this.stage, m.build(), 2) };
      }
      this.moveRaft(i, s.y);
    });
  }
  private moveRaft(i: number, y: number) {
    const q = this.rafts[i];
    if (!q) return;
    q.y = y;
    q.prop.at.set(q.x + q.w / 2, 0, (y + q.h / 2) * DZ);
    q.prop.update();
  }
  /** the river takes them on, with everybody aboard; those who made room go where there is some */
  async sail(b: Battle, moved: { i: number; from: number }[], ways: Drift, tween: (s: number, f: (k: number) => void) => Promise<void>) {
    const on = ways.flatMap((w) => {
      const p = this.pieces.get(w.id);
      return p ? [{ p, w }] : [];
    });
    this.sailing = true;
    await tween(0.9 / Math.max(1, this.haste), (k) => {
      const e = k * k * (3 - 2 * k);
      for (const { i, from } of moved) this.moveRaft(i, from + (b.boats![i]!.y! - from) * e);
      for (const { p, w } of on) p.place(w.from[0] + (w.to[0] - w.from[0]) * e, w.from[1] + (w.to[1] - w.from[1]) * e);
    });
    this.sailing = false;
    this.float(b);
  }
  sync(units: Unit[]) {
    const live = new Set<string>();
    for (const u of units) {
      if (u.hp <= 0) continue;
      live.add(u.id);
      let p = this.pieces.get(u.id);
      if (p && p.u.side !== u.side) {
        p.remove();
        this.pieces.delete(u.id);
        p = undefined;
      }
      if (p) {
        if (p.cls !== u.cls) {
          p.remove();
          p = undefined;
        } else p.u = u;
      }
      if (!p) {
        p = new Piece(this, u);
        this.pieces.set(u.id, p);
      }
      if (!p.moving) p.place(u.x, u.y);
      p.hidden = !!u.carriedBy || this.unseen.has(u.id);
      p.fig.tired = u.done && u.side === 'player' && !u.carriedBy;
      p.arm();
    }
    for (const [id, p] of this.pieces)
      if (!live.has(id)) {
        p.remove();
        this.pieces.delete(id);
      }
  }
  /** the lower half of the marks says how high each tile lies, so that a mark can be seen through what stands on it */
  private heights() {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = Math.round((this.field.land.height(x + 0.5, y + 0.5) + (this.field.g.at(x, y) === '9' ? LOFT : 0) + 4) * 8192),
          n = Math.max(0, Math.min(65535, v));
        this.md.set([n >> 8, n & 255], (this.w * this.h + y * this.w + x) * 4);
      }
  }
  /** lights tiles: a map from tile number to its colour, and those that are only a hint */
  /** `soft`: tiles the foes can reach. Where somebody of ours may also stand, both show: the alpha 230 tells the shader to lay danger over it (`both`). */
  light(tiles: Map<number, Tint>, soft?: Set<number>, both = true) {
    this.md.fill(0, 0, this.w * this.h * 4);
    if (soft) for (const k of soft) this.md.set([...TINTS.danger, 205], k * 4);
    for (const [k, t] of tiles) this.md.set([...TINTS[t], both && t !== 'hit' && soft?.has(k) ? 230 : 255], k * 4);
    this.marks.needsUpdate = true;
  }
  /** what can't be seen lies in the dark, and whoever stands there isn't shown */
  veil(seen: Set<number> | null, unseen: Set<string>) {
    this.unseen = unseen;
    for (const p of this.pieces.values()) p.hidden = !!p.u.carriedBy || unseen.has(p.u.id);
    const fog = this.def.dark?.fog;
    this.stage.murk = this.def.smoke ? { color: '#c4bfc0', thick: 0.66 } : seen ? { color: fog ? '#c9d2d8' : '#1d2038', thick: fog ? 0.86 : 0.84 } : null;
    for (let k = 0; k < this.w * this.h; k++) this.md[(this.w * this.h + k) * 4 + 2] = !seen || seen.has(k) ? 0 : 255;
    this.marks.needsUpdate = true;
  }
  unseen = new Set<string>();
  dark() {
    this.light(new Map());
  }
  point(x: number, y: number) {
    this.cursor.mesh.visible = true;
    this.cursor.mesh.position.set(x + 0.5, this.field.land.height(x + 0.5, y + 0.5) + this.deck(x, y), (y + 0.5) * DZ);
  }
  unpoint() {
    this.cursor.mesh.visible = false;
  }

  // ---- camera, in tiles
  /** the tile in the middle of the picture */
  middle(): [number, number] {
    return [Math.floor(this.stage.cx), Math.floor(this.stage.cy)];
  }
  private half(): [number, number] {
    const s = this.stage,
      k = s.ppt * s.zoom;
    return [s.canvas.width / 2 / k, s.canvas.height / 2 / k];
  }
  /** keeps the map on the screen, with some of the country around it */
  clamp(x: number, y: number): [number, number] {
    const [hw, hh] = this.half(),
      k = (this.stage.ppt * this.stage.zoom) / devicePixelRatio,
      t = this.pad.top / k,
      b = this.pad.bottom / k,
      over = 0.6;
    const c = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    const r = this.padRight / k;
    return [c(x, hw - over, this.w - hw + over + r), c(y, hh - t - over - 0.4, this.h - hh + b + over)];
  }
  look(x: number, y: number, fast = false) {
    const b = (this.pad.bottom - this.pad.top) / 2 / ((this.stage.ppt * this.stage.zoom) / devicePixelRatio),
      to = this.clamp(x + 0.5 + this.padRight / 2 / ((this.stage.ppt * this.stage.zoom) / devicePixelRatio), y + 0.5 + b);
    if (fast) {
      [this.stage.cx, this.stage.cy] = to;
      this.halt();
    } else this.want = to;
  }
  /** looks there only if it isn't well in view; resolves when the camera stands still */
  async show(x: number, y: number, x2 = x, y2 = y): Promise<void> {
    const [hw, hh] = this.half(),
      k = (this.stage.ppt * this.stage.zoom) / devicePixelRatio,
      t = this.pad.top / k + 1.6,
      b = this.pad.bottom / k + 1.2,
      s = this.stage;
    const fits = (a: number, c: number) =>
      a + 0.5 > s.cx - hw + 1 && a + 0.5 < s.cx + hw - 1 - this.padRight / k && c + 0.5 > s.cy - hh + t && c + 0.5 < s.cy + hh - b;
    if (fits(x, y) && fits(x2, y2)) return;
    this.look((x + x2) / 2, (y + y2) / 2);
    const [wx, wy] = this.want!;
    const d = Math.hypot(wx - s.cx, wy - s.cy);
    if (d < 0.05) return;
    const was = this.arrived;
    await new Promise<void>((r) => (this.arrived = r));
    was?.();
  }
  private arrived: (() => void) | null = null;
  /** the camera stops where it is, and whoever waited for it goes on: a pinch in the middle of its way must not hold up the battle */
  private halt() {
    this.want = null;
    const r = this.arrived;
    this.arrived = null;
    r?.();
  }
  drag(dx: number, dy: number) {
    const s = this.stage,
      k = (s.ppt * s.zoom) / devicePixelRatio;
    this.halt();
    [s.cx, s.cy] = this.clamp(s.cx - dx / k, s.cy - dy / k);
  }
  settle() {
    this.widen();
    [this.stage.cx, this.stage.cy] = this.clamp(this.stage.cx, this.stage.cy);
  }
  tile(sx: number, sy: number): [number, number] {
    const [x, y] = this.stage.tileAt(sx, sy);
    let ty = y;
    for (let i = 0; i < 2; i++) ty = y + this.field.land.height(x, ty) / DZ;
    return [Math.floor(x), Math.floor(ty)];
  }

  /** something moves that has to be smooth */
  get busy() {
    if (this.want || this.sailing) return true;
    for (const p of this.pieces.values()) if (p.moving || p.hurt || p.fade || p.nudge.lengthSq() > 0) return true;
    return false;
  }
  step(dt: number) {
    const s = this.stage;
    if (this.want) {
      const k = 1 - Math.exp(-dt * this.glide * this.haste),
        [x, y] = this.want;
      s.cx += (x - s.cx) * k;
      s.cy += (y - s.cy) * k;
      if (Math.hypot(x - s.cx, y - s.cy) < 0.03) {
        s.cx = x;
        s.cy = y;
        this.want = null;
        const r = this.arrived;
        this.arrived = null;
        r?.();
      }
    }
    for (const p of this.pieces.values()) p.step(dt);
    this.cursor.move();
    this.arrow.move();
    for (const g of this.goals) g.move();
    this.field.step(s.time);
    if (this.cursor.mesh.visible) {
      const q = Math.floor(s.time * 2.4) % 2;
      if (q !== this.beat) {
        this.beat = q;
        const c = this.cursor.mesh.position.clone();
        this.cursor.corners('light', q ? 0.5 : 0.46);
        this.cursor.mesh.position.copy(c);
      }
    }
  }
  private beat = -1;
  /** follows somebody who walks */
  follow(id: string) {
    const p = this.pieces.get(id);
    if (p) this.look(p.x, p.y);
  }
  dispose() {
    for (const p of this.pieces.values()) p.remove();
    this.pieces.clear();
    for (const q of this.rafts) {
      q?.prop.mesh.geometry.dispose();
      q?.prop.remove();
    }
  }
}
