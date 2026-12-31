/** Whether the tiles somebody can walk to, attack or be attacked on can be seen on every kind of ground: compares the picture with and without each mark (`npx tsx e2e/marks.ts [c1,c2,…]`, needs `npm run dev`). */
import './story.ts';
import { availableParallelism } from 'node:os';
import { HOME, launch } from './browser.ts';
import { BATTLES } from '../src/story/battles.ts';
import { TERRAIN } from '../src/rules/data.ts';
/** the least change of color (in Lab) that is still seen at a glance */
const LEAST = 11;
const ids = process.argv[2]?.split(',') ?? Object.keys(BATTLES);
const b = await launch();
type Seen = Record<string, { n: number; walk: number; hit: number; both: number }>;
const measure = `(() => { const f = __bn.fight, b = f.b, A = __bn.app, S = A.stage, V = f.view, H = b.rows.length, W = b.rows[0].length, k = S.ppt * S.zoom / devicePixelRatio, out = {}, got = new Set();
  const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const c = cv.getContext('2d', { willReadFrequently: true });
  const lab = (r, g, b) => { const q = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, R = q(r), G = q(g), B = q(b), t = (v) => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116, x = t((.4124 * R + .3576 * G + .1805 * B) / .9505), y = t(.2126 * R + .7152 * G + .0722 * B), z = t((.0193 * R + .1192 * G + .9505 * B) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const grab = () => { A.frame(0, true); c.drawImage(A.canvas, 0, 0, cv.width, cv.height); return c.getImageData(0, 0, cv.width, cv.height).data; }, every = Array.from({ length: H * W }, (_, i) => i), all = (t) => new Map(every.map((i) => [i, t]));
  S.fade = 0; for (const p of V.pieces.values()) p.hidden = true;
  for (let cy = 5; cy < H + 6; cy += 10) for (let cx = 4; cx < W + 4; cx += 8) {
    V.look(Math.min(cx, W - 1), Math.min(cy, H - 1), true); V.light(new Map()); const none = grab(); V.light(all('move')); const walk = grab(); V.light(all('hit')); const hit = grab(); V.light(all('move'), new Set(every)); const both = grab();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const id = y * W + x; if (got.has(id)) continue; const [sx, sy] = S.screenAt(x + .5, y + .5, V.field.land.height(x + .5, y + .5)); if (sx < k || sx > innerWidth - k || sy < k || sy > innerHeight - k) continue; got.add(id);
      const far = (p, q) => { let s = 0, n = 0; for (let i = -k * .42; i < k * .42; i += 4) for (let j = -k * .42; j < k * .42; j += 4) { const a = (Math.round(sy + j) * cv.width + Math.round(sx + i)) * 4, u = lab(p[a], p[a + 1], p[a + 2]), v = lab(q[a], q[a + 1], q[a + 2]); s += Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]); n++; } return s / n; }, e = out[b.rows[y][x]] ??= { n: 0, walk: 0, hit: 0, both: 0 };
      e.n++; e.walk += far(none, walk); e.hit += far(none, hit); e.both += far(walk, both); }
  } return out; })()`;
let bad = 0;
const queue = [...ids];
const worker = async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 }),
      p = await c.newPage();
    await p.addInitScript('window.__manual = true; window.__name = (f) => f');
    await p.goto(`${HOME}/?map=${id}&mid`);
    await p.waitForFunction('window.__bn?.ready');
    await p.evaluate(async () => {
      const a = (window as never as { __bn: { app: { frame(d: number, on: boolean): void } } }).__bn.app;
      for (let i = 0; i < 24; i++) {
        a.frame(0.05, false);
        for (let k = 0; k < 12; k++) await null;
      }
    });
    const r = (await p.evaluate(measure)) as Seen;
    await c.close();
    const wrong = Object.entries(r)
      .filter(([l]) => Math.min(TERRAIN[l]?.cost.foot ?? 99, TERRAIN[l]?.cost.horse ?? 99) < 99)
      .map(([l, e]) => [l, e.walk / e.n, e.hit / e.n, e.both / e.n] as const)
      .filter(([, w, h, d]) => w < LEAST || h < LEAST || d < LEAST * 0.7);
    bad += wrong.length;
    console.log(wrong.length ? 'NO' : 'ok', id, wrong.map(([l, ...n]) => `"${l}" ${n.map((v) => v.toFixed(0)).join('/')}`).join(', '));
  }
};
// a page keeps about two cores busy
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, worker));
await b.close();
if (bad) process.exit(1);
