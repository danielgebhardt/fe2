/** Companies as they really arrive somewhere: with full bags, worn weapons, people lost for good, somebody away, or kept by an older version. For the checks that play. */
import { trial } from '../src/game/trial.ts';
import type { Game } from '../src/game/save.ts';
import { CLASSES, ITEMS } from '../src/rules/data.ts';
import { canUse, promote } from '../src/rules/battle.ts';
import { carried, hero } from '../src/rules/setup.ts';
import { ROOM } from '../src/rules/supplies.ts';
import { TOP } from '../src/rules/book.ts';
import { byBattle, FIRST, WHOLE } from '../src/story/route.ts';
import { BATTLES } from '../src/story/battles.ts';
import { CAST } from '../src/story/cast.ts';

/** what belongs to a person; everything else on them belongs to one battle and has to stay there */
let own: Set<string> | undefined;
export const ofTheirOwn = (k: string) =>
  (own ??= new Set([...Object.keys(hero(FIRST.units[0]!)), 'wins', 'fights', 'look', 'mov', 'stored', 'trained'])).has(k);
const everybody = (g: Game) => [...g.co.units, ...(g.away ?? [])];
/** who falls for good: they leave their things in the wagon */
function falls(g: Game, id: string) {
  for (const l of [g.co.units, g.away]) {
    const i = l.findIndex((u) => u.id === id);
    if (i >= 0) g.co.convoy.push(...l.splice(i, 1)[0]!.items);
  }
  if (!g.lost.includes(id)) g.lost.push(id);
}
export const PARTIES: Record<string, (g: Game) => void> = {
  /** as it comes */ plain: () => {},
  /** nobody has a hand free, and what they hold is of every kind */
  full: (g) => {
    g.co.casual = false;
    const more = ['chestkey', 'vulnerary', 'doorkey', 'elixir', 'torch', 'antitoxin'];
    everybody(g).forEach((u, n) => {
      for (let i = 0; u.items.length < ROOM; i++) u.items.push(carried(more[(i + n) % more.length]!));
    });
  },
  /** one blow left in every weapon and staff; what would help is in the wagon */
  worn: (g) => {
    g.co.casual = false;
    for (const u of everybody(g))
      for (const c of [...u.items])
        if (!ITEMS[c.id]!.lasting && !['use', 'key'].includes(ITEMS[c.id]!.kind)) {
          c.uses = 1;
          g.co.convoy.push(carried(c.id));
        }
  },
  /** everybody who can be lost is lost, and those the story needs were hurt */
  alone: (g) => {
    g.co.casual = false;
    for (const id of Object.keys(CAST)) if (!CAST[id]!.lead && everybody(g).some((u) => u.id === id)) falls(g, id);
  },
  /** every other one is lost */
  half: (g) => {
    g.co.casual = false;
    everybody(g)
      .filter((u) => !u.lead)
      .forEach((u, i) => i % 2 && falls(g, u.id));
  },
  /** the other half */
  others: (g) => {
    g.co.casual = false;
    everybody(g)
      .filter((u) => !u.lead)
      .forEach((u, i) => i % 2 || falls(g, u.id));
  },
  /** everybody is as far as they can get, with the best things, and rich */
  high: (g) => {
    g.co.casual = false;
    g.co.gold = 90000;
    for (const u of everybody(g)) {
      if (CLASSES[u.cls]!.to && !u.lead) promote(u, CLASSES[u.cls]!.to![u.id.length % CLASSES[u.cls]!.to!.length]!);
      // (the lead is at the last level already, so that what she learns is put aside)
      u.level = u.lead && CLASSES[u.cls]!.tier === 1 ? TOP() : TOP() - 1;
      u.exp = u.level === TOP() ? 0 : 99;
      const best = Object.values(ITEMS).filter((i) => i.mt && !i.only && canUse(u, i));
      if (best[0] && u.items.length < ROOM) u.items.push(carried(best.sort((p, q) => q.mt! - p.mt!)[0]!.id));
    }
  },
  /** as a version from before the newest fields wrote it */
  older: (g) => {
    for (const k of ['away', 'known', 'last', 'news'] as const) if (k !== 'away' || !g.away.length) delete (g as Partial<Game>)[k];
    for (const u of everybody(g)) delete u.grow;
  },
};
/** a company in a bad way can't win by itself, and the checks have to get to the end: everybody left is as strong as they can be */
export function hardy(g: Game) {
  for (const u of everybody(g)) {
    const { cap } = CLASSES[u.cls]!;
    u.level = Math.max(u.level, 15);
    for (const k of ['hp', 'pow', 'skl', 'spd', 'lck', 'def', 'res'] as const) u.stats[k] = Math.max(u.stats[k], Math.round(cap[k] * 0.9));
    u.hp = u.stats.hp;
  }
}
/** the battles that come before one, as somebody plays who leaves nothing out */
export const before = (id: string): string[] => {
  const floors = Object.values(BATTLES)
      .filter((d) => d.rule)
      .map((d) => d.id),
    n = floors.indexOf(id);
  if (n < 0) return WHOLE.slice(0, WHOLE.indexOf(id));
  return [...WHOLE.slice(0, WHOLE.indexOf(byBattle(id).needs.at(-1)!) + 1), ...floors.slice(0, n)];
};
/** a game on the way into a battle with one of these companies */
export function party(id: string, kind: string): Game {
  const b = before(id),
    g = {
      ...trial(
        b.filter((d) => WHOLE.includes(d)),
        id,
      ),
      slot: 1,
      saved: 1,
    };
  g.done = b;
  for (const h of byBattle(id).joins ?? []) if (!everybody(g).some((u) => u.id === h)) g.co.units.push(hero(h));
  PARTIES[kind]!(g);
  if (['worn', 'alone', 'half', 'others'].includes(kind)) hardy(g);
  return g;
}
