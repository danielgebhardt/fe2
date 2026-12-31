/**
 * The rules of the three test battles, each worked out in one place that the battle, the screen, the texts and the player on paper all read.
 *  1. Two groups in smoke (`Def.smoke`, goal `sight`): whoever ends the turn in it goes for the nearest outline.
 *  2. Somebody they want to carry off (`Def.prey`, goal `keep`), and a bell that makes the battle shorter and harder.
 *  3. Ground that goes under piece by piece (`Def.sinks`), and people to be fetched from it (goal `ferry`). The first battle has it, too.
 */
import { BATTLES, type Def } from '../story/battles.ts';
import {
  byId,
  clear,
  cls,
  dist,
  foes,
  inRange,
  inside,
  item,
  key,
  letter,
  path,
  reach,
  setLetter,
  terrain,
  unitAt,
  unkey,
  weapons,
  type Reach,
} from './battle.ts';
import { scratch } from './notches.ts';
import { closes } from './unwilling.ts';
import type { Battle, Goal, Unit } from './types.ts';

const D4 = [
  [0, 1],
  [1, 0],
  [-1, 0],
  [0, -1],
] as const;
const def = (b: Pick<Battle, 'id'>): Def | undefined => BATTLES[b.id];
const up = (u?: Unit): u is Unit => !!u && u.hp > 0 && !u.carriedBy;
const ours = (b: Battle) => b.units.filter((u) => u.side === 'player');

// ------------------------------------------------------------------ how many may be out
/** A third of the company may go down, rounded up, and one more ends it: 1 of 3, 2 of 5 or 6, 3 of 8, 4 of 12 (`plan/SPOILERS-6.md`, part 3). */
export const mostDown = (n: number) => Math.ceil(n / 3);
export const isDown = (b: Battle) => ours(b).filter((u) => u.hp <= 0).length;
/** how many more may go down before the next one ends it; below 0 it is lost. The verdict, the line under the goal and the text of a defeat all read this one. (Everybody of the company is there from the first turn on in these battles; where somebody joins later or stays at home, the number has to be fixed when the battle begins.) */
export const spareDown = (b: Battle) => mostDown(ours(b).length) - isDown(b);

// ------------------------------------------------------------------ smoke
/** how far the smoke of a burning stack reaches to every side */
export const SMOKE = 2;
/** every stack, and whether it burns */
export const stacks = (b: Battle): { x: number; y: number; lit: boolean }[] =>
  !def(b)?.smoke ? [] : b.rows.flatMap((r, y) => [...r].flatMap((c, x) => ('RU'.includes(c) ? [{ x, y, lit: c === 'U' }] : [])));
/** smoke stays over a stack that was put out until the turn after that is over */
const smokes = (b: Battle, s: { x: number; y: number; lit: boolean }, turn = b.turn) => s.lit || turn <= (b.out?.[`${s.x},${s.y}`] ?? -9) + 1;
/** the tiles that lie in smoke on this turn */
export function smoky(b: Battle, turn = b.turn): Set<number> {
  const out = new Set<number>();
  for (const s of stacks(b))
    if (smokes(b, s, turn))
      for (let y = s.y - SMOKE; y <= s.y + SMOKE; y++)
        for (let x = s.x - SMOKE; x <= s.x + SMOKE; x++) if (inside(b, x, y) && letter(b, x, y) !== '#') out.add(key(b, x, y));
  return out;
}
export const inSmoke = (b: Battle, u: Unit) => smoky(b).has(key(b, u.x, u.y));
/** the two groups are strangers to each other as long as the smoke is between them */
export const apart = (a: Unit, c: Unit) => !!a.group && !!c.group && a.group !== c.group;

