/**
 * Saving when something is in the way, by touch: another window has gone on with the game (Back and Escape answer nothing), the storage refuses (the sign that stays, trying again,
 * copying, leaving), a game brought in without room, and two games one after the other in the same window.
 * `npx tsx e2e/saving.ts [360x640] [folder for pictures]` (needs `npm run dev`)
 */
import { first } from './story.ts';
import { HOME, launch } from './browser.ts';
import type { Game } from '../src/game/save.ts';
import { pack, unpack } from '../src/game/transfer.ts';
import { trial } from '../src/game/trial.ts';
import { start } from '../src/rules/setup.ts';
import { LESSONS } from '../src/ui/teach.ts';
import { KEY } from '../src/name.ts';
const [w, h] = (process.argv[2] ?? '360x640').split('x').map(Number) as [number, number],
  dir = process.argv[3];
const b = await launch(),
  ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] }),
  p = await ctx.newPage();
const wrong: string[] = [];
p.on('pageerror', (e) => wrong.push(e.message));
let n = 0;
const must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  },
  shot = async () => {
    if (dir) await p.screenshot({ path: `${dir}/saving${n++}.png` });
  };
await p.addInitScript(
  `window.__manual = true; window.__room = (() => { const set = Storage.prototype.setItem; let full = null; Storage.prototype.setItem = function (k, v) { if (full && k.includes(full)) throw new DOMException('full', 'QuotaExceededError'); set.call(this, k, v); }; return (q) => (full = q); })(); localStorage.setItem('${KEY}.taught.v1', '${JSON.stringify(Object.keys(LESSONS))}')`,
);
const go = async (s: number) => {
    for (let i = 0; i < s * 4; i++) {
      await p.evaluate(`(() => { const a = __bn.app; for (let i = 0; i < 5; i++) a.frame(.05, false); a.frame(.001, true); })()`);
      await p.waitForTimeout(12);
    }
  },
  until = async (q: string, n = 80) => {
    for (let i = 0; i < n && !(await p.evaluate(q)); i++) await go(0.5);
    return p.evaluate(q);
  },
  click = async (s: string) => {
    await p.locator(`${s}:not(.out ${s})`).last().tap({ timeout: 30000 });
    await p.waitForTimeout(260);
    await go(0.4);
  },
  there = (s: string) => p.locator(`${s}:not(.out ${s})`).count(),
  text = (s: string) => p.locator(`${s}:not(.out ${s})`).last().innerText(),
  room = (full: string | null) => p.evaluate(`__room(${JSON.stringify(full)})`),
  get = async (slot: number) => JSON.parse((await p.evaluate((k) => localStorage.getItem(k), `${KEY}.save${slot}.v1`)) ?? 'null') as Game | null,
  put = (g: Game) =>
    p.evaluate(
      ([k, s, t, z]) => {
        localStorage.setItem(k!, t!);
        localStorage.setItem(s!, z!);
      },
      [`${KEY}.save${g.slot}.v1`, `${KEY}.stamp.${g.slot}.v1`, JSON.stringify(g), String(g.saved)],
    ),
  open = async () => {
    await p.goto(`${HOME}/`);
    await p.waitForFunction('window.__bn?.ready');
    await go(1);
  },
  F = '__bn.game.fight',
  idle = `${F}?.state === 'idle'`;
const [DONE, NEXT] = first ? [['p0', 'c1', 'c2'], 'c3'] : [['b0', 'b1'], 'b2'],
  old: Game = { ...trial(DONE, NEXT), slot: 1, saved: Date.now() - 1000, born: 1 };
old.battle = start(NEXT, old.co, null, 5);
old.next = undefined;
const map: Game = { ...trial(DONE), slot: 1, saved: Date.now() - 1000, born: 1 };
map.next = undefined;
await open();

// ------------------------------------------------------------------ another window
for (const how of ['Back', 'Escape'] as const) {
  await put(old);
  await open();
  await click('#continue');
  must(await until(idle), 'a battle goes on');
  const newer: Game = { ...old, turns: 77, saved: Date.now() + 5000 };
  await put(newer);
  await p.evaluate(`${F}.keep(${F}.b)`);
  must(/another window/.test(await text('.ask')), 'another window has gone on with it, and that is asked');
  if (how === 'Back') await shot();
  await p.locator('.ask p').first().tap(); // (the browser only tells of Back after a touch)
  await p.waitForTimeout(100);
  for (let i = 0; i < 2; i++) {
    if (how === 'Back') await p.evaluate('history.back()');
    else await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
    await go(0.4);
  }
  must((await there('#mine')) && (await there('#theirs')), `${how} doesn't answer it`);
  must((await get(1))!.turns === 77, 'and the newer game is still there');
  await p.evaluate(`${F}.keep(${F}.b)`);
  must((await get(1))!.turns === 77 && (await there('#mine')) === 1, 'nothing is written as long as the question stands, and it is asked once');
}
await click('#copygame');
must((await there('textarea')) && (await p.locator('#copy').isVisible()), 'the game of this window can be copied beforehand');
await p.locator('#copy').tap(); // (it lies above the question, or this would not reach it)
await p.keyboard.press('Escape');
await p.waitForTimeout(300);
must(!(await there('textarea')) && (await there('#mine')), 'and Back closes only that');
await room('.before.');
await click('#mine');
must(/no room/.test(await text('.ask')) && (await get(1))!.turns === 77, 'without room to set the other game aside nothing is replaced');
await room(null);
await click('#mine');
must(!(await there('#mine')) && (await get(1))!.turns !== 77, 'going on here keeps this one');
must((await p.evaluate((k) => localStorage.getItem(k), `${KEY}.before.v1`))!.includes('"turns":77'), 'and sets the other one aside');
await put({ ...old, turns: 78, saved: Date.now() + 9000 });
await p.evaluate(`${F}.keep(${F}.b)`);
await Promise.all([p.waitForNavigation(), p.locator('#theirs').tap()]);
must((await get(1))!.turns === 78, 'the other one can be loaded');

