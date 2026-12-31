/**
 * How quickly a battle goes, by touch: how many taps an attack takes, also from another tile or with another weapon, and how long the same foes' turn lasts with every fight shown from the side and without;
 * what that turn brought is told in one go. `npx tsx e2e/pace.ts [360x640] [folder for pictures]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
import { trial } from '../src/game/trial.ts';
import { carried, start } from '../src/rules/setup.ts';
import { terrain } from '../src/rules/battle.ts';
import type { Game } from '../src/game/save.ts';
import { KEY } from '../src/name.ts';
const b = await launch();
const [w, h] = (process.argv[2] ?? '360x640').split('x').map(Number) as [number, number],
  dir = process.argv[3];
let n = 0;
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage(),
  wrong: string[] = [];
p.on('pageerror', (e) => wrong.push(e.message));
const shot = async () => {
    if (dir) {
      await p.waitForTimeout(280);
      await p.screenshot({ path: `${dir}/pace${n++}.png` });
    }
  },
  must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  };
await p.addInitScript(
  `window.__manual = true; localStorage.setItem('${KEY}.taught.v1', '["wear","friends","move","danger","odds","wheel","spots","ground","rescue","trade"]')`,
);
const F = '__bn.game.fight',
  js = <T = unknown>(s: string) => p.evaluate(s) as Promise<T>;
const go = async (s: number) => {
  for (let i = 0; i < s * 4; i++) {
    await js(`(() => { const a = __bn.app; for (let i = 0; i < 5; i++) a.frame(.05, false); a.frame(.001, true); })()`);
    await p.waitForTimeout(12);
  }
};
/** the clock runs without a picture until something is so: how many seconds of the game that took */
const run = (q: string, tap = '') =>
  js<number>(
    `(async () => { const a = __bn.app; let t = 0; while (!(${q}) && t < 200) { a.frame(.05, false); t += .05; ${tap} await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } return t; })()`,
  );
let taps = 0;
const click = async (s: string) => {
  taps++;
  await p.locator(s).last().tap({ timeout: 30000 });
  await p.waitForTimeout(260);
  await go(0.4);
};
const tile = async (x: number, y: number) => {
  taps++;
  const [a, c] = await js<[number, number]>(`${F}.app.stage.screenAt(${x} + .5, ${y} + .6, ${F}.view.field.land.height(${x} + .5, ${y} + .6))`);
  await p.touchscreen.tap(a, c);
  await p.waitForTimeout(60);
  await go(1.4);
};
const g: Game = { ...trial(['p0', 'c1']), slot: 1, saved: Date.now() },
  unit = (id: string) => `${F}.b.units.find((u) => u.id === '${id}')`;
const B = start('c2', g.co, null, 5),
  foe = B.units.find((u) => u.side === 'enemy' && !u.boss)!,
  me = B.units.find((u) => u.id === 'garrick')!,
  open = (x: number, y: number) => terrain(B, x, y).cost.foot === 1;
let spot: [number, number] = [0, 0];
for (let y = B.rows.length - 4; y > 3 && !spot[1]; y--)
  for (let x = 3; x < B.rows[0]!.length - 3; x++)
    if ([-2, -1, 0, 1].every((i) => open(x + i, y) && open(x + i, y - 1) && open(x + i, y + 1))) {
      spot = [x, y];
      break;
    }
