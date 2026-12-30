/** People who are called by their names: a crowd that has come to fetch its own out of the wrong line, and a company that stands still until its friends wake it. */
import { BATTLES } from '../story/battles.ts';
import { byId, depart, dist, letter, OUT, pair } from './battle.ts';
import type { Battle, Unit } from './types.ts';
import { COUNT, list } from './words.ts';

// ------------------------------------------------------------------ those who seek somebody
export type Pair = { who?: Unit; of: Unit; state: 'open' | 'met' | 'lost' };
const met = (u: Unit) => `found:${u.id}`;
/** everybody who is to be found, by whom, and how it went. Somebody the company has to talk to itself has nobody on the field who seeks them. */
export function pairs(b: Battle): Pair[] {
  return b.units.flatMap((of): Pair[] => {
    const who = b.units.find((u) => u.seeks === of.id);
    if (!who && !of.heeds) return [];
    return [{ who, of, state: b.flags[met(of)] ? 'met' : of.hp <= 0 || (who && who.hp <= 0) || of.carriedBy === OUT ? 'lost' : 'open' }];
  });
}
/** the one somebody has come for, as long as there is still hope */
export const sought = (b: Battle, u: Unit): Unit | undefined => {
  const v = u.seeks ? byId(b, u.seeks) : undefined;
  return v && v.hp > 0 && !v.carriedBy ? v : undefined;
};
/** somebody has come for this one: nobody of the company strikes back at them */
export const missed = (b: Battle, v: Unit) => !!v.heeds || b.units.some((u) => u.seeks === v.id && u.hp > 0);
/** somebody of the company can say this person's name: the one who knows them, or anybody if that one isn't on the field */
export function canName(b: Battle, u: Unit, v: Unit): boolean {
  if (!v.heeds || v.side !== 'enemy' || v.hp <= 0 || v.carriedBy || u.side !== 'player') return false;
  return u.id === v.heeds || !voice(b, v.heeds);
}
/** the one whose voice somebody heeds, as long as they are on the field: without them anybody will do */
const voice = (b: Pick<Battle, 'units'>, id: string): Unit | undefined => b.units.find((u) => u.id === id && u.hp > 0 && u.carriedBy !== OUT);
/** they have found each other, and both leave the field */
export function found(b: Battle, v: Unit, u?: Unit) {
  b.flags[met(v)] = true;
  depart(b, v);
  if (u?.seeks) depart(b, u);
}
/** whoever stands beside the one they have come for */
export const beside = (b: Battle, u: Unit): Unit | undefined => {
  const v = sought(b, u);
  return v && u.hp > 0 && !u.carriedBy && dist(u, v) === 1 ? v : undefined;
};
/** one of the two has fallen: there is nothing left to look for */
export function bereft(b: Battle, dead: Unit) {
  for (const u of b.units) if (u.seeks === dead.id && u.hp > 0 && !u.carriedBy) depart(b, u);
}
/** how many have found each other, and how many still can */
export function reunions(b: Battle): { met: number; open: number; lost: number } {
  const all = pairs(b),
    n = (s: Pair['state']) => all.filter((p) => p.state === s).length;
  return { met: n('met'), open: n('open'), lost: n('lost') };
}

/** one of those who have to be among the found, and who can say their name if nobody has come for them */
export type Must = Pair & { by?: string };
export type Meeting = {
  need: number;
  met: number;
  open: number;
  lost: number;
  turns: number;
  must: Must[];
  /** everything that is asked for has been done; it goes on for the others until the last turn is over */ enough: boolean;
  /** it can't be done any more */ hopeless: boolean;
};
/** How it stands with a goal of the kind `meet`. The verdict, the lines under the goal, the lesson and what is said about a defeat all go by this, so that none of them can promise what another one doesn't keep. */
export function meeting(b: Battle): Meeting | undefined {
  const g = b.goal;
  if (g.kind !== 'meet') return;
  const { met, open, lost } = reunions(b),
    must = pairs(b)
      .filter((p) => g.must.includes(p.of.id))
      .map((p): Must => ({ ...p, ...(p.of.heeds && { by: voice(b, p.of.heeds)?.name ?? 'anybody' }) }));
  return {
    need: g.need,
    met,
    open,
    lost,
    turns: g.turns,
    must,
    enough: met >= g.need && must.every((p) => p.state === 'met'),
    hopeless: met + open < g.need || must.some((p) => p.state === 'lost'),
  };
}
/** who has to be among them, each with a mark: found, still open, or too late */
export const musts = (b: Battle): { name: string; state: Pair['state']; by?: string }[] =>
  (meeting(b)?.must ?? []).map((p) => ({ name: p.of.name, state: p.state, ...(p.state === 'open' && p.by && { by: p.by }) }));
