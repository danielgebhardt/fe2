/**
 * A person on paper: plays battles and whole games with the live rules (houses, chests, keys, canto, shops, crests, friends, homecoming, wear).
 * Four of them (`KIND`): careful, plain, careless, and a planner who tries several ways to play each turn. `tests/sim.ts` is the small one that only fights.
 */
import '../e2e/story.ts';
import { spread } from '../src/rules/corners.ts';
import {
  armed,
  batter,
  begin,
  byId,
  canDrink,
  canHelp,
  canRescue,
  rescue,
  canSteal,
  canUse,
  cls,
  depart,
  dist,
  drink,
  drop,
  endTurn,
  fight,
  foes,
  forecast,
  heals,
  inRange,
  isWeapon,
  item,
  key,
  letter,
  mayGo,
  movement,
  path,
  pens,
  pipe,
  promote,
  reach,
  rob,
  setLetter,
  shut,
  spots,
  speed,
  staves,
  terrain,
  unitAt,
  unkey,
  verdict,
  views,
  weapons,
  unlock,
} from '../src/rules/battle.ts';
import { HALT, halted, think, threat } from '../src/rules/ai.ts';
import { asleep } from '../src/rules/column.ts';
import { call, coming, heir, pull, shift, smash } from '../src/rules/ground.ts';
import { again, burned, calls, escape, featsAt, perform, type Feat } from '../src/rules/feats.ts';
import { BATTLES } from '../src/story/battles.ts';
import { found, pairs } from '../src/rules/names.ts';
import { arrivals, carried, hero, hurt, joined, joins, missing, reads, seats, start, type Company } from '../src/rules/setup.ts';
import { mayFight, rarities, talked, talksOpen, wares } from '../src/game/between.ts';
import { homecoming, fresh, newcomers, part, raise, reunited, turnTo, welcome, type Game } from '../src/game/save.ts';
import { byBattle, FIRST, PLACES, WHOLE } from '../src/story/route.ts';
import { CAST } from '../src/story/cast.ts';
import { floorOf } from '../src/rules/notches.ts';
import { ITEMS, CLASSES } from '../src/rules/data.ts';
import { suggest } from '../src/rules/suggest.ts';
import { stays } from '../src/rules/trials.ts';
import { canLift, lift } from '../src/rules/unwilling.ts';
import { unseen } from '../src/rules/dark.ts';
import { useful } from '../src/rules/tower.ts';
import type { Battle, Carried, Unit } from '../src/rules/types.ts';
export { BATTLES, WHOLE, ITEMS, CLASSES, CAST };
export type W = {
  name: string;
  fear: number;
  counter: number;
  leadFear: number;
  hurry: number;
  greed: number;
  pot: number;
  canto: boolean;
  shop: 'good' | 'some' | 'none';
  pick: 'strong' | 'first';
  plan?: number;
  /** picks people up who are too slow by themselves */ carries?: boolean;
  heal: number;
  /** nobody is promoted before this level (10 is the earliest) */ crest?: number;
};
export const KIND: Record<string, W> = {
  careful: { name: 'careful', fear: 1, counter: 0.8, leadFear: 2.2, hurry: 1.2, greed: 1, pot: 0.5, canto: true, shop: 'good', pick: 'strong', heal: 1 },
  // looks at the forecast, not at the Danger button; a little careful with Tamsin
  plain: { name: 'plain', fear: 0.35, counter: 0.6, leadFear: 1.6, hurry: 2, greed: 1, pot: 0.45, canto: false, shop: 'some', pick: 'first', heal: 0.8 },
  careless: { name: 'careless', fear: 0, counter: 0, leadFear: 1, hurry: 4, greed: 0.5, pot: 0.3, canto: false, shop: 'some', pick: 'first', heal: 0.5 },
  planner: {
    name: 'planner',
    fear: 1,
    counter: 0.8,
    leadFear: 2.2,
    hurry: 1.2,
    greed: 1,
    pot: 0.5,
    canto: true,
    shop: 'good',
    pick: 'strong',
    plan: 8,
    heal: 1,
  },
};
export type Fall = {
  id: string;
  turn: number;
  by: string;
  cls: string;
  wpn: string;
  from: number;
  full: number;
  hits: number;
  fresh: boolean;
  phase: string;
  crit: boolean;
  first: boolean;
};
export type Rec = {
  id: string;
  won: boolean;
  why: string;
  turns: number;
  fallen: Fall[];
  low: number;
  avg: number;
  dmg: Record<string, number>;
  kills: Record<string, number>;
  acts: Record<string, number>;
  taken: Record<string, number>;
  wpn: Record<string, number>;
  heal: Record<string, number>;
  pots: number;
  b: Battle;
  seenAll: number;
  /** turns in which nobody struck a blow, and turns after the last blow any of ours took */ quiet: number;
  tail: number;
  /** every fight of the company's with a boss: who, on which turn, whether they went first, and the boss's health before and after */ bosses: {
    id: string;
    by: string;
    turn: number;
    first: boolean;
    from: number;
    to: number;
    full: number;
  }[];
};
type Act = { k: string; v?: Unit; w?: Carried; at?: [number, number]; f?: Feat };
export type Pl = { s: number; x: number; y: number; act: Act };
let TR = false;
export const trace = (v: boolean) => {
  TR = v;
};

const D4 = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
] as const;
/** what one has come for may stand behind a locked door: then it is broken down, key or not */
const besieged = (b: Battle) =>
  b.goal.kind === 'seize' || (b.goal.kind === 'fetch' && b.read !== undefined) || (b.goal.kind === 'boss' && !!(BATTLES[b.id]!.post ?? BATTLES[b.id]!.house));
const hasKey = (u: Unit, what: 'D' | 'X') =>
  u.cls === 'rogue' || u.items.some((i) => (i.id === 'lockpick' && canUse(u, item(i))) || i.id === (what === 'D' ? 'doorkey' : 'chestkey'));
function field(b: Battle, type: string, goals: [number, number][], doors: boolean): Float64Array {
  const w = b.rows[0]!.length,
    h = b.rows.length,
    d = new Float64Array(w * h).fill(999),
    q: number[] = [],
    D = BATTLES[b.id]!,
    stood = new Set(b.units.filter((u) => u.idle === 'spear' && u.hp > 0).map((u) => u.y * w + u.x)),
    planks =
      D.flow?.kind === 'planks'
        ? [D.rows, D.flow.rows].flatMap((m) => m.flatMap((r, y) => [...r].flatMap((c, x) => ('=|'.includes(c) ? [`${x},${y}`] : []))))
        : undefined;
  const cost = (x: number, y: number) => {
    const l = b.rows[y]![x]!;
    if (l === 'D') return doors ? 3 : 999;
    if (l === 'G') return 2;
    if (l === 'B' || l === 'b') return 999;
    const c = terrain(b, x, y).cost[type as 'foot'];
    // (planks that lie there every other time are a way as well)
    if (c >= 90 && planks?.includes(`${x},${y}`)) return 2;
    // (somebody with a lowered spear stands in the way, and one goes around rather than through)
    return c >= 90 ? 999 : stood.has(y * w + x) ? c + 9 : c;
  };
  for (const [x, y] of goals) {
    d[y * w + x] = 0;
    q.push(y * w + x);
  }
  while (q.length) {
    let bi = 0;
    for (let i = 1; i < q.length; i++) if (d[q[i]!]! < d[q[bi]!]!) bi = i;
    const k = q[bi]!;
    q[bi] = q[q.length - 1]!;
    q.pop();
    const x = k % w,
      y = (k / w) | 0,
      c = d[k]! + (d[k] === 0 ? 1 : cost(x, y));
    if (c >= 900) continue;
    for (const [i, j] of D4) {
      const X = x + i,
        Y = y + j;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const n = Y * w + X;
      if (c < d[n]!) {
        if (cost(X, Y) >= 900) continue;
        if (d[n] === 999) q.push(n);
        d[n] = c;
      }
    }
  }
  return d;
}
/** the levers that would still open a gate */
export const closed = (b: Battle): [number, number][] =>
  Object.entries(BATTLES[b.id]!.works?.levers ?? {}).flatMap(([k, l]): [number, number][] => {
    const shut = BATTLES[b.id]!.works!.map.some((r, y) => [...r].some((c, x) => c !== ' ' && l.parts.includes(c) && letter(b, x, y) === 'G'));
    return shut ? [k.split(',').map(Number) as [number, number]] : [];
  });
