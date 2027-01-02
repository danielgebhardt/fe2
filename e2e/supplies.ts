/**
 * Who has what, by real taps on a phone's screen: giving, a swap with full hands, the wagon, undo, buying, selling, trading in a battle.
 * `npx tsx e2e/supplies.ts [--size=360x640] [--shots=<dir>]` (needs `npm run dev`)
 */
import './story.ts';
import { HOME, launch } from './browser.ts';
const arg = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d,
  [w, h] = arg('size', '412x892').split('x').map(Number) as [number, number],
  shots = arg('shots', '');
const b = await launch();
let bad = 0;
const ok = (what: string, yes: boolean) => {
  console.log(yes ? 'ok  ' : 'BAD ', what);
  if (!yes) bad++;
};
type Bag = { id: string; uses: number }[];
type Hook = {
  __bn: {
    app: { frame: (dt: number, d: boolean) => void; ui: Element };
    game: {
      g: { co: { units: { id: string; items: Bag }[]; convoy: Bag; gold: number } };
      atlas: { flags(): { id: string }[]; at: unknown; sel: unknown; paint(): void };
    };
  };
};
const open = async (url: string) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  p.on('pageerror', (e) => ok(`no error: ${e.message}`, false));
  p.setDefaultTimeout(30000);
  await p.addInitScript(() => {
    (window as never as { __manual: boolean }).__manual = true;
    localStorage.setItem('fe2game.taught.v1', JSON.stringify(['wear', 'friends']));
  });
  await p.goto(HOME + url);
  await p.waitForFunction('window.__bn?.ready');
  const adv = async (s: number) => {
    await p.evaluate(async (t) => {
      const a = (window as never as Hook).__bn.app;
      for (let i = 0; i < t * 30; i++) {
        a.frame(1 / 30, false);
        for (let k = 0; k < 12; k++) await null;
        if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
      }
    }, s);
  };
  let n = 0;
  const tap = async (s: string) => {
    await p.locator(s).first().tap();
    await adv(0.05);
    if (shots) {
      await p.waitForTimeout(250);
      await p.screenshot({ path: `${shots}/${url.includes('map') ? 't' : 'c'}${String(++n).padStart(2, '0')}.png` });
    }
  };
  return { p, adv, tap };
};
{
  const { p, adv, tap } = await open('/?done=p0,c1');
  await adv(2.5);
  const state = () =>
    p.evaluate(() => {
      const c = (window as never as Hook).__bn.game.g.co;
      return {
        gold: c.gold,
        wagon: c.convoy.map((i) => i.id),
        ...Object.fromEntries(c.units.map((u) => [u.id, u.items.map((i) => i.id)])),
      } as unknown as Record<string, string[]> & { gold: number };
    });
  const s0 = await state();
  await tap('#company');
  await tap('[data-who=garrick] [data-item=vulnerary]');
  await tap('[data-who=hob] .give');
  let s = await state();
  ok('two taps give something away', s.hob!.includes('vulnerary') && !s.garrick!.includes('vulnerary'));
  await tap('#undo');
  ok('undo puts it back', JSON.stringify(await state()) === JSON.stringify(s0));
  await tap('.cart [data-item=steellance]');
  await tap('[data-who=garrick] .top');
  await tap('.cart [data-item=vulnerary]');
  await tap('[data-who=garrick] :is(.mug, .top):visible');
  s = await state();
  ok('from the wagon until the hands are full', s.garrick!.length === 5 && s.wagon!.length === s0.wagon!.length - 2);
  await tap('[data-who=hob] [data-item=ironlance]');
  await tap('[data-who=garrick] .give');
  ok('full hands take nothing without a swap', (await state()).garrick!.length === 5 && (await p.locator('.held').innerText()).includes('hands are full'));
  await tap('[data-who=garrick] [data-item=steellance]');
  s = await state();
  ok('a swap', s.garrick!.length === 5 && s.garrick!.includes('ironlance') && s.hob!.includes('steellance'));
  await tap('[data-who=garrick] [data-item=javelin]');
  await tap('#hand');
  s = await state();
  ok('something else in hand', s.garrick![0] === 'javelin');
  await tap('[data-who=garrick] [data-item=silverlance]');
  await tap('.cart .top');
  s = await state();
  ok('a tap on the wagon puts it there', s.wagon!.includes('silverlance'));
  await tap('[data-who=tamsin] :is(.mug, .top):visible');
  ok('a face opens the page about somebody', await p.locator('.unitpage').isVisible());
  await tap('.unitpage #close');
  await p.waitForTimeout(300);
  await tap('.page.tall #close');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    const a = (window as never as Hook).__bn.game.atlas;
    a.at = a.sel = a.flags().find((q) => q.id === 'dunmere');
    a.paint();
  });
  await p.waitForTimeout(300);
  await tap('#shop');
  const s1 = await state();
  await tap('.ware[data-item=handaxe]');
  await tap('.buyer[data-who=corbin]');
  s = await state();
  ok('two taps buy something for somebody', s.gold === s1.gold - 300 && s.corbin!.includes('handaxe'));
  await tap('#undo');
  ok('undo gives the gold back', JSON.stringify(await state()) === JSON.stringify(s1));
  await tap('.buyer[data-who=garrick]');
  s = await state();
  ok(
    s1.garrick!.length < 5 ? 'room for one more' : 'full hands buy nothing',
    s1.garrick!.length < 5 ? s.garrick!.length === s1.garrick!.length + 1 : s.gold === s1.gold,
  );
  const s2 = await state();
  await tap('.tocart');
  s = await state();
  ok('into the wagon', s.wagon!.length === s2.wagon!.length + 1);
  await tap('#tabsell');
  const s3 = await state();
  await tap('.team .cart [data-item=handaxe]');
  await tap('#sell');
  s = await state();
  ok('selling out of the wagon', s.gold === s3.gold + 150 && s.wagon!.length === s3.wagon!.length - 1);
  await tap('#undo');
  ok('undo buys it back', JSON.stringify(await state()) === JSON.stringify(s3));
  await tap('#tabbuy');
  await p.evaluate(() => {
    (window as never as Hook).__bn.game.g.co.gold = 5000;
  });
  const s5 = await state();
  await tap('.ware.one');
  ok('the one special thing says so', (await p.locator('.ware.one').innerText()).includes('only one'));
  await tap('.tocart');
  s = await state();
  ok('it is sold once', s.gold === s5.gold - 1800 && s.wagon!.includes('oldfaithful') && !(await p.locator('.ware.one').count()));
  await tap('#undo');
  ok('and undo puts it back on the counter', JSON.stringify(await state()) === JSON.stringify(s5) && (await p.locator('.ware.one').count()) === 1);
  await p.evaluate((n) => {
    (window as never as Hook).__bn.game.g.co.gold = n;
  }, s3.gold);
  await tap('#tabsell');
  // kept in a real slot, closed with the shop still open, and picked up again from the title
  await p.evaluate(() => {
    (window as never as { __bn: { game: { g: { slot: number } } } }).__bn.game.g.slot = 1;
  });
  await tap('#tabbuy');
  await tap('.ware[data-item=vulnerary]');
  await tap('.buyer[data-who=edda]');
  const s4 = await state();
  ok('bought for the slot', s4.edda!.length === s3.edda!.length + 1);
  await p.goto(`${HOME}/`);
  await p.waitForSelector('#continue');
  await adv(1.5);
  await tap('#continue');
  await adv(3);
  ok('the map is there again', await p.locator('#company').isVisible());
  ok('and everything is where it was', JSON.stringify(await state()) === JSON.stringify(s4));
  await p.close();
}
{
  const { p, adv, tap } = await open('/?done=p0,c1');
  await adv(1);
  // the page that two people side by side get in a battle: whoever's turn it is gives and takes, nobody else
  await p.evaluate(async () => {
    const m = (await import(/* @vite-ignore */ '/src/ui/supplies.ts' as string)) as { tradePage: (...a: unknown[]) => void },
      n = (window as never as Hook).__bn,
      u = n.game.g.co.units;
    m.tradePage(
      n.app,
      u[0],
      [u[1], u[2]],
      () => {},
      (did: boolean) => {
        ((window as never as { did: boolean[] }).did ??= []).push(did);
      },
    );
  });
  await tap('[data-who=garrick] [data-item=javelin]');
  ok('in a battle only the one whose turn it is can take it', (await p.locator('.give').count()) === 1);
  await tap('[data-who=tamsin] .give');
  await tap('#undo');
  await tap('.page.tall #close');
  ok("nothing done, so the turn isn't used", JSON.stringify(await p.evaluate('window.did')) === '[true,false]');
  await p.close();
}
{
  // late in the game: twenty people with full bags, and a wagon to match
  const { p, adv, tap } = await open('/?done=p0,c1,c2,s1,c3,c4,c5');
  await adv(2.5);
  await p.evaluate(() => {
    const c = (window as never as Hook).__bn.game.g.co,
      n = c.units.length;
    for (let i = 0; c.units.length < 20; i++) {
      const u = structuredClone(c.units[i % n]!);
      u.id += `x${i}`;
      c.units.push(u);
    }
    for (const u of c.units.slice(0, 19)) while (u.items.length < 5) u.items.push({ id: 'ironsword', uses: u.items.length });
    const all = ['ironsword', 'steelsword', 'ironlance', 'steellance', 'ironaxe', 'ironbow', 'ember', 'heal', 'vulnerary', 'elixir'];
    for (let i = 0; i < 40; i++) c.convoy.push({ id: all[i % 10]!, uses: 1 + (i % 7) });
  });
  const last = () => p.evaluate(() => (window as never as Hook).__bn.game.g.co.units[19]!.items.length),
    had = await last(),
    seen = (s: string) =>
      p.evaluate((q) => {
        const r = document.querySelector(q)!.getBoundingClientRect(),
          t = document.querySelector('.team')!.getBoundingClientRect();
        return r.top >= t.top - 1 && r.bottom <= t.bottom + 1;
      }, s);
  await tap('#company');
  ok('the list shows that it goes on', (await p.locator('.team.below').count()) === 1);
  await tap('.rail .face1:last-child');
  ok('a small face finds somebody at the end of the list', await seen('.man:last-child'));
  const names = await p.locator('.man:last-child .slot:not(.none)').evaluateAll((l) =>
    l.map((e) => {
      const t = e.querySelector('span')!;
      return { name: t.textContent, whole: t.clientWidth > 0 && t.scrollWidth <= t.clientWidth + 1, height: e.clientHeight };
    }),
  );
  ok('and shows what everything of theirs is called', names.length === had && names.every((q) => q.name && q.whole && q.height >= 44));
  await tap('.rail .face1:nth-child(2)');
  await tap('.man:first-child .slot:nth-child(2)');
  await tap('.rail .face1:last-child');
  ok('two taps reach the last of twenty', (await last()) === had + 1 && (await seen('.man:last-child')));
  if (await p.locator('#all').isVisible()) {
    const was = await p.locator('.cart .slots').evaluate((e) => e.clientHeight);
    await tap('#all');
    ok('the wagon opens up', (await p.locator('.cart .slots').evaluate((e) => e.clientHeight)) > was * 1.5);
  }
  await tap('.cart .slot[data-item=heal]');
  ok('out of a crowded wagon', (await p.locator('.held').innerText()).includes('Wagon'));
  await p.close();
}
{
  // a crest, and those it can never help: marked wherever it can be seen (their own row, the small faces, the wagon, the shop), and nobody else is
  const { p, adv, tap } = await open('/?done=p0,c1,c2,c3,c4,c5,c6,c7,c8,c9,c10,c11,c12,c13');
  await adv(2.5);
  const no = ['tamsin', 'hob', 'jory'],
    yes = ['corbin', 'edda'],
    who = [...no, ...yes];
  await p.evaluate((l) => {
    const c = (window as never as Hook).__bn.game.g.co;
    for (const u of c.units as ((typeof c.units)[0] & { cls: string; level: number })[]) {
      if (!l.includes(u.id)) continue;
      u.items = [{ id: 'crest', uses: 1 }];
      u.level = u.id === 'edda' ? 9 : 20;
      if (u.id === 'hob') u.cls = 'halberdier';
    }
    c.convoy = [
      { id: 'crest', uses: 1 },
      { id: 'vulnerary', uses: 3 },
    ];
  }, who);
  const marked = (s: string, c: string) => p.locator(s).evaluate((e, k) => e.classList.contains(k), c),
    right = async (what: string, s: (id: string) => string, c: string, before = async (_: string) => {}) => {
      for (const id of who) {
        await before(id);
        ok(`a crest is ${no.includes(id) ? 'of no use to' : 'something for'} ${id}: ${what}`, (await marked(s(id), c)) === no.includes(id));
      }
    };
  await tap('#company');
  await right('their own row', (id) => `.man[data-who=${id}] [data-item=crest]`, 'cant');
  await right(
    'the wagon',
    () => '.cart [data-item=crest]',
    'cant',
    (id) => tap(`.rail [data-face=${id}]`),
  );
  // (the last face was tapped to look at the wagon for that person)
  await tap('.cart [data-item=crest]');
  await right('the small faces', (id) => `.rail [data-face=${id}]`, 'no');
  await tap('.page.tall #close');
  await p.waitForTimeout(300);
  await p.evaluate(async () => {
    const m = (await import(/* @vite-ignore */ '/src/ui/supplies.ts' as string)) as { shopPage: (...a: unknown[]) => void },
      n = (window as never as Hook).__bn,
      c = n.game.g.co;
    c.gold = 90000;
    m.shopPage(n.app, c, c.units, ['crest'], () => {});
  });
  await tap('.ware[data-item=crest]');
  await right('the shop', (id) => `.buyer[data-who=${id}]`, 'no');
  const buyers = await p
    .locator('.buyer')
    .evaluateAll((l) => l.map((e) => ({ no: e.classList.contains('no'), says: (e as HTMLElement).innerText.includes("can't use") })));
  ok(
    'whoever a crest is of no use to can read that in the shop, and nobody else',
    buyers.every((x) => x.no === x.says),
  );
  ok(
    `with ${buyers.length} people, those it can help come first`,
    buyers.length > 12 && buyers.some((x) => x.no) && buyers.every((x, n) => !x.no || buyers.slice(n).every((y) => y.no)),
  );
  await p.close();
}
await b.close();
console.log(bad ? `${bad} wrong` : 'all well');
process.exit(bad ? 1 : 0);
