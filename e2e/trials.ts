/**
 * The test battles played by taps, from the list to the questions at the end: `npx tsx e2e/trials.ts [x5,x4,x2,x3] [--size=412x892] [--close] [--shots=<dir>] [--seed=5]` (needs `npm run dev`).
 * A player on paper (`tests/trialplay.ts`) says what to do. After every deed and after every turn the screen's battle has to stand exactly as the one on paper. `--close` closes the page after every third deed and goes on.
 */
import './story.ts';
import type { Page } from 'playwright';
import { item, reach, verdict } from '../src/rules/battle.ts';
import { usedUp } from '../src/rules/knacks.ts';
import type { Battle } from '../src/rules/types.ts';
import { choose, KINDS, perform, rest } from '../tests/first/trialplay.ts';
import { HOME, launch } from './browser.ts';
const arg = (k: string, d = '') => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d,
  ids = (process.argv[2]?.startsWith('x') ? process.argv[2] : 'x5,x4,x2,x3').split(','),
  [w, h] = arg('size', '412x892').split('x').map(Number) as [number, number],
  shots = arg('shots'),
  close = process.argv.includes('--close');
const br = await launch(),
  p: Page = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
let bad = 0;
const fail = (t: string) => {
  bad++;
  console.log(`NOT: ${t}`);
};
p.on('pageerror', (e) => fail(e.stack?.slice(0, 600) ?? e.message));
p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && fail(m.text().slice(0, 600)));
// (the same luck every time: a battle begins with a number drawn by Math.random)
await p.addInitScript((n) => {
  let k = n;
  Math.random = () => (k = (k * 1103515245 + 12345) % 2147483648) / 2147483648;
  (window as never as { __manual: boolean }).__manual = true;
}, +arg('seed', '5'));
type Hook = {
  __bn: {
    app: { frame: (dt: number, d: boolean) => void; stage: { screenAt: (a: number, b: number, c: number) => [number, number] } };
    game: {
      fight: {
        b: Battle;
        state: string;
        view: { field: { land: { height: (a: number, b: number) => number } }; show: (x: number, y: number) => Promise<void> };
      } | null;
    };
  };
};
const adv = (s: number, draw = false) =>
  p.evaluate(
    async ([t, d]) => {
      const a = (window as never as Hook).__bn.app,
        n = Math.max(1, Math.round((t as number) * 20));
      for (let i = 0; i < n; i++) {
        a.frame((t as number) / n, !!d && i === n - 1);
        for (let k = 0; k < 12; k++) await null;
        if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
      }
    },
    [s, draw] as const,
  );
const state = () => p.evaluate(() => (window as never as Hook).__bn.game.fight?.state ?? 'none'),
  battle = (): Promise<Battle> => p.evaluate(() => JSON.parse(JSON.stringify((window as never as Hook).__bn.game.fight!.b))),
  shot = async (n: string) => {
    if (!shots) return;
    await adv(0.05, true);
    await p.screenshot({ path: `${shots}/${n}.png` });
  };
