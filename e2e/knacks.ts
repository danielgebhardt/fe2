/**
 * Personal rules as they are shown and tapped: `npx tsx e2e/knacks.ts [dir]` (needs `npm run dev`).
 * Swapping places and taking it back, also after Wait and after the page was closed in the middle; the steps after helping; what the forecast, the cards and the shield say.
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
const dir = process.argv[2],
  br = await launch();
let bad = 0;
for (const [w, h] of [
  [412, 892],
  [740, 360],
] as const) {
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const must = (ok: unknown, t: string) => {
    if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'NOT'}: ${w}x${h}, ${t}`);
  };
  p.on('pageerror', (e) => must(false, e.message));
  await p.addInitScript(`window.__manual = true; localStorage.setItem('fe2game.settings.v1', '{"autoEnd":false,"danger":true}')`);
  const js = <T>(s: string) => p.evaluate(s) as Promise<T>,
    F = 'window.__bn.game.fight',
    adv = (s: number) =>
      js(
        `(async () => { for (let i = 0; i < ${Math.ceil(s * 20)}; i++) { window.__bn.app.frame(0.05, i === ${Math.ceil(s * 20) - 1}); for (let k = 0; k < 12; k++) await null; if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); } })()`,
      ),
    free = async () => {
      for (let i = 0; i < 80; i++) {
        const t = await js(
          `(() => { const e = [...document.querySelectorAll('.veil:not(.out)')].at(-1); if (!e) return false; (e.querySelector('#yes, .btn.main, button.main') ?? e).click(); return true; })()`,
        );
        await adv(0.4);
        if (!t && (await js(`!!${F} && ${F}.state !== 'busy'`))) return;
      }
      throw new Error('nothing goes on any more');
    },
    tap = async (x: number, y: number) => {
      await js(`void ${F}.view.show(${x}, ${y})`);
      await adv(0.8);
      const [i, j] = await js<[number, number]>(`window.__bn.app.stage.screenAt(${x + 0.5}, ${y + 0.5}, ${F}.view.field.land.height(${x + 0.5}, ${y + 0.5}))`);
      await p.mouse.click(i, j);
      await adv(0.4);
      await free();
    },
    act = async (t: string) => {
      await p.locator('.act', { hasText: t }).click({ force: true });
      await adv(0.3);
      await free();
    },
    key = async (id: string) => {
      await p.locator(id).last().click({ force: true });
      await adv(0.3);
      await free();
    },
    at = (id: string) => js<string>(`(() => { const u = ${F}.b.units.find((u) => u.id === '${id}'); return u.x + ',' + u.y; })()`),
    /** where the figure stands in the picture */
    piece = (id: string) => js<string>(`(() => { const q = ${F}.view.pieces.get('${id}'); return q.x + ',' + q.y; })()`),
    kept = (id: string) =>
      js<string>(`(() => { const u = JSON.parse(localStorage['fe2game.trials.v1']).battle.units.find((u) => u.id === '${id}'); return u.x + ',' + u.y; })()`),
    state = () => js<string>(`${F}.state`),
    text = (q: string) => js<string>(`[...document.querySelectorAll('${q}')].map((e) => e.textContent).join(' ')`),
    shot = async (n: string) => dir && void (await p.screenshot({ path: `${dir}/${n}-${w}.png` })),
    /** the five and one foe, wherever they are wanted */
    set = async (s: string) => {
      await js(
        `(() => { const b = ${F}.b; b.used = {}; const put = (id, x, y, o = {}) => Object.assign(b.units.find((u) => u.id === id), { x, y, done: false, spent: 0, past: undefined, ...o }), foes = b.units.filter((u) => u.side === 'enemy'); foes.forEach((u, i) => { u.x = i; u.y = 0; }); const foe = foes.find((u) => u.cls === 'fighter'); ${s}; ${F}.view.sync(b.units); for (const u of b.units) ${F}.view.pieces.get(u.id)?.place(u.x, u.y); ${F}.idle(); ${F}.keep(b); })()`,
      );
      await adv(0.3);
    },
    open = async () => {
      // (a busy machine needs longer for the page than for anything that is tapped on it)
      await p.goto(`${HOME}/?trials`, { timeout: 30000 });
      await p.waitForFunction('window.__bn?.ready', undefined, { timeout: 30000 });
      await adv(0.3);
    };
  await open();
  await p.locator('#play-x5').click({ force: true });
  await adv(0.3);
  must((await text('.own')).match(/Rolf.*Ines.*Colin.*Petra.*Alma/), 'the page before the battle names all five');
  await free();

  // Ines walks beside Rolf and trades places with him; a foe stands behind him
  const scene = `put('x5a', 5, 8); put('x5b', 5, 11); put('x5c', 1, 12); put('x5d', 9, 12); put('x5e', 10, 13); Object.assign(foe, { x: 5, y: 7 }); Object.assign(foes.find((u) => u !== foe && !u.boss), { x: 3, y: 9 })`;
  await set(scene);
  await tap(5, 11);
  must((await text('.card.unit')).includes('May swap places'), 'the card says the rule');
  await tap(5, 9);
  await act('Swap places');
  must((await state()) === 'point', 'whom to swap with is chosen on the map');
  await shot('swap-point');
  await tap(3, 9);
  must(/is a foe/.test(await text('.card.tip')), `a foe says why not (${await text('.card.tip')})`);
  await tap(9, 12);
  must(/not right beside/.test(await text('.card.tip')), 'somebody farther away says why not');
  await tap(5, 8);
  await key('#do');
  await adv(1);
  must((await at('x5b')) === '5,8' && (await at('x5a')) === '5,9', 'both have changed places');
  must((await piece('x5b')) === '5,8' && (await piece('x5a')) === '5,9', 'in the picture, too');
  must(!(await p.locator('.act', { hasText: 'Swap places' }).count()), 'and only once a turn');
  must((await p.locator('.act', { hasText: 'Attack' }).count()) === 1, 'and Ines can attack from there');
  await shot('swapped');
  must((await kept('x5b')) === '5,11' && (await kept('x5a')) === '5,8', 'nothing of it is kept yet');
  await tap(4, 10);
  must((await at('x5b')) === '5,8', 'a tap on the ground walks nowhere any more');
  await key('#back');
  must((await at('x5b')) === '5,9' && (await at('x5a')) === '5,8' && (await piece('x5a')) === '5,8', 'Back undoes the swap');
  await key('#back');
  must((await at('x5b')) === '5,11', 'and once more the walk');

  // the same with Wait, which can be taken back as well
  await tap(5, 9);
  await act('Swap places');
  await key('#do');
  await adv(1);
  await act('Wait');
  must((await kept('x5b')) === '5,8' && (await kept('x5a')) === '5,9', 'after Wait it is kept');
  await key('#unwait');
  must((await at('x5b')) === '5,11' && (await at('x5a')) === '5,8' && (await piece('x5a')) === '5,8', 'and taking back the wait undoes both');

  // items handed on after the swap (on the page itself) end the walk, and the swap with it; closed then, it stands
  await set(scene);
  await tap(5, 11);
  await tap(5, 9);
  await act('Swap places');
  await key('#do');
  await adv(1);
  await p.locator('.act', { hasText: 'Trade' }).click({ force: true });
  await adv(0.3);
  await p.locator('[data-who=x5b] [data-item]').last().click();
  await p.locator('[data-who=x5a] .give').click();
  await p.locator('.page.tall #close').click();
  await adv(0.5);
  await free();
  must((await kept('x5b')) === '5,8', 'whoever has given something away keeps the swap');
  await open();
  await p.locator('#continue').click({ force: true });
  await adv(1);
  await free();
  await tap(5, 8);
  must((await state()) === 'menu' && !(await p.locator('.act', { hasText: 'Swap places' }).count()), 'and can’t swap again after opening the game anew');

  // leaving in the middle of a swap gives everything back
  await set(scene);
  await tap(5, 11);
  await tap(5, 9);
  await act('Swap places');
  await key('#do');
  await adv(1);
  await js(`${F}.leave('title')`);
  await adv(1);
  must((await kept('x5b')) === '5,11' && (await kept('x5a')) === '5,8', 'leaving in the middle undoes the swap and the walk');
  must(await js(`JSON.parse(localStorage['fe2game.trials.v1']).battle.used?.x5b === undefined`), 'and leaves the swap of this turn to her');
  await p.locator('#continue').click({ force: true });
  await adv(1);
  await free();

  // Alma heals and steps back
  await set(`put('x5a', 5, 9, { hp: 5 }); put('x5e', 5, 10); put('x5b', 0, 12); put('x5c', 1, 12); put('x5d', 9, 12)`);
  await tap(5, 10);
  await key('#here');
  await act('Heal');
  await key('#go');
  await adv(2);
  await free();
  must(
    (await state()) === 'picked' && /may still walk/.test(await text('.card.unit')),
    `after healing the card says that she may still walk (${await state()})`,
  );
  await shot('steps');
  await tap(5, 12);
  await adv(1);
  must((await at('x5e')) === '5,12' && (await js(`${F}.b.units.find((u) => u.id === 'x5e').done`)), 'two steps back, and her turn is over');

  // Petra aims at somebody unhurt, and at somebody hurt
  await set(`put('x5d', 5, 10); put('x5a', 0, 12); put('x5b', 1, 12); put('x5e', 9, 13); Object.assign(foe, { x: 5, y: 8, hp: foe.stats.hp })`);
  await tap(5, 10);
  await key('#here');
  await act('Attack');
  must(/A third more damage/.test(await text('.forecast')), 'the forecast says why there is more damage');
  await shot('third');
  await js(`${F}.b.units.find((u) => u.cls === 'fighter' && u.side === 'enemy').hp--`);
  await key('#back');
  await act('Attack');
  must(!/A third more/.test(await text('.forecast')), 'and nothing of the kind against somebody hurt');
  await key('#back');
  await key('#back');

  // the foes' turn: Rolf is struck, and the shield beside him is empty until it ends
  await set(
    `put('x5a', 5, 9, { hp: 31 }); put('x5b', 0, 13); put('x5c', 1, 13); put('x5d', 9, 13); put('x5e', 10, 13); Object.assign(foe, { x: 5, y: 7, hp: 25 }); b.units = b.units.filter((u) => u.side === 'player' || u === foe)`,
  );
  await js(`void ${F}.view.show(5, 9)`);
  await adv(1);
  await shot('shield');
  await js(`(() => { const f = ${F}.fx, n = f.number.bind(f); window.__said = []; f.number = (a, t, k) => (window.__said.push(t), n(a, t, k)); })()`);
  await key('#end');
  let empty = false;
  for (let i = 0; i < 60 && (await js(`${F}.b.turn`)) === 1; i++) {
    await free().catch(() => 0);
    if (await js(`${F}.b.used?.x5a === 1`)) empty = true;
  }
  must(empty || (await js(`${F}.b.used?.x5a === 1`)), 'the first attack has used it up');
  must((await js<string[]>('window.__said')).includes('Halved!'), 'and it was said over his head');
  await p.close();
}
await br.close();
process.exit(bad ? 1 : 0);