const [sx, sy] = spot;
me.x = sx + 1;
me.y = sy;
foe.x = sx - 1;
foe.y = sy;
foe.stats.hp = foe.hp = 60;
foe.stats.spd = 0;
foe.items = [carried('ironlance')];
me.items = [{ id: 'ironlance', uses: 40 }, carried('javelin')];
me.level = 5;
me.exp = 99;
me.stats.hp = me.hp = 50;
me.stats.def = 6;
foe.ai = 'charge';
B.units = [me, foe, B.units.find((u) => u.id === 'tamsin')!, ...B.units.filter((u) => u.boss).map((u) => ({ ...u, ai: 'none' as const }))];
B.turn = 2;
B.units[2]!.exp = 99;
B.units[2]!.stats.hp = B.units[2]!.hp = 40;
const levels = B.units[0]!.level + B.units[2]!.level;
const open2 = async (scenes: unknown) => {
  await p.goto(`${HOME}/src/name.ts`);
  await p.evaluate(
    ([k, t, s, v]) => {
      for (const x of Object.keys(localStorage)) if (/save|stamp/.test(x)) localStorage.removeItem(x);
      localStorage.setItem(k!, t!);
      if (v) localStorage.setItem(s!, v);
      else localStorage.removeItem(s!);
    },
    [`${KEY}.save1.v1`, JSON.stringify({ ...g, battle: B }), `${KEY}.settings.v1`, scenes === undefined ? '' : JSON.stringify({ scenes })],
  );
  await p.goto(`${HOME}/`);
  await p.waitForFunction('window.__bn?.ready');
  await go(0.8);
  await click('#continue');
  await run(`${F}?.state === 'idle'`);
  await js(`${F}.view.look(${sx}, ${sy} - ${h > w ? 3 : 0}, true)`);
  await go(0.3);
  taps = 0;
};
const aim = `(({ d, w }) => d.id + ' ' + w.id)(${F}.aim)`,
  at = `${unit('garrick')}.x + ',' + ${unit('garrick')}.y`;
await open2(undefined);
must(await js(`${F}.full`), "the company's own fights are seen from the side at first");
await tile(sx + 1, sy);
await tile(foe.x, sy);
await shot();
must(await js(`${F}.state === 'aim'`), 'two taps to the forecast');
const from = await js<string>(at);
const other: [number, number] = from === `${sx - 1},${sy - 1}` ? [sx - 1, sy + 1] : [sx - 1, sy - 1];
await tile(...other);
must(
  (await js(aim)) === `${foe.id} ironlance` && (await js(at)) === other.join(','),
  'one more tap and it comes from another tile, with the same foe and weapon',
);
await shot();
await tile(sx - 3, sy);
must((await js(aim)) === `${foe.id} javelin`, 'from two tiles away the weapon that reaches is taken');
await shot();
await click('.chip.far');
await run(`${F}.state === 'aim'`);
must((await js(aim)) === `${foe.id} ironlance`, 'another weapon takes one tap, also when it needs another distance');
await shot();
await open2(undefined);
await tile(sx + 1, sy);
await tile(foe.x, sy);
await click('#go');
must(await js(`${F}.away || ${F}.state !== 'aim'`), `an attack takes ${taps} taps`);
await open2(undefined);
await tile(sx + 1, sy);
await tile(foe.x, sy);
await tile(...other);
await click('#go');
console.log(`    from another tile: ${taps} taps`);
// the foes' turn
const turn = async (scenes: unknown) => {
  await open2(scenes);
  await js(`(() => { const f = ${F}; for (const u of f.b.units) if (u.side === 'player') u.done = true; f.idle(); })()`);
  await run(`${F}.b.phase === 'enemy'`);
  return run(
    `document.querySelector('.report') || (${F}.b.phase === 'player' && ${F}.state === 'idle')`,
    `document.querySelector('.levelup, .notice')?.click();`,
  );
};
const slow = await turn(true);
must(!(await p.locator('.report').count()), 'with every fight shown nothing is saved for later');
const fast = await turn(undefined);
must(await p.locator('.report').count(), 'otherwise what the turn brought is told in one go');
await go(0.4);
await shot();
must(/is level \d+ now/.test(await p.locator('.report').innerText()), 'a new level is in it');
await click('#goon');
await run(`${F}.state === 'idle'`);
must(await js(`!${F}.b.report && ${unit('garrick')}.level + ${unit('tamsin')}.level === ${levels + 1}`), 'and told once');
console.log(`    the same foes' turn with one fight: ${slow.toFixed(1)} s with every fight shown, ${fast.toFixed(1)} s without`);
must(fast < slow * 0.7, 'which is a good deal quicker');
await js(`${F}.menu()`);
await go(0.4);
await click('#part-settings');
must(/My attacks/.test(await p.locator('.settings .seg .on').first().innerText()), 'the setting says so');
await shot();
must(!wrong.length, `no errors ${wrong.join(' ')}`);
await b.close();
