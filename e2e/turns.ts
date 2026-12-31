/**
 * What a turn is made of, by touch: the menu while people are placed, danger, the forecast and the two who fight, a trade that ends the walk,
 * a rider who may only ride on, a page that explains itself, foes who are announced, and a phone that is turned.
 * `npx tsx e2e/turns.ts [412x892] [folder for pictures]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch, reshape } from './browser.ts';
import { trial } from '../src/game/trial.ts';
import { start } from '../src/rules/setup.ts';
import type { Game } from '../src/game/save.ts';
import { KEY } from '../src/name.ts';
const b = await launch();
const [w, h] = (process.argv[2] ?? '412x892').split('x').map(Number) as [number, number],
  dir = process.argv[3];
let n = 0;
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage(),
  wrong: string[] = [];
p.on('pageerror', (e) => wrong.push(e.message));
const shot = async () => {
    if (dir) {
      await p.waitForTimeout(280);
      await p.screenshot({ path: `${dir}/turns${n++}.png` });
    }
  },
  must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  };
await p.addInitScript(
  `window.__manual = true; localStorage.setItem('${KEY}.taught.v1', '["wear","friends","move","danger","odds","wheel","spots","ground","rescue","trade"]')`,
);
const go = async (s: number) => {
  for (let i = 0; i < s * 4; i++) {
    await p.evaluate(`(() => { const a = __bn.app; for (let i = 0; i < 5; i++) a.frame(.05, false); a.frame(.001, true); })()`);
    await p.waitForTimeout(12);
  }
};
const F = '__bn.game.fight',
  js = <T = unknown>(s: string) => p.evaluate(s) as Promise<T>,
  until = async (q: string, m = 80) => {
    for (let i = 0; i < m && !(await js(q)); i++) await go(0.5);
    return js(q);
  };
const click = async (s: string) => {
    await p.locator(s).last().tap({ timeout: 30000 });
    await p.waitForTimeout(260);
    await go(0.4);
  },
  count = (s: string) => p.locator(s).count();
const tile = async (x: number, y: number) => {
  const [a, c] = await js<[number, number]>(`${F}.app.stage.screenAt(${x} + .5, ${y} + .6, ${F}.view.field.land.height(${x} + .5, ${y} + .6))`);
  await p.touchscreen.tap(a, c);
  await p.waitForTimeout(60);
  await go(0.6);
};
const back = async () => {
    await p.goBack().catch(() => {});
    await p.waitForTimeout(350);
    await go(0.4);
  },
  unit = (id: string) => `${F}.b.units.find((u) => u.id === '${id}')`;
const g: Game = { ...trial(['p0', 'c1']), slot: 1, saved: Date.now() };
const cont = async () => {
  await p.reload();
  await p.waitForFunction('window.__bn?.ready');
  await go(0.8);
  await click('#continue');
  return until(`['idle', 'place'].includes(${F}?.state)`);
};
/** written from a page without the game, which keeps its own as it is left */
const keep = async (q: Game) => {
  await p.goto(`${HOME}/src/name.ts`);
  await p.evaluate(
    ([k, t]) => {
      for (const x of Object.keys(localStorage)) if (/save|stamp/.test(x)) localStorage.removeItem(x);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(q)],
  );
  await p.goto(`${HOME}/`);
};
await p.goto(`${HOME}/`);
await keep({ ...g, next: { id: 'c2', part: 'before', picked: null } });
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await go(0.8);
await click('#continue');
for (let i = 0; i < 80 && !(await js(`${F}?.state === 'place'`)); i++) {
  await js(`(document.querySelector('#skip') ?? document.querySelector('#got'))?.click()`);
  await go(0.5);
}
// while people are being placed
await click('#menu');
must(await count('.bmenu'), 'the menu opens while people are placed');
must(/Lost if/.test(await p.locator('.goalbox').innerText()), 'it says how the battle is lost');
await shot();
await click('#part-people');
must((await count('.bmenu .card.enemy')) > 3, 'everybody on both sides is listed');
await shot();
await click('#part-settings');
must(await count('.settings'), 'the settings are one tap away');
await click('#part-goal');
await back();
must(!(await count('.page')), 'Back closes it');
await back();
must(await count('.page'), 'and Back opens it');
await click('#others');
must(await until(`!!document.querySelector('#company')`), 'back on the map, to bring others');
// a battle in the middle: a rider beside a foe and beside a friend
const B = start('c2', g.co, null, 5),
  at = (id: string, x: number, y: number) => {
    const u = B.units.find((q) => q.id === id)!;
    u.x = x;
    u.y = y;
    return u;
  },
  foe = B.units.find((u) => u.side === 'enemy' && !u.boss)!;
