/** The pages about bags and the shop on small phones, upright and held sideways: every button can be seen whole and is big enough for a finger, and nothing can be sold or given that isn't in sight. `npx tsx e2e/bags.ts [dir]` */
import './story.ts';
import type { Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { KEY } from '../src/name.ts';
import { ITEMS } from '../src/rules/data.ts';
import { BATTLES } from '../src/story/battles.ts';
import { WHOLE } from '../src/story/route.ts';
import { HOME, launch, reshape } from './browser.ts';
const dir = process.argv[2];
const b = await launch(),
  p = await (await b.newContext({ viewport: { width: 412, height: 892 }, hasTouch: true, isMobile: true })).newPage();
const errors: string[] = [];
p.on('pageerror', (e) => errors.push(e.message));
const must = (ok: unknown, t: string) => {
  if (!ok || errors.length) throw new Error(`NOT: ${t} ${errors.join()}`);
  console.log('ok ', t);
};
const go = async (s: number) => {
  for (let i = 0; i < s * 4; i++) {
    await p.evaluate(
      `(async () => { const a = __bn.app; for (let i = 0; i < 5; i++) { a.frame(.05, false); for (let k = 0; k < 12; k++) await null; } a.frame(.001, true); })()`,
    );
    await p.waitForTimeout(5);
  }
};
const tap = async (s: string, n = 0) => {
  await p.locator(s).nth(n).tap();
  await go(0.3);
};
const text = (s: string) => p.locator(s).last().innerText(),
  shot = async (t: string) => {
    if (dir) await p.waitForTimeout(250).then(() => p.screenshot({ path: `${dir}/${t}.png` }));
  };
await p.addInitScript(`window.__manual = true; localStorage.setItem('${KEY}.taught.v1', '["wear","friends","move"]')`);
/** a late company of more than twenty, with one of everything in the wagon and between them, and three of everything in the wagon */
const late = (): Game => {
  const g: Game = { ...trial(WHOLE.slice(0, WHOLE.indexOf('c23'))), slot: 1, next: undefined, saved: Date.now() },
    all = Object.values(ITEMS).map((i) => ({ id: i.id, uses: i.uses }));
  g.co.gold = 90000;
  g.co.convoy = all.flatMap((c) => [{ ...c }, { ...c }, { ...c }]);
  g.co.units.forEach((u, i) => (u.items = all.slice(i * 5, i * 5 + 5).map((c) => ({ ...c }))));
  return g;
};
const begin = async (g: Game) => {
  await p.goto(`${HOME}/src/name.ts`);
  await p.evaluate(
    ([k, t]) => {
      for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(g)],
  );
  await p.goto(`${HOME}/`);
  await p.waitForFunction('window.__bn?.ready');
  await go(1);
  await tap('#continue');
  for (let i = 0; i < 40; i++) {
    if (await p.locator('#march').count()) break;
    if (await p.locator('#got').count()) await tap('#got');
    await go(0.3);
  }
};
const at = async (what: string) => {
  await p.evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => ${what}); a.paint(); })()`);
  await go(0.3);
};
/** What can be pressed and is too narrow, or is cut off at a side where nothing can be scrolled. Rows that are scrolled up and down may go on below the edge, and the row of faces to the right. */
const wrong = () =>
  p.evaluate(`(() => {
    const page = [...document.querySelectorAll('.page')].at(-1), out = [], P = page.getBoundingClientRect();
    for (const e of page.querySelectorAll('button, .slot:not(.none)')) {
      const r = e.getBoundingClientRect();
      if (!r.width || !e.offsetParent) continue;
      const name = (e.id || e.className) + ' ' + e.textContent.slice(0, 14);
      if (r.width < 40 || r.height < 40) out.push(name + ' is ' + Math.round(r.width) + 'x' + Math.round(r.height));
      if (e.closest('.rail, .sorts')) continue;
      const box = (e.closest('.foot, .team, .slots') ?? page).getBoundingClientRect();
      if (r.right > Math.min(box.right, P.right) + 1 || r.left < Math.max(box.left, P.left) - 1) out.push(name + ' is cut off');
      if (e.scrollWidth > e.clientWidth + 1 && e.matches('.btn')) out.push(name + ' has no room for its words');
    }
    return [...new Set(out)].slice(0, 4).join(' | ');
  })()`) as Promise<string>;
/** whole rows of the list that can be seen */
const rows = (q: string) =>
  p.evaluate(`(() => {
    const t = [...document.querySelectorAll('.team')].at(-1).getBoundingClientRect();
    return [...document.querySelectorAll('${q}')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top >= t.top - 1 && r.bottom <= t.bottom + 1; }).length;
  })()`) as Promise<number>;
const fine = async (what: string, q = '.team .man') => {
  const w = await wrong(),
    n = await rows(q);
  must(!w && n, `${what}: everything can be pressed, and a whole row is in sight (${n})${w && `: ${w}`}`);
};
/** Everything there is taken up one after the other, since the longest words are what pushes the rest away: whatever `keys` names has to be in sight without scrolling, however far was scrolled before, and the name of the thing with it. Says what isn't. */
const every = async (what: string, things: string, keys: string, /** with this in hand a tap on the next one would swap the two */ swaps = false) => {
  const [n, out] = (await p.evaluate(`(() => {
    const all = () => [...document.querySelectorAll('${things}')].filter((e) => e.dataset.item), out = [], n = all().length;
    for (let i = 0; i < n; i++) {
      const e = all()[i], id = e.dataset.item;
      document.querySelectorAll('.foot, .held').forEach((q) => (q.scrollTop = 999)); // (whatever had been read about the one before)
      if (!e.matches('.pick')) e.click();
      const foot = [...document.querySelectorAll('.foot')].at(-1).getBoundingClientRect(), low = Math.min(foot.bottom, innerHeight) + 1,
        see = [...document.querySelectorAll('.held .line b, ${keys}')].map((q) => q.getBoundingClientRect()),
        over = document.querySelector('.held').getBoundingClientRect().bottom - (document.querySelector('.cart .pick:not(.team *)')?.getBoundingClientRect().top ?? 9999),
        name = document.querySelector('.held .line b').getBoundingClientRect().bottom - Math.min(...[...document.querySelectorAll('.held .btn')].map((q) => q.getBoundingClientRect().top)) - 1;
      if (see.length < 2 && !all()[i].matches('.cant')) out.push(id + ' has nothing to press');
      // what is said about it can be read: all of it, or two whole lines that scroll
      for (const t of document.querySelectorAll('.held > p, .held > div:not(.line, .row, .keys) > p')) {
        const r = t.getBoundingClientRect(), h = document.querySelector('.held').getBoundingClientRect(), line = parseFloat(getComputedStyle(t).lineHeight),
          seen = Math.min(r.bottom, h.bottom, low) - Math.max(r.top, h.top, foot.top);
        if (seen < Math.min(t.scrollHeight, 2 * line) - 1.5) out.push(id + ' shows ' + Math.round(seen) + 'px of its words');
      }
      const off = Math.max(...see.map((r) => Math.max(r.bottom - low, foot.top - 1 - r.top)), over, name);
      if (off > 0) out.push(id + ' by ' + Math.round(off));
      if (${swaps} && all()[i].matches('.pick')) all()[i].click();
    }
    all().find((e) => e.matches('.pick'))?.click();
    for (const t of document.querySelectorAll('.team')) if (t.scrollWidth > t.clientWidth + 1) out.push('the list is ' + (t.scrollWidth - t.clientWidth) + 'px too wide');
    return [n, out];
  })()`)) as [number, string[]];
  await go(0.1);
  must(
    n >= 8 && !out.length,
    `${what}: what can be done with each of ${n} things is in sight${out.length ? `, but not for ${out.length}: ${out.slice(0, 4).join(', ')}` : ''}`,
  );
};
const top = () => p.evaluate(`document.querySelectorAll('.team').forEach((e) => (e.scrollTop = 0))`);
await begin(late());
for (const [w, h] of [
  [484, 320],
  [568, 320],
  [667, 375],
  [740, 360],
  [320, 484],
  [360, 640],
] as const) {
  await reshape(p, w, h);
  await go(0.3);
  await tap('#company');
  await fine(`${w} x ${h}, the company`);
  await shot(`company-${w}`);
  await tap('.man .slot:not(.none)');
  await top();
  await fine('with something in hand');
  await shot(`hand-${w}`);
  await tap('.man .slot.pick');
  await every('in hand', '.team .man .slot', '.held .btn', true);
  if (w > h) await every('in the wagon', '.cart .slot', '.cart .pick, .held .btn');
  await tap('.page.tall #close');
  await at('q.goods');
  await tap('#shop');
  await tap('.ware');
  await fine('buying', '.team .ware');
  await tap('.ware.pick');
  await every('buying', '.team .ware', '.buyer:first-child');
  // every other shop too, on the lowest screens: each sells something of its own, and the longest words are what counts
  if (h < 350) {
    const all = (await p.evaluate(`__bn.game.atlas.flags().filter((q) => q.goods).map((q) => q.id)`)) as string[];
    must(all.length > 5, `${all.length} shops`);
    for (const id of all) {
      await tap('.page.tall #close, .page:has(#tabsell) #close');
      await at(`q.id === '${id}'`);
      await tap('#shop');
      await every(`buying in ${id}`, '.team .ware', '.buyer:first-child');
    }
  }
  const tabs = () => p.evaluate(`Math.round(document.querySelector('.tabs').getBoundingClientRect().top)`) as Promise<number>,
    was = await tabs();
  await tap('#tabsell');
  must(
    (await tabs()) === was &&
      (await p.evaluate(
        `(() => { const r = document.querySelector('#tabbuy').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id; })()`,
      )) === 'tabbuy',
    'Buy and Sell stay where they are, and nothing lies over them',
  );
  await top();
  await fine('selling', '.team .cart .slot');
  await every('selling', '.team .cart .slot', '.held .btn');
  // a pile of three: two buttons
  await tap('.team .cart .slot[data-item=elixir]');
  must(await p.locator('#sellall').isVisible(), 'one of them or all');
  await fine('with a pile chosen', '.team .cart .slot');
  must(
    await p.evaluate(`document.querySelector('#sellall').getBoundingClientRect().bottom <= document.querySelector('.foot').getBoundingClientRect().bottom + 1`),
    'and both buttons are in sight',
  );
  await shot(`pile-${w}`);
  // another kind of thing is looked at: what isn't in sight any more can't be sold
  await tap('.team [data-sort=swords]');
  must(!(await p.locator('#sell').count()), 'nothing can be sold that is out of sight');
  await tap('.team .cart .slot[data-item=steelsword]');
  await tap('.team [data-sort=swords]');
  must(await p.locator('#sell').count(), 'what is still in sight stays chosen');
  await tap('.team [data-sort=all]');
  must(await p.locator('#sell').count(), 'also when everything is shown again');
  await tap('.page.tall #close, .page:has(#tabsell) #close');
}
// the phone is turned while the page is open: the kinds of the wagon stay, and nothing may be pushed away by them
await reshape(p, 412, 892);
await go(0.3);
await tap('#company');
await tap('#all');
const last = () =>
  p.evaluate(`(() => {
    const e = [...document.querySelectorAll('.cart .slot')].at(-1), f = document.querySelector('.foot').getBoundingClientRect();
    e.scrollIntoView({ block: 'nearest' });
    const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    // (what is hidden and not scrolled can be moved by a page, but not by a finger)
    const stuck = ['.foot', '.cart'].some((t) => { const n = document.querySelector(t); return n.scrollHeight > n.clientHeight + 1 && getComputedStyle(n).overflowY === 'hidden'; });
    return !stuck && r.top >= f.top && r.bottom <= f.bottom + 1 && e.contains(q);
  })()`);
/** the words are there, whole, and no button lies over them */
const read = (q: string) =>
  p.evaluate(`(() => {
    const e = document.querySelector('.held ${q}'), h = document.querySelector('.held').getBoundingClientRect(), r = e?.getBoundingClientRect(),
      low = Math.min(h.bottom, innerHeight, ...[...document.querySelectorAll('.held .btn')].map((b) => b.getBoundingClientRect()).filter((b) => b.height).map((b) => b.top));
    return !!r && r.top >= h.top - 1 && r.bottom <= low + 1;
  })()`);
for (const [w, h] of [
  [484, 320],
  [568, 320],
  [667, 375],
  [740, 360],
  [844, 390],
] as const) {
  await reshape(p, w, h);
  await go(0.3);
  must(await last(), `${w} x ${h}, turned with the wagon open: its last thing can be got at`);
  await every('in the wagon', '.cart .slot', '.cart .pick, .held .btn');
  await p.evaluate(`document.querySelector('.cart .slot[data-item=slimsword]').click()`);
  await go(0.2);
  must(await last(), 'also with something in hand');
  await p.evaluate(`document.querySelectorAll('.team .man .top')[1].click()`);
  await go(0.2);
  must(await read('.upp'), 'what to do when hands are full can be read');
  await p.evaluate(`document.querySelector('.cart .slot.pick').click()`);
  let refused = 0;
  for (const id of new Set(Object.values(ITEMS).flatMap((q) => (q.kind === 'use' ? [q.id] : [])))) {
    const said = await p.evaluate(`(() => {
      const e = document.querySelector('.team .man .slot[data-item=${id}]');
      if (!e) return false;
      e.click();
      const use = document.querySelector('#use[aria-disabled]');
      use?.click();
      return !!use;
    })()`);
    if (said) {
      refused++;
      if (!(await read('.why'))) must(false, `why the ${id} can't be used can be read`);
    }
    await p.evaluate(`document.querySelector('.team .slot.pick')?.click()`);
  }
  must(refused > 2, `and why something can't be used (${refused} things)`);
}
await reshape(p, 412, 892);
await go(0.3);
await tap('.page.tall #close');
// the same with something in hand out of the wagon
await tap('#company');
await tap('#all');
await tap('.cart .slot[data-item=elixir]');
await tap('.cart [data-sort=swords]');
must(!(await p.locator('.slot.pick').count()) && (await p.locator('.held.idle').count()), 'nothing stays in hand that is out of sight');
await tap('.page.tall #close');
// before a battle the page of the company marks those who are chosen for it, by the rules of the place
const marks = (q: string) =>
  p.evaluate(`[...document.querySelectorAll('${q}')].filter((e) => e.querySelector('.bang')).map((e) => e.dataset.who).sort().join()`) as Promise<string>;
