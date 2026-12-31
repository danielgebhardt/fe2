/** What a game remembers, and where it is kept: three books, each written in all the time. */
import { KEY } from '../name.ts';
import { cls, emptied, gain, grow, pair, perfect, promote, putBy, rested, stores, unstore, verdict, whyLost, witnessed } from '../rules/battle.ts';
import { carried, hero, joined, mark, MOST_SHORT, onTheWay, returning, start, type Company } from '../rules/setup.ts';
import { best, MOST_AHEAD, rank } from '../rules/pace.ts';
import { BOOK, TOP } from '../rules/book.ts';
import { NOTICES } from './due.ts';
import { drop, forget } from './said.ts';
import { sane } from '../rules/notches.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { BONDS, CAST } from '../story/cast.ts';
import { BATTLES } from '../story/battles.ts';
import { ITEMS, CLASSES } from '../rules/data.ts';
import { byBattle, FIRST, landOf, latest, nextOf, open, PLACES, promised, TROOPS, type Place } from '../story/route.ts';
import { MOST_EVENINGS } from './between.ts';
/** the company that isn't being played now, with everything that is its own */
export type Half = {
  units: Unit[];
  gold: number;
  convoy: Carried[];
  at: string;
  last: string[];
  fought: string[];
  evenings: number;
};
/** what is written down about a battle that was won: for the diary, and for whoever makes the battles */
export type Entry = {
  id: string;
  turns: number;
  /** who was on the field */ went: string[];
  /** and who was down at the end */ fell: string[];
  /** how often a turn was taken back */ back: number;
  /** begun anew */ anew: number;
  /** who brought down the most, and how many */ most?: [id: string, n: number];
  level: number;
};
export type Game = {
  v: 1;
  slot: number;
  co: Company;
  /** battles won */ done: string[];
  /** the place the company stands at */ at: string;
  seconds: number;
  turns: number;
  born: number;
  saved: number;
  /** a new number whenever a game is put into a slot, so that nothing said in one that went on from the same beginning is taken for this one's past */ branch: number;
  /** on the way into or out of a battle: what has to be told next */ next?: {
    id: string;
    part: 'before' | 'after';
    picked: string[] | null;
    /** what happened in the battle that the scene afterwards asks about (`if saw:awake`) */ saw?: string[];
    /** who has practiced in the meantime, and what level they are at now */ practiced?: [id: string, level: number][];
  };
  battle?: Battle;
  /** the same battle as it stood when the player's turn began, to go back to */ round?: Battle;
  /** and as it stood one turn before that */ before?: Battle;
  /** lost, and nothing chosen yet: the way back is still open */ defeat?: { id: string; picked: string[] | null; why?: string };
  picked?: string[] | null;
  /** what has been said or shown once */ seen: string[];
  /** who came along the last time there was a choice, and who had been asked by then: a new face is always suggested once */ last: string[];
  /** who was on the field in the last battle, whether there was a choice or not */ fought: string[];
  known: string[];
  /** what a battle earned and nobody has been told yet */ news?: {
    id: string;
    came?: string;
    gone?: string[];
    raised?: string[];
    /** and for whom there is a ring instead, since a crest did it before */ ring?: string[];
    practiced?: [id: string, level: number][];
    /** a floor of the tower that was won before: nothing else was earned */ again?: boolean;
    /** the notices have been read, and what comes after them (the last pages) hasn't */ told?: boolean;
  };
  /** the last pages, as far as they have been read */ page?: number;
  /** who fell for good */ lost: string[];
  /** who has gone their own way for a while, with everything they have */ away: Unit[];
  /** whose company is being played, where a story has two */ troop?: string;
  /** and the other one, once it has set out */ other?: Half;
  /** evenings in camp that nobody has spent yet */ evenings: number;
  /** every battle that was won */ diary: Entry[];
  /** in the battle that is going on: turns taken back, and how often it was begun again */ tries?: { id: string; back: number; anew: number };
};
/** the other company takes over: it sets out now if it hasn't been seen before */
export function turnTo(g: Game, troop: string | undefined) {
  if (!troop || !TROOPS[troop] || g.troop === troop) return;
  const t = TROOPS[troop],
    { units, gold, convoy } = g.co,
    { at, last, fought, evenings } = g,
    q = g.other ?? { units: t.units.map(hero), gold: t.gold, convoy: [], at: t.at, last: [], fought: [], evenings: 0 };
  g.other = { units, gold, convoy, at, last, fought, evenings };
  g.co.units = q.units;
  g.co.gold = q.gold;
  g.co.convoy = q.convoy;
  g.at = q.at;
  g.last = q.last;
  g.fought = q.fought;
  g.evenings = q.evenings;
  g.troop = troop;
}
/** everybody there is, in either company or on their own way */
export const everybody = (g: Game): Unit[] => [...g.co.units, ...g.away, ...(g.other?.units ?? [])];
export const SLOTS = [1, 2, 3];
const key = (n: number) => `${KEY}.save${n}.v1`; // book 0 is only for trials
export const fresh = (slot: number, casual: boolean): Game => ({
  v: 1,
  slot,
  co: { units: FIRST.units.map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual },
  done: [],
  at: FIRST.at,
  seconds: 0,
  turns: 0,
  born: Date.now(),
  saved: 0,
  branch: 0,
  seen: [],
  lost: [],
  away: [],
  last: [],
  fought: [],
  known: [],
  evenings: 0,
  diary: [],
  ...(FIRST.troop && { troop: FIRST.troop }),
  next: { id: FIRST.battle, part: 'before', picked: null },
});
/** puts a kept game right, whatever version wrote it; nothing at all = it can't be read */
export function repair(q: unknown, slot: number): Game | null {
  const g = q as Game;
  if (!g || g.v !== 1 || !g.co || !Array.isArray(g.co.units)) return null;
  const base = fresh(slot, !!g.co.casual),
    out: Game = { ...base, ...g, slot, co: { ...base.co, ...g.co } };
  sound(out, base);
  sound(out.co, base.co);
  if (!Array.isArray(g.done)) out.done = wonBy(g);
  out.next = g.next; // on the map there is nothing to come next, and a new game's prologue must not be put in its place
  out.co.units = out.co.units.filter((u) => u && CLASSES[u.cls]);
  out.away = out.away.filter((u) => u && CLASSES[u.cls] && !out.co.units.some((v) => v.id === u.id));
  for (const u of [...out.co.units, ...out.away]) {
    person(u);
    joined(u); // Wren once kept what she only had while she ran away
    rested(u); // older versions kept what was left of somebody's last turn
  }
  out.co.convoy = things(out.co.convoy);
  if (out.troop && !TROOPS[out.troop]) out.troop = FIRST.troop;
  if (out.other !== undefined) {
    const q: Half = { ...out.other };
    if (!PLACES.some((p) => p.id === q.at)) q.at = FIRST.at;
    for (const [k, v] of Object.entries({ units: [], convoy: [], last: [], fought: [] })) if (!Array.isArray(q[k as 'last'])) q[k as 'last'] = v;
    for (const k of ['gold', 'evenings'] as const) if (!(Number.isFinite(q[k]) && q[k] >= 0)) q[k] = 0;
    q.units = q.units.filter((u) => u && CLASSES[u.cls] && !out.co.units.some((v) => v.id === u.id));
    for (const u of q.units) {
      person(u);
      joined(u);
      rested(u);
    }
    q.convoy = things(q.convoy);
    if (out.troop && q.units.some((u) => u.lead)) {
      heirloom(q.units, q.convoy);
      out.other = q;
    } else delete out.other;
  }
  if (!(Number.isInteger(out.evenings) && out.evenings >= 0)) out.evenings = 0;
  out.diary = out.diary.filter((e) => e && BATTLES[e.id] && Array.isArray(e.went) && Array.isArray(e.fell) && Number.isFinite(e.turns));
  if (out.tries && !(Number.isInteger(out.tries.back) && Number.isInteger(out.tries.anew))) delete out.tries;
  out.done = out.done.filter((d) => BATTLES[d]);
  if (!PLACES.some((p) => p.id === out.at)) out.at = FIRST.at;
  if (!out.co.units.some((u) => u.lead)) return null;
  heirloom([...out.co.units, ...out.away], out.co.convoy);
  for (const k of ['battle', 'round', 'before'] as const) out[k] = whole(out[k], out);
  // a battle that is won never comes again: games kept on the map were once sent back into the prologue (only the floors of the tower can be fought again)
  if (out.battle && out.done.includes(out.battle.id) && !out.battle.rule) {
    out.battle = undefined;
    out.picked = null;
  }
  if (out.battle || !BATTLES[out.defeat?.id ?? '']) out.defeat = undefined;
  if (out.next?.part === 'after') out.defeat = undefined; // won: a version of 2026-12-26 wrote down a defeat beside it
  if (out.defeat) out.next = undefined;
  // versions before 2026-12-28 could keep a turn that began with the battle lost already: it is a defeat, and the turn before it is the one to go back to
  if (out.battle && !out.battle.over && verdict(out.battle) === 'lost') {
    const q = out.battle;
    out.defeat = { id: q.id, picked: out.picked ?? null, why: whyLost(q) };
    out.battle = out.next = undefined;
  }
  for (let i = 0; i < 2; i++)
    if (out.round && verdict(out.round) === 'lost') {
      out.round = out.before;
      out.before = undefined;
    }
  const now = out.battle ?? (out.defeat && out.round);
  if (out.round && (out.round.id !== (out.battle?.id ?? out.defeat?.id) || out.round.turn !== (now?.turn ?? 0) - (now?.dawn ? 1 : 0))) out.round = undefined;
  if (out.before && (out.before.id !== out.round?.id || out.before.turn !== out.round.turn - 1)) out.before = undefined;
  if (out.news && !BATTLES[out.news.id]) out.news = undefined;
  const names = (l: unknown): string[] => [l].flat().filter((h): h is string => typeof h === 'string' && !!CAST[h]);
  const raised = names(out.news?.raised);
  if (out.news?.raised) out.news.raised = raised;
  // (it was once kept as the thing itself, for the only one there could be)
  if (out.news?.ring) out.news.ring = [out.news.ring].flat().includes(RING) ? (byBattle(out.news.id).raises ?? []) : names(out.news.ring);
  for (const n of [out.next, out.news]) {
    const l: unknown = n?.practiced;
    if (!n || l === undefined) continue;
    const told = (Array.isArray(l) && l.every((q) => Array.isArray(q) && CAST[q[0]] && Number.isInteger(q[1])) ? l : []) as [string, number][],
      // (an older version may have written down a level that came before the last step)
      now = levelsNow(out.co.units, told, raised);
    if (now.length) n.practiced = now;
    else delete n.practiced;
  }
  if (out.page !== undefined && !(Number.isInteger(out.page) && out.page > 0)) delete out.page;
  if (out.next && (!BATTLES[out.next.id] || out.done.includes(out.next.id))) out.next = undefined;
  return out;
}
/** only what is a thing: one that can't be read must not cost the whole game */
const things = (l: unknown): Carried[] =>
  (Array.isArray(l) ? (l as (Carried | null)[]) : [])
    .filter((c): c is Carried => !!c && Object.hasOwn(ITEMS, c.id))
    .map((c) => (Number.isFinite(c.uses) ? c : { ...c, uses: ITEMS[c.id]!.uses }));
