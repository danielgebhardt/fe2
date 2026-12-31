/**
 * Keeps a game in the middle of a battle (turn 2) as this version writes it, for `tests/first/kept/`: `npx tsx tools/keep.ts "/?done=p0,c1&next=c2" tests/first/kept/<name>.json [port] [levels ahead]`
 * Run it in a checkout of the version that is live, before a new part changes how battles are kept.
 */
import '../e2e/story.ts';
import { writeFileSync } from 'node:fs';
import { launch } from '../e2e/browser.ts';
import { ahead } from './ahead.ts';
const [url, out, port = '5210', levels] = process.argv.slice(2) as [string, string, string?, string?];
const b = await launch(),
  p = await b.newPage({ viewport: { width: 412, height: 892 }, hasTouch: true });
await p.addInitScript(() => {
  (window as never as { __manual: boolean }).__manual = true;
});
await p.goto(`http://localhost:${port}${url}`);
await p.waitForFunction('window.__bn?.ready', null, { timeout: 15000 });
if (levels) await ahead(p, Number(levels));
const g = await p.evaluate(async () => {
  const w = window as never as {
      __bn: { app: { frame(dt: number, d: boolean): void }; game: { g: { battle?: { turn: number } }; fight?: { busy: boolean; state: string } } };
    },
    { step } = (await import('/tests/robot.ts' as string)) as { step: (bn: unknown) => string };
  for (let i = 0; i < 6000; i++) {
    const n = w.__bn.game;
    if (n.g?.battle?.turn === 2 && n.fight && !n.fight.busy && n.fight.state === 'idle') return JSON.stringify(n.g);
    step(w.__bn);
    for (let k = 0; k < 8; k++) {
      w.__bn.app.frame(0.1, false);
      for (let q = 0; q < 12; q++) await null;
    }
    if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  return '';
});
await b.close();
if (!g) throw new Error('the second turn never came');
writeFileSync(out, g);
console.log(out, g.length);
