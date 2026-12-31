/** A player on paper: careful, not brilliant. Used to see whether a battle can be won, how close it is, and what the company looks like afterwards. */
import {
  armed,
  begin,
  byId,
  canDrink,
  canHelp,
  cls,
  depart,
  dist,
  drink,
  endTurn,
  fight,
  foes,
  forecast,
  heals,
  inRange,
  item,
  key,
  letter,
  path,
  reach,
  setLetter,
  spots,
  staves,
  terrain,
  unitAt,
  unkey,
  verdict,
  views,
  weapons,
  type Fight,
  type Reach,
} from '../src/rules/battle.ts';
declare const process: { env: Record<string, string | undefined> };
import { inOrder, think, threat } from '../src/rules/ai.ts';
import { asleep } from '../src/rules/column.ts';
import { call, coming, shift, smash } from '../src/rules/ground.ts';
import { again, calls, runners, escape, featsAt, perform, type Feat } from '../src/rules/feats.ts';
import { BATTLES } from '../src/story/battles.ts';
import { found, pairs } from '../src/rules/names.ts';
import { arrivals, carried, joined, reads, start, type Company } from '../src/rules/setup.ts';
import type { Battle, Carried, Unit } from '../src/rules/types.ts';

export type Deed =
  | { k: 'talk'; v: Unit }
  | { k: 'seize' }
  | { k: 'leave' }
  | { k: 'read' }
  | { k: 'free' }
  | { k: 'attack'; w: Carried; v: Unit }
  | { k: 'staff'; c: Carried; v: Unit }
  | { k: 'drink'; c: Carried }
  | { k: 'feat'; f: Feat }
  | { k: 'wait' };
export type Plan = { s: number; x: number; y: number; act: Deed };
export type Result = { won: boolean; turns: number; fallen: string[]; low: number; b: Battle; hits: Record<string, number> };
const danger = (b: Battle) => {
  const list = b.units.filter((u) => u.side === 'enemy' && u.hp > 0 && u.ai !== 'none').map((u) => ({ u, t: threat(b, u) }));
  return (v: Unit, x: number, y: number) => {
    const k = key(b, x, y);
    let s = 0;
    for (const { u, t } of list)
      if (u.hp > 0 && t.has(k)) {
        const w = armed(u);
        if (!w) continue;
        const px = v.x,
          py = v.y;
        v.x = x;
        v.y = y;
        const f = forecast(b, u, w, v, ...spot(u, w.id, x, y));
        v.x = px;
        v.y = py;
        s += (f.a.dmg * f.a.times * f.a.hit) / 100;
      }
    return s;
  };
};
const spot = (_u: Unit, w: string, x: number, y: number): [number, number] => (inRange(item(w), 1) ? [x, y + 1] : [x, y + 2]);

