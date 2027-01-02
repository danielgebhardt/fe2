/**
 * Going back to the start of the turn, by touch: after waiting by mistake, after closing the game, twice in a row and after a defeat.
 * `npx tsx e2e/round.ts [412x892] [folder for pictures]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
import type { Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { hurry } from '../src/rules/feats.ts';
import { shift } from '../src/rules/ground.ts';
import { start } from '../src/rules/setup.ts';
import { KEY } from '../src/name.ts';
import { LESSONS } from '../src/ui/teach.ts';
import { before } from '../tests/parties.ts';
const b = await launch();
const [w, h] = (process.argv[2] ?? '412x892').split('x').map(Number) as [number, number],
  dir = process.argv[3];
let n = 0;
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
p.on('pageerror', (e) => {
  throw e;
});
const must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  },
  shot = async () => {
    if (dir) {
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${dir}/round${n++}.png` });
    }
  };
await p.addInitScript(
  // (every rule has been told: whoever opens a kept battle hears what is new in it first, and that is looked at in e2e/told.ts)
  `window.__manual = true; localStorage.setItem('${KEY}.taught.v1', '${JSON.stringify(Object.keys(LESSONS))}')`,
);
const g: Game = { ...trial(['p0', 'c1']), slot: 1 };
g.battle = start('c2', g.co, null, 5);
g.battle.phase = 'player';
g.picked = null; // a save from before there was a copy of the turn's start
await p.goto(`${HOME}/`);
await p.evaluate(([k, t]) => localStorage.setItem(k!, t!), [`${KEY}.save1.v1`, JSON.stringify(g)]);
await p.reload();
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
const F = `(__bn.game.fight)`,
  state = () => p.evaluate(`JSON.stringify(${F}.b)`) as Promise<string>;
const click = async (s: string) => {
  await p.locator(s).first().tap({ timeout: 30000 });
  if (s === '#menu') await p.locator('#again').waitFor();
  /* the menu is loaded when it is first asked for */ await go(0.4);
};
const cont = async () => {
  await p.waitForFunction('window.__bn?.ready');
  await go(1);
  await click('#continue');
  await until(`${F}?.state === 'idle'`);
};
await cont();
await click('#menu');
must(!(await p.locator('#round').count()) && (await p.locator('#again').count()), 'an old save has only "Start the battle over"');
await click('#close');
await click('#end');
if (await p.locator('#yes').count()) await click('#yes');
await until(`${F}?.b.turn === 2 && ${F}.state === 'idle'`, 200);
const dawn = await state(),
  company = () => p.evaluate('JSON.stringify(__bn.game.g.co)'),
  co = await company();
