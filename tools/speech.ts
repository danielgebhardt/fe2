/** Every text of the story in the speech box, on small screens, upright and held sideways (whole, inside its margins, below the Skip button): `npx tsx tools/speech.ts` lists those that don't fit (needs `npm run dev`; SPOILERS). */
import '../e2e/story.ts';
import { HOME, launch } from '../e2e/browser.ts';
import { SCENES } from '../src/story/scenes.ts';
import { BATTLES } from '../src/story/battles.ts';
import { CAST } from '../src/story/cast.ts';
const texts: [where: string, text: string, note: boolean][] = [];
for (const [id, t] of Object.entries(SCENES))
  for (const l of t.split('\n')) {
    const m = /^(?:(>) |[\w|!]+(?:\(\w+\))?: )(.*)$/.exec(l);
    if (m) texts.push([id, m[2]!, !!m[1]]);
  }
for (const d of Object.values(BATTLES)) {
  for (const [k, g] of [...Object.entries(d.houses ?? {}), ...Object.entries(d.villages ?? {})]) for (const t of g.text) texts.push([`${d.id} ${k}`, t, false]);
  for (const [k, q] of Object.entries(d.quotes ?? {})) for (const t of [q.fight, q.dies, q.hurts]) if (t) texts.push([`${d.id} ${k}`, t, false]);
}
for (const h of Object.values(CAST)) for (const t of [h.hurts, h.dies]) if (t) texts.push([h.id, t, false]);
const b = await launch();
let bad = 0;
await Promise.all(
  (['320x484', '360x640', '390x844', '412x892', '484x320', '568x320', '740x360'] as const).map(async (size) => {
    const [width, height] = size.split('x').map(Number) as [number, number],
      p = await b.newPage({ viewport: { width, height } });
    await p.goto(`${HOME}/`);
    await p.waitForFunction('window.__bn?.ready');
    await p.evaluate('document.fonts.ready');
    const over =
      (await p.evaluate(`(async (texts) => { const { spoken } = await import('/src/ui/dom.ts'), app = document.querySelector('#ui') ?? window.__bn.app.ui, box = document.createElement('div'); box.className = 'stage'; app.append(box); const out = [];
    const sp = document.createElement('div'), q = document.createElement('p'); sp.append(q); box.append(sp); sp.className = 'speech in'; q.textContent = 'x'; await document.fonts.load('italic 500 20px Alegreya');
    texts.forEach(([, t, note], i) => { sp.className = note ? 'speech note in' : 'speech in'; const s = spoken(t); s.upto(999); q.replaceChildren(...s.nodes); const c = getComputedStyle(sp), o = sp.getBoundingClientRect(), r = q.getBoundingClientRect(), off = Math.max(r.bottom + parseFloat(c.paddingBottom) - o.bottom, o.top + parseFloat(c.paddingTop) - r.top, o.bottom - innerHeight, r.right - o.right, 75 - o.top); if (off > 0.5) out.push([i, Math.ceil(off)]); }); return out; })(${JSON.stringify(texts)})`)) as [
        number,
        number,
      ][];
    bad += over.length;
    console.log(`${size}: ${over.length} of ${texts.length} don't fit`);
    for (const [i, px] of over) console.log(`  +${px}px ${texts[i]![0]} (${texts[i]![1].length}) ${texts[i]![1]}`);
  }),
);
await b.close();
process.exit(bad ? 1 : 0);
