/**
 * What a game tells by itself is told to the end, wherever it is closed: rules and notices at the beginning of a turn, the news on the map, the last pages.
 * Each is played twice: once in one go, and once with the game closed as soon as something new is on the screen. Both have to tell the same, in the same order.
 * Also: nothing on the map can be tapped before it has told its news, and no text there ever lies over the menu.
 * `npx tsx e2e/told.ts [412x892]` (needs `npm run dev`)
 */
import { first } from './story.ts';
import { HOME, launch } from './browser.ts';
import { due, notices } from '../src/game/due.ts';
import type { Game } from '../src/game/save.ts';
import { trial } from '../src/game/trial.ts';
import { KEY } from '../src/name.ts';
import { start } from '../src/rules/setup.ts';
import { after } from '../src/story/after.ts';
import { last, WHOLE } from '../src/story/route.ts';
import { FLOORS } from '../tests/first/story/tower.ts';
import { party } from '../tests/parties.ts';
const [w, h] = (process.argv[2] ?? '412x892').split('x').map(Number) as [number, number];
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
await p.addInitScript('window.__manual = true');
const go = (s: number) =>
  p.evaluate(
    `(async () => { const a = __bn.app; for (let i = 0; i < ${Math.ceil(s * 20)}; i++) { a.frame(.05, false); for (let k = 0; k < 12; k++) await null; if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); } a.frame(.001, true); })()`,
  );
const put = async (g: Game, taught: string[]) => {
  await p.goto(`${HOME}/src/name.ts`);
  await p.evaluate(
    ([k, t, l]) => {
      localStorage.clear();
      localStorage.setItem(`${k}.save1.v1`, t!);
      localStorage.setItem(`${k}.taught.v1`, l!);
    },
    [KEY, JSON.stringify({ ...g, slot: 1, saved: Date.now() }), JSON.stringify(taught)],
  );
};
const open = async () => {
  await p.goto(`${HOME}/`);
  await p.waitForFunction('window.__bn?.ready');
  await go(1);
  await p.locator('#continue').tap({ force: true });
  await go(0.5);
};
/** what is on the screen and waits for a tap, or nothing once the player may do something */
const next = async (free: string) => {
  for (let i = 0; i < 60; i++) {
    const t = await p.evaluate(
      (f) =>
        [...document.querySelectorAll('.lesson:not(.out *) h3, .notice:not(.out *) span, .page.after:not(.out *) h2')].at(-1)?.textContent ??
        (document.querySelector(f) ? '' : null),
      free,
    );
    if (t) return t;
    if (t === '' && i > 8) return '';
    await go(0.2);
  }
  throw new Error('nothing comes any more');
};
const on = async () => {
  const got = p.locator('#got');
  if (await got.count()) await got.last().tap({ force: true });
  else if (await p.locator('#later').count())
    await p.evaluate("(() => { document.querySelector('.page.after').scrollTop = 99999; document.querySelector('#later').click(); })()");
  else await p.touchscreen.tap(w / 2, h / 2);
  await p.waitForTimeout(230);
  await go(0.4);
};
/** everything that is told until the player may go on by themselves; with `shut` the game is closed as soon as something new is there */
async function told(
  shut: boolean,
  /** the news on the map begin again from the first line, nothing else does */ anew: boolean,
  free: string,
  look?: () => Promise<void>,
  /** the last one, which nothing may leave out */ last = '',
): Promise<string[]> {
  const all: string[] = [];
  await open();
  for (;;) {
    let t = await next(free);
    if (!t) return all;
    // (among the many last pages it is enough to close some)
    if (shut && (all.length < 5 || all.length % 7 === 0 || t === last)) {
      await open();
      let again = await next(free);
      // (the news begin again from the first line, the last pages go on where they were)
      for (; anew && again !== t && all.includes(again) && !(await p.locator('.page.after').count()); again = await next(free)) await on();
      if (again !== t) throw new Error(`NOT: closed at "${t}", the game goes on with "${again || 'nothing'}"`);
      t = again;
    }
    all.push(t);
    await look?.();
    await on();
  }
}
const twice = async (g: Game, free: string, what: string, taught: string[] = [], look?: () => Promise<void>) => {
  const anew = !!g.news;
  await put(g, taught);
  const one = await told(false, anew, free, look);
  await put(g, taught);
  const two = await told(true, anew, free, undefined, one.at(-1));
  must(one.length > 0 && JSON.stringify(one) === JSON.stringify(two), `${what}: ${one.length} told, the same when the game is closed at each of them`);
  return one;
};

// 1. the beginning of a turn: new rules, who helps, what was handed out
const turn = (id: string, kind: string) => {
  const g = party(id, kind),
    q = start(id, g.co, null, 5, undefined, g.lost);
  q.untold = notices(q);
  g.next = undefined;
  g.battle = q;
  g.round = structuredClone(q);
  return { g, notices: q.untold ?? [] };
};
let told1 = 0,
  aid = 0,
  gave = 0;
