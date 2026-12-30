/** Is somebody ready for a battle? What is wrong with their weapons, and what in the wagon would put it right. Asks the same rules that the battle and the tower go by. */
import { canUse, cls, isWeapon, item, weapons } from './battle.ts';
import { full, takeUp } from './supplies.ts';
import { brings, type Rule } from './tower.ts';
import type { Carried, Unit } from './types.ts';

const tool = (c: Carried) => isWeapon(item(c)) || item(c).kind === 'staff';
const FEW = { weapon: 6, staff: 3 };
const uses = (l: Carried[]) => l.reduce((n, c) => n + (item(c).lasting ? 999 : c.uses), 0);
const left = (u: Unit, l: Carried[], rule?: Rule) => {
  const n = uses(l),
    what = l.length > 1 ? (item(l[0]!).kind === 'staff' ? 'staves have' : 'weapons have') : `${item(l[0]!).name} has`;
  // (in the tower everything comes back as it was, but until then it can break like anywhere else)
  return `${u.name}'s ${what} ${n} ${n === 1 ? 'use' : 'uses'} left.${rule ? ` ${l.length > 1 ? 'They' : 'It'} can break up there.` : ''}`;
};
/** what is wrong, in a sentence; nothing if they are ready */
export const worry = (u: Unit, rule?: Rule): string | null => worries(u, rule)[0] ?? null;
/** everything that is wrong, a sentence each */
export function worries(u: Unit, rule?: Rule): string[] {
  const own = u.items.filter((c) => tool(c) && canUse(u, item(c))),
    l = rule ? brings(rule, u).filter(tool) : own;
  if (!l.length && cls(u).plays) return [];
  if (!l.length)
    return [
      own.length
        ? `${u.name} has nothing that is allowed up there.`
        : cls(u).kinds.staff && Object.keys(cls(u).kinds).length === 1
          ? `${u.name} has no staff.`
          : `${u.name} has nothing to fight with.`,
    ];
  const w = l.filter((c) => isWeapon(item(c))),
    s = l.filter((c) => item(c).kind === 'staff');
  const out: string[] = [];
  if (w.length && uses(w) <= FEW.weapon) out.push(left(u, w, rule));
  if (s.length && uses(s) <= FEW.staff) out.push(left(u, s, rule));
  return out;
}
/** Who should be looked after before the next battle, and why: of those who came along the last time, or of everybody as long as nobody has been chosen yet. Whoever waits at home without a weapon isn't in here, or the number would never go away. */
export function needy(units: Unit[], last: string[]): { u: Unit; t: string }[] {
  const some = units.filter((u) => last.includes(u.id));
  return (some.length ? some : units).map((u) => ({ u, t: worry(u) ?? '' })).filter((q) => q.t);
}
/** somebody can do without this in the middle of a battle: nothing they can use, or there is enough of the same sort (weapon or staff) besides that nobody would have to worry */
export function spares(u: Unit, c: Carried): boolean {
  const mine = (q: Carried) => tool(q) && canUse({ ...u, status: undefined }, item(q)),
    sort = item(c).kind === 'staff' ? 'staff' : 'weapon';
  if (!mine(c)) return true;
  return uses(u.items.filter((q) => q !== c && mine(q) && (item(q).kind === 'staff') === (sort === 'staff'))) > FEW[sort];
}
/** the same person with this in hand */
function holding(u: Unit, c: Carried, out: Carried | null): Unit {
  return { ...u, items: [c, ...u.items.filter((q) => q !== out)] };
}
/** what goes into the wagon to make room for this: the most worn thing of the same sort (weapon or staff), what they can't use anyway, a bottle or the like, and never the last staff for a weapon or the last weapon for a staff */
export function makesRoom(u: Unit, c: Carried): Carried | null {
  if (!full(u)) return null;
  const staff = (q: Carried) => item(q).kind === 'staff',
    can = u.items.filter((q) => !item(q).only),
    worn = (l: Carried[]) => l.sort((p, q) => p.uses - q.uses)[0],
    tools = can.filter(tool),
    use = tools.filter((q) => canUse(u, item(q))),
    others = use.filter((q) => staff(q) !== staff(c));
  return (
    worn(use.filter((q) => staff(q) === staff(c))) ??
    worn(tools.filter((q) => !use.includes(q))) ??
    can.filter((q) => !tool(q)).at(-1) ??
    (others.length > 1 ? worn(others)! : null)
  );
}
/** what in the wagon would help with at least one thing that is wrong, the strongest first, one of each kind */
export function remedies(u: Unit, wagon: Carried[], rule?: Rule): Carried[] {
  const now = worries(u, rule).length,
    was = new Set(weapons(u).map((c) => item(c).kind)),
    seen = new Set<string>();
  return wagon
    .filter((c) => {
      if (!tool(c) || !canUse(u, item(c))) return false;
      const out = makesRoom(u, c);
      return (!full(u) || !!out) && worries(holding(u, c, out), rule).length < now;
    })
    .sort((p, q) => Number(was.has(item(q).kind)) - Number(was.has(item(p).kind)) || (item(q).mt ?? 0) - (item(p).mt ?? 0) || q.uses - p.uses)
    .filter((c) => !seen.has(c.id) && !!seen.add(c.id));
}
/** out of the wagon and into the hand */
export function equip(u: Unit, wagon: Carried[], c: Carried): Carried | null {
  const out = makesRoom(u, c);
  if (full(u) && !out) return null;
  if (out) {
    u.items.splice(u.items.indexOf(out), 1);
    wagon.push(out);
  }
  wagon.splice(wagon.indexOf(c), 1);
  u.items.push(c);
  takeUp(u, c);
  return out;
}