/** somebody who looks on: at the moment the player's turn is over, and at every blow of the others before it falls */
export type Watch = {
  eve?: (b: Battle) => void;
  blow?: (b: Battle, u: Unit, v: Unit) => void;
  /** after a blow of theirs, with what came of it */ hit?: (b: Battle, f: Fight) => void;
};
export function enemyTurn(b: Battle, side: 'enemy' | 'ally' = 'enemy', watch: Watch = {}) {
  for (const u of side === 'enemy' ? inOrder(b) : [...b.units]) {
    if (u.side !== side || u.hp <= 0 || u.done || u.carriedBy) continue;
    do {
      other(b, u, watch);
      if (verdict(b)) return;
    } while (again(u));
    u.done = true;
  }
}
function other(b: Battle, u: Unit, watch: Watch) {
  const o = think(b, u),
    [x, y] = o.path[o.path.length - 1]!;
  u.x = x;
  u.y = y;
  if (o.act.kind === 'attack') {
    const v = byId(b, o.act.target)!;
    watch.blow?.(b, u, v);
    if (process.env.TRACE) console.log('   foe', u.id, u.cls, `${u.x},${u.y}`, '->', v.id, v.hp);
    const f = fight(b, u, u.items.find((c) => c === (o.act as { weapon: unknown }).weapon) ?? u.items[0]!, v);
    watch.hit?.(b, f);
  }
  if (o.act.kind === 'staff') heals(b, u, o.act.staff, byId(b, o.act.target)!);
  if (o.act.kind === 'raze') {
    b.flags[`seen:${o.act.x},${o.act.y}`] = true;
    if (letter(b, o.act.x, o.act.y) === 'Q') setLetter(b, o.act.x, o.act.y, 'q');
    else b.flags.razed = true;
  }
  if (o.act.kind === 'loot') {
    b.flags[`seen:${o.act.x},${o.act.y}`] = true;
    setLetter(b, o.act.x, o.act.y, 'x');
  }
  if (o.act.kind === 'smash') smash(b, o.act.x, o.act.y);
  if (o.act.kind === 'meet') found(b, byId(b, o.act.target)!, u);
  if (o.act.kind === 'leave') {
    if (u.side === 'ally') depart(b, u);
    else escape(b, u);
  }
}
/** what a careful player would do with one of their people now */
export function decide(b: Battle, u: Unit, pass: number): Plan {
  const d = BATTLES[b.id]!;
  const risk = danger(b),
    r = reach(b, u),
    hold = d.goal.kind === 'hold' || d.goal.kind === 'guard',
    wet = new Set(
      coming(b)
        .filter(([x, y]) => terrain(b, x, y).cost.foot < 90)
        .map(([x, y]) => key(b, x, y)),
    ),
    fetch = d.goal.kind === 'fetch' ? d.goal : null,
    out = b.read !== undefined,
    goes = out && fetch?.who ? u.id === fetch.who : u.lead,
    way = d.goal.kind === 'leave' ? wayTo(b, spots(d.goal)) : fetch ? wayTo(b, out ? fetch.tiles : [[fetch.x, fetch.y]]) : null,
    // in a house with many rooms the straight line is no help
    rooms = d.house
      ? wayTo(
          b,
          b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && !v.carriedBy && !v.home).map((v) => [v.x, v.y]),
          b.units.filter((v) => v.home && v.hp > 0 && !v.carriedBy),
        )
      : null,
    exits = new Set(way && !fetch ? spots(d.goal).map(([x, y]) => key(b, x, y)) : []);
  const carts = d.goal.kind === 'bring' ? b.units.filter((v) => v.side === 'ally' && v.hp > 0 && !v.carriedBy) : [];
  const prey = d.goal.kind === 'catch' ? byId(b, d.goal.id) : undefined,
    seen = d.goal.kind === 'catch' ? views(b) : new Set<number>(),
    ahead = prey ? runs(b, prey) : [],
    // those who run are met where they are about to be, and they matter more than whoever covers them
    herd = d.goal.kind === 'herd' ? runners(b).filter((v) => v.hp > 0 && !v.carriedBy) : [],
    road = herd.flatMap((v) => runs(b, v)),
    // whoever sits at a table is guarded like a door, and first of all against those who came for them
    door = d.goal.kind === 'guard' ? d.goal : d.life ? byId(b, d.life)! : null;
  const wanted = new Set(pairs(b).map((p) => p.of.id));
  let best: Plan = { s: -Infinity, x: u.x, y: u.y, act: { k: 'wait' } };
  const put = (s: number, x: number, y: number, act: Deed) => {
    if (s > best.s) best = { s, x, y, act };
  };
  const fear = (x: number, y: number, extra = 0) => {
    const e = risk(u, x, y) + extra,
      k = u.lead || u.guest ? 2.2 : 1;
    return e >= u.hp * 0.85 ? 60 * k + (e - u.hp * 0.85) * 2 : e * 0.8 * k * (0.5 + 0.8 * (1 - (u.hp - e) / u.stats.hp));
  };
  const near = b.units.filter((v) => v.side === 'player' && v.hp > 0 && !v.carriedBy).filter((v) => v !== u);
  const base = (x: number, y: number) => {
    const t = terrain(b, x, y),
      c = near.length ? Math.min(...near.map((v) => dist(v, { x, y }))) : 0;
    return t.avo * 0.05 + t.def * 0.6 - Math.max(0, c - 3) * 2 - (carts.length ? Math.min(...carts.map((v) => dist(v, { x, y }))) * 0.5 : 0);
  };
  const seize = 'x' in d.goal && d.goal.kind !== 'corners' && d.goal.kind !== 'guard' && d.goal.kind !== 'moot' && !fetch ? d.goal : null,
    wants = calls(b, u).map(([x, y]) => ({ x, y })),
    bossDead = !b.units.some((v) => v.boss && v.hp > 0) || (d.goal.kind === 'seize' && !!d.goal.turns);
  for (const k of r.stop.keys()) {
    if (wet.has(k) && u.hp < 99) {
      if (d.flow?.kind === 'tide') continue;
    }
    const [x, y] = unkey(b, k),
      f =
        base(x, y) -
        (seen.has(k) ? 45 : 0) -
        (door ? Math.max(0, dist(door, { x, y }) - 3) * 2.5 : 0) -
        (way ? (way.get(k) ?? 40) * 0.8 : 0) -
        (seize && !u.lead && bossDead && x === seize.x && y === seize.y ? 500 : 0);
    if (seize && u.lead && bossDead && x === seize.x && y === seize.y) put(1000, x, y, { k: 'seize' });
    if (fetch && !goes && [[fetch.x, fetch.y], ...fetch.tiles].some(([i, j]) => x === i && y === j)) continue;
    if (fetch && goes && way!.get(k) === 0) put(1000, x, y, { k: out ? 'seize' : 'read' });
    if (d.goal.kind === 'free' && letter(b, x, y) === 'Q' && !b.flags[`seen:${x},${y}`]) put(70 - fear(x, y) * 0.6, x, y, { k: 'free' });
    if (prey && dist(prey, { x, y }) === 1 && (d.talks ?? []).some((t) => (t.a === u.id || t.a === '*') && t.b === prey.id))
      put(900, x, y, { k: 'talk', v: prey });
    if (exits.has(k))
      put(90 - (u.lead ? near.filter((v) => !(d.goal.kind === 'leave' && d.goal.wall !== undefined && v.y > d.goal.wall)).length * 30 : 0), x, y, {
        k: 'leave',
      });
    for (const f of featsAt(b, u, x, y))
      put((f.k === 'speak' || f.k === 'pull' ? 1000 : f.k === 'dismiss' ? 45 : 90) - fear(x, y) * 0.6, x, y, { k: 'feat', f });
    if (d.goal.kind === 'winch' && d.goal.tiles.some(([i, j]) => i === x && j === y)) put(34 - fear(x, y) * 0.8, x, y, { k: 'wait' });
    for (const v of b.units) {
      if (v.hp <= 0 || v.carriedBy || !foes(u, v) || asleep(v) || v.home || wanted.has(v.id) || v.id === 'nadira') continue;
      for (const w of weapons(u)) {
        const n = dist({ x, y }, v);
        if (!inRange(item(w), n)) continue;
        const q = forecast(b, u, w, v, x, y);
        if (!q.a.dmg) continue;
        const kill = !v.notches?.length && q.a.dmg * q.a.times >= v.hp,
          p = q.a.hit / 100;
        const s =
          (carts.some((c) => dist(c, v) <= 6) || herd.includes(v) ? 10 : 0) +
          (d.life && v.hunts ? 30 : 0) +
          (d.goal.kind === 'save' && (v.ai === 'raze' || v.id === d.goal.id) ? 25 : 0) +
          Math.min(v.hp, q.a.dmg * q.a.times) * p * 1.7 +
          (kill ? 22 * p : 0) -
          (q.d.can ? ((q.d.dmg * q.d.times * q.d.hit) / 100) * (q.d.dmg * q.d.times >= u.hp ? 6 : 0.8) : 0) -
          fear(x, y) * (kill ? 0.6 : 1) +
          f +
          6;
        put(s, x, y, { k: 'attack', w, v });
      }
    }
    for (const c of staves(u))
      for (const v of near)
        if (canHelp(c, v) && inRange(item(c), dist({ x, y }, v)) && v.hp < v.stats.hp * 0.75)
          put((v.stats.hp - v.hp) * 1.6 + 8 - fear(x, y), x, y, { k: 'staff', c, v });
    const pot = u.items.find((c) => item(c).use === 'heal');
    if (pot && u.hp < u.stats.hp * 0.5 && canDrink(u, item(pot))) put(20 - fear(x, y) + f, x, y, { k: 'drink', c: pot });
    // otherwise come closer, but only as far as is wise
    const goal: { x: number; y: number }[] = wants.length
      ? wants
      : prey
        ? ahead
        : herd.length
          ? road
          : seize && u.lead && bossDead
            ? [seize]
            : hold
              ? []
              : d.goal.kind === 'free' && shut(b).length && pass === 2
                ? shut(b)
                : carts.length === 1
                  ? // walks ahead of the one who is brought along, and deals with whoever is in the way
                    b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && dist(v, carts[0]!) <= 9).concat({ ...carts[0]!, y: Math.max(0, carts[0]!.y - 8) })
                  : d.goal.kind === 'paper'
                    ? b.units.filter((v) => v.id === b.paper?.by)
                    : b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && !v.carriedBy);
    if (way) {
      if (pass === 2) put(-fear(x, y) * 0.9 + f - (way.get(k) ?? 40) * 3, x, y, { k: 'wait' });
    } else if (rooms && pass === 2)
      put(-fear(x, y) * (b.turn > 9 ? 0.4 : 0.9) + f - (rooms.get(k) ?? 40) * (b.turn > 9 ? 4 : 2), x, y, { k: 'wait' }); // (nobody waits forever before a door)
    else if (pass === 2 || !goal.length)
      put(-fear(x, y) * 1.1 + f - (goal.length ? Math.min(...goal.map((g) => dist(g, { x, y }))) * (b.turn > 12 ? 2.4 : 1.2) : 0), x, y, { k: 'wait' });
  }
  return best;
}
/** the stretch of road somebody who runs away is about to take */
function runs(b: Battle, u: Unit) {
  const all = reach(b, u, { steps: 98, ignore: true }).all;
  return u.to && all.has(key(b, ...u.to))
    ? path(b, all, ...u.to)
        .slice(3, 12)
        .map(([x, y]) => ({ x, y }))
    : [{ x: u.x, y: u.y }];
}
/** the pens nobody has opened yet */
const shut = (b: Battle) => b.rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === 'Q' && !b.flags[`seen:${x},${y}`] ? [{ x, y }] : [])));
/** how far it is on foot to one of these tiles, whoever stands about (but for `stuck`), with every gate open */
function wayTo(b: Battle, to: [number, number][], /** those who can't be moved out of the way */ stuck: Unit[] = []): Map<number, number> {
  const m = new Map<number, number>(),
    open: [number, number, number][] = to.map(([x, y]) => [0, x, y]);
  while (open.length) {
    open.sort((p, q) => p[0] - q[0]);
    const [c, x, y] = open.shift()!,
      k = key(b, x, y);
    if (m.has(k)) continue;
    m.set(k, c);
    for (const [i, j] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ] as const) {
      const X = x + i,
        Y = y + j,
        l = b.rows[Y]?.[X];
      if (l === undefined) continue;
      const n = (l === 'G' ? 1 : l === 'D' ? 4 : terrain(b, X, Y).cost.foot) + (stuck.some((v) => v.x === X && v.y === Y) ? 12 : 0);
      if (n < 90 && !m.has(key(b, X, Y))) open.push([c + n, X, Y]);
    }
  }
  return m;
}
/** who goes first: whoever strikes from afar, healers last */
export const inTurn = (p: Unit, q: Unit) =>
  (staves(p).length ? 1 : 0) - (staves(q).length ? 1 : 0) ||
  (weapons(q)[0] ? item(weapons(q)[0]!).range![1] : 0) - (weapons(p)[0] ? item(weapons(p)[0]!).range![1] : 0);
