/** A look at a battlefield before anybody is chosen: the ground, the goal and the foes who already stand there. Nothing can be done here. */
import type { App, Scene } from './app.ts';
import { below, MapView } from './mapview.ts';
import { enter, type Game } from './save.ts';
import { inside, unitAt } from '../rules/battle.ts';
import { lights, unseen } from '../rules/dark.ts';
import type { Battle } from '../rules/types.ts';
import type { Def } from '../story/battles.ts';
import { groundCard, unitCard, unitPage } from '../ui/cards.ts';
import { button, el, hide, quotes, show } from '../ui/dom.ts';
import { sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';

class Lookout implements Scene {
  view: MapView;
  private dock = el('div', 'dock');
  constructor(
    private app: App,
    private b: Battle,
    d: Def,
    private box: HTMLElement,
    end: () => void,
  ) {
    this.view = new MapView(app.stage, d, b.rows, undefined, undefined, 1);
    if (d.dark) {
      const seen = lights(b),
        lost = unseen(b, seen);
      this.b = b = { ...b, units: b.units.filter((u) => !lost.has(u.id)) };
      this.view.veil(seen, lost);
    }
    this.view.sync(b.units);
    box.append(el('div', 'bar', el('div', 'goal', el('b', {}, quotes(d.goalText)))), this.dock);
    this.dock.append(
      el('div', 'card tip', el('span', {}, 'Drag the map to look around. Tap somebody or a tile to see more.')),
      el('div', 'keys', button([sign('back'), 'Back'], end, { class: 'main', sound: 'back', id: 'lookend' })),
    );
    this.resize();
    const boss = b.units.find((u) => u.boss),
      us = b.units.find((u) => u.side === 'player'),
      at = boss ?? us ?? { x: b.rows[0]!.length / 2, y: b.rows.length / 2 };
    this.view.look(at.x, at.y, true);
  }
  get busy() {
    return this.view.busy;
  }
  step(dt: number) {
    this.view.step(dt);
  }
  resize() {
    const wide = innerWidth > innerHeight * 1.05;
    this.view.pad = { top: below(this.box), bottom: wide ? 12 : 150 };
    this.view.padRight = wide ? 300 : 0;
    this.view.settle();
  }
  drag(dx: number, dy: number) {
    this.view.drag(dx, dy);
  }
  pinch(_n: number, x: number, y: number) {
    const [tx, ty] = this.app.stage.tileAt(x, y);
    this.view.look(tx - 0.5, ty - 0.5, true);
  }
  tap(sx: number, sy: number) {
    const [x, y] = this.view.tile(sx, sy).map(Math.floor) as [number, number];
    if (!inside(this.b, x, y)) return;
    sfx('tap');
    const u = unitAt(this.b, x, y);
    this.view.point(x, y);
    const c = u ? unitCard(u) : groundCard(this.b, x, y);
    if (u) c.addEventListener('click', () => this.hold(sx, sy, u.id));
    this.dock.firstElementChild!.replaceWith(c);
  }
  hold(sx: number, sy: number, id?: string) {
    const [x, y] = this.view.tile(sx, sy).map(Math.floor) as [number, number],
      u = id ? this.b.units.find((q) => q.id === id) : inside(this.b, x, y) && unitAt(this.b, x, y);
    if (!u) return;
    sfx('open');
    const v = show(this.box, el('div', 'veil')),
      end = () => hide(v),
      e = unitPage(this.b, u);
    e.firstElementChild!.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' }));
    v.append(e);
    v.addEventListener('click', (q) => {
      if (q.target === v) end();
    });
  }
}
export function fieldView(app: App, g: Game, d: Def, picked: string[] | null, back: () => void) {
  const before = app.scene,
    s = app.stage;
  let here: Lookout | null = null,
    was: ReturnType<typeof s.leave> | null = null;
  const box = el('div', 'lookout');
  void (async () => {
    await app.fade(1, 0.2);
    was = s.leave();
    app.ui.append(box);
    here = new Lookout(app, enter(g, d.id, picked, 1), d, box, () => void end());
    app.scene = here;
    await app.fade(0, 0.3);
  })();
  let over = false;
  const end = async () => {
    if (over) return;
    over = true;
    await app.fade(1, 0.2);
    here!.view.dispose();
    (s.constructor as typeof import('../gfx/stage.ts').Stage).discard(s.leave());
    s.enter(was!);
    app.scene = before;
    before?.resize?.();
    box.remove();
    back();
    await app.fade(0, 0.25);
  };
}
