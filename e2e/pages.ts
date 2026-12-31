/**
 * Everything between two battles of this very story, at every stage of it and on five screens (`npx tsx e2e/pages.ts [360x640] [dir for pictures]`, needs `npm run dev`):
 * the map with every place, the company, the wagon, friends, the shop, help, who is who, the diary, the story so far, the page before every battle and the menu inside it.
 * On each of them every button is whole and big enough for a finger, no text is cut off or sticks out, and the way out is in sight wherever the page is scrolled to.
 * Then an evening is spent and the player goes over to the other company and back, and all of that is kept.
 * (How bags and shops are worked is looked at with a much larger company in `e2e/bags.ts` and `e2e/between.ts`.)
 */
import './story.ts';
import { mkdirSync } from 'node:fs';
import type { Game } from '../src/game/save.ts';
import { ways } from '../src/game/save.ts';
import { talksOpen } from '../src/game/between.ts';
import { neededNames, blunted, list } from '../src/rules/stools.ts';
import { start } from '../src/rules/setup.ts';
import { BATTLES, type Def } from '../src/story/battles.ts';
import { CAST } from '../src/story/cast.ts';
import { trial } from '../src/game/trial.ts';
import { KEY } from '../src/name.ts';
import { byBattle, WHOLE } from '../src/story/route.ts';
import { HOME, launch } from './browser.ts';
const only = process.argv.slice(2).find((a) => /^\d+x\d+$/.test(a)),
  dir = process.argv.slice(2).find((a) => !/^\d+x\d+$/.test(a)),
  SIZES = only ? [only] : ['412x892', '360x640', '320x568', '740x360', '568x320'];
if (dir) mkdirSync(dir, { recursive: true });
const b = await launch(),
  SAVE = `${KEY}.save1.v1`;
/** as much as can stand in the diary about one battle */
const diary = (id: string, i: number): Game['diary'][number] => ({
  ...{ id, turns: 9 + i, level: 3 + i, back: i, anew: i % 2 },
  went: byBattle(id).troop === 'ragna' ? ['ragna', 'morris', 'kestrel'] : ['arlo', 'bodil', 'siv'],
  fell: i % 2 ? ['siv', 'bodil'] : [],
  most: ['bodil', 4],
});
/** as `ui/battlemenu.ts` puts it, which needs a page around it */
const losing = (d: Def) => d.lose ?? `Lost if ${list(neededNames(d, CAST[byBattle(d.id).troop!]!.name), 'or')} falls.`;
let bad = 0,
  seen = 0;