const open = (x: number, y: number) => B.rows[y]?.[x] === '.' && !B.units.some((u) => u.x === x && u.y === y);
let spot: [number, number] = [0, 0];
for (let y = B.rows.length - 3; y > 3 && !spot[1]; y--)
  for (let x = 2; x < B.rows[0]!.length - 3; x++)
    if ([-1, 0, 1, 2].every((i) => open(x + i, y)) && open(x, y - 1)) {
      spot = [x, y];
      break;
    }
const [sx, sy] = spot;
at('corbin', sx, sy);
at('garrick', sx + 1, sy);
foe.x = sx - 1;
foe.y = sy;
foe.stats.hp = foe.hp = 60;
B.units = B.units.filter((u) => u.side === 'player' || u === foe || u.boss);
B.turn = 5;
const mid = async () => {
  await keep({ ...g, battle: structuredClone(B) });
  const on = await cont();
  if (!on) {
    await p.screenshot({ path: '/tmp/s/fail.png' });
    console.log(await js(`${F}?.state`), wrong);
  }
  must(on, 'the battle goes on');
};
await mid();
must(/More foes arrive/.test(await p.locator('#goal').innerText()), 'foes who come this turn are announced');
must(await js(`${F}.view.comers?.mesh.visible`), 'and red corners show where');
await js(`${F}.view.look(7, 1, true)`);
await go(0.2);
await shot();
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await click('#goal');
must(await count('.bmenu'), 'the goal can be tapped');
await click('#part-people');
await p.locator('.bmenu .card.enemy').last().tap();
await go(0.4);
await click('.page .row.item');
must(/Better against|Range/.test(await p.locator('.told').innerText()), "a foe's weapon explains itself");
await shot();
await click('.unitpage .stat >> nth=2');
must(/twice/.test(await p.locator('.told').first().innerText()), 'and so does a number');
await click('#find');
must(!(await count('.page:not(.out .page)')), 'a person can be shown on the map');
await go(0.5);
await shot();
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await js(`(${F}.view.show(1, 1).then(() => (window.arrived = true)), ${F}.view.show(9, 2), ${F}.pinch(1, 200, 300))`);
await go(0.3);
must(await js('window.arrived'), 'a pinch while the camera is on its way holds nothing up');
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await js(
  `(() => { window.felt = []; const f = ${F}; for (const k of ['tap', 'hold', 'dragged'].filter((q) => f[q])) { const was = f[k].bind(f); f[k] = (...a) => { felt.push(k + ' ' + a.map(Math.round) + ' ' + f.state); return was(...a); }; } })()`,
);
await tile(sx, sy);
if (!(await js(`${F}.state === 'picked'`)))
  console.log(
    'instead',
    await js(
      `JSON.stringify([${F}.state, felt, ${F}.view.want, ${F}.app.stage.screenAt(${sx} + .5, ${sy} + .6, 0), [...document.querySelectorAll('.page, .card, .bmenu')].map((e) => e.className)])`,
    ),
  );
