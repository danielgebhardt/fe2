/**
 * A player who tries things out: half of the time the sensible move of the player on paper, otherwise anything the screen offers (trades, shops, rescues, doors, talks,
 * a tap beside the target). What is tapped next depends only on what is kept, so a game that was closed and opened again must go on exactly as if it had never been closed.
 * Runs in the page: `e2e/closing.ts` says when.
 */
import { decide, inTurn, type Plan } from './sim.ts';
import * as R from '../src/rules/battle.ts';
import { expected } from '../src/rules/setup.ts';
import { ROOM } from '../src/rules/supplies.ts';
import { TOP } from '../src/rules/book.ts';
import { ITEMS } from '../src/rules/data.ts';
import { BATTLES } from '../src/story/battles.ts';
import { nextOf, place } from '../src/story/route.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
import { repair, ways, type Game } from '../src/game/save.ts';
import { KEY } from '../src/name.ts';
import { ofTheirOwn } from './parties.ts';
import { careful, isDeed, spot, type View } from './robot.ts';
import { differs, letters, plain } from '../e2e/same.ts';

/** the parts of a battle on the screen that a player on paper has to know about */
type Fight = {
  b: Battle;
  state: string;
  busy: boolean;
  canChoose: boolean;
  plan: { u: Unit; reach: Map<number, unknown>; canto: boolean } | null;
  left: boolean;
  view: View & { look: (x: number, y: number, at: boolean) => void };
  tap: (x: number, y: number) => void;
  hides: (u: Unit) => boolean;
  dropSpots: (u: Unit) => [number, number][];
};
type Atlas = { walking: boolean; sel: unknown; tap: (x: number, y: number) => void; view: Fight['view'] };
type Hook = {
  app: { frame: (dt: number, draw: boolean) => void; stage: { screenAt: (x: number, y: number, h: number) => [number, number] } };
  game: { g: Game | null; fight: Fight | null; atlas: Atlas | null };
};
/** one thing that was kept: the text, how often this player had lost by then, and what was on the screen */
export type Kept = {
  text: string;
  /** what the player had set by then, which is kept for the device and not in the game */ set?: string;
  tries: number;
  /** how often they had come back to where they had been before */ rounds: number;
  when: string;
  wrong: string[];
  /** what was tapped since the last one */ way: string[];
};
const hook = () => (window as unknown as { __bn: Hook }).__bn;
const SAVE = `${KEY}.save1.v1`,
  SET = `${KEY}.settings.v1`,
  TRIES = 'whim.tries',
  ROUNDS = 'whim.rounds';
const tries = () => Number(localStorage.getItem(TRIES) ?? 0),
  rounds = () => Number(localStorage.getItem(ROUNDS) ?? 0);