/** a part that isn't of the kind it should be is as in a new game; the rest stays */
function sound<T extends object>(o: T, base: T) {
  for (const k of Object.keys(base) as (keyof T)[]) {
    if (k === 'next' || k === 'units') continue;
    if (typeof o[k] !== typeof base[k] || o[k] === null || Array.isArray(o[k]) !== Array.isArray(base[k])) o[k] = base[k];
  }
}
/** somebody with everything a person needs: what can't be read is as it was when they came */
function person(u: Unit, was: Unit = CAST[u.id] ? hero(u.id) : hero(FIRST.units[0]!)) {
  const { name, level, exp, stats, hp, wexp, side, x, y, done, spent } = was; // the rest may be missing on purpose
  u.items = things(u.items);
  sound<object>(u, { name, level, exp, stats: { ...stats }, hp, wexp: { ...wexp }, side, x, y, done, spent });
  sound(u.stats, stats);
  if (u.trained !== undefined && !(Number.isInteger(u.trained) && u.trained >= 10 && u.trained <= 20)) delete u.trained;
  if (u.notches !== undefined && !sane(u.notches)) delete u.notches;
  if (u.stored !== undefined && !(Number.isFinite(u.stored) && u.stored > 0)) delete u.stored;
}
/** the battles that must have been won, going by where the company is */
function wonBy(g: Game): string[] {
  const out = new Set<string>(),
    add = (p?: Place) => {
      for (const id of p?.needs ?? [])
        if (!out.has(id)) {
          out.add(id);
          add(PLACES.find((q) => q.battle === id));
        }
    };
  const id = g.battle?.id ?? g.next?.id ?? g.defeat?.id;
  if (id) add(PLACES.find((p) => p.battle === id || p.floors?.includes(id)));
  else {
    const p = PLACES.find((q) => q.id === g.at);
    add(p);
    if (p?.battle && !p.side) out.add(p.battle);
  }
  return [...out];
}
/** what never wears out is as good as new, also in a game in which it was once worn down or used up */
function heirloom(
  /** everybody there is, also those who stay at home or are away */ units: Unit[],
  wagon: Carried[],
  /** in the tower: what everybody had when they came */ aside?: Carried[],
) {
  for (const i of Object.values(ITEMS))
    if (i.lasting && units.some((u) => u.id === i.only)) {
      // versions before 2026-12-29 didn't look in the bags of those who had stayed at home, and put a second one into the wagon
      while (!aside && i.only && [...units.flatMap((u) => u.items), ...wagon].filter((c) => c.id === i.id).length > 1) {
        const l = wagon.some((c) => c.id === i.id)
          ? wagon
          : (units.find((u) => u.id !== i.only && u.items.some((c) => c.id === i.id)) ?? units.find((u) => u.id === i.only)!).items;
        l.splice(l.map((c) => c.id).lastIndexOf(i.id), 1);
      }
      const all = [...units.flatMap((u) => u.items), ...wagon, ...(aside ?? [])].filter((c) => c.id === i.id);
      if (all.length) for (const c of all) c.uses = i.uses;
      // (what they set out with; something they have been given is only there if they have been given it)
      else if (CAST[i.only!]?.items.some((c) => c.id === i.id)) wagon.push({ id: i.id, uses: i.uses });
    }
}
/** a kept battle with everything a battle needs, or nothing: what is missing is as it is when that battle begins */
function whole(b: Battle | undefined, g: Game): Battle | undefined {
  if (!b || !BATTLES[b.id] || !Array.isArray(b.units) || !b.units.some((u) => u.lead) || b.units.some((u) => !CLASSES[u?.cls])) return undefined;
  const base = start(b.id, g.co, null),
    out = { ...base, ...b };
  sound(out, base);
  // (how short of people the company was is only known from the day it set out: some may be on their way, and more may have fallen since)
  out.ahead = typeof b.ahead === 'number' && b.ahead > 0 ? Math.min(MOST_AHEAD, b.ahead) : undefined; // (their men are on the field already: kept before 2026-12-28, they are as they were)
  out.stern = b.stern === true ? true : undefined; // (whoever comes later is as the page before that battle said)
  out.few = typeof b.few === 'number' && b.few > 0 ? Math.min(MOST_SHORT, b.few) : undefined;
  if (!['player', 'enemy', 'ally'].includes(out.phase)) out.phase = 'player';
  if (!out.goal.kind || out.goal.kind === base.goal.kind) out.goal = base.goal; // (a battle goes by its rules as they are now)
  if (out.rows.length !== base.rows.length || out.rows.some((r) => typeof r !== 'string' || r.length !== base.rows[0]!.length)) out.rows = base.rows;
  out.report = Array.isArray(out.report) ? out.report.filter((n) => n && out.units.some((u) => u.id === n.who) && (!n.item || ITEMS[n.item])) : undefined;
  out.untold = Array.isArray(out.untold) ? out.untold.filter((k) => Object.hasOwn(NOTICES, String(k).replace(/:\d+$/, ''))) : undefined;
  if (!out.untold?.length) delete out.untold;
  if (!out.units.some((u) => u.id === out.put && u.hp > 0 && !u.carriedBy)) delete out.put;
  if (base.boats) out.boats = base.boats.map((q, i) => (typeof (out.boats?.[i]?.y ?? 0) === 'number' && out.boats?.[i] ? out.boats[i]! : q));
  for (const u of out.units) {
    const was = base.units.find((v) => v.id === u.id);
    person(u, was);
    if (u.lord && !(Array.isArray(u.lord.heard) && typeof u.lord.words === 'number')) u.lord = was?.lord;
    if (was?.post) u.post = true; // (kept before 2026-12-28, the first men at a gate weren't counted among those who hold it)
    if (u.side === 'player') {
      const { held, frost } = u; // (these are only over when the battle is)
      joined(u);
      if (typeof held === 'number') u.held = held;
      if (frost && typeof frost.n === 'number') u.frost = frost;
    }
    if (u.guest && !b.marked) mark(BATTLES[b.id]!, u); // (kept before 2026-12-28: what they have of the kind they brought is taken for it, as it was then)
    // (kept before 2026-12-27, a battle didn't say who in it had come back)
    if (u.side === 'player' && BATTLES[b.id]!.returns && g.away.some((v) => v.id === u.id)) u.back = true;
  }
  out.convoy = things(out.convoy);
  if (out.aside) for (const k of Object.keys(out.aside)) out.aside[k] = things(out.aside[k]);
  if (out.phase === 'player' && onTheWay(out)) out.flags.more = true;
  heirloom(
    [...out.units, ...[...g.co.units, ...g.away].filter((u) => !out.units.some((v) => v.id === u.id))],
    out.convoy,
    out.aside && Object.values(out.aside).flat(),
  );
  return out;
}
const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, t: string | null) => {
  try {
    if (t === null) localStorage.removeItem(k);
    else localStorage.setItem(k, t);
    return true;
  } catch {
    return false;
  }
};
const parse = (t: string | null, slot: number) => {
  try {
    return t ? repair(JSON.parse(t), slot) : null;
  } catch {
    return null;
  }
};
/** a text that can't be read is copied before anything can be written over it */
const spoiled = (slot: number) => `${KEY}.damaged.${slot}.v1`;
/** the text of a game as this window read or wrote it last. Never read again later: by then it may be another window's. */
const stood = new WeakMap<Game, string>();
export function load(slot: number): Game | null {
  const t = read(key(slot)),
    g = parse(t, slot);
  if (t && !g && read(spoiled(slot)) !== t) write(spoiled(slot), t);
  if (t && g) stood.set(g, t);
  return g;
}
/** there is something in this slot, but it can't be read */
export const damaged = (slot: number) => !!read(key(slot)) && !load(slot);

