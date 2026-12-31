/**
 * What the goal at the top of a battle covers: on every map the first row can be pulled out from under it, however many lines it has,
 * every tile has enough of it in sight for a finger, and the forecast tells only of blows that will be struck (`npx tsx e2e/top.ts [c1,c2,…]`, needs `npm run dev`).
 */
import { first } from './story.ts';
import { availableParallelism } from 'node:os';
import { HOME, launch } from './browser.ts';
import { BATTLES } from '../src/story/battles.ts';
const ids = process.argv[2]?.split(',') ?? Object.keys(BATTLES);
/** the lead, somebody else, a battle to look at, and one more */
const [LEAD, OTHER, EARLY, LATE] = first ? (['tamsin', 'hob', 'c2', 'c18'] as const) : (['arlo', 'bodil', 'b1', 'b4'] as const);
const b = await launch();
let bad = 0;
const queue = [
  [412, 892],
  [360, 640],
  [740, 360],
].flatMap(([w, h]) => ids.map((id) => ({ w: w!, h: h!, id })));
const worker = async () => {
  const c = await b.newContext(),
    p = await c.newPage();
  await p.addInitScript('window.__manual = true; window.__name = (f) => f');
  for (let q = queue.shift(); q; q = queue.shift()) {
    await p.setViewportSize({ width: q.w, height: q.h });
    await p.goto(`${HOME}/?map=${q.id}&mid`);
    await p.waitForFunction('window.__bn?.ready');
    // the middle of the first row, as far down as a finger can pull the map
    const [y, foot] = await p.evaluate<[number, number]>(`(async () => {
      const a = __bn.app;
      for (let i = 0; i < 10; i++) { a.frame(.05, false); for (let k = 0; k < 12; k++) await null; }
      const f = __bn.fight, V = f.view;
      for (let i = 0; i < 40; i++) V.drag(0, 100);
      return [a.stage.screenAt(V.w / 2, .5, 0)[1], document.querySelector('.goal').getBoundingClientRect().bottom];
    })()`);
    // every tile has enough of it in sight to be tapped: a finger on that part means this tile and no other
    const thin =
      q.w === 412
        ? await p.evaluate<string[]>(`(() => {
      const V = __bn.fight.view, S = __bn.app.stage, out = [];
      for (let y = 0; y < V.h; y++) for (let x = 0; x < V.w; x++) {
        V.look(x, y, true);
        let n = 0;
        for (let i = 0; i < 10; i++) {
          const f = (i + .5) / 10, [a, c] = V.tile(...S.screenAt(x + .5, y + f, V.field.land.height(x + .5, y + f)));
          if (a === x && c === y) n++;
        }
        if (n < 5) out.push(x + ',' + y);
      }
      return out;
    })()`)
        : [];
    if (thin.length) {
      bad++;
      console.log('NO', q.id, `hard to tap: ${thin.join(' ')}`);
    }
    const ok = y > foot;
    if (!ok) bad++;
    console.log(ok ? 'ok' : 'NO', q.id, `${q.w}x${q.h}`, `row at ${y.toFixed(0)}, goal down to ${foot.toFixed(0)}`);
  }
  await c.close();
};
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, worker));
const p = await b.newPage({ viewport: { width: 360, height: 640 } });
// a long page keeps its title and its way out in sight, wherever it is scrolled to
await p.addInitScript('window.__name = (f) => f');
await p.goto(`${HOME}/?map=${EARLY}&mid`);
await p.waitForFunction('window.__bn?.ready');
const seen = await p.evaluate(`(async () => {
  const [{ saidPage }, { said }] = await Promise.all(['/src/ui/help.ts', '/src/game/said.ts'].map((q) => import(q)));
  for (let i = 0; i < 100; i++) said().push({ who: '${OTHER}', text: 'This is line number ' + i + ', and it is long enough to need more than one row on a phone.' });
  saidPage(__bn.app);
  await new Promise((r) => setTimeout(r, 300));
  const page = document.querySelector('.page'), at = [page.scrollHeight - page.clientHeight, 0].map((y) => { page.scrollTop = y; const c = document.querySelector('#close').getBoundingClientRect(), hit = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2); return [y, c.top >= 0 && c.bottom <= innerHeight && !!hit?.closest('#close')]; });
  return at;
})()`);
for (const [y, there] of seen as [number, boolean][]) {
  if (!there) bad++;
  console.log(there ? 'ok' : 'NO', `the way out of a long page, scrolled to ${y}`);
}
if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
await p.goto(`${HOME}/?map=${EARLY}&mid`); // (the page that knows which story it is)
await p.waitForFunction('window.__bn?.ready');
const card = await p.evaluate(`(async () => {
  const [{ forecastCard }, R, S] = await Promise.all(['/src/ui/cards.ts', '/src/rules/battle.ts', '/src/rules/setup.ts'].map((q) => import(q)));
  const b = S.start('${EARLY}', { units: [S.hero('${LEAD}')], convoy: [], gold: 0, bonds: {}, ranks: {}, casual: true }, null, 1),
    a = R.byId(b, '${LEAD}'), d = b.units.find((u) => u.side === 'enemy');
  a.stats.skl = 200; a.stats.pow = 40; a.stats.spd = 40; d.stats.spd = d.stats.lck = 0; d.hp = 1; [d.x, d.y] = [a.x, a.y - 1];
  a.cls = 'duelist'; a.items = [{ id: 'steelsword', uses: 2 }]; a.wexp = { sword: 250 };
  const f = R.forecast(b, a, a.items[0], d);
  return [f.a.times, f.a.hit, forecastCard(b, a, d, f).textContent];
})()`);
const [times, hit, text] = card as [number, number, string];
const ok = times === 2 && hit === 100 && !text.includes('×') && !text.includes('hits are left');
if (!ok) bad++;
console.log(ok ? 'ok' : 'NO', 'a first blow that is sure to be the last one', times, hit, text);
// a blow that heals whoever strikes it, and a weapon that breaks with the next hit but not with a miss
const rare = (await p.evaluate(`(async () => {
  const [{ forecastCard }, R, S] = await Promise.all(['/src/ui/cards.ts', '/src/rules/battle.ts', '/src/rules/setup.ts'].map((q) => import(q)));
  const card = (f0) => {
    const b = S.start('${EARLY}', { units: [S.hero('${LEAD}')], convoy: [], gold: 0, bonds: {}, ranks: {}, casual: true }, null, 1),
      a = R.byId(b, '${LEAD}'), d = b.units.find((u) => u.side === 'enemy');
    [d.x, d.y] = [a.x, a.y - 1]; a.stats.spd = 40; d.stats.spd = 0;
    f0(a, d);
    return forecastCard(b, a, d, R.forecast(b, a, a.items[0], d)).textContent;
  };
  return [
    card((a, d) => { a.cls = 'hexer'; a.items = [{ id: 'leech', uses: 9 }]; a.wexp = { dark: 250 }; a.stats.skl = 200; a.stats.pow = 0; a.hp = 1; a.stats.hp = 50; d.stats.hp = d.hp = 60; d.stats.res = 0; d.stats.skl = 0; d.stats.pow = 0; }),
    card((a, d) => { a.cls = 'duelist'; a.items = [{ id: 'steelsword', uses: 1 }]; a.wexp = { sword: 250 }; a.stats.skl = 0; a.stats.lck = 0; d.stats.lck = 40; d.stats.hp = d.hp = 60; }),
  ];
})()`)) as [string, string];
for (const [what, there] of [
  ['the forecast counts what a blow gives back', /1→([2-9]|[1-9]\d)/.test(rare[0])],
  ['the forecast tells of a second blow after a miss', /up to 2 times/.test(rare[1]) && /next hit breaks/.test(rare[1])],
] as const) {
  if (!there) bad++;
  console.log(there ? 'ok' : 'NO', what, there ? '' : rare);
}
// whatever is said about a blow stands on the screen, also when there is much of it and the phone is held sideways
for (const [width, height] of [
  [932, 430],
  [844, 390],
  [740, 340],
  [667, 375],
  [568, 320],
  [360, 640],
  [320, 484],
] as const) {
  await p.setViewportSize({ width, height });
  await p.goto(`${HOME}/?map=${LATE}&mid`);
  await p.waitForFunction('window.__bn?.ready');
  const lines = (await p.evaluate(`(async () => {
    await Promise.all([...document.fonts].map((q) => q.load()));
    const [{ forecastCard }, R, S, { button, el }] = await Promise.all(['/src/ui/cards.ts', '/src/rules/battle.ts', '/src/rules/setup.ts', '/src/ui/dom.ts'].map((q) => import(q)));
    const keys = el('div', 'keys', button('Back', () => {}), button('Next', () => {}), button('Attack', () => {}, { class: 'main go red' })), dock = document.querySelector('.dock'), out = [];
    for (const [pow, uses, notches, guarded, theirs] of [[40, 9, true, false], [40, 9, true, true], [40, 1, true, true], [8, 1, false, true], [8, 1, false, true, 1]]) {
      const b = S.start('${LATE}', { units: [S.hero('${LEAD}')], convoy: [], gold: 0, bonds: {}, ranks: {}, casual: true }, null, 1), a = S.hero('${LEAD}'),
        d = { ...S.hero('${OTHER}'), side: 'enemy', name: 'Somebody Longname', x: a.x, y: a.y - 1, ...(guarded && { guarded }), ...(notches && { notches: [{ at: 0.67, does: 'guard' }] }) };
      Object.assign(a.stats, { pow, spd: 40, skl: 1 }); Object.assign(d.stats, { hp: 30, def: 2, spd: 0 }); d.hp = 30; a.items = [{ id: 'ironsword', uses }]; if (theirs) { d.items = [{ id: 'ironsword', uses: 1 }]; Object.assign(d, { cls: 'duelist', wexp: { sword: 251 } }); }
      dock.replaceChildren(forecastCard(b, a, d, R.forecast(b, a, a.items[0], d)), keys);
      await new Promise((r) => setTimeout(r, 400)); // (the card slides in)
      out.push([...dock.querySelectorAll('.warn')].map((q) => { const r = q.getBoundingClientRect(); return [q.textContent, r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight]; }));
    }
    return out;
  })()`)) as [string, boolean][][];
  const all = lines.flat(),
    fine =
      all.every((q) => q[1]) && lines[0]!.length === 1 && lines[0]![0]![0] === 'The fight ends at the notch.' && lines[1]!.length > 1 && lines[3]!.length > 2;
  if (!fine) bad++;
  console.log(fine ? 'ok' : 'NO', `${width} x ${height}: what is said about a blow`, fine ? '' : JSON.stringify(lines));
}
// what the foes of all battles are called can be read in the forecast, and the turn stands on one line
for (const [width, height] of [
  [320, 568],
  [360, 780],
  [412, 780],
  [740, 360],
] as const) {
  await p.setViewportSize({ width, height });
  await p.goto(`${HOME}/?map=${LATE}&mid`);
  await p.waitForFunction('window.__bn?.ready');
  const [names, cut, high] = (await p.evaluate(`(async () => {
    // (a weight that nothing has used yet is only fetched once something does, and until then another, wider typeface stands in for it)
    await Promise.all([...document.fonts].map((q) => q.load()));
    const [{ forecastCard }, R, S, { BATTLES }, { button, el }, { sign }] = await Promise.all(['/src/ui/cards.ts', '/src/rules/battle.ts', '/src/rules/setup.ts', '/src/story/battles.ts', '/src/ui/dom.ts', '/src/art/icons.ts'].map((q) => import(q)));
    const keys = el('div', 'keys', button([sign('back'), 'Back'], () => {}), button([sign('next'), 'Next'], () => {}), button([sign('fight'), 'Attack'], () => {}, { class: 'main go red' })); // (as many as there ever are)
    const dock = document.querySelector('.dock'), cut = [];
    let n = 0;
    for (const id of Object.keys(BATTLES)) {
      const b = S.start(id, { units: [S.hero('${LEAD}')], convoy: [], gold: 0, bonds: {}, ranks: {}, casual: true }, null, 1),
        a = S.hero('${LEAD}');
      for (const name of new Set(Object.values(BATTLES[id].foes).map((f) => f.name).filter(Boolean))) {
        const d = { ...S.hero('${OTHER}'), side: 'enemy', name, x: a.x, y: a.y - 1 };
        dock.replaceChildren(forecastCard(b, a, d, R.forecast(b, a, a.items[0], d)), keys);
        n++;
        const e = dock.querySelector('.names b'), lines = Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
        const [mine, theirs] = [...dock.querySelectorAll('.fc .health')].map((q) => q.getBoundingClientRect().top),
          off = [...dock.querySelectorAll('*')].some((q) => { const r = q.getBoundingClientRect(); return r.right > innerWidth || r.left < 0 || r.height > innerHeight - 140; }); // (weapons and buttons stand below it)
        if (e.scrollWidth > e.clientWidth || lines > ${width < 380 ? 3 : 2} || Math.abs(mine - theirs) > 1 || off) cut.push(id + ' ' + name);
      }
    }
    return [n, cut, document.querySelector('.goal b').getClientRects().length && Math.round(document.querySelector('.goal b').getBoundingClientRect().height)];
  })()`)) as [number, string[], number];
  const fine = names > (first ? 100 : 8) && !cut.length && high > 0 && high < 30;
  if (!fine) bad++;
  console.log(fine ? 'ok' : 'NO', `${width}: ${names} names of foes in the forecast`, cut.join(', '), `the turn is ${high} high`);
  // the small card of everybody who can stand on a field: the level is there, whatever the class is called; and a bowl says what it is good for where it stands
  const [many, short, bowls] = (await p.evaluate(`(async () => {
    const [{ unitCard, groundCard }, S, { BATTLES }] = await Promise.all(['/src/ui/cards.ts', '/src/rules/setup.ts', '/src/story/battles.ts'].map((q) => import(q)));
    const dock = document.querySelector('.dock'), short = [], bowls = {};
    let n = 0;
    for (const id of Object.keys(BATTLES)) {
      const b = S.start(id, { units: [S.hero('${LEAD}')], convoy: [], gold: 0, bonds: {}, ranks: {}, casual: true }, null, 1);
      for (const f of Object.values(BATTLES[id].foes)) {
        const u = S.foe(f, 0, 0, 'q');
        dock.replaceChildren(unitCard(u, { b }));
        const l = dock.querySelector('.lv');
        if (dock.querySelector('.thing')) continue;
        n++;
        const r = l?.getBoundingClientRect(), card = dock.querySelector('.card').getBoundingClientRect(), name = dock.querySelector('.name');
        if (!l || l.textContent !== 'Lv ' + u.level || l.scrollWidth > l.clientWidth || r.right > card.right || r.right > innerWidth || name.scrollWidth > name.clientWidth + 1) short.push(id + ' ' + u.name);
      }
      b.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'U') bowls[id] = groundCard(b, x, y).textContent; }));
    }
    return [n, short, bowls];
  })()`)) as [number, string[], Record<string, string>];
  const wrong = Object.entries(bowls).filter(([id, t]) => /lights/.test(t) !== !!BATTLES[id]!.dark || /warm/.test(t) !== !!BATTLES[id]!.cold);
  const good = many > (first ? 200 : 20) && !short.length && (!first || Object.keys(bowls).length > 2) && !wrong.length;
  if (!good) bad++;
  console.log(
    good ? 'ok' : 'NO',
    `${width}: ${many} small cards with their level`,
    short.join(', '),
    `${Object.keys(bowls).length} battles with bowls`,
    wrong.join(' | '),
  );
}
await b.close();
if (bad) process.exit(1);