/** how many have found each other, for the line under the goal */
export function meetingTally(m: Meeting): string {
  if (m.enough) return `That is enough. It goes on for the other ${m.open === 1 ? 'one' : COUNT[m.open]} until turn ${m.turns} is over`;
  return `${m.met} of ${m.need} together, ${m.open} on the way${m.lost ? `, ${m.lost} too late` : ''}`;
}
/** what was missing when it was lost */
export function tooLate(m: Meeting): string {
  // somebody who had to be among them is out of reach: that alone is the end of it, whatever the others do
  const gone = m.must.filter((p) => p.state === 'lost').map((p) => p.of.name);
  if (gone.length) return `${list(gone)} had to be among those who are found, and now that can't happen any more.`;
  const who = m.must.filter((p) => p.state !== 'met').map((p) => p.of.name);
  // (two reasons may come together: too few, and somebody who had to be among them)
  return [
    ...(m.met < m.need ? [`Only ${COUNT[m.met]} of the ${COUNT[m.need]} found each other.`.replace('Only no of', 'None of')] : []),
    ...(m.hopeless ? ['Too many of the others can no longer be found.'] : who.length ? [`${list(who)} had to be among them.`] : []),
  ].join(' ');
}
/** the same rule as a sentence, for the page before the battle and the menu: who has to be among them, and who says the name of somebody nobody has come for */
export function askedFor(
  foes: { id?: string; name?: string; heeds?: string }[],
  must: string[],
  there: (id: string) => boolean,
  nameOf: (id: string) => string,
): string {
  const who = must.map((id) => foes.find((f) => f.id === id)!);
  return [
    `${list(who.map((f) => f.name!))} have to be among them.`,
    ...who
      .filter((f) => f.heeds)
      .map((f) =>
        there(f.heeds!)
          ? `Nobody has come for ${f.name}, so ${nameOf(f.heeds!)} has to go there and call that name. If ${nameOf(f.heeds!)} falls, anybody can.`
          : `Nobody has come for ${f.name}, so one of yours has to go there and call that name. Anybody can.`,
      ),
  ].join(' ');
}

// ------------------------------------------------------------------ those who stand still
/** so many words it takes to wake somebody; a friend's voice is enough by itself */
export const CALLS = 2;
export const still = (b: Battle) => b.units.filter((u) => u.held && u.hp > 0);
/** close enough that one call is enough: they have talked to each other at least once between battles */
export const close = (b: Battle, u: Unit, v: Unit) => (b.ranks[pair(u.id, v.id)] ?? 0) > 0;
export const canCall = (b: Battle, u: Unit, v: Unit) =>
  !!v.held && v.hp > 0 && !v.carriedBy && !u.held && u.side === 'player' && (v.id !== BATTLES[b.id]?.held?.last || still(b).length === 1);
/** one more call of this one would be enough */
export const rouses = (b: Battle, u: Unit, v: Unit) => v.held! <= (close(b, u, v) ? CALLS : 1);
/** says somebody's name; tells whether that woke them. They need a moment, and act from the next turn on. */
export function rouse(b: Battle, u: Unit, v: Unit): boolean {
  v.held = Math.max(0, v.held! - (close(b, u, v) ? CALLS : 1)) || undefined;
  if (v.held) return false;
  v.frost = undefined;
  v.done = true;
  return true;
}

// ------------------------------------------------------------------ the cold
/** a fire keeps everybody warm as far as this */
export const WARM = 2;
const warm = (b: Battle, u: Unit) => b.rows.some((r, y) => [...r].some((c, x) => c === 'U' && dist(u, { x, y }) <= WARM));
/** how much the snow would take from somebody if they were still there when the next turn begins */
export function chill(b: Battle, u: Unit): number {
  const c = BATTLES[b.id]?.cold;
  if (!c || u.side === 'enemy' || u.iron || u.hp <= 0 || u.carriedBy || warm(b, u)) return 0;
  const f = u.frost,
    n = f && f.x === u.x && f.y === u.y ? f.n + 1 : 1;
  return n > c.from ? Math.min(c.hurt * (n - c.from), u.hp - 1) : 0;
}
/** a turn in the snow is over: whoever has stood too long on one tile loses health. It never takes the last of it. */
export function freeze(b: Battle): { id: string; hurt: number }[] {
  if (!BATTLES[b.id]?.cold || b.turn < 2) return [];
  const out: { id: string; hurt: number }[] = [];
  for (const u of b.units) {
    if (u.side === 'enemy' || u.iron || u.hp <= 0 || u.carriedBy) continue;
    const hurt = chill(b, u),
      f = u.frost;
    u.frost = warm(b, u) ? undefined : { n: f && f.x === u.x && f.y === u.y ? f.n + 1 : 1, x: u.x, y: u.y };
    if (hurt > 0) {
      u.hp -= hurt;
      out.push({ id: u.id, hurt });
    }
  }
  return out;
}

// ------------------------------------------------------------------ somebody who puts out lamps
/** the lamp that goes out next: the burning one nearest to anybody of the company */
export function snuffed(b: Battle): [number, number] | undefined {
  const by = BATTLES[b.id]?.snuffs;
  if (!by || (byId(b, by)?.hp ?? 0) <= 0) return;
  const ours = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy);
  let best: [number, number] | undefined,
    n = Infinity;
  b.rows.forEach((r, y) =>
    [...r].forEach((_, x) => {
      if (letter(b, x, y) !== 'U') return;
      const d = Math.min(...ours.map((u) => dist(u, { x, y })));
      if (d < n) {
        n = d;
        best = [x, y];
      }
    }),
  );
  return best;
}