// when each slot was last written, by whatever window did it: a second window with an older game must not write over a newer one
const stamp = (slot: number) => `${KEY}.stamp.${slot}.v1`;
/** a game that couldn't be kept, as it was then (whoever tries again later may be in the middle of a step); `clash` = because another window has gone on with it */
let pending: { g: Game; copy: Game; clash: boolean } | null = null,
  /** the game that is being played here */ mine: Game | null = null,
  tell: (bad: boolean) => void = () => {},
  clash = () => {};
/** what isn't kept, or nothing if everything is */
export const unsaved = (): Game | null => pending?.copy ?? null;
/** told when the storage begins to refuse, and again when the game is kept (or given up) */
export const onTrouble = (f: (bad: boolean) => void) => {
  tell = f;
};
/** somebody else has written in this slot since this window did; nothing more is written until `insist` */
export const onClash = (f: () => void) => {
  clash = f;
};
function hold(g: Game, by: boolean, text = JSON.stringify(g)) {
  const was = pending;
  pending = { g, copy: JSON.parse(text) as Game, clash: by };
  if (was?.g === g && was.clash === by) return;
  if (by) clash();
  else tell(true);
}
function free() {
  if (!pending) return;
  pending = null;
  tell(false);
}
/** when this slot was last written or erased. The time stands in the game itself as well: the two are written one after the other, and the second one may fail. */
function written(slot: number): number {
  let own = 0;
  try {
    own = Number((JSON.parse(read(key(slot)) ?? 'null') as Partial<Game> | null)?.saved) || 0;
  } catch {
    // it can't be read, so it can't say when
  }
  return Math.max(own, Number(read(stamp(slot))) || 0);
}
/** writes it, whatever is there now */
function put(g: Game): boolean {
  const was = g.saved;
  g.saved = Math.max(Date.now(), written(g.slot) + 1);
  const text = JSON.stringify(g);
  if (!write(key(g.slot), text)) {
    g.saved = was;
    return false;
  }
  stood.set(g, text);
  write(stamp(g.slot), String(g.saved)); // (the game is kept, whether there is room for this or not)
  return true;
}
const overtaken = (g: Game) => !!g.slot && written(g.slot) > g.saved;
/** true only if it stands in its slot now */
export function keep(g: Game): boolean {
  const late = overtaken(g) || (pending?.clash === true && pending.g === g);
  if (late || !put(g)) {
    hold(g, late);
    return false;
  }
  mine = g;
  free();
  return true;
}
/** may anything that belongs to this game be written beside it? Not as long as the game itself isn't kept, nor once another one stands in its place. */
export const holds = (g: Game) => pending?.g !== g && !overtaken(g);
/**
 * Something was written by another window. Looking at the time and writing are two steps, so two windows that do it in the same moment can both get through (there is no lock that doesn't make
 * everybody wait): whichever of them doesn't stand in the slot afterwards hears of it here and still has its game, and asks. Only a window that is closed before it hears of it can lose what it wrote.
 */