// ------------------------------------------------------------------ what is kept
const all: Kept[] = [];
let way: string[] = [];
const been = new Set<number>();
/** what was chosen last, for the report and to tell one kind of moment from another */
let deed = '';
let plan: Plan | null = null;
let last = '',
  taps = 0,
  paged = false;
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** a number from 0 to 1 that depends on what is kept and on how many choices were made since */
function luck(): number {
  let t = (hash(last) + tries() * 7919 + rounds() * 104729 + ++taps * 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const one = <T>(l: T[]): T => l[Math.min(l.length - 1, Math.floor(luck() * l.length))]!;
const from = localStorage.getItem(SAVE);
// (what an older version kept is put right as it is read)
if (from) last = plain(JSON.stringify(repair(JSON.parse(from), 1)));
const write = Storage.prototype.setItem;
Storage.prototype.setItem = function (k: string, v: string) {
  write.call(this, k, v);
  if (k !== SAVE) return;
  const p = plain(v);
  if (p === last) return;
  const wrong = [...sound(JSON.parse(p) as Game), ...onward(last ? (JSON.parse(last) as Game) : null, JSON.parse(p) as Game)];
  last = p;
  taps = 0;
  paged = false;
  // (whoever opens the game anew has forgotten what they were about to do)
  plan = null;
  // to and fro between two places: something else has to come up the second time
  if (been.has(hash(p))) write.call(localStorage, ROUNDS, String(rounds() + 1));
  been.add(hash(p));
  all.push({ text: v, set: localStorage.getItem(SET) ?? undefined, tries: tries(), rounds: rounds(), when: `${moment()} | ${deed}`, wrong, way });
  way = [];
};

// ------------------------------------------------------------------ what must be true whatever is tapped
/** a kept game by itself */
function sound(g: Game): string[] {
  const out: string[] = [],
    f = hook()?.game?.fight;
  if ([g.battle, g.next, g.defeat].filter(Boolean).length > 1) out.push('a battle, a way and a defeat at the same time');
  if (g.defeat && f?.b.over !== 'lost') out.push('a defeat is kept, but nobody has lost');
  if (g.battle?.over === 'lost' || (g.battle && R.verdict(g.battle) === 'lost')) out.push('a lost battle is kept as one that goes on');
  if (g.done.length !== new Set(g.done).size) out.push('a battle is won twice');
  const ids = [...g.co.units, ...g.away].map((u) => u.id);
  if (ids.length !== new Set(ids).size) out.push(`somebody is there twice: ${ids.join()}`);
  if (!g.battle)
    for (const u of [...g.co.units, ...g.away]) {
      if (u.items.length > ROOM) out.push(`${u.id} carries ${u.items.length} things`);
      if (g.lost.includes(u.id) && !BATTLES[g.next?.id ?? '']) out.push(`${u.id} has fallen and is here`);
      const over = Object.entries(u).flatMap(([k, v]) => (v === undefined || ofTheirOwn(k) ? [] : [k]));
      if (over.length || u.done || u.spent) out.push(`${u.id} brings something home that belongs to one battle: ${over.join()}`);
      if (u.hp !== u.stats.hp) out.push(`${u.id} is still hurt at home`);
      if (u.stored !== undefined && !(u.stored > 0 && R.stores(u))) out.push(`${u.id} still has ${u.stored} put aside at home`);
    }
  if (g.co.gold < 0) out.push('less than no gold');
  for (const c of [...g.co.convoy, ...[...g.co.units, ...g.away].flatMap((u) => u.items)])
    if (!ITEMS[c.id] || !(c.uses > 0)) out.push(`${c.id} with ${c.uses} uses`);
  if (g.battle) out.push(...field(g.battle));
  return out;
}
/** a battle by itself */
function field(b: Battle): string[] {
  const out: string[] = [],
    at = new Map<string, string>();
  for (const u of b.units) {
    if (!Number.isInteger(u.hp) || u.hp > u.stats.hp || u.hp < 0) out.push(`${u.id} has ${u.hp} of ${u.stats.hp} health`);
    if (u.exp < 0 || u.exp >= 100 || u.level > TOP()) out.push(`${u.id} has ${u.exp} experience at level ${u.level}`);
    if (u.stored !== undefined && !(u.stored > 0 && R.stores(u))) out.push(`${u.id} has put aside ${u.stored} at level ${u.level}`);
    if (Object.values(u.stats).some((n) => !Number.isFinite(n))) out.push(`${u.id} has a number that is none`);
    if (u.items.some((c) => !(c.uses > 0))) out.push(`${u.id} holds something that is used up`);
    if (u.side === 'player' && u.items.length > ROOM) out.push(`${u.id} carries ${u.items.length} things`);
    if (u.hp <= 0) {
      if (u.carries) out.push(`${u.id} has fallen and still carries somebody`);
      continue;
    }
    if (u.carries && R.byId(b, u.carries)?.carriedBy !== u.id) out.push(`${u.id} carries somebody who doesn't know it`);
    if (u.carriedBy) {
      if (!u.carriedBy.startsWith('*') && R.byId(b, u.carriedBy)?.carries !== u.id) out.push(`${u.id} is carried by nobody`);
      continue;
    }
    const k = `${u.x},${u.y}`;
    if (!R.inside(b, u.x, u.y)) out.push(`${u.id} stands outside`);
    else if (at.has(k)) out.push(`${u.id} and ${at.get(k)} both stand on ${k}`);
    at.set(k, u.id);
  }
  if (b.over === 'won' && b.goal.kind === 'rout' && b.phase === 'player' && expected(b).length) out.push('won while more foes are announced');
  return out;
}
/** from one kept game to the next: what was reached is never lost */
function onward(a: Game | null, g: Game): string[] {
  if (!a?.away) return []; // (written by an older version)
  const out: string[] = [];
  for (const [what, was, now] of [
    ['won', a.done, g.done],
    ['fallen', a.lost, g.lost],
    ['seen', a.seen, g.seen],
  ] as const) {
    const gone = was.filter((id) => !now.includes(id) && !(what === 'seen' && id.startsWith('sold:')));
    if (gone.length) out.push(`no longer ${what}: ${gone.join()}`);
  }
  const b = a.battle;
  // (a trade that is undone leaves everything as it was before)
  if (b && g.battle && !been.has(hash(plain(JSON.stringify(g))))) out.push(...again(b, g.battle));
  if (b?.over === 'won' && !(g.next?.part === 'after' && g.next.id === b.id) && !(g.battle?.over === 'won')) out.push(`${b.id} was won, and that is forgotten`);
  if (a.next?.part === 'after' && !g.next && !g.done.includes(a.next.id)) out.push(`${a.next.id} was won, and that is forgotten`);
  if (b?.over === 'won' && g.next?.part === 'after') {
    const d = BATTLES[b.id]!,
      least = a.done.includes(b.id) ? 0 : (d.gold ?? 0);
    if (g.co.gold < b.gold + least) out.push(`${b.id} pays ${g.co.gold - b.gold} instead of ${least}`);
    for (const u of a.co.units)
      if (![...g.co.units, ...g.away].some((v) => v.id === u.id) && !g.lost.includes(u.id)) out.push(`${u.id} never came home from ${b.id}`);
  }
  return out;
}
/** within a turn nobody gets back what they have done: free, may only act, may only ride on, finished (a piper alone lets somebody begin once more) */
function again(a: Battle, b: Battle): string[] {
  if (a.id !== b.id || a.turn !== b.turn || a.dawn || a.phase !== 'player' || b.phase !== 'player') return [];
  const far = (u: Unit) => (u.done ? 3 : u.past === 'ride' ? 2 : u.past === 'busy' ? 1 : 0),
    was = (u: Unit) => R.byId(a, u.id);
  if (b.units.some((u) => R.cls(u).plays && was(u) && far(u) > far(was(u)!))) return [];
  return b.units.flatMap((u) =>
    u.side === 'player' && u.hp > 0 && was(u)?.side === 'player' && far(u) < far(was(u)!)
      ? [`${u.id} may do more than before (${far(was(u)!)} to ${far(u)})`]
      : [],
  );
}
/** what is on the screen */
function moment(): string {
  const n = hook()?.game,
    f = n?.fight,
    e = top();
  return [
    f ? `${f.b.phase} ${f.state}` : n?.atlas ? 'map' : 'between',
    e ? `${e.className} ${(e.firstElementChild as HTMLElement | null)?.className ?? ''}` : '',
  ]
    .join(' | ')
    .replace(/\b(in|out)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
/** what a screen tells about has been kept before; and while the player may choose, what they see is what is kept */
function told(): string[] {
  const { fight: f, atlas: a, g } = hook().game;
  if (a && g && !a.walking && !g.next && !g.news && !top() && last !== plain(JSON.stringify(g)))
    return [`what the company has is not what is kept: ${differs(JSON.parse(last), JSON.parse(plain(JSON.stringify(g))))}`];
  if (!f || !g) return [];
  const k = JSON.parse(last || '{}') as Partial<Game>,
    word = document.querySelector('.verdict:not(.out)');
  if (word?.classList.contains('lost') && !k.defeat) return ['the word Defeat is on the screen, and it is not kept'];
  if (word?.classList.contains('won') && k.battle?.over !== 'won') return ['the word Victory is on the screen, and it is not kept'];
  if (word) return [];
  // in the player's own turn nothing that can't be taken back is ever seen before it is kept, neither in a fight scene nor in somebody's last words
  if (k.battle && k.battle.phase === 'player' && f.b.phase === 'player' && k.battle.turn === f.b.turn && !k.battle.dawn) {
    const done = (b: Battle) => [b.rows, b.gold, b.convoy, b.units.map((u) => [u.id, u.side, u.hp, u.exp, u.level, u.items])];
    if (letters(done(k.battle)) !== letters(done(f.b))) return [`something has been done that is not kept: ${differs(done(k.battle), done(f.b))}`];
  }
  if (visible('.report').length && !k.battle?.dawn && !k.battle?.over) return ['the report of their turn is on the screen, and that turn is not kept'];
  const e = top();
  // in the player's own turn a word about what they have just done comes after it was kept (a turn that begins, also the first one, is told again)
  if (e?.matches('.clear, .dim') && f.b.over === 'lost' && !k.defeat) return ['the battle is lost, and that is not kept'];
  if (e?.matches('.clear, .dim') && k.battle && f.b.phase === 'player' && !k.battle.dawn && letters(k.battle) !== letters(f.b))
    return [`"${e.textContent!.trim().slice(0, 40)}" is on the screen, and that is not kept: ${differs(k.battle, f.b)}`];
  // a page about what they carry shows what is kept, also while a walk can still be taken back
  if (visible('.page .list, .page .supplies').length && f.state === 'menu') {
    const bags = (b?: Battle) => b && [b.gold, b.convoy, b.units.map((u) => [u.id, u.cls, u.items])];
    if (letters(bags(k.battle)) !== letters(bags(f.b))) return [`the bags on the page are not what is kept: ${differs(bags(k.battle), bags(f.b))}`];
  }
  if (f.busy || e) return [];
  const free = f.state === 'idle' || (f.state === 'picked' && f.plan!.canto) || (f.state === 'menu' && f.left);
  if (free && letters(k.battle) !== letters(f.b)) return [`what stands on the field is not what is kept (${f.state}): ${differs(k.battle, f.b)}`];
  return [];
}

// ------------------------------------------------------------------ the next tap
const visible = (q: string, e: ParentNode = document) => [...e.querySelectorAll<HTMLElement>(q)].filter((v) => !v.closest('.out') && v.offsetParent !== null);
const top = () => [...document.querySelectorAll<HTMLElement>('.veil')].filter((v) => !v.closest('.out') && v.style.display !== 'none').pop();
const click = (e: HTMLElement | undefined, what?: string) => {
  if (!e) return 'nothing to tap';
  if (e.matches('.act, .page button[id], .dock .btn[id]')) deed = e.id && !/^slot|^floor/.test(e.id) ? e.id : e.textContent!.trim().slice(0, 12);
  const t = what ?? `${e.id || e.className} ${e.textContent!.slice(0, 24)}`;
  way.push(t);
  e.click();
  return t;
};
let /** has had enough of this battle and wants to begin it again */ anew = false,
  /** goes back to the map for other weapons */ rearm = false,
  /** what somebody is about to drink, by its place in their bag */ sip: { at: number; n: number } | null = null,
  rest = 0;
/** a page over the map or the battle: anything on it, and before long the way out */
function page(e: HTMLElement): string {
  if (sip) {
    const c = visible('.list .row', e)[sip.at],
      use = visible('#use', e)[0];
    if (use || !c || ++sip.n > 3) sip = null;
    return click(use ?? c ?? visible('#close', e)[0]);
  }
  const shut = visible('#close', e)[0];
  // after something was kept the way starts again from the first page, as it does for whoever opens the game anew
  if (!taps && shut) return click(shut);
  paged = true;
  if (visible('#battle', e).length) {
    const r = luck();
    // (somebody still has no place, or every place has to be filled: the page says so, and whoever reads it does what it asks for)
    const other = visible('.crowd .head.may', e),
      home = /every place has to be filled/.test(e.textContent ?? '') && !other.length ? visible('.crowd .head:not(.on)', e) : other;
    if (taps > 25 && taps % 2 && home.length) return click(one(home));
    if (r < 0.45 || taps > 25) return click(visible('#battle', e)[0]);
    const worry = visible('.worry', e),
      list = worry.length && luck() < 0.7 ? worry : visible('.worry, .crowd .head', e);
    return click(one(list.length ? list : visible('#battle', e)));
  }
  const list = visible('button, .slot, .man, .cart, .path, .row', e).filter((b) => b.id !== 'close' && b.id !== 'pcompany' && !b.classList.contains('none'));
  if (!list.length || taps > 25 || luck() < 0.12) return click(shut ?? visible('#back, #no', e)[0] ?? visible('button', e)[0]);
  return click(one(list));
}
function lost(e: HTMLElement): string {
  // the same turn once more would be the same turn: this is counted beside the game
  const n = tries();
  write.call(localStorage, TRIES, String(n + 1));
  const ways = [n % 3 < 2 ? '#round' : '#retry', '#retry'].map((q) => visible(q, e)[0]).filter((q) => !!q);
  return click(ways[0]);
}
function over(e: HTMLElement): string {
  if (visible('#retry', e).length) return lost(e);
  const yes = visible('#yes', e)[0];
  if (rearm) {
    if (!yes) return click(visible('#rearm', e)[0]);
    rearm = false;
    return click(yes, 'goes for other weapons');
  }
  if (anew) {
    if (!yes) return click(visible('#again', e)[0]);
    anew = false;
    write.call(localStorage, TRIES, String(tries() + 1));
    return click(yes, 'begins again');
  }
  if (yes) return click(luck() < 0.8 ? yes : visible('#no', e)[0], 'answer');
  if (e.querySelector('.page')) return page(e);
  if (e.querySelector('.unitpage, .upage')) return click(visible('#close', e)[0]);
  const cards = visible('.ask .list > .card', e);
  if (cards.length) return click(one(cards), 'one of them');
  if (visible('#goon', e).length) return click(visible('#goon', e)[0]);
  if (e.matches('.clear, .dim')) return click(e, 'news');
  return click(visible('#close', e)[0] ?? visible('button', e)[0] ?? e);
}
function tile(x: number, y: number) {
  const { app, game } = hook(),
    F = (game.fight ?? game.atlas)!;
  way.push(`tile ${x},${y}`);
  F.view.look(x, y, true);
  F.tap(...spot(app.stage, F.view, x, y));
}
/** now and then a walk goes to where somebody stands whom nobody can see */
function blind(f: Fight): number | undefined {
  const l = f.b.units.filter((u) => u.hp > 0 && !u.carriedBy && f.hides(u)).map((u) => R.key(f.b, u.x, u.y)),
    k = l.filter((n) => f.plan!.reach.has(n));
  return k.length && luck() < 0.5 ? one(k) : undefined;
}
const label = (e: HTMLElement) => e.textContent!.trim();
const LEARNED = 4;
function battle(f: Fight): string {
  const b = f.b,
    acts = () => visible('.acts button').filter((e) => !e.classList.contains('off')),
    key = (n: number): [number, number] => R.unkey(b, n);
  if (f.state === 'place') {
    plan = null;
    if (taps < 4 && luck() < 0.6) {
      const p = one(b.units.filter((u) => u.side === 'player'));
      tile(p.x, p.y);
      return 'place';
    }
    return click(visible('.dock .btn.main')[0]);
  }
  if (f.state === 'idle') {
    paged = false;
    // whoever has begun something goes on with it, as after opening the game
    const on = b.units.find((u) => u.side === 'player' && u.past && !u.done && u.hp > 0 && !u.carriedBy);
    if (on) {
      plan = null;
      tile(on.x, on.y);
      return `goes on: ${on.id}`;
    }
    // nobody has anything left to strike with, and that is what this battle asks for: the way that the notice names
    // (from the map this player goes on with the story, so somebody who is anywhere else stays, and begins again after 30 turns)
    if (R.bare(b) && f.canChoose && ['rout', 'boss'].includes(b.goal.kind) && nextOf(hook().game.g!.done)?.battle === b.id) {
      rearm = true;
      return click(visible('#menu')[0]);
    }
    // whoever gets nowhere begins the battle again
    if (b.turn > 30) {
      anew = true;
      return click(visible('#menu')[0]);
    }
    const left = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.done && !u.carriedBy).sort(inTurn);
    // (nothing has come of a lot of taps: the turn is over)
    if (!left.length || taps > 60) return click(visible('#end')[0]);
    if (luck() < 0.03) return click(visible('#end')[0]);
    // somebody who has lost a few times plays it safe
    // (never quite: with the dice of the check always the same, somebody without a whim would lose the same battle in the same way for ever)
    const wild = Math.max(tries() > 5 ? 0.08 : 0, 0.5 - tries() * 0.1);
    // the simple player loses some battles again and again; whoever has lost `LEARNED` times plays like the careful one of `tools/person.ts`
    const think = tries() < LEARNED ? decide : careful;
    let u = left[0]!;
    if (luck() < wild) {
      u = one(left);
      const { stop } = R.reach(b, u),
        k = u.lead || luck() < 0.3 ? R.key(b, u.x, u.y) : one([...stop.keys()]),
        [x, y] = key(k);
      plan = { s: 0, x, y, act: { k: 'wait' } };
      wants = 'any';
    } else {
      plan = null;
      for (let pass = 0; pass < 3 && !plan; pass++)
        for (const v of left) {
          const p = think(b, v, pass);
          if (pass < 2 && p.s < 0) continue;
          plan = p;
          u = v;
          break;
        }
      if (!plan) return 'nothing to do';
      wants = plan.act.k;
    }
    tile(u.x, u.y);
    return `${u.id} to ${plan.x},${plan.y} for ${wants}`;
  }
  // a bag was put in order, and that was kept: whoever opens the game anew has nobody in hand
  if (!taps && ((f.state === 'menu' && !f.left) || (f.state === 'picked' && !f.plan!.canto))) return click(visible('#back')[0]);
  if (f.state === 'picked') {
    const u = f.plan!.u;
    if (f.plan!.canto) {
      if (luck() < 0.4 || taps > 12) return click(visible('#back')[0]);
      const [x, y] = key(blind(f) ?? one([...f.plan!.reach.keys()]));
      tile(x, y);
      return 'rides on';
    }
    if (!plan || taps > 14) return click(visible('#back')[0]);
    if (plan.x === u.x && plan.y === u.y) return click(visible('#here')[0]);
    const dark = blind(f);
    tile(...(dark === undefined ? ([plan.x, plan.y] as const) : key(dark)));
    return 'walks';
  }
  if (f.state === 'menu') {
    const l = acts(),
      by = (...t: string[]) => l.find((e) => t.includes(label(e))),
      first = l.find((e) => isDeed(label(e))),
      w = plan;
    plan = null;
    if (taps > 45) return click(by('Wait'));
    if (w && wants !== 'any') {
      const e =
        first ??
        (wants === 'attack'
          ? by('Attack', 'Strike a sleeper')
          : wants === 'staff'
            ? by('Heal')
            : w.act.k === 'feat' && w.act.f.k === 'lift'
              ? by('Rescue')
              : w.act.k === 'feat' && w.act.f.k === 'set'
                ? by('Set down')
                : (by('Door', 'Break') ?? by('Wait'))); // (the player on paper needs a key for a door, and may have thrown it away)
      if (wants === 'attack' && 'v' in w.act) target = w.act.v.id;
      if (w.act.k === 'drink' && !first) {
        sip = { at: f.plan!.u.items.indexOf(w.act.c), n: 0 };
        return click(by('Items') ?? by('Wait'));
      }
      return click(e ?? by('Wait'));
    }
    if (first && luck() < 0.6) return click(first);
    // whoever has only put a bag in order goes back, and has done nothing else
    if (paged) {
      paged = false;
      return click(visible('#back')[0]);
    }
    const r = luck();
    if (r < 0.12) return click(by('Wait'));
    if (r < 0.18) return click(visible('#back')[0]);
    return click(one(l));
  }
  if (f.state === 'aim') {
    const A = (f as unknown as { aim: { d: Unit; list: Unit[]; kind: string } }).aim,
      t = A.list.find((u) => u.id === target);
    target = '';
    if (t && t !== A.d) {
      tile(t.x, t.y);
      return `aims at ${t.id}`;
    }
    const rows = visible('.dock .list .row');
    if (A.kind === 'steal') return click(one(rows.length ? rows : visible('#back')));
    if (taps < 12 && luck() < 0.15) return click(one(visible('.chips .chip')));
    if (taps < 12 && luck() < 0.06) return click(visible('#back')[0]);
    return click(visible('#go')[0]);
  }
  if (f.state === 'drop') {
    const g = f.b.goal,
      all = f.dropSpots(f.plan!.u),
      home = g.kind === 'bring' ? all.filter(([i, j]) => g.tiles.some(([p, q]) => p === i && q === j)) : [],
      [x, y] = one(home.length ? home : all);
    tile(x, y);
    return 'sets down';
  }
  return `? ${f.state}`;
}
let wants = '',
  target = '';
function map(a: Atlas, g: Game): string {
  if (a.walking || g.next || g.news || !visible('#company').length) {
    rest = 0;
    return '-';
  }
  // what comes by itself (the way to the next place, news) comes first
  if (++rest < 60) return '-';
  // looking at a place isn't kept, so the choice always begins at the next one
  const next = nextOf(g.done) ?? place(g.at);
  if (!taps && a.sel !== next) {
    tile(...next.at);
    return 'looks at the next place';
  }
  const r = luck(),
    go = visible('#march')[0];
  if (go && (r < 0.4 || taps > 12)) return click(go);
  if (r < 0.55 || (!go && taps > 12)) {
    const l = ways(g).filter((p) => !p.floors),
      p = go ? one(l) : (l.find((q) => q.battle && !q.side && !g.done.includes(q.battle)) ?? one(l));
    tile(...p.at);
    return `looks at ${p.id}`;
  }
  const l = visible('#company, #friends, #shop, #walk');
  return click(one(l));
}
/** a word for what was tapped; `-` = nothing to do yet */
export function tap(): string {
  const { game } = hook(),
    talk = visible('.stage')[0],
    e = top();
  if (document.querySelector('.dusk')) return '-'; // (a click made by code would get through)
  if (talk) return click(visible('#skip')[0] ?? talk, 'talk');
  if (e) return over(e);
  if (game.fight) return game.fight.busy ? '-' : battle(game.fight);
  if (game.atlas && game.g) return map(game.atlas, game.g);
  return '-';
}

// ------------------------------------------------------------------ many taps in a row
export type Run = { kept: Kept[]; moments: string[]; wrong: string[]; end: string; log: string[] };
/** plays on; `until` one more thing is kept, or a battle is won, or nothing moves any more */
export async function play(o: { until: 'kept' | string; seconds: number; giveUp?: number }): Promise<Run> {
  const { app, game } = hook(),
    seen = new Set<string>(),
    wrong = new Set<string>(),
    log: string[] = [],
    t0 = performance.now();
  let end = '',
    still = 0,
    was = '';
  const first = all.length;
  while (!end) {
    for (let j = 0; j < 4; j++) {
      app.frame(0.05, false);
      for (let q = 0; q < 14; q++) await null;
      seen.add(moment());
      for (const w of told()) wrong.add(w);
      if (o.until === 'kept' && all.length > first) break;
    }
    if (o.until === 'kept' && all.length > first) end = 'kept';
    else if (
      o.until !== 'kept' &&
      game.g?.done.includes(o.until) &&
      !game.g.news &&
      (nextOf(game.g.done) ? game.g.battle?.turn === 1 && game.g.battle.id !== o.until : game.atlas && taps > 20)
    )
      end = 'won';
    // (somebody who taps about wins the hardest cases once in five tries or so; a battle that can't be won at all runs out of time instead)
    else if (tries() > (o.giveUp ?? 40)) end = 'gave up';
    else if (performance.now() - t0 > o.seconds * 1000) end = 'out of time';
    if (end) break;
    const s = tap();
    if (s !== '-') log.push(s);
    // the clock of the page has to run now and then: panels leave by it
    await new Promise((z) => setTimeout(z, 0));
    const now = s === '-' ? `${game.fight?.b.phase} ${game.fight?.b.turn} ${game.fight?.state}` : s;
    still = now === was ? still + 1 : 0;
    was = now;
    if (still > 900) end = `stuck: ${now}`;
  }
  return { kept: all.splice(0), moments: [...seen], wrong: [...wrong], end, log: log.slice(-25) };
}
