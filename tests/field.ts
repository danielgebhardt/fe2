/** A battle made up for one check: a few people of ours and of theirs on a small map. */
import { BATTLES, enroll, type Def, type Foe, type Guest } from '../src/story/battles.ts';
import { begin } from '../src/rules/battle.ts';
import { start } from '../src/rules/setup.ts';
import type { Battle, Unit } from '../src/rules/types.ts';

type One = Partial<Guest> & { at: [number, number]; set?: Partial<Unit> };
type Other = Partial<Foe> & { at: [number, number]; set?: Partial<Unit> };
export type Field = { b: Battle; u: (id: string) => Unit };
let n = 0;
export function field(rows: string[], ours: Record<string, One>, theirs: Record<string, Other>, def: Partial<Def> = {}): Field {
  const id = `field${++n}`,
    marks = rows.map((r) => [...r].map(() => ' ')),
    foes: Record<string, Foe> = {},
    letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  Object.entries(theirs).forEach(([name, { at, set: _, ...f }], i) => {
    foes[letters[i]!] = { cls: 'fighter', lv: 3, items: ['ironaxe'], id: name, name, ai: 'hold', ...f };
    marks[at[1]]![at[0]] = letters[i]!;
  });
  Object.values(ours).forEach((o, i) => (marks[o.at[1]]![o.at[0]] = String(i + 1)));
  enroll([
    {
      id,
      name: 'A field',
      no: '',
      place: '',
      rows,
      marks: marks.map((r) => r.join('')),
      foes,
      goal: { kind: 'rout' },
      goalText: 'Beat everyone',
      start: Object.fromEntries(Object.keys(ours).map((k, i) => [i + 1, k])),
      along: Object.fromEntries(
        Object.entries(ours).map(([k, { at: _, set: __, ...o }]) => [k, { name: k, cls: 'mercenary', lv: 3, items: ['ironsword'], ...o } as Guest]),
      ),
      mood: 'day',
      song: 'field',
      ...def,
    },
  ]);
  const b = start(id, { units: [], gold: 0, convoy: [], bonds: {}, ranks: {}, casual: false } as never, null, 7);
  begin(b, 'player');
  const u = (q: string) => b.units.find((v) => v.id === q)!;
  for (const [k, o] of [...Object.entries(ours), ...Object.entries(theirs)]) {
    const v = u(k);
    if (!v) throw new Error(`${k} is not there`);
    [v.x, v.y] = o.at;
    Object.assign(v, o.set);
  }
  return { b, u };
}
export const forget = () => Object.keys(BATTLES).forEach((k) => k.startsWith('field') && delete BATTLES[k]);