/** what somebody in the smoke is going to do when the turn ends */
export type Blind = { id: string; target: string; /** has nothing to strike with, and gives them a push */ shove?: boolean };
/** the fewest steps to a tile from which `u` could strike (or push) `v` */
function nearest(b: Battle, u: Unit, stop: Reach, v: Unit): { cost: number; k: number } | null {
  const ws = weapons(u);
  let best: { cost: number; k: number } | null = null;
  for (const [k, s] of stop) {
    const [x, y] = unkey(b, k),
      d = dist({ x, y }, v);
    if (ws.length ? !ws.some((w) => inRange(item(w), d)) : d !== 1) continue;
    if (!best || s.cost < best.cost || (s.cost === best.cost && k < best.k)) best = { cost: s.cost, k };
  }
  return best;
}
const walk = (b: Battle, u: Unit) => reach(b, { ...u, spent: 0 }).stop;
/** Who goes for whom when the turn ends, by where everybody stands now: whoever stands in the smoke, the first of the company first, each for the nearest outline that isn't of their own group. The lines on the screen are exactly these. */
export function blows(b: Battle): Blind[] {
  if (!def(b)?.smoke) return [];
  const s = smoky(b);
  return ours(b)
    .filter((u) => up(u) && s.has(key(b, u.x, u.y)))
    .flatMap((u): Blind[] => {
      const stop = walk(b, u),
        list = b.units
          .filter((v) => v !== u && up(v) && (foes(u, v) || apart(u, v)))
          .flatMap((v) => {
            const n = nearest(b, u, stop, v);
            return n ? [{ v, cost: n.cost }] : [];
          })
          .sort((p, q) => p.cost - q.cost || p.v.hp - q.v.hp);
      return list.length ? [{ id: u.id, target: list[0]!.v.id, ...(!weapons(u).length && { shove: true }) }] : [];
    });
}
/** the way one of them takes, at the moment it is their turn: nothing if the outline is gone or can't be reached any more */
export function lunge(b: Battle, q: Blind): { u: Unit; v: Unit; way: [number, number][] } | null {
  const u = byId(b, q.id),
    v = byId(b, q.target);
  if (!up(u) || !up(v)) return null;
  const stop = walk(b, u),
    n = nearest(b, u, stop, v);
  return n && { u, v, way: path(b, stop, ...unkey(b, n.k)) };
}
/** what they strike with from where they stand */
export const grabbed = (u: Unit, v: Unit) => weapons(u).find((w) => inRange(item(w), dist(u, v)));
/** a push: one tile straight away, as long as it is dry and nobody stands there */
export function shove(b: Battle, u: Unit, v: Unit): boolean {
  const x = v.x + Math.sign(v.x - u.x),
    y = v.y + Math.sign(v.y - u.y);
  if (!inside(b, x, y) || unitAt(b, x, y) || terrain(b, x, y).cost[cls(v).type] >= 90) return false;
  [v.x, v.y] = [x, y];
  if (v.carries) Object.assign(byId(b, v.carries)!, { x, y });
  return true;
}
/** at the end of the company's turn: whoever stands beside a burning stack puts it out */
export function stamp(b: Battle): [number, number][] {
  const out: [number, number][] = [];
  for (const s of stacks(b))
    if (s.lit && ours(b).some((u) => up(u) && dist(u, s) === 1)) {
      setLetter(b, s.x, s.y, 'R');
      (b.out ??= {})[`${s.x},${s.y}`] = b.turn;
      out.push([s.x, s.y]);
    }
  return out;
}
/** at the end of theirs: whoever of them stands beside a dead one lights it again */
export function relight(b: Battle): [number, number][] {
  const out: [number, number][] = [];
  for (const s of stacks(b))
    if (!s.lit && b.units.some((u) => u.side === 'enemy' && up(u) && dist(u, s) === 1)) {
      setLetter(b, s.x, s.y, 'U');
      delete b.out?.[`${s.x},${s.y}`];
      out.push([s.x, s.y]);
    }
  return out;
}
/** the two who look for each other */
export const leads = (b: Battle) => ours(b).filter((u) => u.lead);
export type Look = { a: Unit; c: Unit; steps: number; why?: 'far' | 'smoke' | 'wall' };
/** Can the two of them see each other? The line goes from one to the other; smoke on any tile of it, the ends included, is in the way. */
export function look(b: Battle): Look | null {
  const g = b.goal,
    [a, c] = leads(b);
  if (g.kind !== 'sight' || !a || !c) return null;
  const steps = dist(a, c),
    s = smoky(b),
    n = Math.max(Math.abs(a.x - c.x), Math.abs(a.y - c.y));
  let smoke = false;
  for (let i = 0; i <= n; i++) if (s.has(key(b, Math.round(a.x + ((c.x - a.x) * i) / (n || 1)), Math.round(a.y + ((c.y - a.y) * i) / (n || 1))))) smoke = true;
  const why = smoke ? 'smoke' : !clear(b, a.x, a.y, c.x, c.y) ? 'wall' : steps > g.far ? 'far' : undefined;
  return { a, c, steps, ...(why && { why }) };
}

