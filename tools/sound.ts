/**
 * Whether music stays easy on the processor and comes back after a phone has taken the sound away: `npx tsx tools/sound.ts [seconds] [song...]` (needs `npm run dev`).
 * The load is the share of its time that the browser spends on sound; it must not climb while a song goes on (it once did, because finished notes were never taken out).
 */
import '../e2e/story.ts';
import { HOME } from '../e2e/browser.ts';
import { chromium } from 'playwright';
const secs = Number(process.argv[2] ?? 16),
  songs = process.argv.length > 3 ? process.argv.slice(3) : ['siege', 'foe'];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] }),
  say = (ok: boolean, t: string) => {
    console.log(ok ? 'ok ' : 'BAD', t);
    if (!ok) process.exitCode = 1;
  };
async function open(song: string) {
  const p = await b.newPage(),
    c = await p.context().newCDPSession(p);
  let id = '';
  p.on('pageerror', (e) => say(false, e.message));
  c.on('WebAudio.contextCreated', (e) => {
    if (e.context.contextType === 'realtime') id = e.context.contextId;
  });
  await c.send('WebAudio.enable');
  await p.addInitScript(
    'window.__name = (f) => f; const A = AudioContext; window.AC = []; window.AudioContext = class extends A { constructor(o) { super(o); window.AC.push(this); } get currentTime() { return this.frozen ?? super.currentTime; } }',
  );
  await p.route('**/blank', (r) => r.fulfill({ contentType: 'text/html', body: '<body>' }));
  await p.goto(`${HOME}/blank`);
  await p.evaluate(`import('/src/audio/engine.ts').then(async (e) => { window.E = e; e.unlock(); e.playMusic('${song}'); })`);
  await p.waitForTimeout(2500);
  return { p, load: async () => (await c.send('WebAudio.getRealtimeData', { contextId: id as never })).realtimeData.renderCapacity * 100 };
}
await Promise.all([
  (async () => {
    for (const s of songs) {
      const { p, load } = await open(s),
        l: number[] = [];
      for (let i = 0; i < secs; i++) {
        await p.waitForTimeout(1000);
        l.push(await load());
      }
      const av = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length,
        h = l.length >> 1,
        [x, y] = [av(l.slice(0, h)), av(l.slice(h))];
      say(y < x * 1.6 + 2, `${s}: load ${x.toFixed(1)}% at first, ${y.toFixed(1)}% later, ${Math.max(...l).toFixed(1)}% at worst`);
      await p.close();
    }
  })(),
  (async () => {
    const { p } = await open('siege'),
      v = (q: string) => p.evaluate(q);
    await v('AC[0].suspend()');
    await p.waitForTimeout(2500);
    say((await v('AC[0].state')) === 'running', 'comes back by itself after it was paused from outside');
    await v('AC[0].frozen = AC[0].currentTime');
    await p.waitForTimeout(6500);
    say(
      (await v('AC.length')) === 2 && (await v('AC[0].state')) === 'closed' && (await v('AC[1].state')) === 'running',
      'begins again when its clock stands still',
    );
    await p.close();
  })(),
]);
await b.close();