await click('#menu');
must((await p.locator('#round').getAttribute('aria-disabled')) === 'true', 'nothing to undo yet');
await shot();
await click('#close');
const mess = async () => {
  for (let i = 0; i < 3; i++) {
    await click('#nextone');
    await click('#here');
    await p.locator('.act', { hasText: 'Wait' }).first().tap();
    await go(0.6);
  }
};
await mess();
must((await state()) !== dawn && (await p.evaluate(`${F}.b.units.filter(u => u.done && u.side === 'player').length`)) === 3, 'three people have waited');
await p.reload();
await cont();
must((await p.evaluate(`${F}.b.units.filter(u => u.done && u.side === 'player').length`)) === 3, 'closed and opened: they still have');
await click('#menu');
await shot();
await click('#round');
await shot();
await click('#yes');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'everything stands as when the turn began');
await go(0.5);
await shot();
await p.reload();
await cont();
must((await state()) === dawn, 'also after closing it once more');
await mess();
await click('#menu');
await click('#round');
await click('#yes');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'and a second time');
// a lost battle
await mess();
await p.evaluate(`(() => { const f = ${F}; f.b.units.find(u => u.lead).hp = 0; void f.check(); })()`);
await until(`!!document.querySelector('#retry')`);
await go(1);
await shot();
must(await p.locator('#round').count(), 'a defeat offers it');
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await go(1);
await click('#continue');
must(await until(`!!document.querySelector('#round')`), 'also when the game was closed on the defeat screen');
await go(1);
await shot();
must((await company()) === co, 'the company outside the battle is untouched');
await click('#round');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'and it stands as when the turn began');
// closed while the word Defeat still stands on the screen
await p.evaluate(`(() => { const f = ${F}; f.b.units.find(u => u.lead).hp = 0; void f.check(); })()`);
await go(0.8);
must(await p.locator('.verdict.lost').count(), 'a defeat');
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await go(1);
await click('#continue');
must(await until(`!!document.querySelector('#round')`), 'the choices come, also when the game was closed on that word');
await go(1);
await click('#round');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'and the turn is still there');
// closed while the report of the others' turn is open
await p.evaluate(`(${F}.b.report = [{ who: 'edda', level: 9, gains: { hp: 1 } }], 0)`);
await click('#end');
if (await p.locator('#yes').count()) await click('#yes');
must(await until(`!!document.querySelector('.report')`, 200), 'a report after their turn');
const after = `JSON.stringify(__bn.game.fight.b.units.map((u) => [u.id, u.hp, u.x, u.y]))`,
  stood = await p.evaluate(after);
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await go(1);
await click('#continue');
must(await until(`!!document.querySelector('.report')`), 'it is there again after closing the game');
must((await p.evaluate(after)) === stood && (await p.evaluate(`${F}.b.turn`)) === 3, 'and their turn is not played again');
await shot();
await go(1);
await click('#goon');
await until(`${F}?.state === 'idle'`);
await click('#menu');
await click('#before');
await click('#yes');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'the turn before can still be gone back to');
// closed in the middle of an ordinary fight: nothing is lost by that
const kept = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), `${KEY}.save1.v1`) as Promise<Game>;
await p.evaluate(`(() => { const f = ${F}, u = f.b.units.find((q) => q.lead), d = f.b.units.find((q) => q.side === 'enemy' && q.hp > 0 && !q.boss);
  u.hp = u.stats.hp = d.hp = d.stats.hp = 60; void f.strike(u, u.items[0], d); })()`);
await go(0.6);
must(await p.evaluate(`${F}.state !== 'idle' || ${F}.away || !!document.querySelector('.duelhud')`), 'a fight is going on');
must(!(await kept()).defeat && (await kept()).battle, 'no defeat is written down for it');
await p.reload();
await cont();
must(!(await p.locator('#retry').count()) && (await state()) === dawn, 'and the battle goes on from before it');
// a wait is taken back, and so is a whole turn that has ended by itself
const who = () => p.evaluate(`JSON.stringify(${F}.b.units.filter(u => u.side === 'player').map(u => [u.id, u.x, u.y, u.done, u.spent]))`),
  was = await who();
