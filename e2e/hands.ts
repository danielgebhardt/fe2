/**
 * What this game asks and shows about carrying and about the foes' next turn: `npx tsx e2e/hands.ts [dir]` (needs `npm run dev`).
 * Picking somebody up or putting them down by rule 8 and taking it back, also after Wait and after the page was closed in the middle; the lesson about carrying where it is first needed;
 * the line beside Back on small screens, with what critical hits could do.
 */
import './story.ts';
import type { Page } from 'playwright';
import { HOME, launch } from './browser.ts';
const dir = process.argv[2],
  br = await launch();
let bad = 0;
for (const [w, h] of [
  [412, 892],
  [320, 568],
  [568, 320],
] as const) {
  let p!: Page;
  const must = (ok: unknown, t: string) => {
    if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'NOT'}: ${w}x${h}, ${t}`);
  };
  let said = '';
  const js = <T>(s: string) => p.evaluate(s) as Promise<T>,
    F = 'window.__bn.game.fight',
    adv = (s: number) =>
      js(
        `(async () => { for (let i = 0; i < ${Math.ceil(s * 20)}; i++) { window.__bn.app.frame(0.05, i === ${Math.ceil(s * 20) - 1}); for (let k = 0; k < 12; k++) await null; if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); } })()`,
      ),
    /** goes on until something may be tapped, and keeps what was told on the way */
    free = async () => {
      for (let i = 0; i < 120; i++) {
        const t = await js<string | false>(
          `(() => { const e = [...document.querySelectorAll('.veil:not(.out)')].at(-1); if (!e) return false; const t = e.textContent; (e.querySelector('#yes, .btn.main, button.main') ?? e).click(); return t || ' '; })()`,
        );
        if (t) said += t;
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
    has = (t: string) => p.locator('.act', { hasText: t }).count(),
    act = async (t: string) => {
      await p.locator('.act', { hasText: t }).first().click({ force: true });
      await adv(0.3);
      await free();
      await adv(0.5);
      await free();
    },
    /** a button that opens a page, which stays open */
    turn = async (t: string) => {
      await p.locator('.act', { hasText: t }).first().click({ force: true });
      await adv(0.3);
    },
    key = async (id: string) => {
      await p.locator(id).last().click({ force: true });
      await adv(0.3);
      await free();
    },
    /** how things stand: in the battle, or in what is kept */
    how = (id: string, kept = false) =>
      js<string>(
        `(() => { const b = ${kept ? `JSON.parse(localStorage.getItem('fe2game.save1.v1')).battle` : `${F}.b`}, u = b.units.find((u) => u.id === '${id}'); return [u.x + ',' + u.y, u.carries ?? '-', u.carriedBy ?? '-'].join(' '); })()`,
      ),
    shot = async (n: string) => dir && void (await p.screenshot({ path: `${dir}/${n}-${w}.png` })),
    set = async (s: string) => {
      await js(
        `(() => { const b = ${F}.b; b.used = {}; const put = (id, x, y, o = {}) => Object.assign(b.units.find((u) => u.id === id), { x, y, done: false, spent: 0, past: undefined, carries: undefined, carriedBy: undefined, ...o }), foes = b.units.filter((u) => u.side === 'enemy'); ${s}; ${F}.view.sync(b.units); for (const u of b.units) ${F}.view.pieces.get(u.id)?.place(u.x, u.y); ${F}.idle(); ${F}.keep(b); })()`,
      );
      await adv(0.3);
    },
    open = async (url: string) => {
      // (a page and a storage of its own each time, so that nothing of the one before comes in between)
      await (p as Page | undefined)?.context().close();
      p = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
      p.setDefaultTimeout(15000);
      p.on('pageerror', (e) => must(false, e.message));
      await p.addInitScript(`window.__manual = true; localStorage.setItem('fe2game.settings.v1', '{"autoEnd":false,"danger":true}')`);
      await p.goto(`${HOME}/${url}`, { timeout: 30000 });
      await p.waitForFunction('window.__bn?.ready', undefined, { timeout: 30000 });
      await adv(0.3);
    };
  const battle = async (url: string, turn: number) => {
    await open(url);
    const ok = await js(`(async () => {
      const { step } = await import('/tests/robot.ts'), w = window.__bn;
      for (let i = 0; i < 4000; i++) {
        const n = w.game;
        if (n.g && !n.g.slot) n.g.slot = 1;
        if (n.fight && n.fight.b.turn === ${turn} && !n.fight.busy && n.fight.state === 'idle') return true;
        step(w);
        for (let k = 0; k < 8; k++) { w.app.frame(0.1, false); for (let q = 0; q < 12; q++) await null; }
        if (i % 5 === 0) await new Promise((r) => setTimeout(r, 0));
      }
      return false;
    })()`);
    must(ok, 'the battle has begun');
  };
  await battle('?done=b0,b1&next=b2', 2);
  // Egil walks beside Siv; one foe stands where he can strike it, all others are far away
  const rest = `foes.forEach((u, i) => { u.x = 13; u.y = i; u.ai = 'hold'; u.notches = undefined; }); put('arlo', 1, 9); put('bodil', 2, 11); put('tilda', 1, 10); foes[0].hp = foes[0].stats.hp = 60; Object.assign(foes[0], { x: 4, y: 5 });`,
    up = `${rest} put('egil', 3, 6); put('siv', 5, 6);`,
    down = `${rest} put('siv', 3, 6, { carriedBy: 'egil', done: true }); put('egil', 3, 6, { carries: 'siv' });`,
    walk = async () => {
      await tap(3, 6);
      await tap(4, 6);
    };
  await set(up);
  await walk();
  must(await has('Rescue'), 'somebody beside him can be picked up');
  await act('Rescue');
  must((await how('egil')) === '4,6 siv -' && (await how('siv')) === '4,6 - egil', 'he has picked Siv up');
  must((await has('Attack')) && !(await has('Rescue')) && !(await has('Set down')), 'he may still attack, and neither pick up nor put down again');
  must((await how('egil', true)) === '3,6 - -' && (await how('siv', true)) === '5,6 - -', 'nothing of it is kept yet');
  await shot('up');
  await tap(2, 6);
  must((await how('egil')) === '4,6 siv -', 'a tap on the ground walks nowhere any more');
  await key('#back');
  must((await how('egil')) === '4,6 - -' && (await how('siv')) === '5,6 - -', 'Back undoes it');
  must(await has('Rescue'), 'and it can be done again');
  await key('#back');
  must((await how('egil')) === '3,6 - -', 'and once more Back the walk');
  await tap(4, 6);
  await act('Rescue');
  await act('Wait');
  must((await how('egil', true)) === '4,6 siv -' && (await how('siv', true)) === '4,6 - egil', 'after Wait it is kept');
  await key('#unwait');
  must((await how('egil')) === '3,6 - -' && (await how('siv')) === '5,6 - -', 'and taking back the wait undoes it all');
  must((await how('egil', true)) === '3,6 - -' && (await how('siv', true)) === '5,6 - -', 'in what is kept as well');
  await tap(4, 6);
  await act('Rescue');
  await act('Attack');
  await key('#go');
  await adv(6);
  await free();
  must((await how('egil', true)) === '4,6 siv -' && (await js(`${F}.b.units.find((u) => u.id === 'egil').done`)), 'with a blow it is final');
  // the other way round
  await set(down);
  await walk();
  await act('Set down');
  await tap(5, 6);
  must((await how('egil')) === '4,6 - -' && (await how('siv')) === '5,6 - -', 'he has put Siv down');
  must((await has('Attack')) && !(await has('Rescue')) && !(await has('Set down')), 'he may still attack, and nothing else of that kind');
  must((await how('egil', true)) === '3,6 siv -', 'nothing of it is kept yet');
  await shot('down');
  await key('#back');
  must((await how('egil')) === '4,6 siv -' && (await how('siv')) === '4,6 - egil', 'Back undoes it');
  await act('Set down');
  await tap(5, 6);
  await act('Wait');
  must((await how('siv', true)) === '5,6 - -' && (await js(`${F}.b.units.find((u) => u.id === 'siv').done`)), 'after Wait Siv stands there and has finished');
  await key('#unwait');
  must((await how('egil')) === '3,6 siv -' && (await how('siv')) === '3,6 - egil', 'and taking back the wait puts Siv back');
  await tap(4, 6);
  await act('Set down');
  await tap(5, 6);
  await js(`${F}.leave('title')`);
  await adv(1);
  must((await how('egil', true)) === '3,6 siv -' && (await how('siv', true)) === '3,6 - egil', 'leaving in the middle undoes all of it');
  // and for somebody who hasn't walked at all
  await battle('?done=b0,b1&next=b2', 2);
  await set(`${rest} put('siv', 4, 6, { carriedBy: 'egil', done: true }); put('egil', 4, 6, { carries: 'siv' });`);
  await tap(4, 6);
  await tap(4, 6);
  await act('Set down');
  await tap(5, 6);
  must((await how('siv')) === '5,6 - -', 'put down without a step before it');
  await js(`${F}.leave('title')`);
  await adv(1);
  must((await how('egil', true)) === '4,6 siv -' && (await how('siv', true)) === '4,6 - egil', 'leaving undoes that as well');

  // (what follows is the same on every screen, so one is enough)
  if (w === 412) {
    // a trade ends the walk, and whatever comes after it can still be taken back
    const bag = `(() => { const e = b.units.find((u) => u.id === 'egil'); e.items = [e.items[0], { ...e.items[0], uses: 7 }, { id: 'vulnerary', uses: 3 }]; b.units.find((u) => u.id === 'tilda').items.length = 1; })(); put('tilda', 4, 7); b.units.find((u) => u.id === 'tilda').stats.con = 40;`,
      items = () =>
        js<string>(
          `['egil', 'tilda'].map((id) => JSON.parse(localStorage.getItem('fe2game.save1.v1')).battle.units.find((u) => u.id === id).items.map((c) => c.id + c.uses).join(' ')).join(' / ')`,
        ),
      give = async () => {
        await turn('Trade');
        await p.locator('[data-who=egil] [data-item=vulnerary]').click();
        await p.locator('[data-who=tilda] .give').click();
        await p.locator('.page.tall #close').click();
        await adv(0.5);
        await free();
      },
      back = () => p.locator('#back').last().innerText();
    for (const up1 of [true, false]) {
      await battle('?done=b0,b1&next=b2', 2);
      const name = up1 ? 'picking up' : 'putting down',
        before = up1 ? ['4,6 - -', '5,6 - -'] : ['4,6 siv -', '4,6 - egil'],
        now = async (kept = false) => [await how('egil', kept), await how('siv', kept)].join(),
        do8 = async () => {
          await act(up1 ? 'Rescue' : 'Set down');
          if (!up1) await tap(5, 6);
        };
      await set((up1 ? up : down) + bag);
      await walk();
      await give();
      must((await items()).endsWith(' vulnerary3') && (await now(true)) === before.join(), `${name}: a trade and the walk before it are kept`);
      must((await back()) === 'Done', `${name}: after it there is no way back`);
      await do8();
      must(
        (await now()) !== before.join() && (await now(true)) === before.join() && (await back()) === 'Back',
        `${name} after a trade isn't kept yet, and there is a way back`,
      );
      await turn('Items');
      await p.locator('.list .row, .list > *').nth(1).click();
      await p.getByText('Take in hand').click();
      must(/^\w+7 /.test(await items()) && (await now(true)) === before.join(), `${name}: another weapon in hand is kept, and nothing else with it`);
      await p.locator('.page #close, .veil #close').last().click();
      await adv(0.5);
      await free();
      must((await now()) !== before.join() && (await back()) === 'Back', `${name}: on the field it still stands, and can still be taken back`);
      await key('#back');
      must((await now()) === before.join() && (await back()) === 'Done', `${name}: Back takes only that back, and the turn goes on`);
      await do8();
      await js(`${F}.leave('title')`);
      await adv(1);
      must((await now(true)) === before.join(), `${name}: whoever leaves then finds the trade done and that not`);
    }
    await battle('?done=b0,b1&next=b2', 2);
    // a trade that rests on it makes it final
    await set(down + bag + ` put('tilda', 1, 10); b.units.find((u) => u.id === 'siv').items.length = 1;`);
    await walk();
    await act('Set down');
    await tap(5, 6);
    await turn('Trade');
    await p.locator('[data-who=egil] [data-item=vulnerary]').click();
    await p.locator('[data-who=siv] .give').click();
    await p.locator('.page.tall #close').click();
    await adv(0.5);
    await free();
    must((await how('siv', true)) === '5,6 - -' && (await back()) === 'Done', 'a trade with whoever was put down makes it final');
    await key('#back');
    must(!(await js(`${F}.b.put`)) && (await js(`${F}.b.units.find((u) => u.id === 'egil').done`)), 'and Done ends the turn');

    // put down beside the one they have come for, then a blow or Wait, and the game is closed at the first moment that is kept: before the two have greeted each other, or while they leave
    for (const deed of ['Attack', 'Wait']) {
      const ends: string[] = [];
      for (const closed of [false, true]) {
        await battle('?done=b0,b1&next=b2', 2);
        await set(
          `${down} Object.assign(foes[1], { x: 6, y: 6 }); Object.assign(b.units.find((u) => u.id === 'siv'), { side: 'ally', ai: 'none', seeks: foes[1].id });`,
        );
        await walk();
        await act('Set down');
        await tap(5, 6);
        const was = await js<string>(`localStorage.getItem('fe2game.save1.v1')`),
          kept = () =>
            js<{ done: boolean; put?: string; found: boolean }>(
              `(() => { const b = JSON.parse(localStorage.getItem('fe2game.save1.v1')).battle; return { done: b.units.find((u) => u.id === 'egil').done, put: b.put, found: Object.keys(b.flags).some((k) => k.startsWith('found:')) }; })()`,
            );
        if (deed === 'Attack') {
          await act(deed);
          await p.locator('#go').last().click({ force: true });
        } else await p.locator('.act', { hasText: deed }).first().click({ force: true });
        for (let i = 0; i < 200 && (await js<string>(`localStorage.getItem('fe2game.save1.v1')`)) === was; i++) await adv(0.05);
        if (closed) {
          const k = await kept();
          must(
            k.done && (deed === 'Wait' ? k.found : k.put === 'siv'),
            `${deed}: the turn is over in what is kept first, and the greeting is there or still to come (${JSON.stringify(k)})`,
          );
          await p.goto(`${HOME}/`);
          await p.waitForFunction('window.__bn?.ready', undefined, { timeout: 30000 });
          await adv(1);
          await p.locator('#continue').click({ force: true });
          await adv(3);
        } else await adv(6);
        await free();
        ends.push(
          await js<string>(
            `(() => { const b = JSON.parse(localStorage.getItem('fe2game.save1.v1')).battle; return JSON.stringify([b.put, b.flags, b.units.filter((u) => u.carriedBy === '*road' || u.id === 'siv').map((u) => [u.id, u.carriedBy, u.hp > 0]), b.units.find((u) => u.id === 'egil').done]); })()`,
          ),
        );
      }
      must(ends[0] === ends[1] && /found:/.test(ends[0]!), `${deed}, closed in between: it ends the same way (${ends.join(' and ')})`);
    }
  }

  // the line beside Back
  await battle('?done=b0,b1&next=b2', 2);
  const line = async (o: string, name: string, cl: string) => {
    await set(
      `${rest} put('egil', 3, 6); foes.slice(0, 4).forEach((u, i) => Object.assign(u, { x: [4, 2, 5, 3][i], y: [5, 5, 5, 4][i], ai: 'charge' })); const e = b.units.find((u) => u.id === 'egil'); ${o}`,
    );
    await tap(3, 6);
    await tap(3, 6);
    // (the row slides in by the clock on the wall: it is put at the end of its way)
    await js(`document.getAnimations().forEach((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.finish())`);
    const q = await js<{ text: string; cl: string; over: number; low: number; crits: string }>(
      `(() => { const e = document.querySelector('#risk'), r = e.getBoundingClientRect(); return { text: e.innerText, cl: e.className, crits: e.querySelector('.crits')?.textContent ?? '', over: Math.max(...[...e.children].map((c) => Math.max(c.scrollWidth - e.clientWidth, c.getBoundingClientRect().bottom - r.bottom))), low: r.bottom - innerHeight }; })()`,
    );
    must(q.over <= 0 && q.low <= 0, `${name}: all of the line can be read (${JSON.stringify(q)})`);
    must(q.cl.split(' ').includes(cl), `${name}: it is marked "${cl}"`);
    await shot(name);
    return q;
  };
  // the shield of a rule stays beside the health when its owner leans forward to strike
  const shield = await js<number[]>(`(() => {
    const f = ${F}, c = window.__bn.app.g, out = [], all = [...f.view.pieces.values()].filter((q) => q.u.knack && !q.hidden),
      left = (ground) => {
        const was = c.fillRect, xs = [];
        c.fillRect = function (x, y, w, h) { if (c.fillStyle === ground) xs.push(x); return was.call(c, x, y, w, h); };
        window.__bn.app.frame(.001, true);
        c.fillRect = was;
        return xs.length ? Math.min(...xs) : -1;
      };
    const old = all.map((q) => q.u.hp);
    all.forEach((q) => (q.u.hp = 1));
    out.push(left('#14304a'));
    all.forEach((q) => q.nudge.set(.5, 0, 0));
    out.push(left('#14304a'));
    all.forEach((q, i) => { q.nudge.set(0, 0, 0); q.u.hp = old[i]; });
    return out; })()`);
  must(shield[0]! >= 0 && shield[0] === shield[1], `a shield stays beside the health of whoever strikes to the right (${shield.join(' to ')})`);
  const strong = `foes.forEach((u) => { u.stats.skl = 40; });`,
    q = await line(`${strong} e.stats.hp = e.hp = 60;`, 'critical', 'lucky');
  must(/^Critical hits: up to \d+$/.test(q.crits), 'what critical hits could do stands beside it');
  await line(`${strong} e.hp = 5;`, 'deadly', 'deadly');
  await key('#risk');
  await js(`${F}.leave('title')`);

  // carrying is explained where somebody first stands beside one the battle is about
  await battle('?done=b0,b1,b2&next=b3', 1);
  said = '';
  const [who, at] = await js<[string, [number, number]]>(
    `(() => { const b = ${F}.b, u = b.units.filter((u) => u.side === 'player').sort((p, q) => q.stats.con - p.stats.con)[0], v = b.units.find((v) => v.to && v.side === 'ally'); const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [v.x + i, v.y + j]).find(([x, y]) => b.rows[y]?.[x] === '*' && !b.units.some((w) => w.x === x && w.y === y)); [u.x, u.y] = spot; ${F}.view.sync(b.units); ${F}.view.pieces.get(u.id).place(u.x, u.y); ${F}.idle(); return [u.id, spot]; })()`,
  );
  await tap(...at);
  await tap(...at);
  must(said.includes('Rescuing'), `carrying is explained as soon as ${who} stands beside one of them, without a tap on the button`);
  must(await has('Rescue'), 'and the button is there');
  await shot('lesson');
  await p!.context().close();
}
await br.close();
process.exit(bad ? 1 : 0);
