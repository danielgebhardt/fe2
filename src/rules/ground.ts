/** Ground that changes from turn to turn: a tide that comes and goes, a gate that opens and shuts. What comes next is always known a turn ahead. */
import { BATTLES, type Def } from '../story/battles.ts';
import { byId, cls, dist, fell, inside, key, reach, roll, setLetter, terrain, unitAt } from './battle.ts';
import { boatsNext, drift } from './feats.ts';
import { snuffed } from './names.ts';
import { aboard } from './setup.ts';
import { scratch } from './notches.ts';
import { next, sink } from './trials.ts';
import type { Battle, Unit } from './types.ts';

/** `rows` is the map in its other state, which begins on turn `first`, lasts `stay[1]` turns, and then the first state comes back for `stay[0]` */
export type Flow = {
  kind: 'tide' | 'gate' | /** boards from boat to boat, taken in here and put out there */ 'planks';
  first: number;
  stay: [number, number];
  rows: string[];
  /** what each state is called at the top of the screen */ names: [string, string];
  /** once this one has fallen it stays in its other state */ until?: string;
};
export const HURT = 5;
/** Ground that people change themselves: a lever turns one part of the map into its other state and back. And water that rises for good once the lead has read what she came for. */
export type Works = {
  /** the size of the map: which part each tile belongs to, blank for none */ map: string[];
  /** the letter of a part before and after */ parts: Record<string, [string, string]>;
  /** by "x,y": which parts a lever turns over, and what it is */ levers: Record<string, { parts: string; text: string }>;
  /** nobody else knows how they work, and what the button says then */ only?: string;
  word?: string;
  /** on this turn the other side turns these parts over itself, if nobody has done it by then */ itself?: { turn: number; parts: string; note: string };
  /** the size of the map, a digit where water will stand: so many turns after the reading */ rise?: string[];
};

/** which state the ground is in on a turn */
export function stateOn(f: Flow, turn: number): 0 | 1 {
  return turn < f.first ? 0 : (turn - f.first) % (f.stay[0] + f.stay[1]) < f.stay[1] ? 1 : 0;
}
const wanted = (b: Battle, f: Flow, turn: number): 0 | 1 => (f.until && (byId(b, f.until)?.hp ?? 0) <= 0 ? 1 : stateOn(f, turn));
/** the tiles that would look different on that turn */
function changes(b: Battle, d: Def, turn: number): [number, number, string][] {
  const f = d.flow;
  if (!f) return [];
  const s = wanted(b, f, turn),
    out: [number, number, string][] = [];
  d.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const o = f.rows[y]![x]!,
        now = b.rows[y]![x]!,
        to = s ? o : c;
      if (c !== o && (now === c || now === o) && now !== to) out.push([x, y, to]);
    }),
  );
  return out;
}
/** what the levers and the rising water make of the map on that turn */
function worked(b: Battle, d: Def, turn: number): [number, number, string][] {
  const w = d.works,
    out: [number, number, string][] = [];
  if (!w) return out;
  d.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      const n = w.rise?.[y]?.[x] ?? ' ',
        p = w.parts[w.map[y]?.[x] ?? ' '],
        under = n !== ' ' && b.read !== undefined && turn - b.read >= Number(n),
        by = w.itself && turn >= w.itself.turn && w.itself.parts.includes(w.map[y]?.[x] ?? ' '),
        to = under ? '~' : p?.[by || b.flags[`part:${w.map[y]![x]}`] ? 1 : 0];
      if (to && b.rows[y]![x] !== to) out.push([x, y, to]);
    }),
  );
  return out;
}
/** the parts of the floor that are gone by that turn */
function fallen(b: Battle, d: Def, turn: number): [number, number, string][] {
  const gone = d.burns ? '!' : 'Z';
  return (d.falls ?? []).flatMap((r, y) =>
    [...r].flatMap((c, x): [number, number, string][] => (c !== ' ' && turn >= Number(c) && b.rows[y]![x] !== gone ? [[x, y, gone]] : [])),
  );
}
/** what will be different when the next turn begins */
export const coming = (b: Battle): [number, number][] => {
  const d = BATTLES[b.id];
  const lamp = snuffed(b);
  if (lamp) return [lamp];
  if (d?.sinks) return next(b);
  return d?.flow || d?.works || d?.falls || d?.boats
    ? [...[...changes(b, d, b.turn + 1), ...worked(b, d, b.turn + 1), ...fallen(b, d, b.turn + 1)].map(([x, y]): [number, number] => [x, y]), ...boatsNext(b)]
    : [];
};
/** what a lever would change, by the way it stands now */
export function turns(b: Battle, x: number, y: number): [number, number][] {
  const w = BATTLES[b.id]?.works,
    l = w?.levers[`${x},${y}`],
    out: [number, number][] = [];
  if (l) w!.map.forEach((r, j) => [...r].forEach((c, i) => void (c !== ' ' && l.parts.includes(c) && out.push([i, j]))));
  return out;
}
/** somebody beside a lever turns it over; the ground follows at once */
export function pull(b: Battle, x: number, y: number): Washed {
  const d = BATTLES[b.id]!;
  for (const p of d.works!.levers[`${x},${y}`]!.parts) b.flags[`part:${p}`] = !b.flags[`part:${p}`];
  setLetter(b, x, y, b.rows[y]![x] === 'Y' ? 'y' : 'Y');
  return become(b, worked(b, d, b.turn));
}
/** what the river did to the boats, and who came with the new ones */
export type Sailed = ReturnType<typeof drift> & { units: Unit[] };
type Washed = {
  tiles: [number, number][];
  washed: { id: string; hurt: number }[];
  /** things that lay there and are gone for good */ burnt?: string[];
}; /** the tiles one can't stay on for long: dry now, and under water as soon as the tide turns */
export function floods(b: Battle): Set<string> {
  const d = BATTLES[b.id],
    f = d?.flow,
    out = new Set<string>();
  if (f?.kind !== 'tide') return out;
  d!.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c !== f.rows[y]![x] && b.rows[y]![x] === c) out.add(`${x},${y}`);
    }),
  );
  return out;
}
/** the map as it is when the water is out */
export const ebb = (b: Battle): string[] => {
  const d = BATTLES[b.id],
    f = d?.flow;
  return f?.kind !== 'tide' ? b.rows : b.rows.map((r, y) => [...r].map((c, x) => (c === f.rows[y]![x] ? d!.rows[y]![x]! : c)).join(''));
};
/** how many turns it stays as it is, this one included; 0 = for good */
export function lasts(b: Battle): number {
  const f = BATTLES[b.id]?.flow;
  if (!f || (f.until && (byId(b, f.until)?.hp ?? 0) <= 0)) return 0;
  const s = stateOn(f, b.turn);
  let n = 1;
  while (n < 40 && stateOn(f, b.turn + n) === s) n++;
  return n;
}
export const flowName = (b: Battle): string => {
  const f = BATTLES[b.id]?.flow;
  return f ? f.names[wanted(b, f, b.turn)] : '';
};

