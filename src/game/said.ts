/** What people have said lately, to read again: also what was skipped. Kept beside the game, so that it isn't written with every step of a battle. */
import { KEY } from '../name.ts';
import { holds, type Game } from './save.ts';

/** who = nobody: told, not said; a line without text is where another scene begins */
export type Said = { who: string; text: string };
export const MOST = 120;
const key = (slot: number) => `${KEY}.said.${slot}.v1`;
let list: Said[] = [],
  of: Game | null = null;
export const said = () => list;
/** the lines that belong to this game; those of another one that was in the same slot are forgotten, also if another window wrote them only after this one took the slot (`branch`) */
export function recall(g: Game) {
  of = g;
  list = [];
  try {
    const q = JSON.parse(localStorage.getItem(key(g.slot)) ?? 'null') as { born: number; branch?: number; list: Said[] } | null;
    if (q?.born === g.born && (q.branch ?? 0) === g.branch && Array.isArray(q.list))
      list = q.list.filter((l) => l && typeof l.who === 'string' && typeof l.text === 'string');
  } catch {
    /* nothing was said */
  }
}
/** another game takes this slot, or an earlier copy of the same one: what was said there isn't its past */
export function forget(slot: number) {
  try {
    localStorage.removeItem(key(slot));
  } catch {
    /* forbidden */
  }
}
export function hear(who: string, text: string) {
  if (!text && !list.at(-1)?.text) return;
  list.push({ who, text });
  if (list.length > MOST) list.splice(0, list.length - MOST);
}
/** the game was left without being kept: what was said last isn't part of the one that stands in the slot */
export function drop() {
  of = null;
  list = [];
}
export function keepSaid() {
  // (never beside a game that isn't kept or that another window has replaced: it would tell what comes later)
  if (of && holds(of))
    try {
      localStorage.setItem(key(of.slot), JSON.stringify({ born: of.born, branch: of.branch, list }));
    } catch {
      /* full or forbidden */
    }
}