export function elsewhere() {
  if (!mine?.slot || pending?.clash) return;
  const text = stood.get(mine);
  if (read(key(mine.slot)) !== (text ?? null)) hold(mine, true, pending ? JSON.stringify(pending.copy) : text);
}
function stands(q: NonNullable<typeof pending>) {
  q.g.saved = q.copy.saved;
  q.g.branch = q.copy.branch;
  stood.set(q.g, stood.get(q.copy)!);
  mine = q.g;
  free();
}
/** once more what couldn't be written */
export function retry(): boolean {
  const q = pending;
  if (!q) return true;
  if (q.clash) return false;
  if (overtaken(q.g)) {
    q.clash = true;
    clash();
    return false;
  }
  if (!put(q.copy)) return false;
  stands(q);
  return true;
}
/** this window's game and not the one from another window, which is set aside; false = there is no room for that, and nothing was replaced */
export function insist(): boolean {
  const q = pending;
  if (!q) return true;
  if (!settle(q.copy, q.copy.slot)) return false;
  stands(q);
  return true;
}
/** the player goes on with this game; another window may have done so since it was read */
export function plays(g: Game) {
  mine = g;
  elsewhere();
}
/** the player has left the game, whether it is kept or not */
export function left() {
  if (pending) drop(); // (what was said since the last save goes with it)
  mine = null;
  free();
}
export function erase(slot: number) {
  const when = written(slot);
  write(key(slot), null);
  write(stamp(slot), String(Math.max(Date.now(), when + 1)));
  forget(slot);
}

