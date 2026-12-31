/** The three test battles played on paper: the same turn as on the screen (`fight.ts`), step by step, and players who are good or not so good at it. */
import { inOrder, think, threat, type Order } from '../../src/rules/ai.ts';
import {
  armed,
  begin,
  byId,
  canDrink,
  canHelp,
  canRescue,
  dist,
  drink,
  drop,
  endTurn,
  fight,
  foes,
  forecast,
  heals,
  inRange,
  item,
  key,
  reach,
  rescue,
  staves,
  terrain,
  unitAt,
  unkey,
  verdict,
  weapons,
} from '../../src/rules/battle.ts';
import { again } from '../../src/rules/feats.ts';
import { arrivals, start, type Company } from '../../src/rules/setup.ts';
import { helped, mayRide, partners, swapPlaces } from '../../src/rules/knacks.ts';
import * as T from '../../src/rules/trials.ts';
import type { Battle, Carried, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';

export const NOBODY: Company = { units: [], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true, even: true };
export type Watch = {
  /** plays without these personal rules */ without?: number[];
  blind?: (b: Battle, plan: T.Blind[], done: { id: string; target: string }[]) => void;
  event?: (what: string, b: Battle) => void;
};
/** one order of somebody who isn't led by the player, exactly as `Fight.carry` does it */
function carry(b: Battle, u: Unit, o: Order, w: Watch) {
  [u.x, u.y] = o.path[o.path.length - 1]!;
  if (u.carries) Object.assign(byId(b, u.carries)!, { x: u.x, y: u.y });
  const A = o.act;
  if (A.kind === 'attack') fight(b, u, u.items.find((c) => c === A.weapon) ?? u.items[0]!, byId(b, A.target)!);
  else if (A.kind === 'staff') heals(b, u, A.staff, byId(b, A.target)!);
  else if (A.kind === 'grab') {
    rescue(u, byId(b, A.target)!);
    w.event?.('grab', b);
  } else if (A.kind === 'gone') b.flags.taken = true;
}
function side(b: Battle, s: 'enemy' | 'ally', w: Watch) {
  for (const u of s === 'enemy' ? inOrder(b) : [...b.units]) {
    if (u.side !== s || u.hp <= 0 || u.done || u.carriedBy) continue;
    do {
      carry(b, u, think(b, u), w);
      T.swing(b);
      if (verdict(b)) return;
    } while (again(u));
    u.done = true;
  }
}
/** from the press of End turn to the next turn of the company's */
export function rest(b: Battle, w: Watch = {}): 'won' | 'lost' | undefined {
  const plan = T.blows(b);
  endTurn(b);
  T.stamp(b);
  const done: { id: string; target: string }[] = [];
  for (const q of plan) {
    const l = T.lunge(b, q);
    if (!l) continue;
    [l.u.x, l.u.y] = l.way[l.way.length - 1]!;
    done.push({ id: l.u.id, target: l.v.id });
    const c = T.grabbed(l.u, l.v);
    if (c) fight(b, l.u, c, l.v);
    else T.shove(b, l.u, l.v);
    if (verdict(b)) break;
  }
  w.blind?.(b, plan, done);
  if (verdict(b)) return verdict(b);
  for (const u of b.units) if (u.side === 'player') u.done = false;
  begin(b, 'enemy');
  arrivals(b, 'enemy');
  side(b, 'enemy', w);
  if (verdict(b)) return verdict(b);
  T.relight(b);
  if (b.units.some((u) => u.side === 'ally' && u.hp > 0 && !u.carriedBy)) {
    begin(b, 'ally');
    side(b, 'ally', w);
    if (verdict(b)) return verdict(b);
  }
  b.turn++;
  if (verdict(b)) return verdict(b);
  T.sink(b);
  if (verdict(b)) return verdict(b);
  begin(b, 'player');
  arrivals(b, 'player');
  return verdict(b);
}

// ------------------------------------------------------------------ the players
export type Kind = {
  /** how much they mind being struck */ fear: number;
  /** looks at the lines in the smoke, at the pink tiles, and uses what is new (hand on, rope) */ reads: boolean;
  /** thinks about who should go first */ plans: boolean;
  /** never drinks (the check in the browser has no taps for it) */ dry?: boolean;
  /** tries out several ways to play the turn first */ ponders?: boolean;
  /** when the bell is rung */ bell: 'never' | 'once' | 'suits';
};
export const KINDS: Record<string, Kind> = {
  planner: { fear: 1, reads: true, plans: true, ponders: true, bell: 'suits' },
  sharp: { fear: 1, reads: true, plans: true, bell: 'suits' },
  fair: { fear: 0.5, reads: true, plans: false, bell: 'suits' },
  plain: { fear: 0.4, reads: false, plans: false, bell: 'never' },
};
type Act =
  | { k: 'wait' }
  | { k: 'attack'; w: Carried; v: Unit }
  | { k: 'heal'; c: Carried; v: Unit }
  | { k: 'drink'; c: Carried }
  | { k: 'ring' }
  | { k: 'pick'; v: Unit; at?: [number, number] }
  | { k: 'down'; at: [number, number] }
  | { k: 'rope'; v: Unit };
type Pl = {
  s: number;
  x: number;
  y: number;
  act: Act;
  /** trades places with this one before the deed */ swap?: Unit;
  /** and walks there after it */ then?: [number, number];
};

const D4 = [
  [0, 1],
  [1, 0],
  [-1, 0],
  [0, -1],
] as const;
export function moveTo(b: Battle, u: Unit, x: number, y: number) {
  const s = reach(b, u).stop.get(key(b, x, y));
  if (!s) throw new Error(`${u.id} can't walk to ${x},${y}`);
  u.spent += s.cost;
  [u.x, u.y] = [x, y];
  if (u.carries) Object.assign(byId(b, u.carries)!, { x, y });
}
export function perform(b: Battle, u: Unit, p: Omit<Pl, 's'>) {
  if (p.x !== u.x || p.y !== u.y) moveTo(b, u, p.x, p.y);
  if (p.swap) swapPlaces(b, u, p.swap);
  const A = p.act;
  if (A.k === 'attack') fight(b, u, A.w, A.v);
  if (A.k === 'heal') heals(b, u, A.c, A.v);
  if (A.k === 'drink') drink(b, u, A.c);
  if (A.k === 'ring') T.ring(b);
  if (A.k === 'pick') {
    rescue(u, A.v);
    if (A.at) drop(b, u, ...A.at);
  }
  if (A.k === 'down') drop(b, u, ...A.at);
  if (A.k === 'rope') T.haul(b, u, A.v);
  if (A.k === 'heal') helped(u);
  if (p.then && mayRide(u)) moveTo(b, u, ...p.then);
  u.done = true;
  T.swing(b);
}
/** how far it is to the rock from every tile, on foot over what is there; a gap that a rope can bridge counts as four steps */
function toRock(b: Battle, ropes: boolean) {
  const d = new Map<number, number>(),
    q: [number, number][] = [];
  b.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      if (T.isRock(b, x, y)) {
        d.set(key(b, x, y), 0);
        q.push([x, y]);
      }
    }),
  );
  const run = () => {
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [i, j] of D4) {
        const [X, Y] = [x + i, y + j],
          k = key(b, X, Y),
          n = d.get(key(b, x, y))! + 1;
        if (b.rows[Y]?.[X] === undefined || (d.get(k) ?? 99) <= n || terrain(b, X, Y).cost.foot >= 90) continue;
        d.set(k, n);
        q.push([X, Y]);
      }
    }
  };
  run();
  if (ropes) {
    b.rows.forEach((r, y) =>
      [...r].forEach((_, x) => {
        if (d.has(key(b, x, y)) || terrain(b, x, y).cost.foot >= 90) return;
        for (const i of [2, 3])
          if (T.isRock(b, x, y + i) || (b.rows[y + i]?.[x] && terrain(b, x, y + i).cost.foot < 90 && d.get(key(b, x, y + i)) !== undefined))
            d.set(key(b, x, y), 4);
        if (d.has(key(b, x, y))) q.push([x, y]);
      }),
    );
    run();
  }
  return d;
}
/** what the state of the people out there is worth */
function ferried(b: Battle, kind: Kind): number {
  const d = toRock(b, kind.reads);
  let s = 0;
  const wait: number[] = [];
  for (const p of b.units) {
    if (!T.isFetched(b, p) || p.carriedBy === T.BOAT) continue;
    if (T.isRock(b, p.x, p.y)) {
      s += 100;
      continue;
    }
    const n = d.get(key(b, p.x, p.y)) ?? 30,
      by = p.carriedBy ? byId(b, p.carriedBy) : undefined,
      beside = !by && b.units.some((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && dist(u, p) === 1),
      left = Math.min(6, T.stays(b, p.x, p.y)),
      // on whose legs
      turns = by ? n / 4 : p.roused || beside ? n / 2 : n / 2 + 2;
    let v = Math.max(0, 75 - turns * 9);
    if (!by && turns > left) v *= 0.35;
    if (left <= 1 && !(p.roused || beside || by)) v *= 0.3;
    wait.push(v);
  }
  // (more than is needed is worth less)
  wait.sort((p, q) => q - p);
  return s + wait.reduce((t, v, i) => t + v * (i < Math.max(2, (b.goal as { need: number }).need - s / 100 + 1) ? 1 : 0.25), 0);
}
/** the side of the street on which both stacks go out first */
const RIGHT: [number, number][] = [
  [9, 6],
  [9, 9],
];
/** how far it is to the hall where the two meet; a closed gate counts as three steps more */
function toHall(b: Battle) {
  const d = new Map<number, number>([[key(b, 5, 1), 0]]),
    q: [number, number][] = [[5, 1]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [i, j] of D4) {
      const c = b.rows[y + j]?.[x + i],
        k = key(b, x + i, y + j);
      if (!c || '~#'.includes(c)) continue;
      const n = d.get(key(b, x, y))! + (c === 'G' ? 4 : 1);
      if ((d.get(k) ?? 99) <= n) continue;
      d.set(k, n);
      q.push([x + i, y + j]);
    }
  }
  return d;
}
/** a plate whose gate somebody still has to go through, and nobody else holds it */
const needed = (b: Battle, u: Unit, x: number, y: number) =>
  T.plates(b).some(
    (p) =>
      p.at[0] === x &&
      p.at[1] === y &&
      (unitAt(b, x, y) ?? u) === u &&
      b.units.some((v) => v.side === 'player' && v.hp > 0 && v.x > 5 === p.gate[0] > 5 && v.y > p.gate[1] && v !== u),
  );