// asked just as one part of the game gives way to the next: the question outlives both
await open();
await click('#continue');
await until(idle);
await put({ ...old, turns: 79, saved: Date.now() + 9500 });
await p.evaluate(`(() => { const f = ${F}; f.keep(f.b); f.leave('map'); })()`);
must(await until(`!!document.querySelector('#company')`), 'the map comes');
must((await there('#mine')) && (await get(1))!.turns === 79, 'and the question still stands above it');
await click('#mine');
must(!(await there('#mine')) && !(await get(1))!.battle, 'and is answered there');

// ------------------------------------------------------------------ the storage refuses
await put({ ...old, saved: Date.now() + 10000 });
await open();
await click('#continue');
await until(idle);
await room('.');
await p.evaluate(`(() => { const f = ${F}; f.b.gold = 4321; f.keep(f.b); f.keep(f.b); })()`);
must(/won.t let the game save/.test(await text('.ask')) && (await there('.saving')) === 1, 'it is said when the game cannot be saved');
await shot();
await click('#tryagain');
must(/still can.t/.test(await text('.ask')), 'trying again says how it went');
await click('#no');
must(await there('#unsaved'), 'a sign stays as long as nothing is saved');
await shot();
await click('#menu');
must(/isn.t saved/.test(await text('.saved')), 'and the menu says so');
await shot();
await click('#leave');
must(/isn.t saved/.test(await text('.ask')), 'leaving asks first');
await shot();
await p.keyboard.press('Escape');
await p.waitForTimeout(300);
must((await until(idle)) && (await p.evaluate(`${F}.b.gold`)) === 4321, 'Back stays in the battle, and nothing of it is lost');
await click('#unsaved');
await click('#copygame');
await p.locator('#copy').tap();
const code = await p.evaluate(() => navigator.clipboard.readText());
must((await unpack(code))?.battle?.gold === 4321, 'what is not saved can be copied');
await click('#close');
await room(null);
await click('#tryagain');
must(
  !(await there('#unsaved')) && !(await there('.saving')) && (await get(1))!.battle!.gold === 4321,
  'as soon as there is room it is saved, and the sign goes',
);
await room('.');
await click('#menu');
await click('#leave');
await click('#anyway');
must((await until(`!!document.querySelector('#continue')`)) && !(await there('#unsaved')), 'whoever wants to leave may');
await room(null);
// on the map
await put({ ...map, saved: Date.now() + 20000 });
await open();
await click('#continue');
must(await until(`!!document.querySelector('#company')`), 'the map');
await room('.');
await click('#menu');
must(/won.t let/.test(await text('.saving .ask')), 'opening the menu saves, and says when it cannot');
await p.keyboard.press('Escape');
await p.waitForTimeout(300);
must(!(await there('.saving')) && /isn.t saved/.test(await text('.saved')), 'Back closes what lies on top, and the menu under it tells the truth');
await shot();
await click('#totitle');
await room(null);
await click('#tryagain');
must(await until(`!!document.querySelector('#continue')`), 'once it is saved, leaving goes on by itself');

// ------------------------------------------------------------------ brought in without room
await click('#load');
await click('#bring');
await p.locator('textarea').fill(await pack({ ...map, turns: 5 }));
await click('#use');
await room('.');
await click('#slot2');
must(/no room/.test(await text('.notice')) && !(await get(2)), 'a game that cannot be written is not brought in, and that is said');
await shot();
await p.touchscreen.tap(w / 2, h / 2);
await go(1);
await p.waitForTimeout(300);
must(/Which slot/.test(await text('.page h2')), 'and it can be tried again');
await room(null);
await click('#slot2');
must((await get(2))?.turns === 5, 'with room it is there');
// nothing can be kept at all: it can still be played
await p.evaluate(`Object.keys(localStorage).forEach((k) => /save|stamp|before/.test(k) && localStorage.removeItem(k))`);
await open();
await room('.');
await click('#new');
await click('#casual');
must(await there('#tryagain'), 'a new game without any room says at once that it cannot be saved');
await click('#no');
must((await until(`!!document.querySelector('.stage')`)) && (await there('#unsaved')), 'and begins all the same, with the sign');
await shot();
await room(null);

// ------------------------------------------------------------------ two games in one window
await put({ ...map, saved: Date.now() + 30000 });
await put({ ...map, slot: 2, born: 2, next: { id: NEXT, part: 'before', picked: null }, saved: Date.now() + 29000 });
await open();
await p.evaluate(`__bn.game.heard = '${NEXT}'; __bn.game.away = true; import('/src/story/who.ts').then((m) => m.playing.cues.add('some:one'))`); // (as somebody leaves it who went back to the map to bring others, and then to the title)
await click('#load');
await click('#slot2');
must(await until(`!!document.querySelector('.stage') || !!${F}`), 'another game goes on');
must(await there('.stage'), 'and tells its scene, whatever was heard in the one before');
must(await p.evaluate('__bn.game.away === false'), 'and nothing else of the one before is left');
must(await p.evaluate(`import('/src/story/who.ts').then((m) => !m.playing.cues.has('some:one'))`), 'nor who was spoken of there');
must(!wrong.length, `no errors ${wrong.join(' | ')}`);
await b.close();