// one game that a new one took the place of can be brought back
const ASIDE = `${KEY}.before.v1`;
export const aside = (): Game | null => parse(read(ASIDE), 1);
/** Puts a game into a slot. The one that was there is set aside first; if there is no room for that or for the new one, nothing is replaced. True only if the new one stands there. */
export function settle(g: Game, slot: number): boolean {
  const text = read(key(slot)),
    old = load(slot) ? text : null,
    was = read(ASIDE),
    branch = g.branch;
  if (text && !old && read(spoiled(slot)) !== text) return false;
  if (old && !(write(ASIDE, old) && read(ASIDE) === old)) return false;
  g.slot = slot;
  g.branch = Math.floor(Math.random() * 2 ** 50) + 1;
  if (put(g)) {
    forget(slot); // (what was said there belongs to another game, or to a later part of this one)
    return true;
  }
  g.branch = branch;
  if (!text) g.saved = written(slot); // (an empty slot remembers when it was erased, and that isn't another window)
  // (A write that fails changes nothing. If something else stands there now, another window has just put it there: it is left alone, and so is what was set aside.)
  if (old && read(key(slot)) === text && read(ASIDE) === old) write(ASIDE, was);
  return false;
}
/** what stands in a slot, as it is */
export const raw = (slot: number) => read(key(slot));
/** games that couldn't be read once and can be now: an update may have learned how */
export const mended = (): Game[] =>
  SLOTS.flatMap((n) => {
    const t = read(spoiled(n)),
      g = parse(t, n);
    return g && SLOTS.every((q) => load(q)?.born !== g.born) ? [g] : [];
  });
export const newest = () =>
  SLOTS.map(load)
    .filter((g): g is Game => !!g)
    .sort((a, b) => b.saved - a.saved)[0] ?? null;
/** levels as somebody would have gained them anyway, as long as they are `behind`; what they have learned toward the next one stays */
function practice(u: Unit, behind: () => boolean, b: Pick<Battle, 'seed'>, /** no more levels than this at once */ most = Infinity) {
  for (let n = 0; n < most && behind() && u.level < TOP(); n++) {
    const exp = u.exp;
    u.exp = 0;
    gain(b, u, 100);
    u.exp = u.level < TOP() ? exp : 0;
    if (u.level >= 20 && stores(u)) putBy(u, exp);
  }
  u.hp = u.stats.hp;
}
/** Whoever joins is at most two levels behind the best eight, as far as their level goes, or they would only ever stay at home. Never less than they are by themselves. Says who it was. */
export function arrive(g: Game, u: Unit): Unit {
  const others = g.co.units.filter((v) => v.id !== u.id);
  const goal = Math.floor(best(others)) - 2;
  if (others.length >= 8) practice(u, () => rank(u) < goal, { seed: (g.done.length * 7919 + u.id.length * 104729 + u.id.charCodeAt(0)) >>> 0 });
  return u;
}
/** they come along from now on, unless they are there already or have fallen; says who is new (`returning`: whoever left before has emptied their bags then) */
export function welcome(g: Game, ids: string[], as: (id: string) => Unit = returning): string[] {
  const news = ids.filter((h) => !g.co.units.some((u) => u.id === h) && !g.lost.includes(h));
  for (const h of news) g.co.units.push(arrive(g, as(h)));
  return news;
}
/** every level somebody has ever gained, those before the promotion as well */
const learned = (u: Unit) => (cls(u).tier === 2 ? (u.trained ?? 10) : 0) + u.level;
/**
 * Nobody stays more than two levels behind the others, as far as their level goes: neither whoever stays at home, nor whoever is taken along to learn (or taking somebody along would be the worst way to train them). Says who has gained levels by it.
 * Whoever waited for level 20 before being promoted stands at 20 (`rank`) until the new class has caught up. For them every level they have ever gained counts, so that they go on from the first battle after it, step by step; by `rank` they would stand still for ten levels of the others, and then get ten at once.
 * Whoever isn't promoted yet gets the last two levels up to 20 in the same way, or they would stand just short of it for as long. (Only those two: by all levels ever gained everybody at home would be pulled up too far, `tools/levels.ts`.) Two levels a battle are the most for anybody.
 */
