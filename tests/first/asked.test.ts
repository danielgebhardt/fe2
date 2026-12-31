/** A scene that asks for something nothing ever writes down always tells the other story, and nobody notices. */
import { expect, it } from 'vitest';
import { witnessed } from '../../src/rules/battle.ts';
import { pairs } from '../../src/rules/names.ts';
import { foe, hero, joins, start } from '../../src/rules/setup.ts';
import type { Battle, Unit } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { CAST } from '../../src/story/cast.ts';
import { PLACES } from '../../src/story/route.ts';
import { SCENES } from '../../src/story/scenes.ts';
import { FATES, TOGETHER } from '../../src/story/after.ts';
import { RECAP } from '../../src/story/recap.ts';

/** everything `witnessed` could write down about a battle, found out by asking it: everybody who can be there is struck down in turn, and all who are counted one after the other */
function sights(id: string): Set<string> {
  const d = BATTLES[id]!,
    co = { units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false },
    b = start(id, co, null, 1),
    out = new Set(['kept']);
  for (const w of d.waves ?? [])
    for (const [c, x, y] of [...w.who, ...(w.crowd ?? []), ...(w.keen ?? [])])
      if (d.foes[c] && !b.units.some((u) => u.id === d.foes[c]!.id)) b.units.push(foe(d.foes[c]!, x, y, `${c}w`));
  // (whoever joins in the middle of it)
  for (const h of joins(d)) if (!b.units.some((u) => u.id === h)) b.units.push(hero(h));
  const look = (f: (c: Battle) => void) => {
    const c = structuredClone(b);
    f(c);
    for (const w of witnessed(c)) out.add(w);
  };
  if (Object.values(d.foes).some((f) => f.sworn)) look((c) => (c.flags.awake = true));
  look(() => {});
  look((c) => (d.talks ?? []).forEach((t) => (c.flags[t.scene] = true)));
  look((c) => c.goal.kind === 'moot' && c.goal.ids.forEach((q) => (c.flags[`lord:${q}`] = true)));
  for (const p of pairs(b)) look((c) => (c.flags[`found:${p.of.id}`] = true));
  look((c) => (c.units.find((u) => u.side === 'player')!.back = true));
  b.units.forEach((_, i) => look((c) => (c.units[i]!.hp = 0)));
  for (const counted of [(u: Unit) => !!u.home, (u: Unit) => !!u.march, (u: Unit) => u.name === d.spare?.name])
    for (let n = 1; n <= b.units.filter(counted).length; n++)
      look((c) =>
        c.units
          .filter(counted)
          .slice(0, n)
          .forEach((u) => (u.hp = 0)),
      );
  look((c) => (c.rows = c.rows.map((r) => r.replaceAll('V', 'r').replaceAll('Q', 'q'))));
  if (d.returns) for (const { parts: p } of PLACES) for (const who of p ? [...p.who, ...p.first, p.or] : []) out.add(`went:${who}`);
  return out;
}
it('a scene only asks about something that can have happened', () => {
  const seen = new Map<string, Set<string>>(),
    of = (id: string) => seen.get(id) ?? seen.set(id, sights(id)).get(id)!;
  let asked = 0;
  // (the last pages and the story so far ask in the same way)
  const texts = [
    ...Object.entries(SCENES),
    ...Object.entries(FATES).map(([id, f]) => [`page of ${id}`, `${f.as}\n${f.text}`] as const),
    ...Object.entries(TOGETHER).map(([id, t]) => [`page of ${id}`, t] as const),
    ...Object.entries(RECAP).map(([id, t]) => [`the story so far, ${id}`, JSON.stringify(t)] as const),
  ];
  for (const [id, text] of texts) {
    // a scene that names no battle means the one it belongs to
    const own = Object.values(BATTLES).filter((d) =>
      JSON.stringify([d.before, d.opening, d.after, d.waves, d.talks, d.events, d.reads, d.corners, d.held]).includes(`"${id}"`),
    );
    for (const q of text.matchAll(/saw:([\w:]+)/g)) {
      const part = q[1]!.split(':'),
        named = BATTLES[part[0]!] ? part.shift()! : undefined;
      asked++;
      const from = named ? [named] : own.map((d) => d.id);
      expect(from.length, `${id}: whose is ${q[0]}?`).toBeGreaterThan(0);
      expect(
        from.some((b) => of(b).has(part.join(':'))),
        `${id}: ${q[0]} can never be true`,
      ).toBe(true);
    }
  }
  expect(asked).toBeGreaterThan(20);
});