// ------------------------------------------------------------------ gates that somebody has to hold open
export type Plate = { n: string; at: [number, number]; gate: [number, number]; held: boolean; open: boolean };
/** every plate with its gate */
export const plates = (b: Battle): Plate[] =>
  Object.entries(def(b)?.plates ?? {}).map(([n, gate]) => {
    const y = b.rows.findIndex((r) => r.includes(n)),
      at: [number, number] = [b.rows[y]!.indexOf(n), y];
    return { n, at, gate, held: unitAt(b, ...at)?.side === 'player', open: letter(b, ...gate) === 'O' };
  });
/** Every gate as it has to be now: up while one of the company stands on its plate, else down, unless somebody stands under it. Answers with those that have changed. */
export function swing(b: Battle): [number, number][] {
  const out: [number, number][] = [];
  for (const p of plates(b)) {
    const open = p.held || (p.open && !!unitAt(b, ...p.gate));
    if (open === p.open) continue;
    setLetter(b, ...p.gate, open ? 'O' : 'G');
    out.push(p.gate);
  }
  return out;
}

// ------------------------------------------------------------------ ground that goes under
/** the turn from which on a tile is under water: `1` to `9`, then `a` for 10, `b` for 11 and so on, since one letter has to be enough for a tile */
export const turnOf = (c: string) => (c === ' ' ? Infinity : parseInt(c, 36));
const goes = (b: Battle, x: number, y: number) => turnOf(def(b)?.sinks?.[y]?.[x] ?? ' ');
/** the tiles that go under when this turn ends */
export const next = (b: Battle): [number, number][] =>
  !def(b)?.sinks ? [] : b.rows.flatMap((r, y) => [...r].flatMap((c, x): [number, number][] => (c !== '~' && goes(b, x, y) <= b.turn + 1 ? [[x, y]] : [])));
/** how many more turns a tile will be there, this one included; Infinity = it stays */
export const stays = (b: Battle, x: number, y: number) => goes(b, x, y) - b.turn;
export const BOAT = '*boat';
/** whoever the water has caught: hurt by a quarter of their health, and wet through, so they can do nothing in their next turn; or pulled into a boat */
export type Sunk = { tiles: [number, number][]; wet: { id: string; hurt: number }[]; boat: string[] };
/** The ground as it has to be on this turn. What goes under next is wet sand by now, so that everybody sees it. */
export function sink(b: Battle): Sunk {
  const out: Sunk = { tiles: [], wet: [], boat: [] };
  if (!def(b)?.sinks) return out;
  b.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const n = goes(b, x, y) - b.turn,
        to = n <= 0 ? '~' : n === 1 && '*@/'.includes(c) ? '/' : n === 1 && '.,:sz'.includes(c) ? 'z' : c;
      if (to === c) return;
      setLetter(b, x, y, to);
      if (to === '~') out.tiles.push([x, y]);
    }),
  );
  for (const u of b.units) {
    if (!up(u) || terrain(b, u.x, u.y).cost[cls(u).type] < 90) continue;
    if (isFetched(b, u)) {
      u.carriedBy = BOAT;
      out.boat.push(u.id);
      continue;
    }
    const at = dry(b, u);
    if (!at) continue;
    const n = scratch(u, Math.min(Math.ceil(u.stats.hp / 4), u.hp - 1));
    u.hp -= n;
    [u.x, u.y] = at;
    if (u.carries) {
      // (nobody can swim with somebody on their back: whoever has to be fetched ends up in a boat, or it would be enough to wait for the water with them)
      const v = byId(b, u.carries)!;
      Object.assign(v, { x: at[0], y: at[1] });
      if (isFetched(b, v)) {
        u.carries = undefined;
        v.carriedBy = BOAT;
        out.boat.push(v.id);
      }
    }
    u.soaked = true;
    out.wet.push({ id: u.id, hurt: n });
  }
  return out;
}
/** the nearest free tile that is there */
function dry(b: Battle, u: Unit): [number, number] | null {
  const list: [number, number][] = [];
  b.rows.forEach((r, y) => [...r].forEach((_, x) => void (terrain(b, x, y).cost[cls(u).type] < 90 && !unitAt(b, x, y) && list.push([x, y]))));
  const f = ([x, y]: [number, number]) => dist(u, { x, y }) * 10 + (stays(b, x, y) <= 1 ? 1 : 0);
  return list.sort((p, q) => f(p) - f(q))[0] ?? null;
}