export function catchUp(g: Game, fought: Set<string>, b: Battle, /** those `arrive` takes care of */ but: string[] = []): [id: string, level: number][] {
  const went = g.co.units.filter((u) => fought.has(u.id));
  if (!went.length) return [];
  if (BOOK.long) return atHome(g, went, b, but);
  // the one in the middle counts, so that a single veteran pulls nobody up
  const goal = (by: (u: Unit) => number) => went.map(by).sort((p, q) => p - q)[(went.length - 1) >> 1]! - 2,
    far = goal(rank),
    long = goal(learned),
    out: [string, number][] = [];
  for (const u of g.co.units.filter((v) => !but.includes(v.id))) {
    const was = u.level,
      two = cls(u).tier === 2,
      behind = !two
        ? () => u.level < (far >= 18 ? long : far)
        : (u.trained ?? 10) > 10
          ? () => learned(u) < long && (rank(u) < far || u.trained! > 10 + u.level)
          : () => rank(u) < far;
    practice(u, behind, b, 2);
    if (u.level > was) out.push([u.id, u.level]);
  }
  return out;
}
/** On the long scale: whoever wasn't on the field goes up to two levels below the lower middle of those who were, by two levels at most. Whoever fought has their experience. */
function atHome(g: Game, went: Unit[], b: Battle, but: string[]): [id: string, level: number][] {
  const mark = went.map((u) => u.level).sort((p, q) => p - q)[(went.length - 1) >> 1]! - 2;
  return g.co.units.flatMap((u): [string, number][] => {
    if (went.includes(u) || but.includes(u.id)) return [];
    const was = u.level;
    practice(u, () => u.level < mark, b, 2);
    return u.level > was ? [[u.id, u.level]] : [];
  });
}
/** some of the company go their own way after a battle, and take along what they carry. Says who. */
export function part(g: Game, p: Place): string[] {
  if (!p.parts) return [];
  const { who, first, or } = p.parts,
    all = first.some((id) => g.co.units.some((u) => u.id === id)) ? who : [...who, or],
    gone = g.co.units.filter((u) => all.includes(u.id));
  g.away.push(...gone);
  g.co.units = g.co.units.filter((u) => !gone.includes(u));
  return gone.map((u) => u.id);
}
/** promoted by the story after a battle, without a crest; says for whom it is anything new */
export function raise(g: Game, p: Place): string[] {
  const all = g.co.units.filter((u) => p.raises?.includes(u.id) && CLASSES[u.cls]!.tier === 1);
  for (const u of all) {
    promote(u, CLASSES[u.cls]!.to![0]!);
    unstore(u);
    u.hp = u.stats.hp;
  }
  return all.map((u) => u.id);
}
/** what somebody gets in its place whom a crest has promoted before */
export const RING = 'powerring';
/** the company as a battle needs it in which those who went away come back */
export const reunited = (g: Game, id: string): Company =>
  BATTLES[id]?.returns && g.away.length ? { ...g.co, units: [...g.co.units, ...g.away], back: g.away.map((u) => u.id) } : g.co;
