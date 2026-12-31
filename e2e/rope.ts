/**
 * Who can be pulled with the rope, as it is shown and tapped: `npx tsx e2e/rope.ts [dir]` (needs `npm run dev`).
 * Danger is switched on and a foe reaches those who can be pulled: no stripes may lie over them, a tap on their body or on their head chooses them, and whoever can't be pulled says why.
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
const dir = process.argv[2],
  br = await launch();
let bad = 0;
for (const [w, h] of [
  [412, 892],
  [1280, 760],
] as const) {
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  p.setDefaultTimeout(5000);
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
    // `up`: how far above their feet somebody is tapped, in tiles
    tap = async (x: number, y: number, up = 0.2) => {
      const [i, j] = await js<[number, number]>(
        `window.__bn.app.stage.screenAt(${x + 0.5}, ${y + 0.7 - up}, ${F}.view.field.land.height(${x + 0.5}, ${y + 0.7}))`,
      );
      await p.mouse.click(i, j);
      await adv(0.4);
    },
    chosen = () => js<string | undefined>(`${F}.chosen?.v?.id`),
    card = () => js<string>(`document.querySelector('.card.tip')?.textContent ?? ''`);
  await p.goto(`${HOME}/?trials`);
  await p.waitForFunction('window.__bn?.ready');
  await adv(0.3);
  await p.locator('#play-x3').click({ force: true });
  await adv(0.3);
  await free();
  // three who can be pulled (beside, behind and three tiles north), one too far north, one askew, and a foe who reaches them
  const ids = await js<Record<string, string>>(`(() => {
    const b = ${F}.b, at = (u, x, y) => { u.x = x; u.y = y; }, c = b.units.filter((u) => u.name === 'Castaway'), n = b.units.find((u) => u.id === 'x3a');
    c.forEach((u, i) => at(u, i, 0));
    at(n, 5, 7); at(c[0], 5, 4); at(c[1], 7, 7); at(c[2], 5, 3); at(c[3], 7, 5);
    const foe = structuredClone(b.units.find((u) => u.id === 'x3d')); Object.assign(foe, { id: 'zz', side: 'enemy', name: 'Foe', ai: 'hunt' }); at(foe, 3, 4); b.units.push(foe);
    ${F}.view.sync(b.units); ${F}.idle();
    return { north: c[0].id, east: c[1].id, far: c[2].id, askew: c[3].id };
  })()`);
  await js(`void ${F}.view.show(5, 6)`);
  await adv(1);
  await tap(5, 7);
  await free();
  if ((await js(`${F}.state`)) === 'picked') await p.locator('#here').click({ force: true });
  await adv(0.4);
  await free();
  await p.locator('.act', { hasText: 'Rope' }).click({ force: true });
  await adv(0.3);
  await free();
  await adv(1);
  if (dir) await p.screenshot({ path: `${dir}/rope-${w}.png` });
  const stripes = await js<number>(`${F}.chosen.list.filter((q) => ${F}.view.md[(q.y * ${F}.view.w + q.x) * 4 + 3] !== 255).length`);
  must(!stripes, `no danger stripes over those who can be pulled (${stripes})`);
  await tap(7, 7);
  must((await chosen()) === ids.east, 'somebody beside is chosen by a tap');
  await tap(5, 4);
  must((await chosen()) === ids.north, 'somebody three tiles north is chosen by a tap');
  await tap(7, 7);
  await tap(5, 4, 0.95);
  must((await chosen()) === ids.north, 'also by a tap on the head, with somebody else right behind');
  await tap(7, 5);
  must(/not in a straight line/.test(await card()), `whoever is askew says why (${await card()})`);
  must(!(await p.locator('#do').count()), 'and nobody can be pulled then');
  await tap(5, 4);
  if (await p.locator('#do').count()) await p.locator('#do').click({ force: true });
  await free();
  const d = await js<number>(`(() => { const b = ${F}.b, v = b.units.find((u) => u.id === '${ids.north}'); return Math.abs(v.x - 5) + Math.abs(v.y - 7); })()`);
  must(d === 1, `and the one three tiles north is pulled (now ${d} away)`);
  await p.close();
}
await br.close();
process.exit(bad ? 1 : 0);