// ------------------------------------------------------------------ people who have to be fetched
/** one of those out there */
export const isFetched = (b: Battle, u: Unit) => b.goal.kind === 'ferry' && u.side === 'ally';
/** ground that stays for good */
export const isRock = (b: Battle, x: number, y: number) => goes(b, x, y) === Infinity && terrain(b, x, y).cost.foot < 90;
/** how it stands with them: on the rock (also on somebody's back), in the boats, and still out there */
export function ferry(b: Battle): { safe: number; boat: number; out: number } {
  const all = b.units.filter((u) => isFetched(b, u)),
    boat = all.filter((u) => u.carriedBy === BOAT).length,
    safe = all.filter((u) => u.carriedBy !== BOAT && isRock(b, u.x, u.y)).length;
  return { safe, boat, out: all.length - boat - safe };
}
/** they set out by themselves as soon as one of the company has stood beside them */
export function rouseThem(b: Battle) {
  for (const u of b.units) if (isFetched(b, u) && up(u) && ours(b).some((v) => up(v) && dist(u, v) === 1)) u.roused = true;
}
/** the way one of them takes this turn: the shortest one to the rock over ground that is there, and if there is a choice not onto what goes under next */
export function trudge(b: Battle, u: Unit): [number, number][] {
  const here: [number, number][] = [[u.x, u.y]];
  if (!u.roused || isRock(b, u.x, u.y)) return here;
  // (counted from the rock back to them)
  const far = new Map<number, number>(),
    open: [number, number][] = [];
  b.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      if (isRock(b, x, y) && !unitAt(b, x, y)) {
        far.set(key(b, x, y), 0);
        open.push([x, y]);
      }
    }),
  );
  for (let i = 0; i < open.length; i++) {
    const [x, y] = open[i]!;
    for (const [dx, dy] of D4) {
      const [X, Y] = [x + dx, y + dy];
      if (!inside(b, X, Y) || far.has(key(b, X, Y)) || terrain(b, X, Y).cost.foot >= 90) continue;
      far.set(key(b, X, Y), far.get(key(b, x, y))! + 1);
      open.push([X, Y]);
    }
  }
  const { stop } = reach(b, { ...u, spent: 0 }),
    s = (k: number) => (far.get(k) ?? 99) + (stays(b, ...unkey(b, k)) <= 1 ? 50 : 0) + stop.get(k)!.cost * 0.01,
    best = [...stop.keys()].sort((p, q) => s(p) - s(q))[0]!;
  return path(b, stop, ...unkey(b, best));
}
/** the line of a rope */
export const ROPE = 3;
/** Whom somebody can pull to themselves with a rope: a friend two or three tiles away in a straight line, with no wall and nobody in between, over water too. They land on a free tile beside the one who pulls, the one on their own side if there is ground. */
export function roped(b: Battle, u: Unit): { v: Unit; at: [number, number] }[] {
  if (!def(b)?.ropes || u.side !== 'player' || u.carries) return [];
  return D4.flatMap(([dx, dy]) => {
    for (let i = 1; i <= ROPE; i++) {
      const [x, y] = [u.x + dx * i, u.y + dy * i];
      if (!inside(b, x, y) || (terrain(b, x, y).cost.fly >= 99 && letter(b, x, y) !== '~')) return [];
      const v = unitAt(b, x, y);
      if (!v) continue;
      if (i < 2 || foes(u, v)) return [];
      const at = D4.map(([p, q]): [number, number] => [u.x + p, u.y + q])
        .filter(([p, q]) => inside(b, p, q) && !unitAt(b, p, q) && terrain(b, p, q).cost[cls(v).type] < 90)
        .sort((p, q) => dist(v, { x: p[0], y: p[1] }) - dist(v, { x: q[0], y: q[1] }))[0];
      return at ? [{ v, at }] : [];
    }
    return [];
  });
}
/** why the rope doesn't reach this one, in a sentence for whoever has tapped them; nothing if it does */
export function unroped(b: Battle, u: Unit, v: Unit): string | null {
  if (v === u) return `${u.name} is the one who holds the rope.`;
  if (roped(b, u).some((q) => q.v === v)) return null;
  const who = v.side === 'ally' ? 'This person' : v.name,
    [dx, dy] = [v.x - u.x, v.y - u.y],
    n = dist(u, v);
  if (foes(u, v)) return 'The rope is only for your own side.';
  if (n === 1) return `${who} is already right beside ${u.name}.`;
  if (dx && dy) return `${who} is not in a straight line with ${u.name}.`;
  if (n > ROPE) return `${who} is ${n} tiles away, and the rope reaches ${ROPE}.`;
  for (let i = 1; i < n; i++)
    if (unitAt(b, u.x + Math.sign(dx) * i, u.y + Math.sign(dy) * i))
      return `Somebody stands between ${u.name} and ${v.side === 'ally' ? 'this person' : v.name}.`;
  const [i, j] = [Math.sign(dx), Math.sign(dy)];
  for (let k = 1; k <= n; k++)
    if (terrain(b, u.x + i * k, u.y + j * k).cost.fly >= 99 && letter(b, u.x + i * k, u.y + j * k) !== '~') return 'There is a wall in between.';
  return `There is no free tile beside ${u.name} to pull ${v.side === 'ally' ? 'this person' : v.name} to.`;
}
export function haul(b: Battle, u: Unit, v: Unit) {
  const q = roped(b, u).find((r) => r.v === v)!;
  [v.x, v.y] = q.at;
  if (v.carries) Object.assign(byId(b, v.carries)!, { x: q.at[0], y: q.at[1] });
  if (isFetched(b, v)) v.roused = true;
  return q.at;
}