for (const [id, kind] of (first
  ? [
      ['c25', 'half'],
      ['c22', 'full'],
      ['c10', 'full'],
      ['c18', 'alone'],
      ['c24', 'alone'],
    ]
  : WHOLE.map((q, i) => [q, i % 2 ? 'plain' : 'full'])) as [string, string][]) {
  const { g, notices: l } = turn(id, kind);
  if (l.some((q) => q.startsWith('aid'))) aid++;
  if (l.some((q) => q.startsWith('gave'))) gave++;
  // (a battle without a new rule has nothing to tell, and `due` says so)
  if (!first && !due(g.battle!).length) continue;
  told1++;
  await twice(g, '#end', id);
}
must(told1 > 2, `${told1} battles have something to tell in their first turn`);
if (first) must(aid && gave, 'both kinds of notices came up');

// 2. the map: the news of a battle, and nothing to tap before they are over
const map: Game = first
  ? { ...trial(WHOLE.slice(0, WHOLE.indexOf('c14'))), next: undefined, news: { id: 'c13', practiced: [['edda', 9]] } }
  : { ...trial(WHOLE.slice(0, 3)), next: undefined, evenings: 0, news: { id: WHOLE[2]!, practiced: [['bodil', 9]] } };
await twice(map, '#company', 'the news after a battle', ['wear', 'friends', 'steep'], async () =>
  must(!(await p.locator('#march, #company, #shop').count()), 'nothing on the map can be tapped yet'),
);

if (first) {
  // a floor of the tower that is fought again: only who has practiced is told, in one text as wide as the notice, also with many names on a small phone
  for (const [sw, sh] of [
    [w, h],
    [320, 484],
  ] as const) {
    await p.setViewportSize({ width: sw, height: sh });
    const all = trial(WHOLE.slice(0, WHOLE.indexOf('c22'))),
      many = all.co.units.slice(-17).map((u) => [u.id, 12] as [string, number]);
    must(many.length === 17, 'seventeen people have practiced');
    const l = await twice(
      { ...all, next: undefined, news: { id: 't1', again: true, practiced: many } },
      '#company',
      `${sw}x${sh}, a floor again`,
      ['wear', 'friends', 'steep'],
      async () => {
        const r = await p.evaluate(() => {
          const box = document.querySelector('.notice')!.getBoundingClientRect(),
            t = document.querySelector('.notice span')!,
            range = document.createRange();
          range.selectNodeContents(t);
          const q = range.getBoundingClientRect();
          return {
            in: box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth,
            share: q.width / box.width,
            kids: t.children.length,
            high: Math.round(box.height),
          };
        });
        must(r.in && r.share > 0.75 && !r.kids, `all of them stand in one text (${r.high} pixels high)`);
      },
    );
    must(l.length === 1 && l[0]!.includes('practiced'), 'and nothing else is told, since nothing else was earned');
  }
}
await p.setViewportSize({ width: w, height: h });

if (first) {
  // 3. the last pages go on where they were left
  const end: Game = { ...trial(WHOLE), next: undefined, news: { id: last()! } };
  const pages = await twice(end, '#company', 'the last pages', ['wear', 'friends', 'steep']);
  must(pages.length > after(end).length, 'all of them were there');
}
// 4. the text about a place never lies over the menu, on a small phone held sideways either
const everything = first ? [...WHOLE, ...FLOORS.map((d) => d.id)] : WHOLE;
let pulled = 0,
  seen = 0;
for (const [sw, sh] of [
  [740, 340],
  [568, 320],
  [320, 568],
] as const) {
  await p.setViewportSize({ width: sw, height: sh });
  for (const done of [everything.slice(0, 2), WHOLE.slice(0, first ? WHOLE.indexOf('c24') : 3), everything]) {
    await put({ ...trial(done), next: undefined }, ['wear', 'friends', 'steep']);
    await open();
    for (let i = 0; i < 40 && !(await p.locator('#company').count()); i++) await go(0.2);
    const r = await p.evaluate(async () => {
      type A = { sel: unknown; paint(): void; flags(): { id: string }[] };
      const a = (window as never as { __bn: { game: { atlas: A } } }).__bn.game.atlas,
        out: { id: string; over: boolean; pulls: boolean }[] = [];
      for (const f of a.flags()) {
        a.sel = f;
        a.paint();
        await new Promise((r) => setTimeout(r, 20));
        const m = document.querySelector('#menu')!.getBoundingClientRect(),
          c = document.querySelector('.card.spot')!;
        out.push({
          id: f.id,
          over: !document.elementFromPoint(m.left + m.width / 2, m.bottom - 4)?.closest('#menu'),
          pulls: c.scrollHeight > c.clientHeight + 1,
        });
      }
      return out;
    });
    seen += r.length;
    pulled += r.filter((q) => q.pulls).length;
    const bad = r.filter((q) => q.over).map((q) => q.id);
    if (bad.length) throw new Error(`NOT: at ${sw}x${sh} the menu is covered at ${bad.join(', ')}`);
  }
}
must(seen > (first ? 100 : 15) && pulled, `the menu can be reached at all ${seen} places, ${pulled} of them with a text to pull`);
await b.close();