/** the ground as it has to be on this turn. Water carries whoever it catches to the nearest dry tile and bruises them; a gate waits for whoever stands in it. */
export function shift(b: Battle): Washed & { boats?: Sailed } {
  const d = BATTLES[b.id];
  if (d?.sinks) {
    const s = sink(b);
    return { tiles: s.tiles, washed: s.wet };
  }
  if (d?.boats && b.turn > 1) {
    const s = drift(b);
    return { tiles: [], washed: [], boats: { ...s, units: s.came.flatMap((i) => aboard(b, i)) } };
  }
  if (!d?.flow && !d?.works && !d?.falls) return { tiles: [], washed: [] };
  return become(
    b,
    [...changes(b, d, b.turn), ...worked(b, d, b.turn), ...fallen(b, d, b.turn)].filter(([x, y]) => d.flow?.kind !== 'gate' || !unitAt(b, x, y)),
  );
}
/** the tiles from which somebody can still walk to the way out, where a battle has one behind it */
const out = (b: Battle, u: Unit) =>
  b.goal.kind === 'fetch' && BATTLES[b.id]?.works?.rise
    ? reach(b, { ...u, x: b.goal.tiles[0]![0], y: b.goal.tiles[0]![1] }, { steps: 98, ignore: true }).all
    : null;