function mind(b: Battle, u: Unit, kind: Kind, danger: { u: Unit; t: Set<number> }[]): Pl {
  const d = BATTLES[b.id]!,
    g = d.goal,
    { stop } = reach(b, u),
    ox = u.x,
    oy = u.y;
  let best: Pl = { s: -Infinity, x: u.x, y: u.y, act: { k: 'wait' } };
  const put = (s: number, x: number, y: number, act: Act, more: Pick<Pl, 'swap' | 'then'> = {}) => {
      if (s > best.s) best = { s, x, y, act, ...more };
    },
    fear = (x: number, y: number, u: Unit) => {
      const [ox, oy] = [u.x, u.y];
      let most = 0;
      const k = key(b, x, y);
      let q = 0;
      for (const { u: f, t } of danger) {
        const w = armed(f);
        if (f.hp <= 0 || !w || !t.has(k)) continue;
        // (rule 18 is taken off once at the end, not from everybody, and from the worst of them: this is how a player hopes it will go, a guess with chances in it. The number on the screen is `peril`, which never hopes)
        const used = u.braced;
        [u.x, u.y, u.braced] = [x, y, b.turn];
        const o = forecast(b, f, w, u, x, y + item(w).range![0]).a;
        [u.x, u.y, u.braced] = [ox, oy, used];
        q += (o.dmg * o.times * o.hit) / 100;
        [u.x, u.y] = [x, y];
        const o1 = forecast(b, f, w, u, x, y + item(w).range![0]).a;
        [u.x, u.y] = [ox, oy];
        if (o1.why === 'half') most = Math.max(most, ((o.dmg - o1.dmg) * o.times * o.hit) / 100);
      }
      q -= most;
      const m = (u.lead ? 2 : 1) * kind.fear;
      return q >= u.hp * 0.85 ? (55 + (q - u.hp * 0.85) * 2) * m : q * 0.9 * m;
    },
    // where they want to be
    place = (x: number, y: number): number => {
      const t = terrain(b, x, y);
      let s = t.avo * 0.05 + t.def * 0.5 - fear(x, y, u);
      if (g.kind === 'clear') {
        const near = Math.min(...b.units.filter((f) => f.side === 'enemy' && f.hp > 0).map((f) => dist(f, { x, y })), 99);
        if (near < 99) s -= near * (b.turn > 4 ? 2.5 : 1);
      }
      if (d.sinks && T.stays(b, x, y) <= 1) s -= 45;
      if (g.kind === 'sight') {
        const want = RIGHT[u.group! - 1]!,
          lit = b.rows[want[1]]![want[0]] === 'U',
          at = { x, y },
          n = dist(at, { x: want[0], y: want[1] });
        if (kind.reads) {
          s -= n * 4;
          if (lit && n === 1 && !b.units.some((v) => v !== u && v.group === u.group && v.done && v.hp > 0 && dist(v, { x: want[0], y: want[1] }) === 1))
            s += 45;
          if (!lit && n === 1) s += 14;
          if (u.lead && !lit) s += x >= 8 ? 20 : 0;
          // who would strike whom from here
          const [px, py] = [u.x, u.y];
          [u.x, u.y] = [x, y];
          for (const q of T.blows(b)) {
            const v = byId(b, q.target)!;
            s += v.side === 'player' ? (q.shove ? -2 : -22) : 5;
          }
          [u.x, u.y] = [px, py];
        } else {
          // (goes for the nearest fire that burns, and then to the middle)
          const fires = T.stacks(b).filter((q) => q.lit);
          s -= Math.min(...fires.map((q) => dist(at, q)), 99) * 4;
          if (fires.some((q) => dist(at, q) === 1)) s += 25;
          s -= Math.abs(y - 7.5) * 1.5;
        }
      }
      if (g.kind === 'join') {
        s -= (toHall(b).get(key(b, x, y)) ?? 40) * (kind.reads ? 3.5 : 3);
        if (needed(b, u, x, y)) s += kind.reads ? (u.lead ? 15 : 60) : 35;
        if (u.lead) {
          const o = T.leads(b).find((v) => v !== u);
          if (o && o.y < 3) s += Math.max(0, 8 - dist(o, { x, y })) * 4 + (dist(o, { x, y }) === 1 ? 500 : 0);
        }
        // (nobody goes ahead alone, and the leads last)
        if (u.lead && y < 9) s -= 3 * b.units.filter((f) => f.side === 'enemy' && f.hp > 0 && dist(f, { x, y }) <= 3).length;
      }
      if (g.kind === 'keep') {
        const p = T.prey(b)!,
          c = T.carrier(b);
        if (u === p) {
          const bad = kind.reads && T.clutches(b).has(key(b, x, y));
          s -= bad ? 60 : 0;
          s -= dist({ x, y }, { x: 6, y: 5 }) * 1.5;
        } else if (c) s -= dist({ x, y }, c) * 8;
        else {
          s -= dist({ x, y }, p) * 3;
          if (kind.reads && dist({ x, y }, p) === 1) s += 6;
        }
      }
      if (g.kind === 'ferry') {
        // the nearest of those who still need somebody
        const left = b.units.filter((v) => T.isFetched(b, v) && !v.carriedBy && !v.roused && !T.isRock(b, v.x, v.y) && T.stays(b, v.x, v.y) > 1);
        if (left.length && T.ferry(b).safe < 5) s -= Math.min(...left.map((v) => dist(v, { x, y }))) * 1.5;
        s -= Math.max(0, 11 - y) * (b.turn >= 3 ? 1.5 : 0);
      }
      return s;
    };
  const people = (f: () => void) => {
    // what would come of it, tried out on a copy of the places alone
    const was = b.units.map((v) => [v, v.x, v.y, v.carriedBy, v.carries, v.roused, v.done] as const);
    f();
    const s = ferried(b, kind);
    for (const [v, x, y, by, c, r, dn] of was) Object.assign(v, { x, y, carriedBy: by, carries: c, roused: r, done: dn });
    return s;
  };
  /** attacks and staves from (x, y), for somebody who has walked to (fx, fy) */
  const deeds = (p: number, x: number, y: number, fx: number, fy: number, swap?: Unit) => {
    const at = { x, y };
    for (const w of weapons(u))
      for (const v of b.units) {
        if (v.hp <= 0 || v.carriedBy || !foes(u, v) || !inRange(item(w), dist(at, v))) continue;
        const f = forecast(b, u, w, v, x, y),
          hit = f.a.hit / 100,
          dmg = Math.min(v.hp, f.a.dmg * f.a.times) * hit,
          kill = f.a.dmg >= v.hp ? hit : f.a.dmg * f.a.times >= v.hp ? hit ** f.a.times : 0,
          back = ((f.d.dmg * f.d.times * f.d.hit) / 100) * (1 - kill),
          m = v.ai === 'grab' ? (v.carries ? 3 : 1.6) : 1;
        put(
          p + (12 + (dmg / v.stats.hp) * 40 + kill * 45) * m - back * 0.8 * (u.lead ? 1.5 : 1) * Math.max(0.3, kind.fear) - (back >= u.hp * 0.8 ? 40 : 0),
          fx,
          fy,
          { k: 'attack', w, v },
          { swap },
        );
      }
    for (const c of staves(u))
      for (const v of b.units)
        if (v.side === 'player' && v !== u && v.hp > 0 && !v.carriedBy && !T.apart(u, v) && canHelp(c, v) && inRange(item(c), dist(at, v))) {
          const lack = 1 - v.hp / v.stats.hp;
          // (back out of reach with the steps that are left after it)
          let end = p,
            then: [number, number] | undefined;
          if (u.knack === 3 && lack > 0.25) {
            const c = structuredClone(b),
              me = byId(c, u.id)!;
            Object.assign(me, { x, y });
            helped(me);
            for (const k of reach(c, me).stop.keys()) {
              const n = place(...unkey(b, k));
              if (n > end) [end, then] = [n, unkey(b, k)];
            }
          }
          put(end + (lack > 0.25 ? lack * 55 : 0), fx, fy, { k: 'heal', c, v }, { swap, then });
        }
  };
  for (const k of stop.keys()) {
    const [x, y] = unkey(b, k),
      at = { x, y },
      p = place(x, y) + (g.kind === 'ferry' ? people(() => (Object.assign(u, { x, y }), u.carries && Object.assign(byId(b, u.carries)!, { x, y }))) : 0);
    put(p, x, y, { k: 'wait' });
    deeds(p, x, y, x, y);
    // (the same from the place of a friend who is beside them there)
    if (u.knack === 5 && kind.reads) {
      Object.assign(u, { x, y });
      for (const v of partners(b, u)) {
        const [X, Y] = [v.x, v.y],
          was = fear(X, Y, v);
        swapPlaces(b, u, v);
        const q = place(X, Y) + was - fear(x, y, v);
        put(q - 1, x, y, { k: 'wait' }, { swap: v });
        deeds(q, X, Y, x, y, v);
        swapPlaces(b, u, v);
      }
      Object.assign(u, { x: ox, y: oy });
    }
    if (!kind.dry && u.hp / u.stats.hp < 0.5) for (const c of u.items) if (canDrink(u, item(c))) put(p + (1 - u.hp / u.stats.hp) * 35, x, y, { k: 'drink', c });
    if (g.kind === 'keep' && kind.bell !== 'never') {
      const [bx, by] = d.prey!.bell;
      if (u.id === d.prey!.id && x === bx && y === by) {
        const free = !kind.reads || kind.bell === 'once' || !T.clutches(b).has(k);
        if (T.canRing(b, { ...u, x, y }) === true && free) put(p + 90, x, y, { k: 'ring' });
      } else if (u.id === d.prey!.id && (b.rung ?? 0) < g.rings && T.waiting(b).length && kind.bell === 'once')
        put(p + 40 - dist(at, { x: bx, y: by }) * 8, x, y, { k: 'wait' });
    }
    if (g.kind === 'ferry') {
      const stand = place(x, y),
        spots = (v: Unit) =>
          D4.map(([i, j]): [number, number] => [x + i, y + j]).filter(
            ([i, j]) =>
              b.rows[j]?.[i] &&
              terrain(b, i, j).cost.foot < 90 &&
              (!unitAt(b, i, j) || unitAt(b, i, j) === v || unitAt(b, i, j) === u) &&
              !(i === x && j === y),
          );
      if (u.carries) {
        const v = byId(b, u.carries)!;
        for (const q of spots(v)) put(stand + 3 + people(() => (Object.assign(u, { x, y }), drop(b, u, ...q))), x, y, { k: 'down', at: q });
      } else
        for (const v of b.units) {
          if (!T.isFetched(b, v) || v.carriedBy || dist(at, v) !== 1 || T.isRock(b, v.x, v.y) || !canRescue(u, v)) continue;
          put(stand + people(() => (Object.assign(u, { x, y }), rescue(u, v))), x, y, { k: 'pick', v });
          if (kind.reads)
            for (const q of spots(v)) put(stand + people(() => (Object.assign(u, { x, y }), rescue(u, v), drop(b, u, ...q))), x, y, { k: 'pick', v, at: q });
        }
      if (kind.reads) {
        [u.x, u.y] = [x, y];
        const list = T.roped(b, u);
        [u.x, u.y] = [ox, oy];
        for (const { v } of list)
          if (T.isFetched(b, v) && !T.isRock(b, v.x, v.y)) put(stand + people(() => (Object.assign(u, { x, y }), T.haul(b, u, v))), x, y, { k: 'rope', v });
      }
    }
  }
  return best;
}
/** who does what next: whoever has the most to win goes first */
export function choose(b: Battle, kind: Kind): { u: Unit; p: Pl } | null {
  const open = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.done && !u.carriedBy);
  if (!open.length || verdict(b)) return null;
  const danger = b.units.filter((f) => f.side === 'enemy' && f.hp > 0).map((u) => ({ u, t: threat(b, u) }));
  let best: { u: Unit; p: Pl; gain: number } | null = null;
  for (const u of open) {
    const p = mind(b, u, kind, danger),
      gain = (p.act.k === 'wait' ? -1000 + p.s : p.s) + (b.goal.kind === 'join' && !(u.lead && kind.reads) && needed(b, u, p.x, p.y) ? 3000 : 0);
    if (!best || gain > best.gain) best = { u, p, gain };
    if (!kind.plans) break; // (one after the other, as they stand in the list)
  }
  return best;
}
export function turn(b: Battle, kind: Kind) {
  for (let q = choose(b, kind); q; q = choose(b, kind)) perform(b, q.u, q.p);
}
/** how the battle stands, for somebody who thinks a turn ahead */
function worth(b: Battle): number {
  const v = verdict(b);
  if (v) return v === 'won' ? 1000 - T.isDown(b) * 60 : -1000;
  let s = 0;
  for (const u of b.units) {
    if (u.side === 'player') s += u.hp > 0 ? (u.hp / u.stats.hp) * 40 * (u.lead ? 1.5 : 1) : -90;
    if (u.side === 'enemy' && u.hp > 0) s -= 14 + (u.hp / u.stats.hp) * 14;
  }
  const g = b.goal,
    l = T.look(b);
  if (g.kind === 'ferry') s += ferried(b, KINDS.sharp!) * 0.7;
  if (g.kind === 'keep' && T.carrier(b)) s -= 60 + 40 * Math.max(0, 6 - T.abduct(b, T.carrier(b)!).length);
  if (g.kind === 'join') for (const u of b.units) if (u.side === 'player' && u.hp > 0) s -= (toHall(b).get(key(b, u.x, u.y)) ?? 40) * 2;
  if (l) {
    s -= l.steps * 4;
    const out = (x: number) => T.stacks(b).filter((q) => q.x === x && !q.lit).length;
    s += Math.max(out(5), out(9)) * 30;
  }
  return s;
}
/** Plays the turn in several ways on copies, sees what comes of each with other dice than the real ones, and takes the best: about what a good player does who looks at the screen before pressing End turn. */
export function ponder(b: Battle) {
  let best: { s: number; k: Kind } | null = null;
  for (const k of [KINDS.sharp!, KINDS.fair!, { ...KINDS.sharp!, fear: 0.6 }, { ...KINDS.fair!, fear: 1.2 }, { ...KINDS.sharp!, fear: 1.6 }]) {
    let s = 0;
    for (const n of [1, 2]) {
      const c = structuredClone(b);
      c.seed = (b.seed * 31 + n * 9973) | 0;
      turn(c, k);
      if (!verdict(c)) rest(c);
      s += worth(c);
    }
    if (!best || s > best.s) best = { s, k };
  }
  turn(b, best!.k);
}
export type Score = {
  won: boolean;
  turn: number;
  down: number;
  b: Battle;
  grabs: number;
  back: number;
  ours: number;
  blind: number;
  shoves: number;
  quiet: number;
};
export function game(id: string, kind: Kind, seed: number, w: Watch = {}): Score {
  const b = start(id, NOBODY, null, seed);
  for (const u of b.units) if (u.knack && w.without?.includes(u.knack)) delete u.knack;
  begin(b, 'player');
  const s: Score = { won: false, turn: 1, down: 0, b, grabs: 0, back: 0, ours: 0, blind: 0, shoves: 0, quiet: 0 };
  for (;;) {
    const hp = () => b.units.reduce((n, u) => n + u.hp, 0),
      was = hp(),
      had = T.carrier(b);
    if (kind.ponders) ponder(b);
    else turn(b, kind);
    if (had && !T.carrier(b)) s.back++;
    const v =
      verdict(b) ??
      rest(b, {
        blind: (q, plan, done) => {
          s.blind += done.length;
          for (const p of done)
            if (byId(q, p.target)!.side === 'player')
              if (weapons(byId(q, p.id)!).length) s.ours++;
              else s.shoves++;
          w.blind?.(q, plan, done);
        },
        event: (e, q) => (e === 'grab' && s.grabs++, w.event?.(e, q)),
      });
    if (hp() === was) s.quiet++;
    if (v || b.turn > 30) return { ...s, won: v === 'won', turn: b.turn, down: T.isDown(b) };
  }
}
