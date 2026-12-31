/** What the game costs while nobody needs anything from it: pictures a second, music that is turned off, and the world map, which is worked out beforehand. `npx tsx e2e/battery.ts` (needs `npm run dev`) */
import { first } from './story.ts';
import { readFileSync } from 'node:fs';
import { HOME, launch } from './browser.ts';
import { start } from '../src/rules/setup.ts';
import { trial } from '../src/game/trial.ts';
import { KEY } from '../src/name.ts';
import { WHOLE } from '../src/story/route.ts'; // (as late as the first autumn, so that the country of this very game has to be the one worked out)
const b = await launch('--autoplay-policy=no-user-gesture-required');
const p = await b.newPage({ viewport: { width: 412, height: 892 } }),
  wrong: string[] = [];
p.on('pageerror', (e) => wrong.push(e.message));
const js = <T = unknown>(s: string) => p.evaluate(s) as Promise<T>,
  must = (ok: unknown, t: string) => {
    if (!ok) throw new Error(`NOT: ${t}`);
    console.log(`ok  ${t}`);
  };
await p.addInitScript(
  `const A = AudioContext; window.AC = []; window.AudioContext = class extends A { constructor(o) { super(o); window.AC.push(this); } }; localStorage.setItem('${KEY}.taught.v1', '["wear","friends"]')`,
);
await p.goto(`${HOME}/src/name.ts`);
await p.evaluate(
  ([k, t]) => localStorage.setItem(k!, t!),
  [`${KEY}.save1.v1`, JSON.stringify({ ...trial(first ? WHOLE.slice(0, WHOLE.indexOf('c17')) : WHOLE), slot: 1, saved: Date.now(), news: undefined })],
);
await p.goto(`${HOME}/`);
await p.waitForFunction('window.__bn?.ready');
// this machine has no graphics card: only the pictures are counted, not drawn
await js('(window.N = 0, __bn.app.stage.render = () => { N++; })');
const rate = async (s = 2) => {
  await p.waitForTimeout(900);
  const a = await js<number>('N'),
    t = Date.now();
  await p.waitForTimeout(s * 1000);
  return ((await js<number>('N')) - a) / ((Date.now() - t) / 1000);
};
const set = async (row: string, name: string) => {
  await p.locator('.set', { hasText: row }).locator('button', { hasText: name }).click();
};
await p.waitForFunction('!__bn.app.spare', undefined, { timeout: 20000 });
must(
  await js(`Promise.all([import('/src/game/atlas.ts'), import('/src/game/save.ts')]).then(([A, S]) => {
    A.expectCountry(__bn.app, S.newest().done);
    return __bn.app.spare() === true;
  })`),
  "the country of the newest game, in that game's season, is worked out while the first page is open",
);
await p.locator('#continue').click();
await p.waitForFunction('__bn.game.atlas');
await p.waitForTimeout(2500);
await js(`document.querySelectorAll('#goon, #got').forEach((e) => e.click())`);
const opens = await js<number>(
  `(() => { const G = __bn.game, A = G.atlas; const t = performance.now(); const q = new A.constructor(__bn.app, G.g); const ms = performance.now() - t; q.close(); return ms; })()`,
);
must(opens < 150, `so the map opens at once (${opens.toFixed(0)} ms)`);
await p.waitForFunction('!__bn.app.spare', undefined, { timeout: 20000 });
const faces = await js<boolean[]>(`import('/src/art/faces.ts').then((m) => __bn.game.g.co.units.map((u) => m.painted(u.face ?? u.id)))`);
must(faces.length > 3 && faces.every(Boolean), `and all ${faces.length} faces of the company are painted before anybody opens their page`);
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await js('(window.N = 0, __bn.app.stage.render = () => { N++; })');
await p.locator('#continue').click();
await p.waitForFunction('__bn.game.atlas');
await p.waitForTimeout(3000);
let r = await rate();
must(r > 15 && r < 24, `the map breathes at ${r.toFixed(0)} pictures a second`);
await p.locator('#menu').click();
r = await rate();
must(r < 8, `behind a page ${r.toFixed(0)}`);
must((await js('AC[0].state')) === 'running', 'there is music');
await set('Music', 'Off');
await set('Sounds', 'Off');
await p.waitForTimeout(700);
must((await js('AC[0].state')) === 'suspended', 'with music and sounds off the sound rests altogether');
await p.waitForTimeout(2300);
must((await js('AC[0].state')) === 'suspended', 'and nothing wakes it');
await set('Music', 'Normal');
await p.waitForTimeout(900);
must((await js('AC[0].state')) === 'running', 'turned up, it is back');
await set('Battery saver', 'On');
await p.locator('.page .x').click();
r = await rate();
must(r < 12, `with the battery saver ${r.toFixed(0)}`);
await js('(__bn.app.scene.walking = true)');
r = await rate();
must(r > 24 && r < 33, `and ${r.toFixed(0)} while something moves`);
await p
  .locator('#menu')
  .click()
  .catch(() => {});
