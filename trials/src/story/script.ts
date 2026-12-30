/** Who can speak in a scene, and what is left of its text for them. Pure, so that every scene can be read without anybody who may be missing (`tests/cast.test.ts`). */
import { byId, gone as left } from '../rules/battle.ts';
import { cornersOf, holder } from '../rules/corners.ts';
import type { Battle } from '../rules/types.ts';
import { CAST } from './cast.ts';

/** who is with the company and who can't speak: lines of the gone are left out, `if hob` looks at who is here, `if won:s2` whether a battle was won, `if saw:awake` whether that happened in the battle that has just ended (`witnessed`), `if saw:c8:boss` the same of an earlier one, `if at:stop:edda` whether somebody holds that corner, and `if hurt:garrick` whether somebody of the story can't fight any more */
export type Company = { here: Set<string>; gone: Set<string> };
export const company: Company = { here: new Set(), gone: new Set() };
/** as the campaign knows it, between battles */
let home: Company = { here: new Set(), gone: new Set() };
export function atHome(here: Iterable<string>, gone: Iterable<string>) {
  home = { here: new Set(here), gone: new Set(gone) };
  company.here = new Set(home.here);
  company.gone = new Set(home.gone);
}
/** in the middle of a battle only those speak who stand on the field: not the fallen, not those who stayed behind, not those who have left it already */
export function onField(b: Battle, members: string[]) {
  const stands = (id: string) => {
      const u = byId(b, id);
      return !!u && u.hp > 0 && !left(b, u);
    },
    // those too badly hurt to fight still speak between battles, but they aren't on the field
    ours = new Set([...members, ...[...home.here].filter((id) => CAST[id]), ...b.units.filter((u) => u.side === 'player').map((u) => u.id)]);
  company.gone = new Set([...home.gone, ...[...ours].filter((id) => !stands(id))]);
  company.here = new Set([
    ...[...home.here].filter((id) => !company.gone.has(id)),
    ...b.units.filter((u) => CAST[u.id] && stands(u.id)).map((u) => u.id),
    // who holds which corner (`if at:stop:edda`): a scene that is about a place asks before it says that somebody stands there
    ...cornersOf(b).flatMap((c) => (holder(b, c) ? [`at:${c.word}:${holder(b, c)!.id}`] : [])),
  ]);
}
/**
 * The lines that are left for these people. `if hob` ... `else` ... `fi` holds what only makes sense when somebody is along (`if hob|edda`: one of them is enough, `if hob&edda`: both, `if all`: nobody has been lost),
 * and `hob|edda|tamsin(sad): text` is said by the first of them who is there; `isaura!|garrick` also by her if she never came along, because she is there on her own account.
 */
const holds = (what: string, who: Company) =>
  what === 'all' ? !who.gone.size : what.includes('&') ? what.split('&').every((q) => who.here.has(q)) : what.split('|').some((q) => who.here.has(q));
const bare = (q: string) => q.replace('!', '');
export function linesFor(text: string, who: Company = company): string[] {
  const out: string[] = [];
  let blind = 0;
  for (const l of text.split('\n').map((q) => q.trim())) {
    if (!l || l.startsWith('//')) continue;
    const [k, ...r] = l.split(' ') as [string, ...string[]];
    if (k === 'if') {
      if (blind || !holds(r[0]!, who)) blind++;
      continue;
    }
    if (k === 'else') {
      if (blind < 2) blind = blind ? 0 : 1;
      continue;
    }
    if (k === 'fi') {
      if (blind) blind--;
      continue;
    }
    if (blind) continue;
    const said = /^([\w|!]+)((?:\(\w+\))?: .*)$/.exec(l),
      // whoever never came along isn't `gone`, and somebody who comes along in this very scene isn't here yet: so whoever is certainly there goes first, and people of the towns always are
      first = (ids: string) => {
        const can = ids.split('|').filter((q) => !who.gone.has(bare(q))),
          sure = (q: string) => who.here.has(bare(q)) || !CAST[bare(q)] || (q.endsWith('!') && who.here.has(`new:${bare(q)}`)),
          id = can.find(sure) ?? can[0];
        return id && bare(id);
      };
    if (said) {
      const id = first(said[1]!);
      if (id) out.push(id + said[2]!);
      continue;
    }
    if (k === 'left' || k === 'right') {
      const id = first(r[0]!);
      if (id) out.push([k, id, ...r.slice(1)].join(' '));
      continue;
    }
    out.push(l);
  }
  return out;
}
/** a few words that have more than one version, as they are for these people (the same `if … else … fi`, on lines of their own) */
export const version = (text: string, who: Company = company): string => (/^(if|fi|else)\b/m.test(text) ? linesFor(text, who).join(' ') : text);
