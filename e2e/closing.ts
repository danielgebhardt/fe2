/**
 * Closes the game after everything that is ever kept, and opens it again: `npx tsx e2e/closing.ts c2:full:3 [c5:half …]` (battle, company from `tests/parties.ts`, `kept` = a game of an older version from `tests/first/kept/`, `real` = a company from a whole game on paper from `tests/first/real/`, dice; needs `npm run dev`).
 *
 * A player who tries out everything (`tests/whim.ts`) plays a battle, what follows it and the way to the next one. What they tap depends only on what is kept.
 * Whoever closes the game goes on from the last thing that was kept; so for each of these the page is opened again and played on until one more thing is kept,
 * and that must be the same as if nobody had closed anything. From one to the next this covers every moment between the first tap and the last.
 * Along the way: what a screen tells about is kept before it is shown, the battle on the field is the kept one whenever the player may choose, nothing that was
 * reached is lost, and at the end the battle has to be won and written down as won.
 * `--part=1/7` plays a part of `CASES`. `--all` opens every kept game, otherwise only as many of each kind as `--each` says (2). `--pages=3` side by side. `--scenes` with fights from the side, `--lessons` with the explanations.
 */
import './story.ts';
import { readdirSync, readFileSync } from 'node:fs';
import type { Page } from 'playwright';
import { HOME, launch } from './browser.ts';
import { differs, plain } from './same.ts';
import type { Game } from '../src/game/save.ts';
import { stores } from '../src/rules/battle.ts';
import type { Unit } from '../src/rules/types.ts';
import { KEY } from '../src/name.ts';
import { CASES as FIRST_CASES } from '../tests/first/cases.ts';
import { CASES as OWN } from '../tests/cases.ts';
import { hardy, party } from '../tests/parties.ts';
const CASES = process.env.VITE_FIRST ? FIRST_CASES : OWN;
import type { Kept, Run } from '../tests/whim.ts';

const arg = (k: string) => {
    const a = process.argv.find((q) => q.startsWith(`--${k}`));
    return a ? (a.split('=')[1] ?? '1') : '';
  },
  [part, of] = arg('part').split('/').map(Number) as [number, number],
  cases = of ? CASES.filter((_, i) => i % of === part - 1) : process.argv.slice(2).filter((a) => !a.startsWith('--')),
  each = arg('all') ? Infinity : Number(arg('each') || 2),
  width = Number(arg('pages') || 3),
  SAVE = `${KEY}.save1.v1`;