// ------------------------------------------------------------------ somebody they carry off
/** three tiles a turn, with somebody over the shoulder */
export const LOADED = 3;
export const prey = (b: Battle): Unit | undefined => (def(b)?.prey ? byId(b, def(b)!.prey!.id) : undefined);
/** nobody of the company can pick them up: over a friend's shoulder no carrier could ever get at them */
export const keepsOff = (v: Unit) => Object.getOwnPropertyNames(BATTLES).some((id) => BATTLES[id]!.prey?.id === v.id);
export const carrier = (b: Battle): Unit | undefined => {
  const p = prey(b);
  return p?.carriedBy ? byId(b, p.carriedBy) : undefined;
};
/** the whole way of whoever has them now, or would have them from here, to where they want to go */
export function abduct(b: Battle, u: Unit): [number, number][] {
  const to = def(b)!.prey!.to,
    free = reach(b, { ...u, spent: 0 }, { steps: 98 }).all,
    wide = reach(b, { ...u, spent: 0 }, { steps: 98, ignore: true }).all;
  for (const m of [free, wide]) {
    const end = to.filter((t) => m.has(key(b, ...t))).sort((p, q) => m.get(key(b, ...p))!.cost - m.get(key(b, ...q))!.cost)[0];
    if (end) return path(b, m, ...end);
  }
  return [[u.x, u.y]];
}
/** Somebody who has come to carry them off: runs there, picks them up as soon as they stand beside them, and from the next turn on makes for the way out. They fight only when they are struck. */
export function snatchOrder(b: Battle, u: Unit): { path: [number, number][]; act: 'grab' | 'gone' | 'wait' } {
  const p = prey(b),
    here: [number, number][] = [[u.x, u.y]];
  if (!p || p.hp <= 0) return { path: here, act: 'wait' };
  if (u.carries === p.id) {
    const way = abduct(b, u),
      { stop } = reach(b, { ...u, spent: 0 }, { steps: LOADED });
    let i = way.length - 1;
    while (i > 0 && !stop.has(key(b, ...way[i]!))) i--;
    const end = way[i]!;
    return { path: path(b, stop, ...end), act: def(b)!.prey!.to.some(([x, y]) => x === end[0] && y === end[1]) ? 'gone' : 'wait' };
  }
  const { stop } = reach(b, { ...u, spent: 0 }),
    // (somebody else has them already: this one walks along beside)
    goal = p.carriedBy ? byId(b, p.carriedBy)! : p;
  if (goal === u) return { path: here, act: 'wait' };
  const near = [...stop].filter(([k]) => dist(goal, { x: unkey(b, k)[0], y: unkey(b, k)[1] }) === 1).sort((q, r) => q[1].cost - r[1].cost)[0];
  if (near) return { path: path(b, stop, ...unkey(b, near[0])), act: p.carriedBy ? 'wait' : 'grab' };
  for (const ignore of [false, true]) {
    const m = reach(b, { ...u, spent: 0 }, { steps: 98, ignore }).all,
      end = D4.map(([i, j]) => key(b, goal.x + i, goal.y + j))
        .filter((k) => m.has(k))
        .sort((q, r) => m.get(q)!.cost - m.get(r)!.cost)[0];
    if (end === undefined) continue;
    const way = path(b, m, ...unkey(b, end));
    for (let i = way.length - 1; i > 0; i--) if (stop.has(key(b, ...way[i]!))) return { path: path(b, stop, ...way[i]!), act: 'wait' };
  }
  return { path: here, act: 'wait' };
}
/** whether there is a free tile beside whom they have come for, and a way to it: then it isn't worth stopping for a fight */
export function within(b: Battle, u: Unit): boolean {
  const p = prey(b);
  if (!p || p.carriedBy) return false;
  const m = reach(b, { ...u, spent: 0 }, { steps: 98 }).stop;
  return D4.some(([i, j]) => m.has(key(b, p.x + i, p.y + j)));
}
/** the tiles on which one of them could pick somebody up in their next turn */
export function clutches(b: Battle): Set<number> {
  const out = new Set<number>(),
    p = prey(b);
  if (!p || p.carriedBy) return out;
  // (nobody is in their own way: the picture asks about any tile, and they themselves may have left theirs)
  const m = { ...b, units: b.units.filter((v) => v !== p) };
  for (const u of m.units)
    if (u.ai === 'grab' && up(u) && !u.carries)
      for (const k of reach(m, { ...u, spent: 0 }).stop.keys()) {
        const [x, y] = unkey(b, k);
        for (const [i, j] of D4) if (inside(b, x + i, y + j)) out.add(key(b, x + i, y + j));
      }
  return out;
}
/** whoever they carried stands there again, and can act from the next turn on */
export const freed = (b: Battle, id: string) => {
  const u = byId(b, id);
  if (u && u === prey(b)) u.done = true;
};
/** how many turns there are, less one for every time the bell was rung */
export const limit = (b: Battle): number => {
  const g: Goal = b.goal;
  return 'turns' in g && g.turns ? g.turns - (g.kind === 'keep' ? (b.rung ?? 0) : 0) : (closes(b) ?? 0);
};
/** can this one ring from here, or why not */
export function canRing(b: Battle, u: Unit): true | string | undefined {
  const g = b.goal,
    p = def(b)?.prey;
  if (g.kind !== 'keep' || !p || u.x !== p.bell[0] || u.y !== p.bell[1]) return;
  if (u.id !== p.id) return `Only ${byId(b, p.id)!.name} knows how the bell has to be rung.`;
  // (help may not come before those it is meant against, or the bell would be a way to win without them)
  if (!waiting(b).length) return 'All of their groups are here or on their way already, so the bell can bring nothing sooner.';
  if ((b.rung ?? 0) >= g.rings) return `The bell has been rung ${g.rings === 2 ? 'twice' : `${g.rings} times`}. More won't bring help any sooner.`;
  return true;
}
/** the groups of theirs that are still to come, in order; the bell calls the next of them */
export const waiting = (b: Battle): number[] =>
  (def(b)?.waves ?? []).flatMap((w, i) => ((b.early?.[i] ?? w.turn) > b.turn && b.early?.[i] === undefined ? [i] : []));