/** how many sleepers a blow would wake, as something to be afraid of */
const noise = (b: Battle, x: number, y: number, v: Unit) =>
  b.units.filter((u) => u.hp > 0 && asleep(u) && (dist(u, v) <= 1 || dist(u, { x, y }) <= 1)).length * 30;
class Mind {
  risks = new Map<string, Float64Array>();
  fields = new Map<string, Float64Array>();
  foesT: { u: Unit; t: Set<number> }[];
  wet: Set<number>;
  seen: Set<number>;
  /** who stands in the dark: nobody on paper knows more about them than somebody in front of the screen does */ hid: Set<string>;
  doors: boolean;
  keys: boolean;
  d;
  prey?: Unit;
  ahead: [number, number][] = [];
  constructor(
    public b: Battle,
    public w: W,
  ) {
    this.d = BATTLES[b.id]!;
    // nobody waits for ever: from the twelfth turn on even the careful one dares more and more
    if (b.turn > 12) this.w = { ...w, fear: w.fear / (1 + (b.turn - 12) * 0.25) };
    this.hid = unseen(b);
    this.foesT = b.units
      .filter((u) => u.side === 'enemy' && u.hp > 0 && !this.hid.has(u.id) && u.ai !== 'none' && !asleep(u) && !(u.ai === 'watch' && !b.flags.alarm))
      .map((u) => ({ u, t: threat(b, u) }));
    this.wet = new Set(
      coming(b)
        .filter(([x, y]) => terrain(b, x, y).cost.foot < 90)
        .map(([x, y]) => key(b, x, y)),
    );
    this.seen = views(b);
    this.doors = besieged(b) || b.units.some((u) => u.side === 'player' && u.hp > 0 && hasKey(u, 'D'));
    this.keys = b.units.some((u) => u.side === 'player' && u.hp > 0 && hasKey(u, 'D'));
    if (this.d.goal.kind === 'catch') {
      this.prey = byId(b, this.d.goal.id);
      const u = this.prey!;
      const all = reach(b, u, { steps: 98, ignore: true }).all;
      this.ahead = u.to && all.has(key(b, ...u.to)) ? path(b, all, ...u.to).slice(3, 12) : [[u.x, u.y]];
    }
  }
  far(u: Unit, tag: string, goals: () => [number, number][]) {
    const t = cls(u).type,
      k = t + tag;
    let f = this.fields.get(k);
    if (!f) this.fields.set(k, (f = field(this.b, t, goals(), this.doors)));
    return f;
  }
  risk(u: Unit, x: number, y: number) {
    const k = key(this.b, x, y);
    let s = 0;
    for (const { u: f, t } of this.foesT)
      if (f.hp > 0 && t.has(k)) {
        const ws = weapons(f);
        if (!ws.length) continue;
        const px = u.x,
          py = u.y;
        u.x = x;
        u.y = y;
        const i = item(ws[0]!);
        const n = i.range![0];
        const q = forecast(this.b, f, ws[0]!, u, x, y + n);
        u.x = px;
        u.y = py;
        const m = this.b.mark === u.id ? 1 : 1;
        s += (q.a.dmg * q.a.times * q.a.hit * m) / 100;
      }
    return s;
  }
}
function decide(M: Mind, u: Unit, pass: number, canto = false): Pl {
  const b = M.b,
    d = M.d,
    w = M.w,
    g = d.goal,
    r = reach(b, u),
    best: { v: Pl } = { v: { s: -Infinity, x: u.x, y: u.y, act: { k: 'wait' } } };
  const put = (s: number, x: number, y: number, act: Act) => {
    if (s > best.v.s) best.v = { s, x, y, act };
  };
  const guard = g.kind === 'guard' ? g : null,
    hold = g.kind === 'hold' || guard,
    fetch = g.kind === 'fetch' ? g : null,
    out = !!fetch && b.read !== undefined,
    leave = g.kind === 'leave' || out,
    seize = g.kind === 'seize' ? g : null,
    bossDead = !b.units.some((v) => v.boss && v.hp > 0) || !!seize?.turns,
    goes = out && fetch?.who ? u.id === fetch.who : u.lead,
    wanted = new Set(pairs(b).map((p) => p.of.id)),
    carts = g.kind === 'bring' ? b.units.filter((v) => v.side === 'ally' && v.hp > 0 && !v.carriedBy) : [];
  // (one who walks about with the company is looked after by whoever is near, and only as long as there are foes)
  const lives = d.life && b.units.some((v) => v.side === 'enemy' && v.hp > 0) && !(g.kind === 'corners' && (u.lead || spread(b))) ? byId(b, d.life) : undefined,
    halts = b.units.find((v) => v.ai === 'halt');
  const near = b.units.filter((v) => v.side === 'player' && v.hp > 0 && !v.carriedBy && v !== u),
    memo = new Map<number, number>();
  const fear = (x: number, y: number) => {
    if (!w.fear) return 0;
    const k = key(b, x, y);
    let e = memo.get(k);
    if (e === undefined) {
      const q = M.risk(u, x, y),
        m = u.lead || u.guest ? w.leadFear : 1;
      e = (q >= u.hp * 0.85 ? 60 * m + (q - u.hp * 0.85) * 2 : q * 0.8 * m * (0.5 + 0.8 * (1 - (u.hp - q) / u.stats.hp))) * w.fear;
      memo.set(k, e);
    }
    return e;
  };
  const base = (x: number, y: number, k: number) => {
    const t = terrain(b, x, y),
      c = near.length ? Math.min(...near.map((v) => dist(v, { x, y }))) : 0;
    return (
      (t.avo * 0.05 + t.def * 0.6) * (w.fear ? 1 : 0.2) -
      Math.max(0, c - 3) * 2 * (w.fear ? 1 : 0.15) -
      (carts.length ? Math.min(...carts.map((v) => dist(v, { x, y }))) * 0.5 : 0) -
      (M.seen.has(k) ? 45 : 0) -
      (guard ? Math.max(0, dist(guard, { x, y }) - 3) * 2.5 : 0) -
      (lives ? Math.max(0, dist(lives, { x, y }) - 3) * 2.5 : 0) -
      // a line of men between her and those who run
      (halts && !halted(b, halts) ? Math.min(12, Math.max(0, dist(halts, { x, y }) - HALT)) * 0.6 : 0) +
      (doorman && guard.x === x && guard.y === y ? 200 : 0) +
      ((t.heal ?? 0) && u.hp < u.stats.hp * 0.7 ? 6 : 0)
    );
  };
  const guardsOut = leave && w.fear ? b.units.filter((v) => v.boss && v.side === 'enemy' && v.hp > 0 && v.ai === 'hold') : [],
    // (whoever looks at the field doesn't walk to the way out that a leader stands beside, as long as there is another one)
    open = leave ? (fetch ? fetch.tiles : spots(g)).filter(([i, j]) => !guardsOut.some((v) => dist(v, { x: i, y: j }) <= 4)) : [],
    exits = leave ? M.far(u, `exit${guardsOut.length}`, () => (open.length ? open : fetch ? fetch.tiles : spots(g))) : null;
  // (the way leads toward all of them, as one looks for people in the dark; what is weighed and struck are those who can be seen)
  const foesAll = b.units.filter(
      (v) =>
        v.side === 'enemy' &&
        v.hp > 0 &&
        !v.carriedBy &&
        !v.iron &&
        !v.home &&
        !wanted.has(v.id) &&
        !asleep(v) &&
        (!v.idle ||
          g.kind === 'rout' ||
          (leave && v.idle === 'spear' && b.turn > 2 && !!exits && exits[key(b, v.x, v.y)]! < exits[key(b, u.x, u.y)]! + 9 && dist(u, v) <= 3)),
    ),
    foesHere = foesAll.filter((v) => !M.hid.has(v.id)),
    wants = calls(b, u),
    herd = g.kind === 'herd' ? foesHere.filter((v) => v.ai === 'flee') : [];
  // with up to three people left nobody can be spared for foes or houses while a barge is adrift or a door has to be held
  const last = (g.kind === 'boats' || !!guard) && near.length < 3,
    // whoever can take the most stands in the door then
    doorman = guard && last && !near.some((v) => v.hp + v.stats.def * 3 > u.hp + u.stats.def * 3),
    adrift = b.boats?.filter((q) => q.y !== undefined && !q.still && !q.off).length ?? 0;
  const tag = seize && u.lead && bossDead ? 'seat' : 'foe';
  const talkT = (d.talks ?? []).find(
      (t) => (t.a === u.id || t.a === '*') && !b.flags[t.scene] && byId(b, t.b) && byId(b, t.b)!.side !== 'player' && byId(b, t.b)!.hp > 0,
    ),
    tv = talkT && byId(b, talkT.b)!;
  // where somebody without anything to strike is going
  let aimF: Float64Array | null = null,
    aim2: Float64Array | null = null;
  if (M.prey) aimF = M.far(u, 'prey', () => M.ahead);
  else if (g.kind === 'paper') {
    // half of them after whoever has it, the others after whoever gets it next
    const v = byId(b, b.paper!.by)!,
      q = heir(b) ?? v,
      mine = near.filter((n) => dist(n, v) < dist(u, v)).length < 4;
    aimF = M.far(u, mine ? 'paper' : 'heir', () => [mine ? [v.x, v.y] : [q.x, q.y]]);
  } else if (wants.length) {
    // everybody goes for the nearest of these, and clears the way to it
    aimF = M.far(u, `calls${wants.map(([x, y]) => `${x},${y}`).join(' ')}`, () => wants);
    if (g.kind !== 'winch' && !(g.kind === 'moot' && u.lead) && !(u.lead && spread(b)) && foesAll.some(strikes)) {
      aim2 = aimF;
      aimF = M.far(u, 'foe', () => foesAll.filter((v) => strikes(v)).map((v) => [v.x, v.y]));
    }
    // they wait on a landing for the next barge, and nobody runs along behind the last one
    if (last || (g.kind === 'boats' && adrift === 1 && b.boats!.every((q) => q.y !== undefined)))
      aimF = M.far(u, 'landings', () => [
        ...wants,
        ...d.boats!.list.flatMap((o, i): [number, number][] => {
          const at = b.boats![i]!;
          if (at.y === undefined || at.still) return [];
          return b.rows.flatMap((r, y) => (y < at.y! ? [] : [o.x - 1, o.x + o.w].filter((x) => r[x] === 'J').map((x): [number, number] => [x, y])));
        }),
      ]);
  } else if (herd.length) aimF = M.far(u, 'herd', () => herd.map((v) => [v.x, v.y]));
  else if (g.kind === 'free' && shut(b).length) aimF = M.far(u, 'pens', () => shut(b));
  else if (fetch && !out) {
    aimF = M.far(u, 'seat', () => [[fetch.x, fetch.y]]);
    if (!u.lead) {
      aim2 = aimF;
      aimF = M.far(u, 'foe', () => foesAll.map((v) => [v.x, v.y]));
    }
  } else if (tag === 'seat') aimF = M.far(u, 'seat', () => [[seize!.x, seize!.y]]);
  else if (!hold && !leave) {
    const awake = foesAll.filter((v) => strikes(v));
    aimF = M.far(u, 'foe', () => awake.map((v) => [v.x, v.y]));
    const boss = foesAll.find((v) => v.boss);
    if (boss && (seize || g.kind === 'boss' || g.kind === 'save')) aim2 = M.far(u, 'boss', () => [[boss.x, boss.y]]);
  }
  const things: [number, number][] = [];
  if (w.greed && !canto && !last) {
    const all = { ...(d.villages ?? {}), ...(d.houses ?? {}) };
    for (const [k, gift] of Object.entries(all))
      if ((gift.item || gift.gold || gift.join || g.kind === 'free') && !b.flags[`seen:${k}`]) {
        const [x, y] = k.split(',').map(Number) as [number, number];
        if ('HVQ'.includes(letter(b, x, y))) things.push([x, y]);
      }
  }
  // whoever stands right before a door strikes it, also when somebody else has the key: they may be standing in that one's way
  const force = (!M.keys || g.kind === 'boss' || D4.some(([i, j]) => letter(b, u.x + i, u.y + j) === 'D')) && besieged(b) && weapons(u).length > 0,
    keyD = hasKey(u, 'D') || force,
    keyX = hasKey(u, 'X');
  let gate: Float64Array | null = null;
  if (keyD && (w.greed || force) && b.rows.some((r) => r.includes('D'))) {
    const ds: [number, number][] = [];
    b.rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'D') for (const [i, j] of D4) if (terrain(b, x + i, y + j).cost.foot < 90) ds.push([x + i, y + j]);
      }),
    );
    gate = M.far(u, 'doors', () => ds);
  }
  let chest: Float64Array | null = null;
  if (keyX && w.greed && u.cls === 'thief') {
    const cs: [number, number][] = [];
    b.rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === 'X') cs.push([x, y]);
      }),
    );
    if (cs.length) chest = M.far(u, 'chest', () => cs);
  }
  let gifts: Float64Array | null = null;
  if (things.length) {
    const f = M.far(u, 'gifts', () => things);
    const me = key(b, u.x, u.y);
    const others = near.filter((v) => M.far(v, 'gifts', () => things)[key(b, v.x, v.y)]! < f[me]!).length;
    if (others < 1 && f[me]! < 14) gifts = f;
  }
  // a lever that opens a gate: whoever is nearest goes there
  const levers = d.works && !fetch && !canto ? closed(b) : [];
  if (levers.length && !gifts) {
    const f = M.far(u, 'lever', () =>
        levers.flatMap(([x, y]) => D4.map(([i, j]): [number, number] => [x + i, y + j]).filter(([i, j]) => terrain(b, i, j).cost.foot < 90)),
      ),
      me = f[key(b, u.x, u.y)]!;
    if (me < 25 && !near.some((v) => M.far(v, 'lever', () => [])[key(b, v.x, v.y)]! < me)) gifts = f;
  }
  const plays = !!cls(u).plays && !canto,
    // people who walk across by themselves and can be carried: the ones who are slowest and the water is closest to
    walkers = carts.filter((v) => !cls(v).thing && canRescue(u, v)),
    late = (v: Unit) => {
      const f = M.far(v, 'over', () => spots(g))[key(b, v.x, v.y)]!;
      return f / Math.max(1, movement(v)) - Math.max(0, stays(b, v.x, v.y));
    },
    over = u.carries && carts.length + 1 && g.kind === 'bring' ? M.far(u, 'over', () => spots(g)) : null;
  for (const k of r.stop.keys()) {
    if (M.wet.has(k) && d.flow?.kind === 'tide') continue;
    const [x, y] = unkey(b, k),
      f0 = base(x, y, k),
      f = f0 - (exits ? Math.min(60, exits[k]!) * 0.8 : 0);
    if (seize && bossDead && x === seize.x && y === seize.y) {
      if (u.lead) put(1000, x, y, { k: 'seize' });
      else continue;
    }
    if (fetch && !goes && [[fetch.x, fetch.y], ...fetch.tiles].some(([i, j]) => x === i && y === j)) continue;
    if (fetch && !out && u.lead && x === fetch.x && y === fetch.y) put(1000, x, y, { k: 'read' });
    if (d.sinks && stays(b, x, y) <= 1) continue;
    if (over) {
      // (whoever has somebody on their back runs for the shore, and nothing else)
      const shore = spots(g).filter(([i, j]) => dist({ x: i, y: j }, { x, y }) === 1 && !unitAt(b, i, j))[0];
      if (shore) put(900 - fear(x, y) * 0.3, x, y, { k: 'put', at: shore });
      else put(300 - over[k]! * 4 - fear(x, y) * 0.3, x, y, { k: 'wait' });
      continue;
    } else if (!canto)
      for (const v of walkers)
        if (dist(v, { x, y }) === 1 && w.carries !== false) put((movement(v) <= 2 ? 60 : -60) + late(v) * 12 - fear(x, y) * 0.5, x, y, { k: 'pick', v });
    if (canLift(b, u, x, y)) put(140 - fear(x, y) * 0.5, x, y, { k: 'order' });
    if (canto) {
      put(-fear(x, y) * 1.1 + f0 - (exits ? exits[k]! * 2 : 0) - r.stop.get(k)!.cost * 0.01, x, y, { k: 'wait' });
      continue;
    }
    for (const q of featsAt(b, u, x, y))
      put(
        (q.k === 'speak' || q.k === 'pull' ? 1000 : q.k === 'dismiss' ? 45 : q.k === 'sway' ? (q.v.lord!.ear === u.id ? 95 : 70) : 110) - fear(x, y) * 0.6,
        x,
        y,
        {
          k: 'feat',
          f: q,
        },
      );
    if (g.kind === 'winch' && g.tiles.some(([i, j]) => i === x && j === y)) put(34 - fear(x, y) * 0.8, x, y, { k: 'wait' });
    if (w.shop === 'good')
      for (const v of foesHere)
        if (dist(v, { x, y }) === 1 && canSteal(u, v) && v.items.some((c) => c.id === 'purse')) put(75 - fear(x, y) * 0.6, x, y, { k: 'steal', v });
    if (tv && dist(tv, { x, y }) === 1) put(tv === M.prey ? 900 : 80 - fear(x, y) * 0.5, x, y, { k: 'talk', v: tv });
    if (mayGo(b, { ...u, x, y })) put(1000, x, y, { k: 'seize' });
    else if (exits && !fetch && g.kind === 'leave' && g.tiles.some(([i, j]) => i === x && j === y))
      put(
        u.lead
          ? 90 - near.filter((v) => !(g.kind === 'leave' && g.wall !== undefined && v.y > g.wall)).length * 30
          : g.kind === 'leave' && g.wall !== undefined && u.hp > u.stats.hp / 2
            ? 0
            : 90,
        x,
        y,
        { k: 'leave' },
      );
    for (const [i, j] of levers) if (dist({ x, y }, { x: i, y: j }) === 1) put(55 - fear(x, y) * 0.8, x, y, { k: 'lever', at: [i, j] });
    if (plays)
      for (const v of near)
        if (v.done && !cls(v).plays && dist({ x, y }, v) === 1 && (weapons(v).length || staves(v).length))
          put(12 + Math.min(20, power(v) * 0.35) + (foesHere.some((q) => dist(q, v) <= movement(v) + 1) ? 25 : 0) - fear(x, y) * 1.2, x, y, { k: 'play', v });
    if ('HVQ'.includes(letter(b, x, y)) && things.some((t) => t[0] === x && t[1] === y))
      put((g.kind === 'free' ? 70 : 38 * w.greed) - fear(x, y) * 0.8, x, y, { k: 'visit' });
    if (keyX && letter(b, x, y) === 'X') put(45 * w.greed - fear(x, y) * 0.8, x, y, { k: 'chest' });
    if (keyD) for (const [i, j] of D4) if (letter(b, x + i, y + j) === 'D') put(24 - fear(x, y) + f, x, y, { k: 'door', at: [x + i, y + j] });
    for (const v of foesHere) {
      if (!foes(u, v) || !strikes(v)) continue;
      const n = dist({ x, y }, v);
      if (n > 3) continue;
      for (const q of weapons(u)) {
        if (!inRange(item(q), n)) continue;
        const o = forecast(b, u, q, v, x, y);
        if (!o.a.dmg) continue;
        const kill = !floorOf(v) && o.a.dmg * o.a.times >= v.hp,
          p = o.a.hit / 100;
        const s =
          (g.kind === 'paper' ? (b.paper?.by === v.id ? 60 : -18) : 0) +
          (herd.includes(v) ? 28 : 0) +
          (v.ai === 'raze' && g.kind === 'save' ? 24 : 0) +
          (lives && dist(v, lives) <= 4 ? 14 : 0) +
          (carts.some((c) => dist(c, v) <= 6) ? 10 : 0) +
          Math.min(v.hp - floorOf(v), o.a.dmg * o.a.times) * p * 1.7 +
          (o.a.crit / 100) * 5 +
          (kill ? 22 * p : 0) -
          w.counter * (o.d.can ? ((o.d.dmg * o.d.times * o.d.hit) / 100) * (o.d.dmg * o.d.times >= u.hp ? 7 : 1) : 0) -
          fear(x, y) * (kill ? 0.6 : 1) -
          (v.tender ? 14 : 0) -
          (v.idle ? 12 : 0) -
          (leave && !fetch && v.boss && w.fear ? 40 : 0) -
          (d.column ? noise(b, x, y, v) * (w.fear ? 1 : 0.3) : 0) -
          (d.goal.kind === 'leave' && v.ai === 'watch' && !b.flags.alarm && !(kill && p > 0.8) ? 40 : 0) +
          f +
          6 -
          item(q).price / item(q).uses / 40;
        put(s, x, y, { k: 'attack', w: q, v });
      }
    }
    for (const c of staves(u))
      for (const v of near) {
        const i = item(c);
        if (!(i.heal && canHelp(c, v)) || !inRange(i, dist({ x, y }, v)) || v.hp >= v.stats.hp * 0.75) continue;
        put(((v.stats.hp - v.hp) * 1.6 + 8) * w.heal - fear(x, y) - (i.staff === 'physic' ? 6 : 0), x, y, { k: 'staff', w: c, v });
      }
    const pot = u.items.find((c) => item(c).use === 'heal' && item(c).amount! < 50) ?? u.items.find((c) => item(c).use === 'heal');
    if (pot && u.hp < u.stats.hp * w.pot && canDrink(u, item(pot))) put(22 - fear(x, y) + f, x, y, { k: 'drink', w: pot });
    if (exits) {
      if (pass === 2) put(-fear(x, y) * 0.9 + f - exits[k]! * (b.turn > 9 ? 9 : 3) * (w.hurry > 2 ? 1.3 : 1), x, y, { k: 'wait' });
    } else if (pass === 2 || hold) {
      const near1 = staves(u).length && !weapons(u).length ? 0.3 : 1;
      let go = 0;
      if (gate && gate[k]! < 90) go = gate[k]! * 2.4;
      else if (chest && chest[k]! < 90) go = chest[k]! * 2;
      else if (gifts) go = gifts[k]! * 2;
      else if (aimF) go = Math.min(90, aim2 ? Math.min(aimF[k]! * 1, aim2[k]!) * 0.6 + aim2[k]! * 0.4 : aimF[k]!) * w.hurry * (b.turn > 10 ? 2 : 1) * near1;
      put(-fear(x, y) * 1.1 + f - go, x, y, { k: 'wait' });
    }
  }
  return best.v;
}
/** what the careful one would do, for whoever plays by taps (`tests/whim.ts`) */
export const wise = (b: Battle, u: Unit, pass: number): Pl => decide(new Mind(b, KIND.careful!), u, pass);
/** a foe one means to strike: not somebody who can still be talked to, unless they are what the battle is about */
const strikes = (v: Unit) => !CAST[v.id] || !!v.boss;
const inTurn = (p: Unit, q: Unit) =>
  Number(!!cls(p).plays) - Number(!!cls(q).plays) ||
  (staves(p).length && !weapons(p).length ? 1 : 0) - (staves(q).length && !weapons(q).length ? 1 : 0) ||
  (weapons(q)[0] ? item(weapons(q)[0]!).range![1] : 0) - (weapons(p)[0] ? item(weapons(p)[0]!).range![1] : 0);
