/**
 * What is done between two battles, by touch: who comes along and is remembered, a look at the field, warnings, refusals, Help, what was said, the wagon's parts, selling in one go, the news after closing the game.
 * `npx tsx e2e/between.ts [412x892] [folder for pictures]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch, reshape } from './browser.ts';
import { trial } from '../src/game/trial.ts';
import type { Game } from '../src/game/save.ts';
import { KEY } from '../src/name.ts';
import { ITEMS } from '../src/rules/data.ts';
import { WHOLE } from '../src/story/route.ts';
const [w, h] = (process.argv[2] ?? '412x892').split('x').map(Number) as [number, number],
  dir = process.argv[3];
let n = 0;
const b = await launch();
const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage();
p.setDefaultTimeout(30000);
p.on('pageerror', (e) => {
  throw e;
});
const must = (ok: unknown, t: string) => {
  if (!ok) throw new Error(`NOT: ${t}`);
  console.log(`ok  ${t}`);
};
const go = async (s: number) => {
  for (let i = 0; i < s * 4; i++) {
    await p.evaluate(
      `(async () => { const a = __bn.app; for (let i = 0; i < 5; i++) { a.frame(.05, false); for (let k = 0; k < 12; k++) await null; } a.frame(.001, true); })()`,
    );
    await p.waitForTimeout(5);
  }
};
const shot = async (t: string) => {
  if (dir) {
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${dir}/${String(++n).padStart(2, '0')}-${t}.png` });
  }
};
const tap = async (s: string) => {
    await p.locator(s).last().tap({ force: true });
    await go(0.3);
    await p.waitForTimeout(240);
  },
  until = async (q: string) => {
    for (let i = 0; i < 50 && !(await p.evaluate(q)); i++) await go(0.4);
    return p.evaluate(q);
  };
// (scrolled to the middle first, as a person would: the last row can lie under the buttons at the foot)
const middle = (q: string) => p.evaluate(`[...document.querySelectorAll('${q}')].at(-1).scrollIntoView({ block: 'center' })`);
const kept = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), `${KEY}.save1.v1`) as Promise<Game>;
const text = (s: string) => p.locator(s).last().innerText(),
  game = <T>(q: string) => p.evaluate(`(() => { const g = __bn.game.g; return ${q}; })()`) as Promise<T>;
await p.addInitScript(
  `window.__manual = true; localStorage.getItem('${KEY}.taught.v1') || localStorage.setItem('${KEY}.taught.v1', '["wear","friends","move"]')`,
);
const g: Game = { ...trial(['p0', 'c1', 'c2', 's1', 'c3', 'c4', 'c5']), slot: 1 };
g.last = [];
g.known = [];
g.news = { id: 'c5' };
g.next = undefined;
g.saved = Date.now() - 5 * 3600e3;
for (const c of g.co.units.find((u) => u.id === 'edda')!.items) c.uses = Math.min(c.uses, 2);
g.co.convoy = [
  'ironsword',
  'ironsword',
  'ironsword',
  'ironlance',
  'ironaxe',
  'ironbow',
  'ember',
  'heal',
  'vulnerary',
  'elixir',
  'steelsword',
  'steellance',
  'steelaxe',
  'gleam',
  'chestkey',
].map((id) => ({ id, uses: 20 }));
const open = async () => {
  await p.waitForFunction('window.__bn?.ready');
  await go(1);
  await tap('#continue');
};
await p.goto(`${HOME}/src/name.ts`);
await p.evaluate(([k, t]) => localStorage.setItem(k!, t!), [`${KEY}.save1.v1`, JSON.stringify(g)]);
await p.goto(`${HOME}/`);
await open();
must(await until(`!!document.querySelector('.notice')`), 'what the last battle earned is told, though the game was closed');
await shot('news');
await p.reload();
await open();
must(await until(`!!document.querySelector('.notice')`), 'and told again if it was closed before the end');
await until(`(() => { const v = document.querySelector('.veil.clear:not(.out)'); v?.click(); return !__bn.game.g.news && !v; })()`);
await go(0.5);
await shot('map');
// (Edda's bow is nearly worn out, and the map says that somebody should be looked after)
const needs = (await p.evaluate(
  `(async () => { const { needy } = await import('/src/rules/ready.ts'), g = __bn.game.g; return needy(g.co.units, g.last).map((q) => q.u.id); })()`,
)) as string[];
must(
  needs.includes('edda') && Number(await text('#company .count')) === needs.length,
  `the button of the company says how many need something (${needs.length})`,
);
await tap('#company');
must((await p.locator('.man .bang').count()) === needs.length && (await p.locator('.man[data-who=edda] .bang').count()), 'and there they have a mark');
must(/uses? left|nothing to fight/.test(await text('.held')), 'and it says what is wrong');
await shot('needs');
await tap('.page.tall #close');
// who comes along
await tap('#march');
must(await until(`!!document.querySelector('.crowd')`), 'the page before a battle');
await go(0.5);
await shot('who');
must(/uses? left/.test(await text('.worries')), 'it warns of weapons that are nearly worn out');
const lean = await p.locator('.worry').count();
await tap('[data-fix=edda]');
must(await p.locator('.fix').count(), 'a warning offers what is in the wagon');
await shot('fix');
await tap('.fix[data-item=ironbow]');
must(
  (await p.locator('[data-fix=edda]').count()) === 0 && (await game<string>(`g.co.units.find((u) => u.id === 'edda').items[0].id`)) === 'ironbow',
  'two taps put it right',
);
await shot('fixed');
await tap('#unfix');
must((await p.locator('.worry').count()) === lean, 'and Undo takes it back');
// everybody's things are worn out: every warning can be reached
await p.evaluate(
  `(() => { const g = __bn.game.g; window.__was = g.co.units.map((u) => u.items.map((c) => c.uses)); for (const u of g.co.units) for (const c of u.items) if (c.uses > 1) c.uses = 1; })()`,
);
await tap('#pcompany');
await shot('labels');
await tap('.page:last-of-type #close');
const worn = await p.locator('.head .bang').count();
must(worn > 4 && (await p.locator('.worry').count()) === 3, 'three warnings at first');
must((await text('.sum')).includes(`${worn} need something`), `the line above the button counts all of them (${worn})`);
await tap('#moreworries');
must((await p.locator('.worry').count()) === worn, 'and all of them with one tap');
await shot('worries');
await p.locator('.worry').nth(3).tap();
await go(0.4);
must(await p.locator('.sheet .fixes, .page .fixes').count(), 'the fourth one opens, too');
await tap('#fixcompany');
await p.evaluate(`__bn.game.g.co.units.forEach((u, i) => u.items.forEach((c, k) => (c.uses = window.__was[i][k])))`);
await tap('.page:last-of-type #close');
must((await p.locator('.worry').count()) === lean, 'mended again');
await tap('.head.must');
must(/has to come/.test(await text('.notice')), 'it says who has to come');
await shot('refused');
await tap('.veil.clear');
await go(0.5);
const on = () => p.evaluate(`[...document.querySelectorAll('.head.on')].map((e) => e.dataset.who).sort().join()`) as Promise<string>,
  first = await on(),
  out = await p.locator('.head:not(.on)').first().getAttribute('data-who');
if (out) {
  // every place is taken: a tap on who should come, and one on who stays at home
  await middle(`.head[data-who=${out}]`);
  await tap(`.head[data-who=${out}]`);
  must((await on()) === first && /Who stays at home for/.test(await text('.sum')), 'every place is taken: it asks who stays at home');
  await shot('swap');
  await middle(`.head[data-who=${out}]`);
  await tap(`.head[data-who=${out}]`);
  must((await on()) === first && /come along/.test(await text('.sum')), 'a second tap on the same one, and it stays as it was');
  await middle(`.head[data-who=${out}]`);
  await tap(`.head[data-who=${out}]`);
  await middle('.head.must');
  await tap('.head.must');
  await tap('.veil.clear');
  await go(0.5);
  must((await on()) === first && /Who stays/.test(await text('.sum')), "whoever has to come can't be the one who stays");
  await tap('#battle');
  must(!(await kept()).next && /has no place yet/.test(await text('.notice')), 'and nobody sets out before that is answered');
  await tap('.veil.clear');
  await go(0.5);
  const stays = await p.locator('.head.on:not(.must)').last().getAttribute('data-who');
  await middle('.head.on:not(.must)');
  await tap('.head.on:not(.must)');
  const now = await on();
  must(now.includes(out) && !now.includes(stays!) && now.split(',').length === first.split(',').length, 'two taps, and one has taken the place of the other');
  must(/come along/.test(await text('.sum')), 'and the question is gone');
  // (an orderly way out keeps the game once more, a phone that runs out of memory doesn't: so this looks at what is kept right after the tap)
  must((await kept()).last.includes(out), 'and that is kept with the tap');
  await tap('#close');
  await tap('#march');
  await go(0.5);
  must((await on()) === now, 'the choice is remembered');
}
const box = (await p.locator('.head').first().boundingBox())!;
await p
  .locator('.head')
  .first()
  .dispatchEvent('pointerdown', { clientX: box.x + 20, clientY: box.y + 20 });
await p.waitForTimeout(520);
must(await p.locator('.unitpage').count(), 'a finger held down opens the page about somebody');
await tap('.unitpage #close');
must(
  await p.evaluate(
    `[...document.querySelectorAll('.page .keys .btn')].every((b) => { const r = b.getBoundingClientRect(), q = b.closest('.page').getBoundingClientRect(); return r.left >= q.left && r.right <= q.right && b.scrollWidth <= b.clientWidth + 1; })`,
  ),
  'every button under the list is whole',
);
await tap('#field');
must(await until(`!!document.querySelector('.lookout .goal')`), 'a look at the field');
await go(1);
await shot('field');
await p.touchscreen.tap(w * 0.4, h * 0.45);
await go(0.3);
await shot('field2');
await tap('#lookend');
await until(`!document.querySelector('.lookout')`);
await go(0.6);
must(await p.locator('.crowd').isVisible(), 'and back');
await shot('back');
await tap('#close');
await shot('map2');
// friends, Help, what was said
await tap('#friends');
await shot('friends');
const far = p.locator('.pair:not(.ready)').first();
if (await far.count()) {
  await far.tap();
  await go(0.2);
  must(/side by side|everything/.test(await text('.notice')), 'friends who have nothing to say yet: it says why');
  await tap('.veil.clear');
  await go(0.4);
}
if (await p.locator('.pair.ready').count()) {
  await tap('.pair.ready');
  must(await until(`!!document.querySelector('.speech.done, .speech.in')`), 'a talk');
  if (await p.locator('#skip').count()) await tap('#skip');
  await until(`!!document.querySelector('.notice')`);
  await tap('.veil.clear');
  await go(0.5);
}
await tap('#close');
await tap('#menu');
await shot('menu');
await tap('#said');
must((await p.locator('.said p b').count()) > 3, 'what was said can be read, also after Skip');
await shot('said');
await tap('.page:has(.said) #close');
await tap('#help');
must((await p.locator('.topic').count()) >= 6, 'Help has the rules and the tips seen so far');
await tap('#help-numbers summary');
await shot('help');
await tap('.page:has(.help) #close');
await tap('#recap');
must((await text('.recap')).length > 80, 'the story so far');
await tap('#goon');
await tap('#close');
// company
await tap('#company');
await shot('company');
const bag = (id: string) => game<number>(`g.co.units.find((u) => u.id === '${id}').items.length`),
  ids = await game<string[]>(`g.co.units.filter((u) => u.items.length && u.items.length < 5).map((u) => u.id)`),
  [x, y] = ids as [string, string],
  had = await bag(y);
await tap(`[data-who=${x}] .slot:not(.none)`);
await shot('held');
await tap(`[data-who=${y}] .slot:not(.none)`);
must((await bag(y)) === had + 1, "a tap on somebody's thing gives what is held");
await tap('#undo');
const face = (await p.locator('.face1').first().boundingBox())!;
must(face.width >= 44 && face.height >= 44, 'the small faces are big enough for a finger');
await tap('.face1:nth-child(2)');
must(/for /.test(await text('.cart .top')), 'a small face: the wagon shows what that person can use');
await shot('eye');
if (await p.locator('#all').isVisible()) {
  await tap('#all');
  await tap('[data-sort=swords]');
  must((await p.locator('.cart .slot:not(.none)').count()) === 2, 'the wagon by kinds');
  await shot('wagon');
}
await tap('.page.tall #close');
await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.id === 'dunmere'); a.paint(); })()`);
await go(0.3);
await tap('#shop');
await tap('.ware[data-item=ironbow]');
must(/uses? left/.test(await text('[data-who=edda].buyer')), 'the shop says whose weapon is nearly worn out');
await shot('shop');
await tap('#tabsell');
const gold = await game<number>('g.co.gold'),
  many = await game<number>('g.co.convoy.length');
await tap('.team .cart [data-item=ironsword]');
await tap('#sellall');
must((await game<number>('g.co.convoy.length')) === many - 3 && (await game<number>('g.co.gold')) > gold, 'three are sold in one go');
await tap('#undo');
must((await game<number>('g.co.convoy.length')) === many, 'and taken back');
await tap('.page.tall #close, .page:has(#tabsell) #close');
// setting out counts from the tap on, not only when the picture has gone dark
await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.battle === 'c6'); a.paint(); })()`);
await go(0.3);
await tap('#march');
must(await until(`!!document.querySelector('.crowd')`), 'the page before a battle once more');
must(!(await kept()).next, 'nobody has set out yet');
await p.evaluate(`document.querySelector('#battle').click()`);
await p.evaluate(`(async () => { for (let k = 0; k < 40; k++) await null; })()`);
must((await kept()).next?.id === 'c6', 'the company has set out, and that is kept before the picture goes dark');
// after chapter 4 the map says once that it gets harder from here, before anybody sets out
const early: Game = { ...trial(['p0', 'c1', 'c2', 'c3', 'c4']), slot: 1, next: undefined, saved: Date.now() };
await p.goto(`${HOME}/src/name.ts`);
await p.evaluate(([k, t]) => localStorage.setItem(k!, t!), [`${KEY}.save1.v1`, JSON.stringify(early)]);
await p.goto(`${HOME}/`);
await open();
let marched = false; // (nobody may set out before the notice has come: the page before the battle would cover it)
for (let i = 0; i < 40 && !(await p.locator('.lesson').count()); i++) {
  marched ||= (await p.locator('#march').count()) > 0;
  await go(0.1);
}
must(await p.locator('.lesson').count(), 'a notice on the map after chapter 4');
must(!marched && !(await p.locator('#march').count()), 'and nobody can set out before it has been read');
must((await text('.lesson')).includes('harder'), 'it says that it gets harder from here');
await shot('harder');
await p.reload();
await open();
must(await until(`!!document.querySelector('.lesson')`), 'closed before it was read, it comes again');
await tap('#got');
must(await until(`!!document.querySelector('#march')`), 'then the way is open');
await p.reload();
await open();
must(await until(`!!document.querySelector('#march')`), 'the map once more');
must(!(await until(`!!document.querySelector('.lesson')`)), 'and it was told only once');
// a large company: every name can be read, and everything is big enough for a finger
const upTo = (id: string): Game => ({ ...trial(WHOLE.slice(0, WHOLE.indexOf(id))), slot: 1, next: undefined, saved: Date.now() }),
  many2 = upTo('c23');
many2.co.gold = 90000;
many2.fought = many2.co.units.slice(-3).map((u) => u.id); // (those who joined last, so that the order has something to do)
many2.co.convoy = Object.values(ITEMS).map((i) => ({ id: i.id, uses: i.uses }));
many2.co.units.forEach((u, i) => (u.items = many2.co.convoy.slice(i * 5, i * 5 + 5).map((c) => ({ ...c })))); // (and between them they carry one of everything as well)
const begin2 = async (g: Game) => {
  await p.goto(`${HOME}/src/name.ts`);
  await p.evaluate(
    ([k, t]) => {
      for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(g)],
  );
  await p.goto(`${HOME}/`);
  await open();
  for (let i = 0; i < 40 && !(await p.locator('#company').count()); i++) {
    if (await p.locator('#got').count()) await tap('#got');
    await go(0.2);
  }
};
await begin2(many2);
must(await p.locator('#company').count(), 'late in the story');
const cut = (s: string) =>
    p.evaluate(
      `[...document.querySelectorAll('${s}')].filter((e) => e.offsetWidth && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)).map((e) => e.textContent).join()`,
    ) as Promise<string>,
  small = (s: string, min = 44) =>
    p.evaluate(
      `[...document.querySelectorAll('${s}')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && (r.width < ${min} || r.height < ${min})).map((r) => Math.round(r.width) + 'x' + Math.round(r.height)).slice(0, 3).join()`,
    ) as Promise<string>;
const clean = async (what: string, names: string, taps: string) => {
  const c = await cut(names),
    s = await small(taps);
  must(!c && !s, `${what}: no name is cut off and nothing is too small${c || s ? ` (${c} | ${s})` : ''}`);
};
for (const [sw, sh] of [
  [320, 568],
  [w, h],
  [740, 340],
] as const) {
  await reshape(p, sw, sh);
  await go(0.3);
  await tap('#company');
  must((await p.locator('.man').count()) > 20, `${sw} x ${sh}, more than twenty people`);
  await clean('the company', '.man .top b, .cart .slot span, .order b', '.man .slot, .cart .slot, .face1, .all, .order');
  const men = () => p.evaluate(`[...document.querySelectorAll('.man')].map((e) => e.dataset.who).join()`) as Promise<string>,
    asJoined = await men();
  await tap('#order');
  const byLevel = await men();
  must(
    byLevel !== asJoined &&
      (await p.evaluate(
        `(async () => { const { rank } = await import('/src/rules/pace.ts'), l = '${byLevel}'.split(',').map((id) => rank(__bn.game.g.co.units.find((u) => u.id === id))); return l.every((n, i) => !i || n <= l[i - 1]); })()`,
      )),
    'the company by level',
  );
  must(/most experienced/.test(await text('.held')), 'and it says so');
  must((await p.evaluate(`[...document.querySelectorAll('.face1')].map((e) => e.dataset.face).join()`)) === byLevel, 'the faces stand in the same order');
  await tap('#order');
  must((await men()) === [...many2.fought, ...asJoined.split(',').filter((id) => !many2.fought.includes(id))].join(), 'those who fought last come first');
  await tap('#order');
  must((await men()) === asJoined, 'and as they joined');
  if (await p.locator('#all').isVisible()) {
    await tap('#all');
    await clean('the whole wagon', '.cart .slot span', '.cart .slot, .all, .sorts button');
    await shot('wagon-late');
  }
  await tap('.page.tall #close');
  await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.goods); a.paint(); })()`);
  await go(0.3);
  await tap('#shop');
  await p.locator('.ware').first().tap();
  await go(0.3);
  await clean('the shop', '.buyer b, .buyer', '.buyer');
  await tap('#tabsell');
  must(await p.evaluate(`document.querySelector('.team').firstElementChild.classList.contains('cart')`), 'the wagon comes first where things are sold');
  await clean('selling', '.cart .slot span, .cart .slot b, .man .slot span, .man .slot b', '.cart .slot, .man .slot, .face1, .order, .sorts button');
  const wares = () => p.locator('.team .cart .slot').count(),
    whole = await wares();
  await tap('.team [data-sort=swords]');
  must(
    (await wares()) < whole && (await p.locator('.team .cart [data-item=ironsword]').count()) && !(await p.locator('.team .cart [data-item=ironaxe]').count()),
    'only the swords in the wagon',
  );
  await tap('.team [data-sort=all]');
  const far = (await p.locator('.man').last().getAttribute('data-who'))!,
    inView = (q: string) =>
      p.evaluate(
        `(() => { const e = document.querySelector('${q}').getBoundingClientRect(), t = document.querySelector('.team').getBoundingClientRect(); return e.bottom > t.top + 20 && e.top < t.bottom - 20; })()`,
      );
  must(!(await inView(`.man[data-who=${far}]`)), 'the last one is far down');
  await p.evaluate(`document.querySelector('.rail [data-face=${far}]').click()`);
  must(await inView(`.man[data-who=${far}]`), 'a tap on the face goes there');
  await p.evaluate(`document.querySelector('.rail [data-face=wagon]').click()`);
  must(await inView('.team .cart .top'), 'and one on the wagon goes back');
  await shot('sell-late');
  await tap('.page.tall #close, .page:has(#tabsell) #close');
}
// on a low screen, also with the browser's own bars above and below, the list keeps room for a whole row, whatever is in hand
const room = () =>
  p.evaluate(`(() => {
    const t = [...document.querySelectorAll('.team')].at(-1), q = t.getBoundingClientRect(), page = t.closest('.page').getBoundingClientRect(),
      row = t.querySelector('.man, .ware').getBoundingClientRect().height,
      low = [...t.closest('.supplies').querySelectorAll('.foot > *, .foot .btn')].filter((e) => e.offsetWidth && e.getBoundingClientRect().bottom > page.bottom + 1).length,
      tile = document.querySelector('.buyer')?.getBoundingClientRect().height ?? 44;
    return { list: Math.round(q.height), row: Math.round(row), low, tile: Math.round(tile) };
  })()`) as Promise<{ list: number; row: number; low: number; tile: number }>;
const roomy = async (what: string) => {
  const r = await room();
  must(r.list >= r.row && !r.low && r.tile >= 44, `${what}: room for a whole row (${r.list} of ${r.row}), nothing under the edge`);
};
/** the wagon's button does what it says as long as it is there, also with something in hand */
let pressed = 0;
const honest = async () => {
  if (!(await p.locator('#all').isVisible())) return;
  const shown = () =>
    p.evaluate(
      `[...document.querySelectorAll('.cart .slot')].filter((e) => e.offsetHeight).length + '/' + document.querySelector('.cart .slots').clientHeight`,
    );
  const was = await shown();
  await tap('#all');
  must((await shown()) !== was, `"Show all" shows more (${was} to ${await shown()})`);
  await tap('#all');
  pressed++;
};
for (const [sw, sh] of [
  [320, 484],
  [320, 568],
  [360, 560],
  [390, 664],
] as const) {
  await reshape(p, sw, sh);
  await go(0.3);
  await tap('#company');
  await roomy(`${sw} x ${sh}, the company`);
  await tap('.man .slot:not(.none)');
  await roomy('with something in hand');
  await honest();
  await tap('#store');
  await roomy('with something to undo');
  await tap('.cart .slot:not(.none)');
  await roomy('with something out of the wagon');
  must(await p.locator('.cart .slot.pick').isVisible(), 'which can be put back');
  await honest();
  await tap('.page.tall #close');
  await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.goods); a.paint(); })()`);
  await go(0.3);
  await tap('#shop');
  for (const n of [0, 3]) {
    await p.locator('.ware').nth(n).tap();
    await go(0.3);
    await roomy(`the shop, ware ${n + 1}`);
  }
  await tap('#tabsell');
  await p.evaluate(`document.querySelector('.team').scrollTop = 0`);
  await tap('.cart .slot:not(.none)');
  await roomy('selling');
  await tap('.page.tall #close, .page:has(#tabsell) #close');
}
must(pressed, 'the button was there on one of these screens');
await reshape(p, w, h);
// nobody has fought yet: that order isn't offered
await p.evaluate(`(() => { const g = __bn.game.g; g.fought = []; g.last = []; })()`);
await tap('#company');
await tap('#order');
must(/level/.test(await text('#order')), 'by level');
await tap('#order');
must(/joined/.test(await text('#order')), 'and then as they joined: nobody has fought yet');
await tap('.page.tall #close');
// what is sold in a pile still says what one of them brings
const piled = upTo('c23');
piled.co.convoy = ['steelsword', 'steelsword', 'steelsword', 'steellance'].map((id) => ({ id, uses: ITEMS[id]!.uses }));
await begin2(piled);
await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.goods); a.paint(); })()`);
await go(0.3);
await tap('#shop');
await tap('#tabsell');
must(/^[\d,]+ ×3$/.test((await text('.team .cart [data-item=steelsword] b')).trim()), 'a pile says what one of them brings, and how many there are');
await tap('.page.tall #close, .page:has(#tabsell) #close');
// the last one of its kind is sold: the whole wagon is shown again
await p.evaluate(
  ([l]) => ((window as unknown as { __bn: { game: { g: Game } } }).__bn.game.g.co.convoy = l as Game['co']['convoy']),
  [
    ['ironsword', 'ironlance', 'steellance', 'ironaxe', 'steelaxe', 'ironbow', 'steelbow', 'ember', 'heal', 'mend', 'vulnerary', 'elixir'].map((id) => ({
      id,
      uses: ITEMS[id]!.uses,
    })),
  ],
);
await tap('#shop');
await tap('#tabsell');
await tap('.team [data-sort=swords]');
must((await p.locator('.team .cart .slot').count()) === 1, 'one sword in the wagon');
await tap('.team .cart .slot');
await tap('#sell');
must(
  (await p.locator('.team .cart .slot').count()) === 11 && (await p.locator('.team [data-sort=all].on').count()) === 1,
  'and once it is sold, everything else is shown',
);
await tap('.page.tall #close, .page:has(#tabsell) #close');
// how much stronger the foes are goes by the company as it is now, also after a visit to its page (somebody can be promoted there)
await p.evaluate(
  `(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.battle === 'c23'); a.paint(); __bn.game.g.co.even = undefined; })()`,
);
await go(0.3);
const grow = (n: number) => p.evaluate(`(() => { for (const u of __bn.game.g.co.units) u.stats.skl += ${n}; })()`),
  stronger = async () => Number(/(\d+) more health/.exec((await p.locator('.ahead').count()) ? await text('.ahead') : '')?.[1] ?? 0);