await js('(__bn.app.scene.walking = false)');
await p.waitForTimeout(300);
if (!(await p.locator('.settings').count())) await p.locator('#menu').click();
await set('Battery saver', 'Off');
await p.locator('.page .x').click();
await js('(__bn.app.scene.walking = true)');
r = await rate();
must(r > 50 && r < 63, `without it ${r.toFixed(0)}`);
await js('(__bn.app.scene.walking = false, __bn.app.touched = -1e9)');
r = await rate();
must(r < 12, `and ${r.toFixed(0)} once the phone has been left alone`);
// (this game's evenings are looked at in `e2e/pages.ts`)
if (first) {
  // a talk among friends is told in the season the story has come to, whatever its scene says
  const pair = await js<string>(
    `import('/src/story/cast.ts').then(async ({ BONDS }) => { const { SCENES } = await import('/src/story/scenes.ts'), { season } = await import('/src/story/route.ts'), g = __bn.game.g, here = new Set(g.co.units.map((u) => u.id)); const k = Object.keys(BONDS).find((q) => q.split('+').every((id) => here.has(id)) && /bg \\S+ green/.test(SCENES[q + ':1'])); g.co.ranks = {}; g.co.bonds = { [k]: 999 }; window.NOW = season(g.done); return k; })`,
  );
  await js('(__bn.app.scene.walking = false)');
  await js(`import('/src/ui/camp.ts').then((C) => C.friendsPage(__bn.app, __bn.game.g, () => {}))`);
  await p.locator('.pair.ready').click();
  await p.waitForFunction('document.querySelector(".stage .cast *") && __bn.app.scene.field');
  await p.waitForTimeout(1500);
  const [ground, now] = await js<[string, string]>('[__bn.app.scene.field.map.ground, NOW]');
  must(now === 'autumn' && ground === now, `the talk of ${pair} is told in the season of the story (${ground})`);
}
// another game than the newest one, which goes on in a battle: its country is worked out during that battle
const begun = () => {
    const g = trial(['b0'], 'b1');
    return { ...g, next: undefined, battle: start('b1', g.co, null, 5) };
  },
  old = first ? (JSON.parse(readFileSync('tests/first/kept/after-c2-in-c3.json', 'utf8')) as object) : begun();
await p.evaluate(([k, t]) => localStorage.setItem(k!, t!), [`${KEY}.save2.v1`, JSON.stringify({ ...old, slot: 2, saved: 1000 })]);
await p.reload();
await p.waitForFunction('window.__bn?.ready');
await js('(__bn.app.stage.render = () => {})'); // (without a graphics card there would be no time left between two pictures)
await p.waitForFunction('!__bn.app.spare', undefined, { timeout: 60000 });
await p.locator('#load').click();
await p.locator('#slot2').click();
await p.waitForFunction('__bn.game.fight');
// a rule is told when a battle goes on: nothing moves behind it, so hardly anything is drawn
await p.locator('.veil .lesson').waitFor();
await js('(window.N = 0, __bn.app.stage.render = () => { N++; })');
r = await rate();
must(r < 12, `behind a rule that is told in a battle ${r.toFixed(0)}`);
await p.waitForFunction('!__bn.app.spare', undefined, { timeout: 60000 });
must(
  await js(`import('/src/game/atlas.ts').then((A) => { A.expectCountry(__bn.app, __bn.game.g.done); return __bn.app.spare() === true; })`),
  'the country of an older game is worked out while its battle goes on',
);
must(!wrong.length, `no errors ${wrong.join(' ')}`);
await b.close();
