/** How hard the test battles are: `npx tsx tools/trials.ts [games] [x5,x4,x2,x3] [all]` (`all`: also somebody who tries out several turns first; `WITHOUT=5,18` takes personal rules away). Each is played on paper by somebody who reads what the screen shows and by somebody who doesn't. */
import '../e2e/story.ts';
import { game, KINDS, type Kind } from '../tests/first/trialplay.ts';
const N = Number(process.argv[2] ?? 20),
  ids = (process.argv[3] ?? 'x5,x4,x2,x3').split(',');
const row = (id: string, name: string, k: Kind) => {
  const g = Array.from({ length: N }, (_, i) => game(id, k, i * 7919 + 11, { without: process.env.WITHOUT?.split(',').map(Number) })),
    won = g.filter((q) => q.won),
    mean = (f: (q: (typeof g)[number]) => number, l = g) => (l.reduce((s, q) => s + f(q), 0) / (l.length || 1)).toFixed(2);
  console.log(
    `${id} ${name.padEnd(14)} won ${Math.round((won.length / N) * 100)}%  turn ${mean((q) => q.turn, won)}  down ${mean((q) => q.down)}  quiet ${mean((q) => q.quiet)}` +
      (id === 'x1'
        ? `  blind blows ${mean((q) => q.blind)}, at our own ${mean((q) => q.ours)}, pushes ${mean((q) => q.shoves)}, clean wins ${won.filter((q) => !q.ours).length}, games without a blind blow ${g.filter((q) => !q.blind).length}`
        : '') +
      (id === 'x2' ? `  carried off ${mean((q) => q.grabs)}, freed on the next turn ${mean((q) => q.back)}, rang ${mean((q) => q.b.rung ?? 0)}` : ''),
  );
};
for (const id of ids)
  if (id === 'x2')
    for (const n of ['sharp', 'fair', 'plain']) for (const bell of ['never', 'once', 'suits'] as const) row(id, `${n} ${bell}`, { ...KINDS[n]!, bell });
  else for (const [n, k] of Object.entries(KINDS)) if (!k.ponders || process.argv[4]) row(id, n, k);