/** closes whatever is told, and answers with what it was */
const told = async () => {
  const t = await p.evaluate(() => {
    const e = [...document.querySelectorAll<HTMLElement>('.veil:not(.out)')].at(-1);
    if (!e || e.querySelector('#no') || (e.querySelector('.list') && !/Go on$/.test(e.textContent ?? ''))) return null;
    const s = e.textContent ?? '';
    (e.querySelector<HTMLElement>('.btn.main, button.main') ?? e).click();
    return s;
  });
  if (t) await adv(0.3);
  return t;
};
/** until the player may tap again, or the battle is over */
const until = async (free: string[]) => {
  for (let i = 0; i < 700; i++) {
    const s = await state();
    if (free.includes(s) && !(await p.locator('.veil:not(.out)').count())) return s;
    if (s === 'none') return s;
    if (!(await told())) await adv(0.5);
  }
  await shot('stuck');
  throw new Error(`nothing goes on any more: ${await state()}, wanted ${free}`);
};
const tapTile = async (x: number, y: number) => {
  let over: string | undefined,
    sx = 0,
    sy = 0;
  // (what lies under a box can be pulled out from under it, as a finger would)
  for (const dy of [0, -2, 2, -4, 4]) {
    await p.evaluate(([i, j]) => void (window as never as Hook).__bn.game.fight!.view.show(i!, j!), [x, y + dy]);
    await adv(1);
    [sx, sy] = await p.evaluate(
      ([i, j]) => {
        const n = (window as never as Hook).__bn;
        return n.app.stage.screenAt(i! + 0.5, j! + 0.62, n.game.fight!.view.field.land.height(i! + 0.5, j! + 0.6));
      },
      [x, y],
    );
    over = await p.evaluate(([i, j]) => (document.elementFromPoint(i!, j!) as HTMLElement | null)?.tagName, [sx, sy]);
    if (over === 'CANVAS') break;
  }
  if (over !== 'CANVAS') fail(`the tile ${x},${y} lies under ${over} at ${Math.round(sx)},${Math.round(sy)}`);
  await p.touchscreen.tap(sx, sy);
  await adv(0.1);
};
const press = async (label: string) => {
  const e = p.locator('.act:not(.off)', { hasText: new RegExp(`^${label}$`) }).first();
  const box = await e.boundingBox({ timeout: 4000 }).catch(() => null);
  if (!box) {
    await shot('no-button');
    throw new Error(`no button "${label}"; there are ${(await p.locator('.act').allTextContents()).join(', ')}`);
  }
  if (box.x < 0 || box.y < 0 || box.x + box.width > w + 1 || box.y + box.height > h + 1) fail(`"${label}" sticks out of the screen`);
  await e.tap({ force: true });
  await adv(0.15);
};
/** what has to be the same on paper and on the screen */
const gist = (b: Battle) =>
  JSON.stringify([
    b.turn,
    b.seed,
    b.rows,
    b.rung ?? 0,
    b.out ?? {},
    b.units
      .filter((u) => u.hp > 0)
      .map((u) => [u.id, u.x, u.y, u.hp, !!u.done, u.carries ?? '', u.carriedBy ?? '', !!u.roused, u.exp, usedUp(b, u), u.items.map((i) => i.uses)]),
  ]);
