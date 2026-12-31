/**
 * The slots on the first page, by touch: a game that can't be read, copying and bringing in, replacing and bringing back, erasing, a second window,
 * a battle that stops with an error; and a locked door without a key.
 * `npx tsx e2e/books.ts [412x892] [folder for pictures]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
import type { Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { start } from '../src/rules/setup.ts';
import { KEY } from '../src/name.ts';
const b = await launch();
const [w, h] = (process.argv[2] ?? '412x892').split('x').map(Number) as [number, number],
  dir = process.argv[3];
let n = 0;
const ctx = await b.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
    permissions: ['clipboard-read', 'clipboard-write'],
  }),
  p = await ctx.newPage();
let wrong: string[] = [];
p.on('pageerror', (e) => wrong.push(e.message));
const must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  },
  shot = async () => {
    if (dir) {
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${dir}/books${n++}.png` });
    }
  };
await p.addInitScript(
  `window.__manual = true; localStorage.setItem('${KEY}.taught.v1', '["wear","friends","move","danger","odds","wheel","spots","ground","rescue"]')`,
);
const go = async (s: number) => {
  for (let i = 0; i < s * 4; i++) {
    await p.evaluate(`(() => { const a = __bn.app; for (let i = 0; i < 5; i++) a.frame(.05, false); a.frame(.001, true); })()`);
    await p.waitForTimeout(12);
  }
};
const until = async (q: string, n = 60) => {
  for (let i = 0; i < n && !(await p.evaluate(q)); i++) await go(0.5);
  return p.evaluate(q);
};
const click = async (s: string) => {
    await p.locator(`${s}:not(.out ${s})`).first().tap({ timeout: 30000 });
    await p.waitForTimeout(260);
    await go(0.4);
  },
  text = (s: string) => p.locator(s).last().innerText();
const set = (k: string, t: string) => p.evaluate(([a, c]) => localStorage.setItem(a!, c!), [`${KEY}.${k}.v1`, t]),
  get = (k: string) => p.evaluate((a) => localStorage.getItem(a), `${KEY}.${k}.v1`),
  open = async () => {
    await p.reload();
    await p.waitForFunction('window.__bn?.ready');
    await go(1);
  };
const g: Game = { ...trial(['p0', 'c1', 'c2']), slot: 1, saved: Date.now() };
g.battle = start('c3', g.co, null, 5);
const F = '(__bn.game.fight)';
await p.goto(`${HOME}/`);
await set('save1', '{"v":1,"co"');
await set('save2', JSON.stringify({ ...g, slot: 2 }));
await open();
await click('#load');
must(/can.t be read/.test(await text('#slot1')), "a game that can't be read says so");
must(/Last played/.test(await text('#slot2')), 'the others say when they were played');
await shot();
await click('#send2');
await click('#copy');
const code = await p.evaluate(() => navigator.clipboard.readText());
must(/^FE2GAME1\./.test(code), `a game is copied as text (${code.length} letters)`);
await shot();
await p.locator('.veil:last-child #close').tap();
await go(0.4);
await click('#bring');
await p.locator('textarea').fill('no');
await click('#use');
must(/isn.t a whole game/.test(await text('.carry .dim')), 'other text is refused');
await p.locator('textarea').fill(code.replace('FE2GAME1.', 'BANNERET1.'));
await click('#use');
must(/first Banneret/.test(await text('.carry .dim')), 'and so is a game of the first Banneret, and it says why');
await p.locator('textarea').fill(code);
await click('#use');
await shot();
await click('#slot3');
must(/Chapter 3/.test(await text('#slot3')), 'and brought in');
must((await get('damaged.1')) === '{"v":1,"co"', "what can't be read is set aside");
await click('#erase3');
await click('#yes');
await click('#erase2');
await click('#yes');
await p.locator('#close').last().tap();
await go(0.4);
must(!(await p.locator('#continue').count()), 'an erased game is not behind Continue');
await set('save2', JSON.stringify({ ...g, slot: 2, saved: Date.now() }));
await open();
await p.evaluate(
  `(() => { const set = Storage.prototype.setItem; window.__room = () => (Storage.prototype.setItem = set); Storage.prototype.setItem = function (k, v) { if (k.includes('.before.')) throw new DOMException('full', 'QuotaExceededError'); set.call(this, k, v); }; })()`,
);
await click('#new');
await click('#slot2');
await click('#yes');
must(/Whoever falls there only sits down/.test(await text('.veil')), 'a new game says beforehand that nobody is lost in some battles');
await shot();
await click('#casual');
must(/no room/.test(await text('.notice')) && /"c3"/.test((await get('save2'))!), 'without room for the old game nothing is replaced');
await shot();
await p.evaluate('window.__room()');
await open();
await click('#new');
await click('#slot2');
await click('#yes');
await click('#casual');
await go(1);
await open();
await click('#load');
await shot();
await click('#aside');
await click('#slot3');
must(/Chapter 3/.test(await text('#slot3')) && /Prologue/.test(await text('#slot2')), 'the game that was replaced comes back');
await click('#slot3');
must(await until(`${F}?.state === 'idle'`), 'and goes on');
// no key
await p.evaluate(
  `(() => { const f = ${F}, u = f.b.units.find((q) => q.lead); u.items = u.items.filter((c) => c.id !== 'lockpick'); u.x = 7; u.y = 9; f.view.sync(f.b.units); f.view.pieces.get(u.id).place(7, 9); f.view.look(7, 9, true); f.pick(u); f.toMenu(); })()`,
);
const strike = async () => {
  await go(0.4);
  await p.locator('.act', { hasText: 'Break' }).tap();
  await until(`!!document.querySelector('.notice')`);
};
await shot();
await strike();
must(/Two more blows/.test(await text('.notice')), 'a door stands three blows');
await until(`${F}.state === 'idle'`);
for (let i = 0; i < 2; i++) {
  await p.evaluate(`(() => { const f = ${F}, u = f.b.units.find((q) => q.lead); u.done = false; f.pick(u); f.toMenu(); })()`);
  await strike();
  await until(`${F}.state === 'idle'`);
}
must((await p.evaluate(`${F}.b.rows[8][7]`)) === 'i', 'and then it is open');
await shot();
// another window
await p.evaluate(
  `(() => { const k = '${KEY}.stamp.3.v1'; localStorage.setItem(k, String(Number(localStorage.getItem(k)) + 9)); const f = ${F}; f.keep(f.b); })()`,
);
must(/another window/.test(await text('.ask')), 'a game changed in another window is not written over');
await shot();
await p.locator('#mine').tap();
await go(0.4);
// something goes wrong
must(!wrong.length, `no errors ${wrong.join(' | ')}`);
wrong = [];
await p.evaluate(`(() => { __bn.app.manual = false; setTimeout(() => { throw new Error('made up'); }, 0); })()`);
await p.waitForSelector('#over');
await shot();
await p.locator('#tomap').tap();
await p.waitForFunction('window.__bn?.ready');
await go(1);
await click('#continue');
must(await until(`!!document.querySelector('#company')`), 'after an error there is a way back to the map');
await b.close();