type Ctx = { rec?: Rec; co: Company; hpAt?: Map<string, number>; hitBy?: Map<string, number> };
function strike(b: Battle, a: Unit, w: Carried, v: Unit, c: Ctx, side: string) {
  const wid = w.id,
    hp0 = [a.hp, v.hp] as const,
    f = fight(b, a, w, v),
    R = c.rec;
  if (!R) return f;
  for (const x of f.blows) {
    const [p, q, id] = x.by === 'a' ? [a, v, wid] : [v, a, f.wd!];
    if (p.side === 'player') {
      R.wpn[id] = (R.wpn[id] ?? 0) + (x.hit || item(id).magic ? 1 : 0);
    }
    void q;
  }
  for (const [p, q, was] of [
    [a, v, hp0[1]],
    [v, a, hp0[0]],
  ] as const)
    if (q.boss && q.side === 'enemy' && p.side === 'player')
      R.bosses.push({ id: q.id, by: p.id, turn: b.turn, first: p === a, from: was, to: q.hp, full: q.stats.hp });
  const add = (m: Record<string, number>, k: string, n: number) => {
    m[k] = (m[k] ?? 0) + n;
  };
  for (const [p, q, was] of [
    [a, v, hp0[1]],
    [v, a, hp0[0]],
  ] as const) {
    const n = Math.max(0, was - q.hp);
    if (p.side === 'player') {
      add(R.dmg, p.id, n);
      if (q.hp <= 0) add(R.kills, p.id, 1);
    }
    if (q.side === 'player') {
      add(R.taken, q.id, n);
      if (n && c.hitBy) c.hitBy.set(q.id, (c.hitBy.get(q.id) ?? 0) + 1);
      if (q.hp <= 0)
        R.fallen.push({
          id: q.id,
          turn: b.turn,
          by: p.id,
          cls: p.cls,
          wpn: x2(f, p === a),
          from: c.hpAt?.get(q.id) ?? was,
          full: q.stats.hp,
          hits: c.hitBy?.get(q.id) ?? 1,
          fresh:
            p.id.includes(`w${b.turn}`) ||
            (b.turn > 1 &&
              p.boss === true &&
              (BATTLES[b.id]!.waves ?? []).some((z) => z.turn === b.turn && z.who.some(([k]) => BATTLES[b.id]!.foes[k]?.id === p.id))),
          phase: side,
          crit: f.blows.some((z) => z.crit && (z.by === 'a') === (p === a)),
          first: b.turn === 1,
        });
    }
  }
  return f;
}
const x2 = (f: { wa?: string; wd?: string }, a: boolean) => (a ? f.wa! : f.wd!) ?? '';
function visit(b: Battle, u: Unit, co: Company) {
  const d = BATTLES[b.id]!,
    k = `${u.x},${u.y}`,
    g = d.villages?.[k] ?? d.houses?.[k];
  if (!g || b.flags[`seen:${k}`]) return;
  b.flags[`seen:${k}`] = true;
  if (g.item) give(b, u, g.item);
  if (g.gold) b.gold += g.gold;
  if (g.join && !byId(b, g.join)) {
    b.flags[k] = true;
    const h = co.units.find((q) => q.id === g.join) ?? hero(g.join);
    for (const [i, j] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ])
      if (!unitAt(b, u.x + i!, u.y + j!) && terrain(b, u.x + i!, u.y + j!).cost.foot < 99) {
        b.units.push({ ...structuredClone(h), x: u.x + i!, y: u.y + j!, side: 'player', done: true, hp: h.stats.hp });
        break;
      }
  }
}
const give = (b: Battle, u: Unit, id: string) => {
  const c = carried(id);
  if (u.items.length < 5) u.items.push(c);
  else b.convoy.push(c);
};
function doAct(b: Battle, u: Unit, p: Pl, c: Ctx, w: W) {
  const r = reach(b, u).stop.get(key(b, p.x, p.y));
  u.spent += r?.cost ?? 0;
  u.x = p.x;
  u.y = p.y;
  const A = p.act,
    R = c.rec,
    d = BATTLES[b.id]!;
  if (TR && R)
    console.log(`T${b.turn} ${u.id} ${u.hp}/${u.stats.hp} @${p.x},${p.y} ${A.k} ${A.v ? `${A.v.id}(${A.v.hp})` : ''} ${A.w?.id ?? ''} s=${p.s.toFixed(0)}`);
  if (A.k === 'attack') {
    strike(b, u, A.w!, A.v!, c, 'player');
    if (R) R.acts[u.id] = (R.acts[u.id] ?? 0) + 1;
  } else if (A.k === 'staff') {
    const h = heals(b, u, A.w!, A.v!);
    if (R) R.heal[u.id] = (R.heal[u.id] ?? 0) + h.n;
  } else if (A.k === 'drink') {
    drink(b, u, A.w!);
    if (R) R.pots++;
  } else if (A.k === 'pick') rescue(u, A.v!);
  else if (A.k === 'put') drop(b, u, ...A.at!);
  else if (A.k === 'order') lift(b);
  else if (A.k === 'seize') b.flags.seized = true;
  else if (A.k === 'feat') perform(b, u, A.f!);
  else if (A.k === 'steal') {
    const i = A.v!.items.findIndex((c) => c.id === 'purse');
    u.items.push(...A.v!.items.splice(i, 1));
  } else if (A.k === 'read') reads(b);
  else if (A.k === 'leave') depart(b, u);
  else if (A.k === 'visit') {
    visit(b, u, c.co);
    if (R) R.seenAll++;
  } else if (A.k === 'lever') pull(b, ...A.at!);
  else if (A.k === 'play') {
    u.done = true;
    pipe(b, u, A.v!);
    return;
  } else if (A.k === 'talk') {
    const t = d.talks!.find((q) => (q.a === u.id || q.a === '*') && q.b === A.v!.id)!;
    b.flags[t.scene] = true;
    if (t.join) {
      joined(A.v!);
      A.v!.done = true;
    }
  } else if (A.k === 'chest' || A.k === 'door') {
    const at = A.at ?? [u.x, u.y],
      X = A.k === 'chest';
    if (A.k === 'door' && !hasKey(u, 'D')) {
      batter(b, at[0], at[1]);
      u.done = true;
      return;
    }
    if (u.cls !== 'rogue') {
      const i = u.items.find((q) => q.id === 'lockpick' && canUse(u, item(q))) ?? u.items.find((q) => q.id === (X ? 'chestkey' : 'doorkey'))!;
      if (--i.uses <= 0) u.items.splice(u.items.indexOf(i), 1);
    }
    if (!X) setLetter(b, at[0], at[1], 'i');
    else {
      unlock(b, u, at[0], at[1]);
      if (R) R.seenAll++;
    }
  }
  if (u.hp > 0 && A.k !== 'wait' && w.canto && cls(u).canto && movement(u) - u.spent > 0 && !u.carriedBy && !verdict(b)) {
    const q = decide(new Mind(b, w), u, 2, true),
      k = reach(b, u).stop.get(key(b, q.x, q.y));
    u.spent += k?.cost ?? 0;
    u.x = q.x;
    u.y = q.y;
  }
  u.done = true;
}
const team = (b: Battle) => b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy);
function ours(b: Battle, w: W, c: Ctx) {
  // once more at the end, for whoever has heard the pipe
  for (const pass of [0, 1, 2, 2])
    for (const u of [...team(b)].sort(inTurn)) {
      if (u.done || u.hp <= 0 || u.carriedBy) continue;
      const p = decide(new Mind(b, w), u, pass);
      if (pass < 2 && p.s < 0) continue;
      if (pass < 2 && p.act.k === 'wait' && !(p.s > 0)) continue;
      doAct(b, u, p, c, w);
      if (verdict(b)) return;
    }
}
function others(b: Battle, side: 'enemy' | 'ally', c: Ctx) {
  for (const u of [...b.units]) {
    if (u.side !== side || u.hp <= 0 || u.done || u.carriedBy) continue;
    do {
      other(b, u, c);
      if (verdict(b)) return;
    } while (again(u));
    u.done = true;
  }
}
function other(b: Battle, u: Unit, c: Ctx) {
  const o = think(b, u),
    [x, y] = o.path[o.path.length - 1]!;
  u.x = x;
  u.y = y;
  const A = o.act;
  if (A.kind === 'attack') {
    const v = byId(b, A.target)!;
    if (TR && c.rec) console.log(`   foe ${u.id} ${u.cls} ${A.weapon.id} @${x},${y} -> ${v.id} ${v.hp}`);
    strike(b, u, u.items.find((q) => q === A.weapon) ?? u.items[0]!, v, c, 'enemy');
  } else if (A.kind === 'staff') heals(b, u, A.staff, byId(b, A.target)!);
  else if (A.kind === 'raze') {
    b.flags[`seen:${A.x},${A.y}`] = true;
    if (letter(b, A.x, A.y) === 'Q') setLetter(b, A.x, A.y, 'q');
    else {
      b.flags.razed = true;
      setLetter(b, A.x, A.y, 'r');
    }
  } else if (A.kind === 'loot') rob(b, u, A.x, A.y);
  else if (A.kind === 'meet') found(b, byId(b, A.target)!, u);
  else if (A.kind === 'smash') smash(b, A.x, A.y);
  else if (A.kind === 'leave') {
    if (u.side === 'ally') depart(b, u);
    else escape(b, u);
  }
}
/** everything up to the next turn of the player */
let WAVE: Opt['wave'],
  CALM = false;