/** every button at the foot of the screen can be seen whole */
const whole = async (what: string, page = false) => {
  const out = await p.evaluate((pg) => {
    // (a panel that is still sliding in counts as if it had arrived)
    for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().endTime !== Infinity) a.finish();
    return [...document.querySelectorAll<HTMLElement>(pg ? '.veil:not(.out) button' : '.keys button, .act')]
      .filter((e) => pg || !e.closest('.veil'))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 0 &&
          !e.closest('.list') &&
          (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.height < 36 || e.scrollWidth > e.clientWidth + 2)
        );
      })
      .map(
        (e) =>
          `${e.textContent} [${(Object.values(e.getBoundingClientRect().toJSON()) as number[]).map((x) => Math.round(x))}, ${e.scrollWidth}/${e.clientWidth}]`,
      );
  }, page);
  if (out.length) fail(`${what}: ${out.join(', ')} can't be seen whole`);
};
const same = async (paper: Battle, what: string) => {
  if ((await state()) === 'none') return;
  const a = gist(paper),
    c = gist(await battle());
  if (a === c) return;
  let i = 0;
  while (a[i] === c[i]) i++;
  fail(`${what}: on paper …${a.slice(Math.max(0, i - 60), i + 80)}…, on the screen …${c.slice(Math.max(0, i - 60), i + 80)}…`);
};
const open = async () => {
  await p.goto(`${HOME}/?trials`);
  await p.waitForFunction('window.__bn?.ready');
  await adv(0.3);
};
const kind = { ...KINDS.fair!, plans: true, dry: true, bell: 'once' as const };
for (const id of ids) {
  await open();
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('fe2game.settings.v1', JSON.stringify({ autoEnd: false, danger: true }));
  });
  await open();
  await shot(`${id}-list`);
  await p.locator(`#play-${id}`).tap({ force: true });
  await adv(0.3);
  await whole(`${id}, before it begins`, true);
  await shot(`${id}-before`);
  await p.locator('.veil #yes').tap({ force: true });
  await adv(1);
  const seen: string[] = [];
  let deeds = 0;
  await until(['idle']);
  for (;;) {
    const paper = await battle();
    await shot(`${id}-t${paper.turn}`);
    let over = false;
    for (let q = choose(paper, kind); q; q = choose(paper, kind)) {
      const { u, p: pl } = q,
        A = pl.act,
        from = [u.x, u.y] as [number, number];
      if (!reach(paper, u).stop.size) throw new Error('nowhere to go');
      const v = 'v' in A && A.v ? { id: A.v.id, x: A.v.x, y: A.v.y, name: A.v.name } : undefined;
      await tapTile(...from);
      await until(['picked', 'menu']);
      if (pl.x !== from[0] || pl.y !== from[1]) await tapTile(pl.x, pl.y);
      else if ((await state()) === 'picked') await p.locator('#here').tap({ force: true });
      await until(['menu']);
      await whole(`${id}, menu of ${u.name}`);
      if (deeds % 9 === 4) await shot(`${id}-deed${deeds}`);
      // who is meant is shown on the map: whoever is chosen first may be somebody else
      const which = async (button: string, v?: { id: string; x: number; y: number; name: string }) => {
        if ((await state()) !== 'point') return;
        const chosen = () =>
          p.evaluate(() => (window as never as { __bn: { game: { fight: { chosen: { v: { id: string } } | null } } } }).__bn.game.fight.chosen?.v.id);
        // (somebody who can't be meant says why, and then there is nothing to press but Back)
        // (the danger that is shown elsewhere lays no stripes over those who can be chosen)
        const striped = await p.evaluate(() => {
          const F = (window as never as { __bn: { game: { fight: { chosen: { list: { x: number; y: number }[] }; view: { md: Uint8Array; w: number } } } } })
            .__bn.game.fight;
          return F.chosen.list.filter((q) => F.view.md[(q.y * F.view.w + q.x) * 4 + 3] !== 255).length;
        });
        if (striped) fail(`${striped} who can be chosen stand on striped tiles`);
        // (the lower half of their tile is covered by the head of whoever stands right in front of them, and a tap there means that one if they can be chosen)
        const front = await p.evaluate(
          ([i, j]) =>
            (window as never as { __bn: { game: { fight: { chosen: { list: { id: string; x: number; y: number }[] } } } } }).__bn.game.fight.chosen.list.find(
              (q) => q.x === i && q.y === j! + 1,
            )?.id,
          [pl.x, pl.y],
        );
        await tapTile(pl.x, pl.y);
        if (front) {
          if ((await chosen()) !== front) fail(`a tap on the head of ${front} means somebody else`);
        } else if (await p.locator('#do').count()) fail(`${u.name} can be chosen by themselves`);
        await whole(`${id}, a reason`);
        if (deeds % 3 === 0) await shot(`${id}-no${deeds}`);
        await tapTile(v!.x, v!.y);
        if ((await chosen()) !== v!.id) fail(`${v!.name} at ${v!.x},${v!.y} can't be chosen`);
        await whole(`${id}, ${button}`);
        await shot(`${id}-point${deeds}`);
        await p.locator('#do').tap({ force: true });
        await adv(0.3);
      };
      if (pl.swap) {
        await press('Swap places');
        for (let i = 0; i < 5 && (await told()); i++);
        await which('Swap', { ...pl.swap });
        await until(['menu']);
        await whole(`${id}, after a swap`);
      }
      if (A.k === 'wait') await press('Wait');
      else if (A.k === 'attack' || A.k === 'heal') {
        await tapTile(v!.x, v!.y);
        for (let i = 0; i < 5 && (await told()); i++);
        const c = A.k === 'attack' ? A.w : A.c;
        const chip = p.locator('.chip', { hasText: item(c).name }).first();
        if (await chip.count()) await chip.tap({ force: true });
        await adv(0.1);
        if (deeds % 9 === 2) await shot(`${id}-aim${deeds}`);
        await p.locator('#go').tap({ force: true });
      } else if (A.k === 'ring') {
        await press('Ring');
        await p.locator('#yes').last().tap({ force: true });
      } else if (A.k === 'rope') {
        await press('Rope');
        for (let i = 0; i < 5 && (await told()); i++);
        await which('Pull', v);
      } else {
        if (A.k === 'pick') {
          await press('Pick up');
          await which('Pick up', v);
          await until(['menu', 'idle']);
        }
        // (picked up on the rock: that may have been the last one)
        if ((await state()) === 'none') void 0;
        else if (A.k === 'down' || (A.k === 'pick' && A.at)) {
          await press('Set down');
          await tapTile(...(A.k === 'down' ? A.at : A.at!));
        } else await press('Wait');
      }
      // (a rider, or somebody who may walk on after helping)
      if ((await until(['idle', 'picked', 'menu'])) === 'picked') {
        await whole(`${id}, ${u.name} may walk on`);
        if (u.knack === 3) await shot(`${id}-steps${deeds}`);
        if (close && deeds % 2) {
          await open();
          await p.locator('#continue').tap({ force: true });
          await adv(1);
          await until(['idle']);
          const me = (await battle()).units.find((q) => q.id === u.id)!;
          await tapTile(me.x, me.y);
          await until(['picked']);
        }
        if (pl.then) await tapTile(...pl.then);
        else await p.locator('#back').tap({ force: true });
      }
      perform(paper, u, pl);
      deeds++;
      over = (await until(['idle'])) === 'none' || !!verdict(paper);
      if (over) break;
      await same(paper, `${id}, turn ${paper.turn}, ${u.name} ${A.k}`);
      await whole(`${id}, turn ${paper.turn}, after deed ${deeds}`);
      if (bad > 3) break;
      if (close && deeds % 3 === 0) {
        await open();
        await p.locator('#continue').tap({ force: true });
        await adv(1);
        await until(['idle']);
        await same(paper, `${id}, opened again after deed ${deeds}`);
      }
    }
    if (over || bad > 3) break;
    await shot(`${id}-t${paper.turn}-end`);
    // (the last one's turn may already have ended by itself)
    const was = paper.turn,
      v = rest(paper);
    if ((await battle()).turn === was && (await p.locator('#end').count())) await p.locator('#end').tap({ force: true });
    await adv(0.3);
    const ok = p.locator('.veil:not(.out) #yes');
    if (await ok.count()) await ok.tap({ force: true });
    await adv(2);
    for (let i = 0; i < 400; i++) {
      const s = await state();
      if (s === 'none' || (s === 'idle' && (await battle()).turn > was)) break;
      const t = await told();
      if (t) seen.push(t);
      else await adv(0.5);
      if (i === 14) await shot(`${id}-foes${was}`);
      if (i === 399) await shot('stuck');
      if (i === 399) throw new Error(`the turn never ends: ${s}`);
    }
    if (v) break;
    if ((await until(['idle'])) === 'none') {
      fail(`${id}: the battle is over on the screen, and not on paper`);
      break;
    }
    await same(paper, `${id}, after turn ${was}`);
    if (bad > 3) break;
  }
  await adv(2);
  await shot(`${id}-over`);
  const last = await p.evaluate(() => document.querySelector('.veil:not(.out)')?.textContent ?? ''),
    kept = await p.evaluate(() => localStorage.getItem('fe2game.trials.v1') ?? '');
  if (!last) fail(`${id}: nothing is said when it is over`);
  if (!Object.keys(JSON.parse(kept).done).includes(id)) fail(`${id}: how it went isn't kept`);
  console.log(`${id}: ${deeds} deeds, "${last.slice(0, 120)}"; told: ${new Set(seen).size}`);
  for (const t of new Set(seen)) if (shots) console.log(`   ${t}`);
  // nothing of the first game's is ever touched
  const keys = await p.evaluate(() => Object.keys(localStorage));
  if (keys.some((k) => !k.startsWith('fe2game.'))) fail(`something else was written: ${keys}`);
}
await br.close();
if (bad) process.exit(1);
console.log('ok');