export function play(id: string, co: Company, seed = 1, max = 40, watch: Watch = {}): Result {
  const d = BATTLES[id]!,
    b = start(id, co, null, seed),
    low = { v: 1 },
    hits: Record<string, number> = {};
  const team = () => b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy);
  const talk = () => {
    if (d.goal.kind !== 'catch')
      for (const t of d.talks ?? []) {
        const v = byId(b, t.b);
        if (v && v.side === 'enemy' && v.hp > 0 && byId(b, t.a) && dist(byId(b, t.a)!, v) <= 6) {
          joined(v);
        }
      }
  };
  for (const g of Object.values(d.houses ?? {}))
    if (g.join) {
      /* joins once somebody has been there */
    }
  while (b.turn <= max) {
    if (b.turn === 3) b.rows = b.rows.map((r) => r.replaceAll('D', 'i'));
    shift(b);
    call(b);
    begin(b, 'player');
    arrivals(b, 'player', co);
    for (const [k, g] of Object.entries(d.houses ?? {}))
      if (g.join && !b.flags[k]) {
        const [x, y] = k.split(',').map(Number) as [number, number];
        const who = team().find((u) => dist(u, { x, y }) <= 6);
        if (who && !unitAt(b, x, y)) {
          b.flags[k] = true;
          const h = co.units.find((u) => u.id === g.join);
          if (h && !byId(b, h.id)) b.units.push({ ...structuredClone(h), x, y, side: 'player', done: false });
        }
      }
    talk();
    for (let pass = 0; pass < 3; pass++)
      for (const u of [...team()].sort(inTurn)) {
        if (u.done || u.hp <= 0) continue;
        const best = decide(b, u, pass);
        if (pass < 2 && best.s < 0) continue;
        u.x = best.x;
        u.y = best.y;
        const A = best.act;
        if (process.env.TRACE)
          console.log(b.turn, u.id, `${u.hp}/${u.stats.hp}`, `${best.x},${best.y}`, A.k, A.k === 'attack' ? `${A.v.id} ${A.v.hp}` : '', best.s.toFixed(0));
        if (A.k === 'talk') {
          joined(A.v);
        } else if (A.k === 'seize') b.flags.seized = true;
        else if (A.k === 'feat') perform(b, u, A.f);
        else if (A.k === 'read') reads(b);
        else if (A.k === 'leave') depart(b, u);
        else if (A.k === 'free') b.flags[`seen:${u.x},${u.y}`] = true;
        else if (A.k === 'attack') {
          fight(b, u, A.w, A.v);
          hits[u.id] = (hits[u.id] ?? 0) + 1;
        } else if (A.k === 'staff') heals(b, u, A.c, A.v);
        else if (A.k === 'drink') drink(b, u, A.c);
        u.done = true;
        const v = verdict(b);
        if (v) return { won: v === 'won', turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
      }
    // the player on paper gets lost in side rooms; a real one would walk to the throne
    if (b.turn > 16 && d.goal.kind === 'seize' && !b.units.some((v) => v.boss && v.hp > 0))
      return { won: true, turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
    endTurn(b);
    watch.eve?.(b);
    b.phase = 'enemy';
    begin(b, 'enemy');
    arrivals(b, 'enemy');
    enemyTurn(b, 'enemy', watch);
    if (!verdict(b) && b.units.some((u) => u.side === 'ally' && u.hp > 0)) {
      begin(b, 'ally');
      enemyTurn(b, 'ally');
    }
    low.v = Math.min(low.v, ...team().map((u) => u.hp / u.stats.hp));
    const v = verdict(b) ?? ((b.goal.kind === 'hold' || b.goal.kind === 'guard') && b.turn >= b.goal.turns ? 'won' : undefined);
    if (v) return { won: v === 'won', turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
    b.turn++;
  }
  return { won: false, turns: max, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
}
void path;
void cls;
void carried;
void ({} as Reach);
/** what the company looks like after a battle, with weapons made good and those who fell brought back (so that the next battle can be judged by itself) */
export function carryOver(co: Company, r: Result): Company {
  const units = co.units.map((u) => {
    const v = r.b.units.find((q) => q.id === u.id);
    if (!v) return u;
    const w = structuredClone(v);
    w.hp = w.stats.hp;
    w.side = 'player';
    w.carriedBy = w.carries = undefined;
    w.items = w.items.map((c) => ({ id: c.id, uses: item(c).uses }));
    for (const c of u.items) if (!w.items.some((q) => q.id === c.id) && w.items.length < 5) w.items.push({ ...c, uses: item(c).uses });
    return w;
  });
  return { ...co, units, bonds: r.b.bonds, gold: r.b.gold, convoy: r.b.convoy };
}