function rest(b: Battle, c: Ctx, dodge = false): string | undefined {
  endTurn(b);
  for (const u of b.units) if (u.side === 'player') u.done = false;
  begin(b, 'enemy');
  if (c.rec) {
    c.hpAt = new Map(b.units.map((u) => [u.id, u.hp]));
    c.hitBy = new Map();
  }
  for (const a of arrivals(b, 'enemy')) {
    WAVE?.(b, a.units);
    if (dodge) for (const u of a.units) u.done = true;
  }
  if (!CALM || b.turn > 1) others(b, 'enemy', c);
  let v = verdict(b);
  if (v) return v;
  if (b.units.some((u) => u.side === 'ally' && u.hp > 0 && !u.carriedBy)) {
    begin(b, 'ally');
    others(b, 'ally', c);
    if ((v = verdict(b))) return v;
  }
  b.turn++;
  return verdict(b);
}
const dawn = (b: Battle, c: Ctx) => {
  shift(b);
  call(b);
  begin(b, 'player');
  arrivals(b, 'player', c.co);
};
const judge = (b: Battle, fell0: number) => {
  const v = verdict(b);
  const P = b.units.filter((u) => u.side === 'player' && (u.hp <= 0 || !u.carriedBy));
  let s = v === 'won' ? 400 : v === 'lost' ? -900 : 0;
  for (const u of P) s += u.hp <= 0 ? -120 : (u.hp / u.stats.hp) * 14;
  for (const u of b.units) if (u.side === 'enemy' && u.hp > 0) s -= 9 + (u.hp / u.stats.hp) * 9 + (u.boss ? 14 : 0);
  if (b.goal.kind === 'bring') for (const u of b.units) if (u.side === 'ally') s += u.hp <= 0 ? -150 : u.carriedBy ? 40 : (u.hp / u.stats.hp) * 20;
  const life = BATTLES[b.id]!.life && byId(b, BATTLES[b.id]!.life!);
  if (life) s += (life.hp / life.stats.hp) * 120;
  if (b.goal.kind === 'save') s -= burned(b) * 120;
  if (b.goal.kind === 'free') {
    const p = pens(b);
    s += p.open * 60 - p.lost * 80;
  }
  if (b.goal.kind === 'fetch') {
    const l = P.find((u) => u.lead),
      [x, y] = b.read === undefined ? [b.goal.x, b.goal.y] : b.goal.tiles[0]!;
    if (l) s -= Math.min(60, dist(l, { x, y }) * 2) - (b.read === undefined ? 0 : 60);
  }
  if (b.goal.kind === 'leave') {
    for (const u of P) if (u.hp > 0) s -= u.y < 24 ? (28 - u.y) * 1.2 : 0;
  }
  void fell0;
  return s;
};
export type Opt = {
  dodge?: boolean;
  calm?: boolean;
  max?: number;
  picked?: string[] | null;
  tweak?: (b: Battle) => void;
  lost?: string[];
  wave?: (b: Battle, units: Unit[]) => void;
};
export function battle(id: string, co: Company, w: W, seed: number, o: Opt = {}): Rec {
  const b = start(id, co, o.picked ?? null, seed, undefined, o.lost ?? []);
  WAVE = o.wave;
  CALM = !!o.calm;
  o.tweak?.(b);
  const R: Rec = {
      id,
      won: false,
      why: '',
      turns: 0,
      fallen: [],
      low: 1,
      avg: 1,
      dmg: {},
      kills: {},
      acts: {},
      taken: {},
      wpn: {},
      heal: {},
      pots: 0,
      b,
      seenAll: 0,
      quiet: 0,
      tail: 0,
      bosses: [],
    },
    c: Ctx = { rec: R, co };
  let blows = 0,
    struck = 0;
  const count = () => Object.values(R.acts).reduce((s, n) => s + n, 0) + Object.values(R.taken).reduce((s, n) => s + n, 0),
    hurt = () => Object.values(R.taken).reduce((s, n) => s + n, 0);
  let harm = 0;
  const end = (v: string) => {
    if (hurt() > harm) struck = b.turn;
    R.tail = b.turn - struck;
    R.won = v === 'won';
    R.turns = b.turn;
    if (!R.won) R.why = b.units.some((u) => u.lead && u.hp <= 0) ? 'lead' : v === 'lost' ? 'goal' : 'time';
    return R;
  };
  const all0 = b.units.filter((u) => u.side === 'player').length;
  void all0;
  const max = o.max ?? 40;
  while (b.turn <= max) {
    if (b.turn > 1 && count() === blows) R.quiet++;
    blows = count();
    if (hurt() > harm) {
      struck = b.turn - 1;
      harm = hurt();
    }
    dawn(b, c);
    let ww = w;
    if (w.plan) {
      // tries several ways to play the turn, each with other dice than the real ones, and takes the best
      let bs = -1e9;
      const alts: Partial<W>[] = [
        {},
        { fear: 0.5 },
        { fear: 1.8 },
        { fear: 0.25, hurry: 2 },
        { fear: 3, hurry: 0.5 },
        { hurry: 0, fear: 1.3 },
        { fear: 0.7, hurry: 3 },
        { fear: 1.3, counter: 1.5 },
      ].slice(0, w.plan);
      for (const a of alts) {
        let s = 0;
        const N = 2;
        const v = { ...w, ...a, plan: undefined } as W;
        for (let i = 0; i < N; i++) {
          const t = structuredClone(b);
          t.seed = (seed * 31 + b.turn * 977 + i * 7919 + 5) >>> 0;
          const cc: Ctx = { co };
          ours(t, v, cc);
          if (!verdict(t)) rest(t, cc, o.dodge);
          s += judge(t, 0) / N;
        }
        if (s > bs) {
          bs = s;
          ww = v;
        }
      }
    }
    ours(b, ww, c);
    let v = verdict(b);
    if (v) return end(v);
    v = rest(b, c, o.dodge) as typeof v;
    const T = team(b);
    if (T.length) {
      R.low = Math.min(R.low, ...T.map((u) => u.hp / u.stats.hp));
      R.avg = Math.min(
        R.avg,
        b.units.filter((u) => u.side === 'player').reduce((s, u) => s + (u.carriedBy ? 1 : Math.max(0, u.hp) / u.stats.hp), 0) /
          b.units.filter((u) => u.side === 'player').length,
      );
    }
    if (v) return end(v);
  }
  return end('time');
}
// ------------------------------------------------------------------ between the battles
export type Life = Game & { log: any[]; bought: Record<string, number>; spent: number; earned: number; promoted: Record<string, string> };
export const power = (u: Unit) => {
  const w = armed(u);
  return (
    (w ? u.stats.pow + item(w).mt! : 0) * (speed(u, w && item(w)) >= 10 ? 1.4 : 1) +
    u.stats.def * 0.8 +
    u.stats.res * 0.4 +
    u.stats.hp * 0.35 +
    u.stats.spd * 0.6 +
    (staves(u).length ? 14 : 0) +
    (cls(u).tier === 2 ? 3 : 0)
  );
};
const wscore = (u: Unit, id: string) => {
  const i = item(id),
    over = Math.max(0, i.wt! - u.stats.con);
  return i.mt! * 1.3 + i.hit! * 0.08 + i.crit! * 0.12 - Math.min(over, u.stats.spd) * 1.3 + (i.range![1] > 1 && i.range![0] === 1 ? 1 : 0);
};
export let PATHS: Record<string, string> = {};
export function camp(g: Life, w: W, next: string) {
  const co = g.co,
    U = co.units;
  // friends talk
  for (let t = talksOpen(g); t.length; t = talksOpen(g)) for (const q of t) talked(g, q);
  const goods = wares(g);
  const all = () => [...U.flatMap((u) => u.items.map((c) => ({ c, from: u.items as Carried[] }))), ...co.convoy.map((c) => ({ c, from: co.convoy }))];
  const sell = (c: Carried, from: Carried[]) => {
    const v = item(c).price ? Math.floor((item(c).price * (c.uses / item(c).uses)) / 2) : 0;
    from.splice(from.indexOf(c), 1);
    co.gold += v;
    g.earned += v;
  };
  // everything that isn't a weapon somebody can use goes to where it helps
  if (goods.size) for (const { c, from } of all()) if (item(c).use === 'sell') sell(c, from);
  for (const { c, from } of all())
    if (item(c).use === 'boost') {
      const s = item(c).stat!;
      const v = [...U]
        .filter((u) => !u.lead || s !== 'mov')
        .sort((p, q) => power(q) - power(p))
        .find((u) => (s === 'mov' ? true : u.stats[s as 'pow'] + 2 <= cls(u).cap[s as 'pow']));
      if (v) {
        from.splice(from.indexOf(c), 1);
        drink({} as Battle, Object.assign(v, { items: [c, ...v.items] }), c);
      }
    }
  const crest = () => all().find(({ c }) => item(c).use === 'promote');
  for (;;) {
    const q = [...U].filter((u) => u.level >= (w.crest ?? 10) && canDrink(u, ITEMS.crest!)).sort((p, r) => r.level - p.level)[0];
    if (!q) break;
    let cr = crest();
    if (!cr && goods.has('crest') && co.gold >= 10000 && w.shop === 'good') {
      co.gold -= 10000;
      g.spent += 10000;
      g.bought.crest = (g.bought.crest ?? 0) + 1;
      co.convoy.push(carried('crest'));
      cr = crest();
    }
    if (!cr) break;
    cr.from.splice(cr.from.indexOf(cr.c), 1);
    const to = PATHS[q.id] ?? cls(q).to![0]!;
    promote(q, to);
    g.promoted[q.id] = `${to}@${next}`;
  }
  // weapons
  const buy = (id: string, to: Carried[]) => {
    const p = item(id).price;
    if (!goods.has(id) || p > co.gold) return false;
    co.gold -= p;
    g.spent += p;
    g.bought[id] = (g.bought[id] ?? 0) + 1;
    to.push(carried(id));
    return true;
  };
  // the one good thing of every town, once there is gold to spare
  if (w.shop !== 'none')
    for (const [id, mark] of rarities(g))
      if (co.gold >= item(id).price * (w.shop === 'good' ? 1.4 : 2) && U.some((u) => canUse(u, item(id)))) {
        const q = item(id).price;
        co.gold -= q;
        g.spent += q;
        g.bought[id] = (g.bought[id] ?? 0) + 1;
        g.seen.push(mark);
        co.convoy.push(carried(id));
      }
  const rank = [...U].sort((p, q) => Number(!!q.lead) - Number(!!p.lead) || power(q) - power(p));
  for (const u of U)
    for (const c of [...u.items])
      if (!canUse(u, item(c)) && c.id !== 'chestkey' && c.id !== 'doorkey') {
        u.items.splice(u.items.indexOf(c), 1);
        co.convoy.push(c);
      }
  for (const u of rank) {
    if (!Object.keys(cls(u).kinds).length) continue;
    const kinds = Object.keys(cls(u).kinds),
      mine = () => u.items.filter((c) => isWeapon(item(c)) && canUse(u, item(c))),
      uses = () => mine().reduce((s, c) => s + c.uses, 0);
    for (const kind of kinds)
      if (kind !== 'staff') {
        // better things from the wagon
        for (const c of [...co.convoy].filter((c) => item(c).kind === kind && canUse(u, item(c))).sort((p, q) => wscore(u, q.id) - wscore(u, p.id))) {
          if (u.items.length >= 5) break;
          const best = Math.max(0, ...mine().map((m) => wscore(u, m.id)));
          if (wscore(u, c.id) > best + 0.3 || uses() < 25) {
            co.convoy.splice(co.convoy.indexOf(c), 1);
            u.items.push(c);
          }
        }
      }
    if (cls(u).kinds.staff !== undefined && staves(u).reduce((s, c) => s + c.uses, 0) < 14) {
      const c = co.convoy.find((q) => item(q).kind === 'staff' && item(q).heal && canUse(u, item(q)));
      if (c) {
        co.convoy.splice(co.convoy.indexOf(c), 1);
        // (nobody has more than two hands and a bag)
        if (u.items.length >= 5) co.convoy.push(...u.items.splice(u.items.map((q) => item(q).kind !== 'staff').lastIndexOf(true), 1));
        u.items.push(c);
      } else for (const id of ['mend', 'heal']) if (canUse(u, item(id)) && u.items.length < 5 && buy(id, u.items)) break;
    }
    const need = w.shop === 'good' ? 25 : 14,
      opts = () => [...goods].filter((id) => isWeapon(item(id)) && canUse(u, item(id))).sort((p, q) => wscore(u, q) - wscore(u, p));
    if (w.shop !== 'none' && kinds.some((k) => k !== 'staff')) {
      const best = Math.max(
        0,
        ...mine()
          .filter((c) => c.uses > 6)
          .map((m) => wscore(u, m.id)),
      );
      const o = opts().filter((id) => item(id).price <= co.gold * (w.shop === 'good' ? 0.5 : 0.35));
      const up = o[0];
      if (up && u.items.length < 5 && (uses() < need || (w.shop === 'good' && wscore(u, up) > best + 1.2))) buy(up, u.items);
      if (!mine().some((c) => item(c).range![1] >= 2) && u.items.length < 5 && w.shop === 'good') {
        const t = o.find((id) => item(id).range![1] >= 2 && item(id).range![0] === 1);
        if (t && co.gold > 1500) buy(t, u.items);
      }
      if (!mine().length) {
        const t = opts().filter((id) => item(id).price <= co.gold)[0];
        if (t && u.items.length < 5) buy(t, u.items);
      }
    }
    u.items.sort(
      (p, q) =>
        Number(isWeapon(item(q)) && canUse(u, item(q))) - Number(isWeapon(item(p)) && canUse(u, item(p))) ||
        (isWeapon(item(p)) && isWeapon(item(q)) ? wscore(u, q.id) - wscore(u, p.id) : 0),
    );
  }
  for (const u of rank) {
    if (u.items.some((c) => item(c).use === 'heal') || u.items.length >= 5) continue;
    const c = co.convoy.find((q) => item(q).use === 'heal');
    if (c) {
      co.convoy.splice(co.convoy.indexOf(c), 1);
      u.items.push(c);
    } else if (w.shop !== 'none' && co.gold > 900) buy('vulnerary', u.items);
  }
  const f = U.find((u) => u.cls === 'thief' && !u.items.some((c) => c.id === 'lockpick'));
  if (f) {
    const c = co.convoy.find((q) => q.id === 'lockpick');
    if (c && f.items.length < 5) {
      co.convoy.splice(co.convoy.indexOf(c), 1);
      f.items.push(c);
    }
  }
  // what nobody needs is sold, except good things for later
  if (w.shop === 'good' && goods.size)
    for (const c of [...co.convoy])
      if (isWeapon(item(c)) && !U.some((u) => cls(u).kinds[item(c).kind as 'sword'] !== undefined && !canUse(u, item(c))) && c.uses < 12) sell(c, co.convoy);
}
export function choose(g: Life, w: W, id: string): string[] | null {
  const d = BATTLES[id]!,
    later = joins(d),
    ill = hurt(d, g.co.units),
    all = g.co.units.filter((u) => !later.has(u.id) && u.id !== ill),
    fixed = Object.values(d.start),
    mine = new Set(all.map((u) => u.id)),
    must = fixed.filter((q) => mine.has(q)),
    slots = seats(d, missing(d, g.co.units, g.lost)) + must.length;
  if (all.length <= slots) return null;
  const list = d.rule
    ? [...all].sort((p, q) => Number(useful(d.rule!, q)) - Number(useful(d.rule!, p)) || (w.pick === 'strong' ? power(q) - power(p) : 0))
    : w.pick === 'strong'
      ? [...all].sort((p, q) => power(q) - power(p))
      : all;
  if (w.pick === 'first') return [...suggest(g, all, new Set(must), slots, d.rule)];
  const on = new Set(must);
  for (const u of list) if (on.size < slots) on.add(u.id);
  return [...on];
}
export function newLife(casual: boolean): Life {
  return { ...fresh(1, casual), log: [], bought: {}, spent: 0, earned: 0, promoted: {} } as Life;
}
export function before(g: Life, id: string) {
  welcome(g, byBattle(id).joins ?? [], hero);
}
export function after(g: Life, id: string, r: Rec) {
  const p = byBattle(id),
    gold0 = g.co.gold;
  homecoming(g, r.b);
  g.earned += g.co.gold - gold0;
  welcome(g, newcomers(g, id));
  for (const h of p.leaves ?? []) {
    const i = g.co.units.findIndex((u) => u.id === h);
    if (i >= 0) {
      g.co.convoy.push(...g.co.units[i]!.items);
      g.co.units.splice(i, 1);
    }
  }
  part(g, p);
  raise(g, p);
  if (!g.done.includes(id)) g.done.push(id);
  if (!BATTLES[id]!.guests) g.last = r.b.units.filter((u) => u.side === 'player').map((u) => u.id);
  g.known = [...new Set([...g.known, ...g.co.units.map((u) => u.id)])];
}
/** the battles in the order somebody plays them, each part of the tower as soon as its door is open */
export function way(o: { sides: boolean; tower?: boolean }): string[] {
  const p = PLACES.find((q) => q.floors);
  if (!p?.higher) return WHOLE.filter((q) => o.sides || !byBattle(q).side);
  const ids = p.floors!,
    steps = [{ floor: ids[0]!, needs: p.needs }, ...p.higher!].map((h) => ids.indexOf(h.floor)),
    last = [p.needs, ...p.higher!.map((h) => h.needs)].map((n) => n.reduce((a, c) => (WHOLE.indexOf(a) > WHOLE.indexOf(c) ? a : c)));
  return WHOLE.flatMap((q) => [q, ...(o.tower && last.includes(q) ? ids.slice(steps[last.indexOf(q)]!, steps[last.indexOf(q) + 1]) : [])]).filter(
    (q) => o.sides || !byBattle(q).side,
  );
}
/** the whole game once; a battle that is lost is tried again, up to `tries` times, then played by the careful one */
export function life(
  w: W,
  o: {
    sides: boolean;
    casual: boolean;
    seed: number;
    reset?: boolean;
    tower?: boolean;
    /** the last battle anybody asks about */ until?: string;
    won?: (g: Life, id: string, r: Rec) => void;
    each?: (g: Life, id: string) => void;
  },
): Life {
  const g = newLife(o.casual),
    route = way(o);
  for (const id of route) {
    // (a place that stays shut, or a floor nobody waits on any more)
    if (!mayFight(g, id)) {
      if (byBattle(id).side || byBattle(id).floors) continue;
      throw new Error(`${id} can't be gone to, with ${g.done.join(' ')} won`);
    }
    turnTo(g, byBattle(id).troop);
    if (id !== FIRST.battle) camp(g, w, id);
    before(g, id);
    o.each?.(g, id);
    let r: Rec | null = null,
      n = 0,
      best: Rec | null = null;
    const T = o.reset ? 12 : 8;
    while (n < T) {
      r = battle(id, reunited(g, id), w, (o.seed * 7919 + n * 104729 + id.charCodeAt(0) * 31 + id.charCodeAt(1) * 1013) >>> 0, {
        picked: choose(g, w, id),
        lost: g.lost,
      });
      n++;
      if (r.won) {
        if (!o.reset || !r.fallen.length) {
          best = r;
          break;
        }
        if (!best || r.fallen.length < best.fallen.length) best = r;
      }
    }
    const forced = !best;
    if (!best)
      for (let k = 0; k < 30 && !best; k++) {
        const q = battle(id, reunited(g, id), { ...KIND.careful!, name: 'forced' }, (o.seed * 53 + k * 7907) >>> 0, {
          picked: choose(g, KIND.careful!, id),
          lost: g.lost,
        });
        if (q.won) best = q;
      }
    // (GO=1 goes on in any case, to look at a battle behind one that is still too hard)
    if (!best && process.env.GO) best = r;
    if (!best) {
      g.log.push({ id, dead: true });
      // nobody has to win a battle at the side: it is left alone, and the story goes on
      if (byBattle(id).side) continue;
      return g;
    }
    const lv = Object.fromEntries(g.co.units.map((u) => [u.id, u.level + (cls(u).tier === 2 ? 20 : 0)]));
    g.log.push({
      id,
      tries: n,
      forced,
      turns: best.turns,
      fell: best.fallen.map((f) => f.id),
      low: best.low,
      avg: best.avg,
      gold: g.co.gold,
      lv,
      dmg: best.dmg,
      kills: best.kills,
      acts: best.acts,
      taken: best.taken,
      wpn: best.wpn,
      heal: best.heal,
      pots: best.pots,
      came: best.b.units.filter((u) => u.side === 'player').map((u) => u.id),
      seen: best.seenAll,
    });
    o.won?.(g, id, best);
    after(g, id, best);
    if (id === o.until) return g;
  }
  return g;
}