/** friends who come through the same battle get a little closer, wherever they stood */
function together(b: Battle) {
  const p = b.units.filter((u) => u.side === 'player' && u.hp > 0 && CAST[u.id]);
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (BONDS[pair(p[i]!.id, p[j]!.id)]) grow(b, p[i]!.id, p[j]!.id, 1);
}
/** for the scenes between battles: who is there (and what else they ask about), and who is gone */
export function told(g: Game, /** on the field, and not in the scene before it */ field = false): [string[], string[]] {
  // whoever has gone their own way is neither here nor able to speak, except where they come back
  const back = field && BATTLES[(g.battle ?? g.next)?.id ?? '']?.returns,
    saw = [...(g.next?.saw ?? []).map((q) => `saw:${q}`), ...g.seen.filter((q) => q.startsWith('saw:'))],
    hurt = g.lost.filter((id) => CAST[id]?.plot),
    // struck down by the company before they could come along
    fell = (id: string) => !CAST[id]!.plot && saw.some((q) => q.endsWith(`fell:${id}`)),
    met = (id: string) => g.lost.includes(id) || everybody(g).some((u) => u.id === id);
  return [
    [
      ...[...g.co.units, ...(back ? g.away : [])].map((u) => u.id),
      ...hurt,
      ...Object.keys(CAST)
        .filter((id) => !met(id) && !fell(id))
        .map((id) => `new:${id}`),
      ...g.done.map((id) => `won:${id}`),
      ...saw,
      ...hurt.map((id) => `hurt:${id}`),
      ...(g.next ? convinced(g, g.next.id).map((id) => `comes:${id}`) : []),
    ],
    [...g.lost.filter((id) => !hurt.includes(id)), ...(back ? [] : g.away.map((u) => u.id)), ...(g.other?.units.map((u) => u.id) ?? [])],
  ];
}
/** those who come along after a battle only if the company has given them a reason to (`Place.trusts`) */
export const convinced = (g: Game, id: string): string[] => {
  const t = byBattle(id)?.trusts;
  if (!t || g.co.units.some((u) => u.id === t.who) || g.lost.includes(t.who)) return [];
  return t.of.some((c) => g.seen.some((q) => q.startsWith(`saw:${c}:struck:`) && Number(q.split(':')[3]) <= t.most)) ? [t.who] : [];
};
/** everybody who joins the company once this battle is over */
export const newcomers = (g: Game, id: string): string[] =>
  [...promised(id), ...convinced(g, id)].filter((h) => !g.co.units.some((u) => u.id === h) && !g.lost.includes(h));
/** the places that can be gone to: a side battle about somebody waits while they are gone, for good or for now */
export const ways = (g: Game): Place[] => {
  const missing = [...g.lost, ...g.away.map((u) => u.id)];
  const now = nextOf(g.done);
  if (now?.now) return [now];
  const land = g.troop && landOf(g.troop, g.done);
  return PLACES.filter(
    (p) =>
      open(p, g.done, missing) &&
      latest(p, g.done, missing) === p &&
      (!land || p === now || (p.land === land && (!p.troop || p.troop === g.troop || g.done.includes(p.battle!)))),
  );
};
/** a battle begins as this game has it: with those who are there, and in the tower without what has been taken from a floor before */
export function enter(g: Game, id: string, picked: string[] | null, seed: number): Battle {
  const b = start(id, g.co, picked, seed, undefined, g.lost);
  if (b.rule)
    emptied(
      b,
      Object.keys(BATTLES[id]!.chests ?? {}).filter((at) => g.seen.includes(`took:${id}:${at}`)),
    );
  return b;
}
/** Who came along the last time, as far as they are still here: for the marks and the order of the company. (Games of older versions only know whom the player had chosen.) */
export const lately = (g: Game): string[] => {
  const here = (l: string[]) => l.filter((id) => g.co.units.some((u) => u.id === id)),
    l = here(g.fought);
  return l.length ? l : here(g.last);
};
/** what the diary says about a battle */
function entry(g: Game, b: Battle): Entry {
  const ours = b.units.filter((u) => u.side === 'player'),
    most = Object.entries(b.felled ?? {}).sort((p, q) => q[1] - p[1])[0],
    lv = ours.map((u) => u.level),
    t = g.tries?.id === b.id ? g.tries : undefined;
  return {
    id: b.id,
    turns: b.turn,
    went: ours.map((u) => u.id),
    fell: ours.filter((u) => u.hp <= 0).map((u) => u.id),
    back: t?.back ?? 0,
    anew: t?.anew ?? 0,
    ...(most && { most }),
    level: Math.round((lv.reduce((p, q) => p + q, 0) / Math.max(1, lv.length)) * 10) / 10,
  };
}
/** a battle is over: who comes home, and with what */
export function homecoming(g: Game, b: Battle): { fell: string[]; came: string[]; practiced: [id: string, level: number][] } {
  const co = g.co,
    left: Company['convoy'] = [],
    before = new Set(co.units.map((u) => u.id)),
    fell: string[] = [],
    came: string[] = [],
    casual = co.casual || !!BATTLES[b.id]!.friendly || !!BATTLES[b.id]!.blunt,
    sure = new Set(promised(b.id).filter((id) => !before.has(id)));
  const tale = !!BATTLES[b.id]!.guests; // it was only told: nobody of the company was in it
  for (const u of b.units) {
    if (u.side !== 'player' || tale) continue;
    if (u.guest) {
      // they go home with what they came with, and whatever else they were given or found goes into the wagon
      left.push(...u.items.filter((c) => c.of !== u.id));
      continue;
    }
    const v = structuredClone(u);
    if (b.aside?.[u.id]) v.items = b.aside[u.id]!.map((c) => ({ ...c }));
    v.hp = v.stats.hp;
    rested(v);
    v.x = v.y = 0;
    v.back = undefined;
    v.bonus = undefined;
    v.status = undefined;
    v.carries = v.carriedBy = undefined;
    joined(v);
    const i = co.units.findIndex((q) => q.id === u.id);
    // (whoever comes along after this battle in any case can't be lost by having been asked to join in the middle of it)
    if (u.hp <= 0 && !casual && !u.lead && !sure.has(u.id)) {
      fell.push(u.id);
      if (i >= 0) co.units.splice(i, 1);
      left.push(...v.items);
      if (!g.lost.includes(u.id)) g.lost.push(u.id);
      continue;
    }
    if (i >= 0) co.units[i] = v;
    else co.units.push(v);
    if (!before.has(u.id)) came.push(u.id);
  }
  if (!tale) g.fought = b.units.filter((u) => u.side === 'player' && !u.guest).map((u) => u.id);
  const home = new Set(b.units.filter((u) => u.side === 'player').map((u) => u.id));
  if (BATTLES[b.id]!.returns) g.seen.push(...g.away.map((u) => `saw:${b.id}:went:${u.id}`)); // a scene afterwards asks who has been where
  // whoever was away is home again, also if the battle was over before they got there
  if (BATTLES[b.id]!.returns) {
    co.units.push(...g.away.filter((u) => !home.has(u.id)));
    came.splice(0, came.length, ...came.filter((id) => !g.away.some((u) => u.id === id)));
    g.away = [];
  }
  together(b);
  // whoever joined in the middle of it gets as far as a newcomer does, and only that is told
  const practiced = catchUp(g, home, b, co.units.length > 8 ? came : []);
  for (const u of co.units.filter((q) => came.includes(q.id))) {
    const was = u.level;
    if (arrive(g, u).level > was) practiced.push([u.id, u.level]);
  }
  if (!tale) {
    co.bonds = { ...b.bonds };
    co.ranks = { ...b.ranks };
  }
  const again = g.done.includes(b.id) /* a floor of the tower: the prize is given once */,
    extra = perfect(b) ? BATTLES[b.id]!.extra : undefined;
  co.gold = (tale ? co.gold : b.gold) + (again ? 0 : (BATTLES[b.id]!.gold ?? 0) + (extra?.gold ?? 0));
  co.convoy = [
    ...(tale ? co.convoy : b.convoy).map((c) => ({ ...c })),
    ...left,
    ...(again ? [] : [extra?.item, BATTLES[b.id]!.prize?.item, BATTLES[b.id]!.prize?.also]).flatMap((i) => (i ? [carried(i)] : [])),
  ];
  // a guest takes along what they came with, whoever has it in their bag by now
  const guests = new Set(b.units.filter((u) => u.guest).map((u) => u.id)),
    ours = (c: Carried) => !c.of || !guests.has(c.of);
  for (const l of [co.convoy, ...co.units.map((u) => u.items)]) l.splice(0, l.length, ...l.filter(ours));
  // (whose a thing was, or that it could be won, belongs to the battle)
  for (const l of [co.convoy, ...co.units.map((u) => u.items)]) l.splice(0, l.length, ...l.map(({ id, uses }) => ({ id, uses })));
  if (extra) g.seen.push(`all:${b.id}`);
  if (!again) {
    if (BOOK.evenings) g.evenings = Math.min(MOST_EVENINGS, g.evenings + 1);
    g.diary.push(entry(g, b));
  }
  // (a chest in the tower that nobody has opened is still full the next time)
  if (b.rule) g.seen.push(...Object.keys(BATTLES[b.id]!.chests ?? {}).flatMap((at) => (b.flags[`took:${at}`] ? [`took:${b.id}:${at}`] : [])));
  // `kept` = this version wrote down how it went; without it a later scene can't know (`if saw:c8:kept`)
  if (!again) g.seen.push(...['kept', ...witnessed(b)].map((q) => `saw:${b.id}:${q}`));
  g.turns += b.turn;
  return { fell, came, practiced };
}

