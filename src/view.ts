import { Stage } from './gfx/stage.ts';
import { Field } from './world/field.ts';
import { BATTLES } from './story/battles.ts';
import { FIRST } from './story/route.ts';
import { MOODS } from './game/moods.ts';
if (import.meta.env.DEV && import.meta.env.VITE_FIRST) await import('../tests/first/install.ts');
const q = new URLSearchParams(location.search);
const s = new Stage(document.querySelector('canvas')!);
const fit = () => {
  const d = devicePixelRatio;
  s.zoom = Math.max(1, Math.round(d));
  s.resize(Math.round(innerWidth * d), Math.round(innerHeight * d));
};
fit();
const d = BATTLES[q.get('map') || FIRST.battle]!,
  f = new Field(s, { rows: d.rows, levels: d.levels, ground: d.ground, seed: d.seed });
s.mood = MOODS[d.mood]!;
s.cx = d.rows[0]!.length / 2;
s.cy = Number(q.get('y') ?? d.rows.length / 2);
(window as any).__s = s;
let t0 = performance.now();
const loop = (t: number) => {
  s.time += Math.min(0.1, (t - t0) / 1000);
  f.step(s.time);
  s.render();
  t0 = t;
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