const said = new Set<string>();
const must = (ok: unknown, t: string) => {
  if (!ok) {
    bad++;
    if (!said.has(t)) console.log(`NOT: ${t}`);
  } else if (!said.has(t)) console.log(`ok  ${t}`);
  said.add(t);
};
/** what is wrong with the page on top: runs in the browser */
const LOOK = `(() => {
  const stage = document.querySelector('.veil.over:not(.out)') ? null : [...document.querySelectorAll('.stage')].find((v) => !v.closest('.out')), top = stage ?? [...document.querySelectorAll('.veil')].filter((v) => !v.closest('.out')).pop(), page = stage ? null : top?.querySelector('.page, .unitpage, .ask, .notice, .lesson') ?? top, out = [];
  const root = page ?? stage ?? document.body, name = (e) => (e.id ? '#' + e.id : '') + '.' + [...e.classList].join('.') + ' "' + (e.textContent ?? '').trim().slice(0, 30) + '"';
  const shown = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.out');
  if (root.scrollWidth > root.clientWidth + 1) out.push('the page can be pulled sideways by ' + (root.scrollWidth - root.clientWidth));
  for (const e of root.querySelectorAll('*')) {
    if (!shown(e) || e.closest('svg, canvas')) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (text && (r.left < -1 || r.right > innerWidth + 1) && !e.closest('.rail, .chips')) out.push('sticks out: ' + name(e));
    if (text && s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1) out.push('cut off: ' + name(e));
    // (what can be touched may be larger than what is drawn)
    const more = getComputedStyle(e, '::before'), high = r.height + (more.position === 'absolute' && more.content !== 'none' ? Math.max(0, -parseFloat(more.top)) + Math.max(0, -parseFloat(more.bottom)) : 0);
    if (e.matches('button') && (high < 32 || r.width < 32)) out.push('too small for a finger, ' + Math.round(r.width) + ' x ' + Math.round(r.height) + ': ' + name(e));
  }
  if (page) {
    const was = page.scrollTop;
    for (const y of [0, page.scrollHeight]) {
      page.scrollTop = y;
      const x = page.querySelector('#close');
      if (x) { const c = x.getBoundingClientRect(), hit = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2); if (c.top < -1 || c.bottom > innerHeight + 1 || !hit?.closest('#close')) out.push('the way out is not in sight, scrolled to ' + y); }
    }
    page.scrollTop = was;
  }
  return out;
})()`;
for (const size of SIZES) {
  const [w, h] = size.split('x').map(Number) as [number, number],
    p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: dir ? 2 : 1 })).newPage();
  p.setDefaultTimeout(30000);
  p.on('pageerror', (e) => must(false, `${size}: ${e.message}`));
  await p.addInitScript(`window.__manual = true; window.__name = (f) => f; localStorage.setItem('${KEY}.taught.v1', '["wear","friends","steep","move"]')`);
  const go = (s: number) =>
      p.evaluate(
        `(async () => { const a = __bn.app; for (let i = 0; i < ${Math.ceil(s * 20)}; i++) { a.frame(.05, false); for (let k = 0; k < 12; k++) await null; if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); } a.frame(.001, true); })()`,
      ),
    there = async (q: string) => (await p.locator(q).count()) > 0,
    /** the clock goes on until something is there */
    until = async (q: string) => {
      for (let i = 0; i < 60; i++) {
        if (await there(q)) return true;
        await go(0.4);
      }
      return false;
    },
    kept = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!) as Game, SAVE),
    /** a tap where it stands, as a finger does it: whatever lies over it gets the tap */
    tap = async (q: string) => {
      const e = p.locator(q).last(),
        r = await e.boundingBox({ timeout: 8000 });
      if (!r) throw new Error(`${size}: ${q} can't be seen`);
      // (some buttons pulse and never stand still, which a finger doesn't mind)
      if (r.y < 0 || r.y + r.height > h) await e.scrollIntoViewIfNeeded().catch(() => {});
      const c = (await e.boundingBox())!;
      await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2);
      await p.waitForTimeout(40);
      await go(0.4);
    },
    look = async (what: string) => {
      await p.waitForTimeout(260); // (pages come in with a movement)
      seen++;
      const l = (await p.evaluate(LOOK)) as string[];
      for (const t of new Set(l)) must(false, `${size}, ${what}: ${t}`);
      if (dir) await p.screenshot({ path: `${dir}/${size}-${what.replaceAll(/\W+/g, '-')}.png` });
    },
    shut = async () => {
      await tap('.veil:not(.out) #close');
      await p.waitForTimeout(230);
      await go(0.2);
    },
    open = async (g: Game, first = '#company') => {
      await p.goto(`${HOME}/src/name.ts`);
      await p.evaluate(
        ([k, t]) => {
          for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
          localStorage.setItem(k!, t!);
        },
        [SAVE, JSON.stringify(g)],
      );
      await p.goto(`${HOME}/`);
      await p.waitForFunction('window.__bn?.ready');
      await go(1);
      await tap('#continue');
      if (!(await until(first))) throw new Error(`${size}: ${first} never comes`);
    };
  const at = (id: string) =>
    p
      .evaluate(`(() => { const a = __bn.game.atlas; a.at = a.sel = a.flags().find((q) => q.id === '${id}'); a.view.look(...a.sel.at, true); a.paint(); })()`)
      .then(() => go(0.4));
  for (let n = 1; n <= WHOLE.length; n++) {
    const done = WHOLE.slice(0, n),
      g: Game = { ...trial(done), slot: 1, next: undefined, news: undefined, saved: Date.now(), evenings: 1, diary: done.map((id, i) => diary(id, i)) },
      when = `after ${done.at(-1)}`;
    await open(g);
    await look(`${when}, the map`);
    for (const q of ways(g)) {
      await at(q.id);
      await look(`${when}, ${q.id}`);
      const covered = await p.evaluate(
        `['#menu', '#other', '.goal'].filter((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return !document.elementFromPoint(r.left + r.width / 2, r.bottom - 4)?.closest(s); })`,
      );
      must(!(covered as string[]).length, `${size}, ${when}, ${q.id}: nothing lies over the buttons at the top ${(covered as string[]).join()}`);
      if (await there('#shop')) {
        await tap('#shop');
        await look(`${when}, the shop in ${q.id}`);
        await shut();
      }
    }
    for (const id of ['company', 'friends']) {
      if (!(await there(`#${id}`))) continue;
      await tap(`#${id}`);
      await look(`${when}, ${id}`);
      await shut();
    }
    await tap('#menu');
    await look(`${when}, the menu`);
    for (const id of ['help', 'said', 'who', 'diary', 'recap']) {
      if (!(await there(`#${id}`))) {
        must(false, `${size}, ${when}: the menu leads to ${id}`);
        continue;
      }
      await tap(`#${id}`);
      await look(`${when}, ${id}`);
      if (id === 'help')
        for (const i of [0, 1, 2]) {
          await p.locator('.help summary').nth(i).tap();
          await look(`${when}, help, topic ${i}`);
        }
      await shut();
    }
    await shut();
    // the page before the battle that comes next, and the menu inside it
    const next = ways(g).find((q) => q.battle === WHOLE[n]);
    if (next) {
      await at(next.id);
      if (await there('#over')) await tap('#over');
      await until('#march');
      if (!g.troop || !next.troop || next.troop === g.troop || g.other) {
        await at(next.id);
        await tap('#march');
        if (await until('#battle')) {
          await look(`the page before ${next.battle}`);
          // how many may sit down, and without whom it is lost, stands there as the battle itself will have it
          const now = await kept(),
            q = start(next.battle!, now.co, null, 1, undefined, now.lost),
            d = BATTLES[next.battle!]!,
            text = (await p.locator('.veil:not(.out) .page').last().innerText()).replaceAll('\u2019', "'");
          for (const t of [losing(d), ...(d.blunt ? [blunted(d, q.stools)!] : [])])
            must(text.includes(t), `${size}, the page before ${next.battle} says: ${t}`);
          await shut();
        } else must(false, `${size}: the page before ${next.battle} comes`);
      }
    }
  }
  // an evening is spent: both talk, it is kept, and there is none left
  const some = WHOLE.map((_, i) => trial(WHOLE.slice(0, i + 1))).filter((g) => talksOpen({ ...g, evenings: 1 }).length);
  must(some.length > 2, `${size}: there is something to talk about on most evenings`);
  const eve: Game = { ...some[1]!, slot: 1, next: undefined, news: undefined, saved: Date.now(), evenings: 1 };
  await open(eve);
  await tap('#friends');
  const ranks = Object.keys(eve.co.ranks).length;
  await tap('.pair.ready');
  must(await until('.stage'), `${size}: two people sit down to talk`);
  await look('an evening');
  for (let i = 0; i < 80 && (await there('.stage:not(.out)')); i++) {
    if (await there('#skip')) await tap('#skip');
    else await p.touchscreen.tap(w / 2, h / 2).then(() => go(0.6));
  }
  must(await until('.notice'), `${size}: it is said that they are closer now`);
  await look('closer now');
  await tap('.notice');
  await p.waitForTimeout(300);
  await go(1);
  const after = await kept();
  must(after.evenings === 0 && Object.keys(after.co.ranks).length === ranks + 1, `${size}: the evening is over, and that is kept`);
  if (await there('.friends')) {
    await look('friends, after the evening');
    must(!(await there('.pair.ready')), `${size}: and nobody else can be asked`);
    await shut();
  }
  // somebody's name is tapped while they talk: who that is stands in front of the scene, says no more than the scene has said so far, and the scene goes on where it was
  await open({ ...trial([WHOLE[0]!]), slot: 1, next: { id: WHOLE[1]!, part: 'before', picked: null }, news: undefined, saved: Date.now() }, '.stage');
  // (what is told first has no name on it)
  for (let i = 0; i < 12 && !(await there('.tag.ask')); i++) {
    await p.touchscreen.tap(w / 2, h / 2);
    await go(1);
  }
  await go(4);
  const line = () => p.locator('.speech:not(.out) p').last().innerText(),
    cards = () => p.locator('.veil.over:not(.out)').count(),
    said1 = await line();
  let begun = '';
  for (const way of ['its button', 'Back', 'a tap beside it']) {
    await tap('.tag.ask');
    must((await cards()) === 1, `${size}: a tap on a name while somebody talks opens one card`);
    await look('who is talking');
    begun ||= await p.locator('.veil.over .whois small').innerText();
    if (way === 'its button') await tap('.veil.over #close');
    else if (way === 'Back') await p.evaluate('history.back()');
    else await p.touchscreen.tap(4, h / 2);
    await p.waitForTimeout(260);
    await go(0.4);
    must((await cards()) === 0 && (await line()) === said1, `${size}: ${way} closes it, and the scene is where it was`);
  }
  const name = await p.locator('.tag.ask').innerText();
  let later = begun;
  for (let i = 0; i < 60 && later === begun && (await there('.stage:not(.out)')); i++) {
    await p.touchscreen.tap(w / 2, h / 2);
    await go(1.2);
    await p.touchscreen.tap(w / 2, h / 2);
    await go(0.6);
    if (!(await there('.tag.ask')) || (await p.locator('.tag.ask').innerText()) !== name) continue;
    await tap('.tag.ask');
    later = await p.locator('.veil.over .whois small').innerText();
    await tap('.veil.over #close');
    await p.waitForTimeout(260);
  }
  must(later !== begun, `${size}: the card says more once the scene has told more`);
  // over to the other company and back again, with everything each of them has
  const two: Game = { ...trial(WHOLE), slot: 1, next: undefined, news: undefined, saved: Date.now() };
  must(two.other, `${size}: there are two companies by the end`);
  await open(two);
  const mine = await kept();
  await tap('#other');
  must(await until('#other'), `${size}: the others are on the map`);
  await go(1);
  const theirs = await kept();
  must(
    theirs.troop !== mine.troop && theirs.co.units.map((u) => u.id).join() === mine.other!.units.map((u) => u.id).join() && theirs.co.gold === mine.other!.gold,
    `${size}: they have their own people and their own gold`,
  );
  await look('the map with the other company');
  await tap('#company');
  await look('the other company');
  await shut();
  await tap('#other');
  await until('#other');
  await go(1);
  const back = await kept();
  must(back.troop === mine.troop && JSON.stringify(back.co) === JSON.stringify(mine.co), `${size}: and going back changes nothing`);
  await p.context().close();
}
await b.close();
console.log(`${seen} pages looked at, ${bad} wrong`);
process.exit(bad || seen < 40 ? 1 : 0);