await click('#nextone');
await click('#here');
await p.locator('.act', { hasText: 'Wait' }).first().tap();
await go(0.6);
must(await p.locator('#unwait').count(), 'a wait can be taken back');
await shot();
await click('#unwait');
must((await until(`${F}.state === 'picked'`)) && (await who()) === was, 'and nothing has changed');
await click('#back');
const waits = async (all: string) => {
  for (let i = 0; i < 20 && !(await p.evaluate(all)); i++) {
    await click('#nextone');
    await click('#here');
    await p.locator('.act', { hasText: 'Wait' }).first().tap();
    await go(0.25);
  }
};
await waits(`!document.querySelector('#nextone')`);
must((await p.locator('#unwait').count()) && (await p.evaluate(`${F}.b.phase`)) === 'player', 'the last wait, too, for a moment');
await shot();
must(await until(`${F}?.b.turn === 3 && ${F}.state === 'idle'`, 200), 'then the turn ends by itself');
await click('#menu');
must(/turn 2/.test(await p.locator('#before').innerText()), 'the menu offers the turn before');
await shot();
await p.locator('#close').tap();
await go(0.4);
await p.reload();
await cont();
await click('#menu');
await click('#before');
await click('#yes');
await until(`${F}?.state === 'idle'`);
must((await state()) === dawn, 'and it is as it was, also after closing the game');
await click('#menu');
await click('#again');
await click('#yes');
must(await until(`!!document.querySelector('#begin, #skip') || ${F}?.b.turn === 1`), 'the battle can start over');
// closed while the word Victory still stands on the screen
await until(`${F}?.state === 'idle' || !!document.querySelector('#begin')`);
if (await p.locator('#begin').count()) await click('#begin');
await until(`${F}?.state === 'idle'`);
await p.evaluate(
  `(() => { const f = ${F}; for (const u of f.b.units) if (u.side === 'enemy') u.hp = 0; f.b.flags.more = false; f.b.flags.seized = true; void f.check(); })()`,
);
await go(0.8);
must(await p.locator('.verdict.won').count(), 'a victory');
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await go(1);
await click('#continue');
must(await until(`__bn.game.g?.done.includes('c2') || __bn.game.g?.next?.part === 'after'`), 'counts, also when the game was closed on that screen');
must(!(await kept()).defeat, 'and no defeat stands beside it');
// somebody rides into a foe nobody sees, after a deed and before one, and the game is closed while that is told: what is done is done
const misty = 's6',
  m: Game = { ...trial(before(misty), misty), slot: 1 };
