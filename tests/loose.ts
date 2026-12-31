/** Every line with a speaker who may be missing there, by the text of a scene alone: `sure` = who is there for certain. */
import { CAST } from '../src/story/cast.ts';
export function loose(text: string, sure: Set<string>): string[] {
  const out: string[] = [],
    open: { ids: string[]; any: boolean; not: boolean }[] = [];
  for (const l of text.split('\n')) {
    const [k, a] = l.split(' ') as [string, string?];
    if (k === 'if') {
      open.push({
        ids:
          a === 'all'
            ? Object.keys(CAST)
            : /^(won|saw|hurt):/.test(a!)
              ? []
              : [...new Set(a!.split(/[|&]/).map((q) => q.replace(/^(new|saw:fell|at:\w+):/, '')))],
        any: a!.includes('|'),
        not: false,
      });
      continue;
    }
    if (k === 'else') {
      open.at(-1)!.not = true;
      continue;
    }
    if (k === 'fi') {
      open.pop();
      continue;
    }
    const here = new Set([...sure, ...open.filter((o) => !o.any && !o.not).flatMap((o) => o.ids)]),
      gone = new Set(open.filter((o) => o.not && (o.any || o.ids.length === 1)).flatMap((o) => o.ids)),
      said = /^([\w|!]+)(?:\(\w+\))?: /.exec(l);
    if (!said) continue;
    const who = said[1]!.replaceAll('!', '').split('|'),
      one = open.some((o) => o.any && !o.not && o.ids.every((q) => gone.has(q) || who.includes(q))); // one of several is there, and all who could be left may say it
    if (!one && !who.some((q) => !CAST[q] || here.has(q))) out.push(l);
  }
  return out;
}