/** A battle is won: everybody comes home, and what has to be told next is written down with it. A floor of the tower that was won before has no scene, only the news of who has practiced. */
export function home(g: Game, b: Battle) {
  const { practiced } = homecoming(g, b);
  if (g.done.includes(b.id)) {
    g.next = undefined;
    g.at = byBattle(b.id).id;
    if (practiced.length) g.news = { id: b.id, again: true, practiced };
  } else g.next = { id: b.id, part: 'after', picked: null, saw: witnessed(b), ...(practiced.length && { practiced }) };
}
/** the news of who has practiced: the level they have now, whatever has happened since. Whoever was raised begins again, and that is told by itself. */
const levelsNow = (units: Unit[], told: [id: string, level: number][], raised: string[] = []) =>
  told.flatMap(([h]): [string, number][] => units.filter((u) => u.id === h && !raised.includes(h)).map((u) => [h, u.level]));
/** the scene after a battle has been told: who joins and who leaves, and what the news on the map will be */
export function settled(g: Game, id: string) {
  const p = byBattle(id),
    learned = g.next?.practiced;
  let came = welcome(g, newcomers(g, id)).at(-1);
  for (const h of p.leaves ?? []) {
    const i = g.co.units.findIndex((u) => u.id === h);
    if (i >= 0) {
      g.co.convoy.push(...g.co.units[i]!.items);
      g.co.units.splice(i, 1);
    }
  }
  const gone = part(g, p);
  g.next = undefined;
  if (p.at) g.at = p.id;
  const raised = raise(g, p),
    ring = g.co.units.filter((u) => p.raises?.includes(u.id) && !raised.includes(u.id)).map((u) => u.id);
  for (const _ of ring) g.co.convoy.push(carried(RING)); // a crest did it before, and nothing may be lost by that
  if (!g.done.includes(id)) g.done.push(id);
  const practiced = levelsNow(g.co.units, learned ?? [], raised);
  g.news = { id, came, ...(gone.length && { gone }), ...(raised.length && { raised }), ...(ring.length && { ring }), ...(practiced.length && { practiced }) };
}