must(await js(`${F}.state === 'picked'`), 'somebody is picked');
await click('#danger');
must(await js(`${F}.danger && ${F}.state === 'picked'`), 'danger can be switched on now');
await cont();
must(await js(`${F}.danger`), 'and it stays on');
await click('#danger');
await js(`${F}.view.look(${sx}, ${sy} - ${h > w ? 6 : 1}, true)`);
await go(0.2);
await tile(sx, sy);
await click('#here');
// what can hit somebody here, before anything is final (the foe right beside them, at least)
must(/^\d+ foes? can hit this tile/.test(await p.locator('#risk').innerText()), 'the line beside Back says how many could strike here');
must(
  await js(
    // (a panel that is still sliding in counts as if it had arrived)
    `(document.getAnimations().forEach((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.finish()), [...document.querySelectorAll('#risk, #risk *')]).every((e) => { const r = e.getBoundingClientRect(), o = document.querySelector('#risk').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= o.top - 1 && r.bottom <= o.bottom + 1 && e.scrollWidth <= e.clientWidth + 1; })`,
  ),
  'all of it can be read',
);
await click('#risk');
await go(0.4);
const said = await p.locator('.notice').innerText();
must(said.includes(foe.name) && /damage/.test(said), 'a tap says who, and how much');
await shot();
await p.locator('.veil').last().tap();
await go(0.6);
must(await js(`${F}.state === 'menu'`), 'and then the choices are there again');
await click('.act.red');
await go(1.2);
must(
  await js(
    `(() => { const f = ${F}, top = document.querySelector('.dock').getBoundingClientRect(), wide = innerWidth > innerHeight; return [${unit('corbin')}, f.b.units.find((u) => u.id === '${foe.id}')].every((u) => { const [x, y] = f.app.stage.screenAt(u.x + .5, u.y + .9); return wide ? x < top.left : y < top.top; }); })()`,
  ),
  "the forecast doesn't cover the two who fight",
);
must(
  await js(
    `[...document.querySelectorAll('.dock button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })`,
  ),
  'every button under it is on the screen',
);
await shot();
const fc = await p.locator('.fc').evaluateAll((e) => e.map((q) => q.className));
must(/enemy/.test(fc[0]!) && /player right/.test(fc[1]!), 'the company stands on the right');
await js(`__bn.settings && (__bn.settings.scenes = false)`);
await click('#go');
must(await until(`${F}?.state === 'picked' && ${unit('corbin')}.past === 'ride'`), 'a rider may ride on after a blow');
await cont();
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await tile(sx, sy);
must(await js(`${F}.state === 'picked' && ${F}.plan.canto && !document.querySelector('.act.red')`), 'and still only that after closing the game');
await click('#back');
must(await js(`${unit('corbin')}.done`), 'then the turn is over');
// a trade ends the walk
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await tile(sx + 1, sy);
await click('#here');
await p.locator('.act', { hasText: 'Trade' }).tap();
await go(0.4);
must(/not walk any more/.test(await p.locator('.held').innerText()), 'the page says what a trade means');
await shot();
await p.locator('.man[data-who="garrick"] .slot').first().tap();
await go(0.2);
await p.locator('.man[data-who="corbin"]').tap({ position: { x: 90, y: 12 } });
await go(0.3);
await click('#close');
must(await js(`${unit('garrick')}.past === 'busy' && ${F}.state === 'menu'`), 'after a trade');
await tile(sx + 2, sy);
must(await js(`${unit('garrick')}.x === ${sx + 1}`), 'nobody walks away from it');
await back();
must(await count('.ask'), 'Back asks before it ends the turn');
await click('#no');
await cont();
await js(`${F}.view.look(${sx}, ${sy}, true)`);
await go(0.2);
await tile(sx + 1, sy);
must(await js(`${F}.state === 'menu' && ${unit('garrick')}.past === 'busy'`), 'also after closing the game');
// turned
await reshape(p, h, w);
await p.waitForTimeout(350);
await go(0.6);
await shot();
for (const [x, y] of [
  [0, 0],
  [30, 0],
  [0, 40],
  [30, 40],
]) {
  await js(`${F}.view.look(${x}, ${y}, true)`);
  await go(0.1);
  const dark = await js<number>(
    `(() => { const a = __bn.app; a.frame(0, true); const c = document.createElement('canvas'); c.width = 80; c.height = 40; const q = c.getContext('2d'); q.drawImage(a.canvas, 0, 0, 80, 40); const d = q.getImageData(0, 0, 80, 40).data; let n = 0; for (let i = 0; i < 80; i++) { for (const j of [0, 39]) { const k = (j * 80 + i) * 4; if (d[k] + d[k + 1] + d[k + 2] < 75) n++; } } for (let j = 0; j < 40; j++) for (const i of [0, 79]) { const k = (j * 80 + i) * 4; if (d[k] + d[k + 1] + d[k + 2] < 75) n++; } return n; })()`,
  );
  must(dark < 40, `no black edge after turning the phone (${dark} of 240 dark at ${x},${y})`);
}
await shot();
must(!wrong.length, `no errors ${wrong.join(' ')}`);
await b.close();