m.battle = start(misty, m.co, null, 5);
m.battle.phase = 'player';
for (const past of ['ride', undefined] as const) {
  // the page that is left keeps its own game once more, and that must not be written over this one
  await p.evaluate(
    ([k, t]) => {
      (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
      for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(m)],
  );
  await p.reload();
  await cont();
  // a foe is put where a rider can get to and nobody can see
  const id = (await p.evaluate(
    `(() => { const f = ${F}, b = f.b;
      for (const u of b.units.filter((q) => q.side === 'player' && q.hp > 0 && !q.carriedBy)) {
        f.pick(u, true); const canto = !!u.cls && f.plan.reach.size > 12;
        const free = [...f.plan.reach.keys()].map((k) => [k % b.rows[0].length, Math.floor(k / b.rows[0].length), k]).filter(([x, y, k]) => !f.seen.has(k) && !b.units.some((q) => q.x === x && q.y === y));
        f.idle();
        if (!canto || !free.length) continue;
        const [x, y] = free[0], d = b.units.find((q) => q.side === 'enemy' && q.hp > 0 && !q.boss && f.hides(q));
        d.x = x; d.y = y; f.view.pieces.get(d.id).place(x, y); f.cover();
        u.past = ${past ? `'${past}'` : 'undefined'};
        f.pick(u);
        void f.walk(x, y);
        return u.id;
      }
      return ''; })()`,
  )) as string;
  must(id && (await until(`!!document.querySelector('.veil, .notice')`)), `${past ? 'after a deed' : 'before one'}: somebody rides into a foe nobody sees`);
  const u = (await kept()).battle!.units.find((q) => q.id === id)!;
  must(past ? u.done : u.past === 'busy' && !u.done, past ? 'their turn is over, and that is kept' : 'they may still act, but not walk, and that is kept');
  await p.reload();
  await cont();
  must(
    await p.evaluate(past ? `${F}.b.units.find((q) => q.id === '${id}').done` : `${F}.b.units.find((q) => q.id === '${id}').past === 'busy'`),
    'also after opening the game again',
  );
}
// in the dark: a wait that has only lit up the ground is taken back with its light, and one that has found somebody isn't taken back at all
for (const found of [false, true]) {
  await p.evaluate(
    ([k, t]) => {
      (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
      for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(m)],
  );
  await p.reload();
  await cont();
  const lit = () => p.evaluate(`JSON.stringify([[...${F}.seen].sort((a, b) => a - b), [...${F}.lost].sort()])`),
    before = await lit();
  // somebody walks to a place from which more can be seen, with a foe there or without one, and waits
  const walked = await p.evaluate(
    `(async () => { const f = ${F}, b = f.b, w = b.rows[0].length;
      for (const u of b.units.filter((q) => q.side === 'player' && q.hp > 0 && !q.carriedBy)) {
        f.pick(u, true);
        for (const k of f.plan.reach.keys()) {
          const x = k % w, y = Math.floor(k / w);
          if (b.units.some((q) => q.x === x && q.y === y)) continue;
          const at = [u.x, u.y], was = new Set(f.seen), dark = new Set(f.lost);
          u.x = x; u.y = y; f.cover();
          const more = [...f.seen].filter((q) => !was.has(q)), who = [...dark].filter((q) => !f.lost.has(q));
          u.x = at[0]; u.y = at[1]; f.cover();
          if (!more.length || who.length) continue;
          if (${found}) { const d = b.units.find((q) => f.hides(q) && !q.boss), t = more.find((q) => !b.units.some((r) => r.x === q % w && r.y === Math.floor(q / w)));
            if (!d || t === undefined) continue;
            d.x = t % w; d.y = Math.floor(t / w); f.view.pieces.get(d.id).place(d.x, d.y); f.cover(); }
          f.pick(u); void f.walk(x, y); return true;
        }
      }
      return false; })()`,
  );
  must(walked && (await until(`!!document.querySelector('#here, .act')`)), 'somebody walks into the dark');
  await go(1);
  if (await p.locator('#here').count()) await click('#here');
  await p.locator('.act', { hasText: 'Wait' }).first().tap();
  await go(0.8);
  must((await lit()) !== before, 'and sees more there');
  const back = await p.locator('#unwait').count();
  must(found ? !back : back, found ? 'a wait that has found a foe stays' : 'the wait can be taken back');
  if (!found) {
    await click('#unwait');
    must((await lit()) === before, 'and then it is as dark as it was');
  }
}
// what the river takes at the start of a turn decides the battle there and then: nobody is given that turn, and the way back is the turn before
const river: Game = { ...trial(before('c15'), 'c15'), slot: 1 },
  late = start('c15', river.co, null, 5, undefined, river.lost);
late.phase = 'player';
while (hurry(late) !== 1) {
  late.turn++;
  shift(late);
}
river.battle = late;
await p.evaluate(
  ([k, t]) => {
    (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
    for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
    localStorage.setItem(k!, t!);
  },
  [`${KEY}.save1.v1`, JSON.stringify({ ...river, round: late })],
);
await p.reload();
await cont();
await p.evaluate(`(() => { for (const u of ${F}.b.units) if (u.side === 'enemy') u.ai = 'none'; })()`);
const last = await p.evaluate(`${F}.b.turn`);
await click('#end');
if (await p.locator('#yes').count()) await click('#yes');
let given = false;
for (let i = 0; i < 200 && !(await p.locator('#retry').count()); i++) {
  await go(0.5);
  given ||= !!(await p.evaluate(`${F}?.state === 'idle' && ${F}.b.turn > ${last}`));
}
must(!given && (await p.locator('#retry').count()), 'a boat that gets away is a defeat at once, and not one more turn');
must((await kept()).round?.turn === last && !(await kept()).battle, 'and the turn that could still have changed it is the one kept');
await click('#round');
await until(`${F}?.state === 'idle'`);
must((await p.evaluate(`${F}.b.turn`)) === last && !(await p.evaluate(`${F}.b.flags.lost`)), 'from there it goes on');
// a talk that changes something is over before it counts: whoever closes the game in the middle hears it again and has lost nothing
const moot: Game = { ...trial(before('c16'), 'c16'), slot: 1 };
moot.battle = start('c16', moot.co, null, 5, undefined, moot.lost);
moot.battle.phase = 'player';
const lord = moot.battle.units.find((u) => u.lord)!,
  asks = moot.battle.units.find((u) => u.side === 'player' && u.id !== lord.lord!.ear)!;
[asks.x, asks.y] = [lord.x, lord.y + 1];
await p.evaluate(
  ([k, t]) => {
    (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
    for (const q of Object.keys(localStorage)) if (/save|stamp/.test(q)) localStorage.removeItem(q);
    localStorage.setItem(k!, t!);
  },
  [`${KEY}.save1.v1`, JSON.stringify(moot)],
);
const heard = async () => (await kept()).battle!.units.find((u) => u.id === lord.id)!.lord!.heard.length,
  spent = async () => !!(await kept()).battle!.units.find((u) => u.id === asks.id)!.done,
  talkNow = async () => {
    await p.evaluate(`(() => { const f = ${F}, u = f.b.units.find((q) => q.id === '${asks.id}'); f.pick(u); f.toMenu(); })()`);
    await go(0.3);
    await p.locator('.act', { hasText: 'Persuade' }).first().tap();
    must(await until(`!!document.querySelector('.speech.in')`), 'a lord is being talked to');
  };
for (const close of [true, false]) {
  await p.reload();
  await cont();
  await talkNow();
  must((await heard()) === 0 && !(await spent()), 'nothing is kept while they still talk');
  if (close) continue;
  for (let i = 0; i < 60 && !(await heard()); i++) {
    await p.touchscreen.tap(w / 2, h / 2);
    await go(0.4);
  }
  must((await heard()) === 1 && (await spent()), 'and once it is said, it counts');
}
// whoever is sent home has no name of their own, but is called what they are, and not by the number they have on the field
const put = async (q: Game) => {
  await p.evaluate(
    ([k, t]) => {
      (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
      for (const o of Object.keys(localStorage)) if (/save|stamp/.test(o)) localStorage.removeItem(o);
      localStorage.setItem(k!, t!);
    },
    [`${KEY}.save1.v1`, JSON.stringify(q)],
  );
  await p.reload();
};
const hall: Game = { ...trial(before('s11'), 's11'), slot: 1 };
hall.battle = start('s11', hall.co, null, 5, undefined, hall.lost);
hall.battle.phase = 'player';
const master = hall.battle.units.find((u) => u.id === 'lucan')!,
  servant = hall.battle.units.find((u) => u.home && u.name === 'Gamekeeper')!;
[master.x, master.y] = [servant.x, servant.y + 1];
hall.battle.units = hall.battle.units.filter((u) => u === master || u.x !== master.x || u.y !== master.y);
await put(hall);
await cont();
await p.evaluate(`(() => { const f = ${F}, u = f.b.units.find((q) => q.id === 'lucan'); f.pick(u); f.toMenu(); })()`);
await go(0.3);
await p.locator('.act', { hasText: 'Send home' }).first().tap();
must(await until(`!!document.querySelector('.speech.in .tag')`), 'somebody of the household answers');
const tag = await p.locator('.speech.in .tag').first().textContent();
await shot();
must(
  hall.battle.units.some((u) => u.home && u.name === tag),
  `and is called what their card says (${tag})`,
);
// the house over somebody of the household lies on their own head, and not on the chest of whoever stands behind them
const houses = (await p.evaluate(`(() => {
  const f = ${F}, a = f.b.units.find((q) => q.home && !q.carriedBy), g = f.b.units.find((q) => q.cls === 'general'), c = __bn.app.g, out = [],
    low = (ground = '#20304a') => {
      // (the top of its dark ground, in small pixels above the feet of the one it belongs to)
      const was = c.fillRect, ys = [], z = __bn.app.stage.zoom;
      c.fillRect = function (x, y, w, h) { if (c.fillStyle === ground) ys.push(y); return was.call(c, x, y, w, h); };
      const others = f.b.units.filter((q) => q.home && q !== a), old = others.map((q) => q.home);
      others.forEach((q) => (q.home = undefined));
      f.view.sync(f.b.units); __bn.app.frame(.001, true);
      c.fillRect = was; others.forEach((q, i) => (q.home = old[i]));
      const q = f.view.pieces.get(a.id), at = __bn.app.stage.screenAt(q.x + .5, q.y + .7, f.view.field.land.height(q.x + .5, q.y + .7) + f.view.deck(q.x, q.y));
      return (at[1] * devicePixelRatio - Math.min(...ys)) / z;
    };
  out.push(low());
  for (const q of f.b.units) if (q.x === a.x && q.y === a.y - 1) q.carriedBy = '*road';
  [g.x, g.y] = [a.x, a.y - 1];
  out.push(low());
  // (the two that hang highest: the paper over a leader, and the flames over somebody left alone)
  const paper = f.b.paper;
  a.boss = true; a.rage = 2; f.b.paper = { by: a.id, got: [] };
  out.push(low('#4a0f18'), low('#5a3a10'));
  a.boss = a.rage = undefined; f.b.paper = paper;
  // (and it goes along when its owner leans forward to strike)
  const n = f.view.pieces.get(a.id).nudge;
  n.set(0, 0, .5); out.push(low()); n.set(0, 0, 0);
  return out; })()`)) as number[];
must(
  houses[0]! > 40 && houses[1]! <= 38,
  `the house over a servant comes down onto their own head when a general stands right behind (${houses.slice(0, 2).map(Math.round).join(' to ')})`,
);
must(houses[2]! <= 38 && houses[3]! <= 38, `and so do the flames and the paper that hang above a crown (${houses.slice(2, 4).map(Math.round).join(', ')})`);
must(houses[4]! < houses[1]! - 5, `and a sign goes along with whoever leans forward (${Math.round(houses[4]!)})`);
must(
  (
    (await p.evaluate(
      `(() => { const f = ${F}; const u = f.b.units.find((q) => q.home && !q.carriedBy); f.tapIdle(u.x, u.y); return document.body.innerText; })()`,
    )) as string
  ).includes('Belongs to'),
  'the card says whose servant this is',
);
// somebody stands where one who has fallen for good would have stood, and can be given another place like anybody else
const herd: Game = { ...trial(before('s9'), 's9'), slot: 1 };
herd.co.casual = false;
herd.co.units = herd.co.units.filter((u) => u.id !== 'edda');
herd.lost = ['edda'];
herd.battle = undefined;
herd.next = undefined;
await put(herd);
await cont();
await p.evaluate(`(() => { const c = __bn.game; c.g.next = { id: 's9', part: 'before', picked: null }; void c.battle(c.g, false, null); })()`);
for (let i = 0; i < 200 && (await p.evaluate(`${F}?.state`)) !== 'place'; i++) {
  // (what is said and explained first)
  if (await p.locator('.stage, .veil').count()) await p.touchscreen.tap(w / 2, h / 2);
  await go(0.4);
}
must((await p.evaluate(`${F}?.state`)) === 'place', 'the company is being placed');
await shot();
const swap = (await p.evaluate(`(() => {
  const f = ${F}, own = f.b.units.filter((u) => u.side === 'player' && u.id !== 'tamsin'), row = f.def.marks.findIndex((r) => r.includes('2')),
    at = [f.def.marks[row].indexOf('2'), row], a = own.find((u) => u.x === at[0] && u.y === at[1]), b = own.find((u) => u !== a);
  if (!a) return 'nobody';
  const to = [b.x, b.y];
  f.placeTap(...at); f.placeTap(...to);
  return a.x === to[0] && a.y === to[1] && b.x === at[0] && b.y === at[1] ? 'swapped' : 'stuck';
})()`)) as string;
must(swap === 'swapped', `whoever stands in a fallen starter's place can be swapped (${swap})`);
await b.close();
