/**
 * All browser checks one after the other, or those that are named: `npm run e2e [turns supplies …]`. Starts the dev server itself if none is running.
 * A few at a time would be quicker, but the drawing is done by the processor here, and a check that has to wait too long fails for nothing.
 */
import './story.ts';
import { HOME, PORT } from './browser.ts';
import { spawn } from 'node:child_process';
import { WHOLE } from '../tests/first/story/route.ts';
import { WHOLE as OWN_WHOLE } from '../src/story/route.ts';
/** everything that comes before this battle */
const upTo = (id: string) => WHOLE.slice(0, WHOLE.indexOf(id)).join(',');
/** the first game's battles, for the rules and pages that came along (`npm run e2e:first`) */
const FIRST: Record<string, string[]> = {
  trials: ['e2e/trials.ts', 'x5,x4,x2,x3', '--size=412x892', '--close'],
  'trials-small': ['e2e/trials.ts', 'x5,x4,x2,x3', '--size=360x640', '--seed=13'],
  'trials-wide': ['e2e/trials.ts', 'x5,x4,x2,x3', '--size=740x360', '--seed=6'],
  rope: ['e2e/rope.ts'],
  knacks: ['e2e/knacks.ts'],
  turns: ['e2e/turns.ts', '412x892'],
  'turns-small': ['e2e/turns.ts', '360x640'],
  'turns-wide': ['e2e/turns.ts', '740x360'],
  round: ['e2e/round.ts'],
  books: ['e2e/books.ts'],
  saving: ['e2e/saving.ts', '360x640'],
  'saving-wide': ['e2e/saving.ts', '740x360'],
  pace: ['e2e/pace.ts', '360x640'],
  between: ['e2e/between.ts', '412x892'],
  'between-small': ['e2e/between.ts', '360x640'],
  bags: ['e2e/bags.ts'],
  supplies: ['e2e/supplies.ts', '--size=360x640'],
  told: ['e2e/told.ts', '360x640'],
  marks: ['e2e/marks.ts'],
  battery: ['e2e/battery.ts'],
  top: ['e2e/top.ts'],
  speech: ['tools/speech.ts'],
  through: ['tools/through.ts', '/', '--to=c2', '--scenes'],
  column: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6&next=c11', '--to=c11'],
  tomb: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5&next=c10', '--to=c10'],
  apart: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6,c11,s7&next=c12', '--to=c13', '--scenes'],
  pages: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6,c11,s7,c12,c13&next=s8', '--to=s8'],
  moot: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6,c11,s7,c12,c13,s8&next=c14', '--to=c17', '--ahead=3', '--scenes'],
  supper: [
    'tools/through.ts',
    '/?done=p0,c1,c2,c3,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6,c11,s7,c12,c13,s8,c14,c15,c16,s11,c17,s9,s10&next=c18',
    '--to=c20',
    '--ahead=8',
    '--scenes',
  ],
  tower: ['tools/through.ts', '/?done=p0,c1,c2,c3,s2,c4,c5,c6,c7,s4,c8,c9,s5,c10,s6,c11,s7,c12,c13,s8,c14,c15,t1,t2,t3,t4,t5&next=t6', '--to=t6', '--scenes'],
  river: ['tools/through.ts', `/?done=${upTo('c21')}&next=c21`, '--to=c23', '--ahead=14', '--scenes'],
  finale: ['tools/through.ts', `/?done=${upTo('c24')}&next=c24`, '--to=c26', '--ahead=20', '--careful', '--scenes'],
  top12: ['tools/through.ts', `/?done=${upTo('c23')},t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11&next=t12`, '--to=t12', '--ahead=14', '--scenes'],
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`closing${n}`, ['e2e/closing.ts', `--part=${n}/9`, '--each=1']])),
  late: ['tools/through.ts', '/?done=p0,c1,c2,c3,c4,c5,c6&next=c7', '--to=c8', '--ahead=6'],
};
/** this game's own */
const OWN: Record<string, string[]> = {
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [`closing${n}`, ['e2e/closing.ts', `--part=${n}/4`, '--each=1']])),
  through: ['tools/through.ts', '/', `--to=${OWN_WHOLE.at(-1)}`, '--careful', '--scenes'],
  ...Object.fromEntries(['412x892', '360x640', '320x568', '740x360', '568x320'].map((s) => [`pages-${s}`, ['e2e/pages.ts', s]])),
  told: ['e2e/told.ts', '360x640'],
  marks: ['e2e/marks.ts'],
  top: ['e2e/top.ts'],
  hands: ['e2e/hands.ts'],
  saving: ['e2e/saving.ts', '360x640'],
  'saving-wide': ['e2e/saving.ts', '740x360'],
  speech: ['tools/speech.ts'],
  battery: ['e2e/battery.ts'],
};
const CHECKS = process.env.VITE_FIRST ? FIRST : OWN;
const names = process.argv.slice(2),
  unknown = names.filter((n) => !CHECKS[n]);
if (unknown.length) {
  console.log(`no check called ${unknown.join(', ')}; there are ${Object.keys(CHECKS).join(', ')}`);
  process.exit(1);
}
const up = () =>
    fetch(`${HOME}/`).then(
      (r) => r.ok,
      () => false,
    ),
  nap = (ms: number) => new Promise((r) => setTimeout(r, ms));
const server = (await up()) ? null : spawn('npx', ['vite', '--port', PORT, '--strictPort'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 60 && !(await up()); i++) await nap(500);
const run = (args: string[]) =>
  new Promise<number>((done) => {
    spawn('npx', ['tsx', ...args], { stdio: 'inherit' }).on('exit', (code) => done(code ?? 1));
  });
const failed: string[] = [];
for (const n of names.length ? names : Object.keys(CHECKS)) {
  const t = Date.now();
  console.log(`\n== ${n}`);
  if (await run(CHECKS[n]!)) failed.push(n);
  console.log(`== ${n} ${failed.includes(n) ? 'FAILED' : 'passed'} in ${((Date.now() - t) / 1000).toFixed(0)} s`);
}
if (server?.pid) process.kill(-server.pid);
console.log(failed.length ? `\nfailed: ${failed.join(', ')}` : '\nall well');
process.exit(failed.length ? 1 : 0);