await p.evaluate(
  `(() => { const g = __bn.game.g; g.co.convoy = []; for (const u of g.co.units) u.items = [{ id: 'steelsword', uses: 30 }]; g.fought = g.co.units.slice(-2).map((u) => u.id); })()`,
);
await at(`q.battle === 'c23'`);
await tap('#march');
const chosen = await marks('.head');
must(chosen.split(',').length > 3, 'the page before a battle marks who has nothing to fight with');
await tap('#pcompany');
must((await marks('.man')) === chosen, 'and the page of the company marks the same ones');
must(/nothing to fight|no staff/.test(await text('.held')), 'and says what is wrong');
await tap('.page.tall #close');
await tap('#close');
// a chest in the tower that was opened before is open on the way in and in the view of the field alike
const opened = late(),
  floor = 't5';
opened.done.push('t1', 't2', 't3', 't4', 't5');
const chest = Object.keys(BATTLES[floor]!.chests ?? {})[0]!;
opened.seen.push(`took:${floor}:${chest}`);
await begin(opened);
await at('q.floors');
await tap('#tower');
await tap('#floor5');
await tap('#field');
await go(1);
const [x, y] = chest.split(',').map(Number) as [number, number];
must((await p.evaluate(`__bn.app.scene.b.rows[${y}][${x}]`)) === 'x', 'an empty chest is empty in the view of the field, too');
await b.close();