await tap('#march');
must(await until(`!!document.querySelector('.crowd')`), 'the page before a battle');
const before = await stronger();
await tap('#pcompany');
await grow(60);
await tap('.page:last-of-type #close');
await go(0.4);
must(
  (await p.evaluate(`new Set([...document.querySelectorAll('.ahead')].map((e) => /\\d+ more health/.exec(e.textContent)?.[0])).size`)) === 1,
  'the line above the button says the same as the page',
);
must((await stronger()) > before, `the foes on the page grow with the company (${before} to ${await stronger()} more health)`);
await grow(-60);
await tap('#close');
// (one of the battles whose leaders are tougher as well)
await begin2(upTo('c14'));
await p.evaluate(
  `(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.battle === 'c14'); a.paint(); __bn.game.g.co.even = undefined; for (const u of __bn.game.g.co.units) u.stats.skl += 20; })()`,
);
await go(0.3);
await tap('#march');
must(await until(`!!document.querySelector('.crowd')`), 'the page before a battle with tougher leaders');
must(
  (await text('.page')).includes('On top of that, their leaders have 3 more defense and resistance and one more notch.'),
  'it says what the leaders have on top of it',
);
await shot('stronger');
await begin2(upTo('c25'));
// a battle that counts the company itself: nobody can make it shorter by leaving places empty
await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.battle === 'c25'); a.paint(); })()`);
await go(0.3);
await tap('#march');
must(await until(`!!document.querySelector('.crowd')`), 'the page before it');
must((await text('.page')).includes('every place has to be filled'), 'it says that every place has to be filled');
const places = (await on()).split(',').length;
await middle('.head.on:not(.must)');
await tap('.head.on:not(.must)');
must((await on()).split(',').length === places - 1, 'one place is empty');
await tap('#battle');
must(!(await kept()).next && (await p.locator('.crowd').count()), 'and with an empty place nobody sets out');
await shot('places');
if (await p.locator('.veil.clear:not(.out)').count()) await tap('.veil.clear');
await go(1.5);
await middle('.head:not(.on):not(.off)');
await tap('.head:not(.on):not(.off)');
must((await on()).split(',').length === places, 'filled again');
await tap('#battle');
must(await until(`JSON.parse(localStorage.getItem('${KEY}.save1.v1')).next?.id === 'c25'`), 'and then they go');
await b.close();