function become(b: Battle, list: [number, number, string][]): Washed {
  const tiles: [number, number][] = [],
    washed: Washed['washed'] = [],
    burnt: string[] = [];
  for (const [x, y, c] of list) {
    if (c === 'G' && unitAt(b, x, y)) continue; // it waits for whoever stands in it
    setLetter(b, x, y, c);
    tiles.push([x, y]);
  }
  if (tiles.length)
    for (const u of [...b.units]) {
      if (
        u.hp <= 0 ||
        u.carriedBy ||
        (terrain(b, u.x, u.y).cost[cls(u).type] < 90 && !(b.read !== undefined && u.side === 'player' && out(b, u)?.has(key(b, u.x, u.y)) === false))
      )
        continue;
      if (cls(u).thing) {
        u.hp = 0;
        fell(b, u);
        burnt.push(u.id);
        continue;
      }
      const at = dry(b, u);
      if (!at) continue;
      const n = scratch(u, Math.min(HURT, u.hp - 1));
      u.hp -= n;
      [u.x, u.y] = at;
      if (u.carries) {
        const v = byId(b, u.carries)!;
        [v.x, v.y] = at;
      }
      washed.push({ id: u.id, hurt: n });
    }
  return { tiles, washed, burnt };
}
/** the nearest free dry tile; where there is a way out to get to, one that still leads there */
function dry(b: Battle, u: Unit): [number, number] | null {
  const list: [number, number][] = [],
    type = cls(u).type;
  for (let y = 0; y < b.rows.length; y++)
    for (let x = 0; x < b.rows[0]!.length; x++) if (inside(b, x, y) && !unitAt(b, x, y) && terrain(b, x, y).cost[type] < 90) list.push([x, y]);
  const far = ([x, y]: [number, number]) => dist(u, { x, y });
  list.sort((p, q) => far(p) - far(q));
  const ways = out(b, u);
  if (ways) {
    const at = list.find(([i, j]) => ways.has(key(b, i, j)));
    if (at) return at;
  }
  return list[0] ?? null;
}
/** Somebody who doesn't fight reads out a name at the start of each of the company's turns, and every foe goes for that person. Never the same one twice in a row; nobody any more once the reader has fallen. */
export function call(b: Battle): Unit | undefined {
  const d = BATTLES[b.id]?.names;
  if (!d) return;
  const by = byId(b, d.by);
  if (!by || by.hp <= 0) {
    b.mark = undefined;
    return;
  }
  const all = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy),
    can = all.length > 1 ? all.filter((u) => u.id !== b.mark) : all;
  if (!can.length) return;
  const u = (b.turn === 1 && can.find((q) => q.id === d.first)) || can[roll(b, can.length)]!;
  b.mark = u.id;
  return u;
}
/** whom the dogs have in their noses: the one who is hurt worst, by their share of health, once a quarter of it is gone */
export function scent(b: Battle): Unit | undefined {
  const by = BATTLES[b.id]?.scent;
  if (!by || (byId(b, by)?.hp ?? 0) <= 0) return;
  const share = (u: Unit) => u.hp / u.stats.hp;
  return b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && share(u) <= 0.75).sort((p, q) => share(p) - share(q))[0];
}
/** Who gets the paper next: of those who don't have it, the one farthest away from the nearest of the company. */
export function heir(b: Battle): Unit | undefined {
  if (b.goal.kind !== 'paper') return;
  const ours = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy),
    near = (u: Unit) => Math.min(...ours.map((v) => dist(u, v)));
  return b.units
    .filter((u) => u.side === 'enemy' && u.hp > 0 && u.id !== b.paper?.by && !BATTLES[b.id]!.talks?.some((t) => t.b === u.id))
    .sort((p, q) => near(q) - near(p))[0];
}
/** whoever had the paper has fallen: one page is won, and the rest is thrown to the next. Says who has it now. */
export function snatch(b: Battle): Unit | undefined {
  const p = b.paper;
  if (!p || (byId(b, p.by)?.hp ?? 0) > 0 || p.got.includes(p.by)) return;
  p.got.push(p.by);
  const to = heir(b);
  if (b.goal.kind === 'paper' && p.got.length < b.goal.pages && to) p.by = to.id;
  return to;
}
/** whom the foes are after, as long as the reader stands and the person can be got at */
export function marked(b: Battle): string | undefined {
  // the trail is as fresh as the wound while the company moves; it stays where it was found while the foes do
  if (BATTLES[b.id]?.scent && b.phase !== 'enemy') return scent(b)?.id;
  if (!b.mark) return;
  const by = BATTLES[b.id]?.names?.by ?? BATTLES[b.id]?.scent,
    u = byId(b, b.mark);
  return (by && (byId(b, by)?.hp ?? 0) <= 0) || !u || u.hp <= 0 || u.carriedBy ? undefined : b.mark;
}
/** where barricades can stand (`-` in `marks`) and where they stand if nobody moves them (`=`) */
export function bars(d: Def): { all: [number, number][]; first: [number, number][] } {
  const all: [number, number][] = [],
    first: [number, number][] = [];
  d.marks.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === '=' || c === '-') all.push([x, y]);
      if (c === '=') first.push([x, y]);
    }),
  );
  return { all, first };
}
/** carries a barricade to another place, before the battle */
export function carryBar(b: Battle, from: [number, number], to: [number, number]) {
  setLetter(b, ...from, BATTLES[b.id]!.rows[from[1]]![from[0]]!);
  setLetter(b, ...to, 'B');
}
/** a barricade takes two blows: it cracks, then it is gone and the ground under it is as it was */
export function smash(b: Battle, x: number, y: number): 'cracked' | 'broken' {
  if (b.rows[y]![x] === 'B') {
    setLetter(b, x, y, 'b');
    return 'cracked';
  }
  const c = BATTLES[b.id]!.rows[y]![x]!;
  setLetter(b, x, y, 'Bb'.includes(c) ? '.' : c);
  return 'broken';
}