if (!cases.length) throw new Error('nothing to play: name a battle, or --part=1/7');
const b = await launch();
/** a window of its own, with a clock that is stepped and luck that is always the same */
async function open(seed: number): Promise<{ p: Page; errors: string[] }> {
  const c = await b.newContext({ viewport: { width: 412, height: 892 }, hasTouch: true, isMobile: true }),
    p = await c.newPage(),
    errors: string[] = [];
  p.on('pageerror', (e) => errors.push((e.stack ?? String(e)).slice(0, 500)));
  await p.addInitScript(
    ([k, s, scenes, lessons]) => {
      const w = window as never as { __manual: boolean; __name: unknown };
      w.__manual = true;
      w.__name = (f: unknown) => f;
      Math.random = () => (Number(s) * 0.137) % 1;
      if (!localStorage.getItem(`${k}.settings.v1`))
        localStorage.setItem(`${k}.settings.v1`, JSON.stringify({ scenes: !!scenes, lessons: !!lessons, speed: 2 }));
    },
    [KEY, String(seed), arg('scenes'), arg('lessons')] as const,
  );
  await p.goto(`${HOME}/`);
  await p.waitForFunction('window.__bn?.ready');
  return { p, errors };
}
/** opens this kept game as somebody does who comes back to it, and plays on */
async function goOn(p: Page, { text, set, tries, rounds }: Kept, until: string): Promise<Run> {
  await p.evaluate(
    ([k, key, t, n, m, set]) => {
      // the page that is left keeps its own game once more, and that must not be written over this one
      (window as never as { __bn: { game: { g: unknown } } }).__bn.game.g = null;
      for (const q of Object.keys(localStorage)) if (!q.includes('.settings.')) localStorage.removeItem(q);
      localStorage.setItem(k!, t!);
      // what the player has set stands beside the game, as it was at that moment (in which order the company is listed)
      if (set) localStorage.setItem(`${key}.settings.v1`, set);
      else localStorage.removeItem(`${key}.settings.v1`);
      localStorage.setItem(`${key}.stamp.1.v1`, String((JSON.parse(t!) as { saved: number }).saved));
      localStorage.setItem('whim.tries', n!);
      localStorage.setItem('whim.rounds', m!);
    },
    [SAVE, KEY, text, String(tries), String(rounds), set ?? ''],
  );
  await p.reload();
  await p.waitForFunction('window.__bn?.ready');
  return (await p.evaluate(
    async ([until, seconds]) => {
      const { play } = (await import('/tests/whim.ts' as string)) as { play: (o: unknown) => Promise<Run> },
        n = window as never as { __bn: { app: { frame: (dt: number, d: boolean) => void } } };
      for (let i = 0; i < 10; i++) n.__bn.app.frame(0.1, false);
      const go = document.querySelector<HTMLElement>('#continue');
      if (!go) return { kept: [], moments: [], wrong: ['there is no Continue on the first page'], end: 'no game', log: [] };
      go.click();
      return play({ until, seconds });
    },
    // (real seconds, so this is only there for a player who hangs: one who can't win gives up after 40 tries. The longest case takes up to 150 on a slow computer.)
    [until, 360] as const,
  )) as Run;
}
let bad = 0;
const say = (t: string) => {
  bad++;
  console.log(`  WRONG  ${t}`);
};
/** a game in the middle of this battle as a version kept it that was live once */
function older(id: string): string {
  const at = new URL('../tests/first/kept/', import.meta.url),
    f = readdirSync(at).find((n) => n.endsWith(`-in-${id}.json`));
  if (!f) throw new Error(`no game kept in ${id}`);
  const g = { ...(JSON.parse(readFileSync(new URL(f, at), 'utf8')) as Game), slot: 1 };
  // the battle goes on as it was kept. Should it be lost, the one that is begun anew must not hang on the luck of a player who taps about: whoever comes to it from home is strong enough.
  hardy(g);
  return JSON.stringify(g);
}
/** a company that has really come this far, played on paper with every side battle (`tests/first/real/`): the only kind for which foes grow (`rules/pace.ts`) */
const real = (id: string): string => readFileSync(new URL(`../tests/first/real/${id}.json`, import.meta.url), 'utf8');
/** the lead as this kept game has her, in a battle or at home */
function leadOf(text: string): Unit {
  const g = JSON.parse(text) as Game;
  return [...(g.battle?.units ?? []), ...g.co.units].find((u) => u.lead)!;
}
const skill = (u: Unit) => Object.values(u.wexp).reduce((n, x) => n + x, 0);
const moments = new Set<string>();
for (const c of cases) {
  const [id, kind = 'plain', s = '1'] = c.split(':') as [string, string?, string?],
    t0 = Date.now(),
    first: Kept = {
      text: kind === 'kept' ? older(id) : kind === 'real' ? real(id) : JSON.stringify(party(id, kind)),
      tries: 0,
      rounds: 0,
      when: 'the beginning',
      wrong: [],
      way: [],
    },
    one = await open(Number(s)),
    whole = await goOn(one.p, first, id);
  for (const m of whole.moments) moments.add(m);
  for (const w of whole.wrong) say(`${c}: ${w}`);
  for (const k of whole.kept) for (const w of k.wrong) say(`${c}: ${w} (${k.when})`);
  for (const e of one.errors) say(`${c}: ${e}`);
  if (whole.end !== 'won') say(`${c}: ${id} was not won: ${whole.end}\n         ${whole.log.join(' | ')}`);
  // whoever learns from a blow of their own gets better with the weapon too, so a lead who did has put something aside (a floor may leave her without a weapon)
  const before = leadOf(first.text),
    // (once she has been promoted it is paid out)
    learned = whole.kept.map((k) => ({ when: k.when, u: leadOf(k.text) })).filter(({ u }) => stores(u) && skill(u) > skill(before));
  if (stores(before)) for (const { when, u } of learned) if (!u.stored) say(`${c}: the lead has learned something and put nothing aside (${when})`);
  // (luck that never brings it up would say nothing about it: this company is there for it)
  if (kind === 'high' && stores(before) && !learned.length) say(`${c}: the lead never struck anybody`);
  await one.p.context().close();
  // the page is opened again on each of them, and the next thing that is kept must be the same
  const all: Kept[] = [first, ...whole.kept],
    kinds = new Map<string, number>(),
    list = all.slice(0, -1).flatMap((k, i) => {
      const n = kinds.get(k.when) ?? 0;
      kinds.set(k.when, n + 1);
      return n < each || i === all.length - 2 ? [i] : [];
    }),
    count = list.length;
  await Promise.all(
    Array.from({ length: Math.min(width, count) }, async () => {
      const { p, errors } = await open(Number(s));
      for (let i = list.shift(); i !== undefined; i = list.shift()) {
        const from = all[i]!,
          to = all[i + 1]!,
          r = await goOn(p, from, 'kept'),
          got = r.kept[0],
          at = `${c}: closed at ${i} of ${all.length} (${from.when})`;
        for (const w of [...r.wrong, ...(got?.wrong ?? []), ...errors.splice(0)]) say(`${at}: ${w}`);
        if (!got) say(`${at}: ${r.end}\n         ${r.log.join(' | ')}`);
        else if (plain(got.text) !== plain(to.text))
          say(
            `${at}: it goes on differently: ${differs(JSON.parse(plain(to.text)), JSON.parse(plain(got.text)))}\n         left open: ${to.way.join(' | ')}\n         closed:    ${got.way.join(' | ')}`,
          );
      }
      await p.context().close();
    }),
  );
  console.log(
    `${c}: ${whole.end}, kept ${all.length - 1} times, lost ${all.at(-1)!.tries} times, opened again ${count} times, ${((Date.now() - t0) / 1000).toFixed(0)} s`,
  );
}
if (arg('moments')) console.log([...moments].sort().join('\n'));
await b.close();
console.log(bad ? `${bad} wrong` : 'all well');
process.exit(bad ? 1 : 0);