/** one ring: help comes a turn sooner, and the next of their groups comes in when this turn ends */
export function ring(b: Battle) {
  b.rung = (b.rung ?? 0) + 1;
  const i = waiting(b)[0];
  if (i !== undefined) (b.early ??= {})[i] = b.turn;
  b.flags.more = true;
}

// ------------------------------------------------------------------ won or lost
export function judge(b: Battle): 'won' | 'lost' | undefined {
  const g = b.goal;
  if (g.kind === 'sight') {
    if (leads(b).some((u) => u.hp <= 0) || spareDown(b) < 0) return 'lost';
    const l = look(b);
    if (l && !l.why) return 'won';
    return b.turn > g.turns ? 'lost' : undefined;
  }
  if (g.kind === 'join') {
    const [a, c] = leads(b);
    if (!a || !c || a.hp <= 0 || c.hp <= 0 || spareDown(b) < 0) return 'lost';
    if (dist(a, c) === 1 && !a.carriedBy && !c.carriedBy) return 'won';
    return b.turn > g.turns ? 'lost' : undefined;
  }
  if (g.kind === 'clear') {
    if (spareDown(b) < 0) return 'lost';
    if (!b.flags.more && !b.units.some((u) => u.side === 'enemy' && u.hp > 0)) return 'won';
    return b.turn > g.turns ? 'lost' : undefined;
  }
  if (g.kind === 'keep') {
    if (b.flags.taken || spareDown(b) < 0) return 'lost';
    return b.turn > limit(b) ? 'won' : undefined;
  }
  if (g.kind === 'ferry') {
    if (leads(b).some((u) => u.hp <= 0) || spareDown(b) < 0) return 'lost';
    const f = ferry(b);
    if (f.safe >= g.need) return 'won';
    return f.boat > g.boats ? 'lost' : undefined;
  }
  return;
}
export const isTrial = (b: Battle) => ['sight', 'join', 'keep', 'ferry', 'clear'].includes(b.goal.kind);
/** what the line under the goal says */
export function count(b: Battle): string {
  const g = b.goal;
  if (g.kind === 'sight') {
    const l = look(b)!;
    return `${l.a.name} and ${l.c.name}: ${l.steps} step${l.steps === 1 ? '' : 's'}, ${{ smoke: 'smoke between them', wall: 'a wall between them', far: `too far (${g.far} at most)` }[l.why!] ?? 'they see each other'}`;
  }
  if (g.kind === 'join') {
    const [a, c] = leads(b) as [Unit, Unit];
    return `${a.name} and ${c.name} are ${dist(a, c)} steps apart`;
  }
  if (g.kind === 'clear') {
    const n = b.units.filter((u) => u.side === 'enemy' && u.hp > 0).length;
    return `${n} ${n === 1 ? 'foe is' : 'foes are'} left${b.flags.more ? ', and more are coming' : ''}`;
  }
  if (g.kind === 'keep') {
    const n = limit(b) - b.turn + 1,
      c = carrier(b);
    return c ? `${prey(b)!.name} is being carried off!` : n > 1 ? `Help comes after ${n} more turns` : 'Help comes when this turn ends';
  }
  if (g.kind === 'ferry') {
    const f = ferry(b);
    return `${f.safe} of ${g.need} on the rock, ${f.boat} of ${g.boats} places in the boats taken`;
  }
  return '';
}
/** why it was lost */
export function lostBy(b: Battle): string {
  const g = b.goal,
    down = leads(b).find((u) => u.hp <= 0);
  if (g.kind === 'keep') return b.flags.taken ? `They got away with ${prey(b)!.name}.` : 'Too many of your people are out of the fight.';
  if (down) return `${down.name} is down.`;
  if (spareDown(b) < 0) return 'Too many of your people are down.';
  if (g.kind === 'ferry') return `The boats are full, and one more person has fallen in. ${ferry(b).safe} of ${g.need} had made it to the rock.`;
  if (g.kind === 'clear') return 'Time is up, and not all of them are beaten.';
  if (g.kind === 'join') return 'Time is up, and the two of them have not met.';
  return 'The water has taken the rest of the street before the two of them could see each other.';
}
