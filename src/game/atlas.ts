/** The country between battles: a small landscape the company walks through, with a flag at every place that is open. */
import { leadName } from '../story/lead.ts';
import { needy } from '../rules/ready.ts';
import type { App, Scene } from './app.ts';
import { MapView, picture } from './mapview.ts';
import { finish } from '../world/land.ts';
import { Groundwork, type MapPicture } from '../world/field.ts';
import { BEGINS, LAND, landNow, latest, nextOf, ones, place, shopOf, type Place } from '../story/route.ts';
import { BATTLES, type Def } from '../story/battles.ts';
import type { Game } from './save.ts';
import { button, edge, el, fades } from '../ui/dom.ts';
import { face as portraitOf, picture as portrait } from '../art/faces.ts';
import { sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { play } from '../audio/music.ts';
import { shopPage } from '../ui/supplies.ts';
import { BOOK } from '../rules/book.ts';
import { shopAt, talksOpen, toFight } from './between.ts';
import { campMenu, companyPage, friendsPage, prepare, towerPage } from '../ui/camp.ts';
import { quotes } from '../ui/dom.ts';
import { keep, lately, ways } from './save.ts';
import { teach, untold } from '../ui/teach.ts';

const COUNTRY: Def = {
  id: 'world',
  no: '',
  name: '',
  place: '',
  rows: LAND,
  marks: [],
  foes: {},
  goal: { kind: 'rout' },
  goalText: '',
  start: {},
  mood: 'day',
  song: 'road',
};
const country = (done: string[]): Def => ({ ...COUNTRY, ...landNow(done) });
const FLAG = [
  '.oooooo.',
  'oaaaabbo',
  'oaaaaabo',
  'oaaaabo.',
  'oaaaaabo',
  'oaaaabbo',
  'oooooo..',
  'op......',
  'op......',
  'op......',
  'op......',
  'op......',
  'op......',
  'oo......',
];
const BAG = ['..oo...', '.obbo..', '..oo...', '.oaao..', 'oaaaao.', 'oabbao.', 'oaaaao.', '.oooo..'];
type Pick = { go: string; picked: string[] | null } | 'title' | 'other';
/** The land takes long to work out, so that is done once, bit by bit while nobody is waiting (`expectCountry`), and kept as long as the game is open. */
let kept: { ground: Groundwork; work: Generator<void, Groundwork> | null } | null = null;
const fits = (m: MapPicture) => {
  const [a, b] = m.margin!,
    [x, y] = kept?.ground.map.margin ?? [0, 0];
  return !!kept && kept.ground.map.ground === m.ground && a <= x && b <= y;
};
const begin = (map: MapPicture) => {
  const ground = new Groundwork({ ...map });
  kept = { ground, work: ground.work() };
};
function ready(map: MapPicture): Groundwork {
  if (!fits(map)) begin(map);
  const { ground, work } = kept!;
  if (work) finish(work);
  kept!.work = null;
  // a phone with little memory is likelier to close a game that keeps a lot
  if (((navigator as { deviceMemory?: number }).deviceMemory ?? 8) < 3) kept = null;
  map.margin = ground.map.margin;
  return ground;
}
export function expectCountry(app: App, done: string[]) {
  const map = picture(app.stage, country(done), country(done).rows, 22);
  if (!fits(map)) begin(map);
  app.spare = () => {
    const k = kept;
    if (!k?.work) return true;
    if (!k.work.next().done) return false;
    k.work = null;
    return true;
  };
}
/** The company's faces are painted one after the other while the map only breathes, with a pause after each, so that the page with all of them opens at once. */
function expectFaces(app: App, ids: string[]) {
  let next = 0;
  app.spare = () => {
    if (performance.now() < next) return 'rest';
    const id = ids.shift();
    if (!id) return true;
    portrait(id);
    next = performance.now() + 90;
    return 'rest';
  };
}
export class Atlas implements Scene {
  view: MapView;
  private at: Place;
  private sel: Place;
  private walking = false;
  private dock = el('div', 'dock');
  private bar = el('div', 'bar');
  private done!: (p: Pick) => void;
  busyNow = false;
  constructor(
    private app: App,
    private g: Game,
  ) {
    app.haste = 1;
    this.view = new MapView(app.stage, country(g.done), landNow(g.done).rows, 22, undefined, 0, ready);
    this.at = this.sel = latest(place(g.at), g.done, [...g.lost, ...g.away.map((u) => u.id)]);
    const L = g.co.units.find((u) => u.lead)!;
    this.view.sync([{ ...L, x: this.at.at[0], y: this.at.at[1], done: false }]);
    const p = this.view.pieces.get(L.id)!;
    p.keen = false;
    app.scene = this;
    app.ui.replaceChildren(this.bar, this.dock);
    this.resize();
    this.view.look(...this.at.at, true);
    play('road');
    expectFaces(
      app,
      g.co.units.map((u) => u.face ?? u.id),
    );
  }
  /** something has to be read first */ private telling = false;
  get busy() {
    return this.view.busy || this.walking;
  }
  resize() {
    const wide = innerWidth > innerHeight * 1.05;
    this.view.pad = wide ? { top: 40, bottom: 12 } : { top: 50, bottom: 210 };
    this.view.padRight = wide ? 330 : 0;
    this.view.settle();
  }
  step(dt: number) {
    this.view.haste = 1;
    this.view.step(dt);
    const p = [...this.view.pieces.values()][0];
    if (this.walking && p) this.view.look(p.x, p.y);
  }
  drag(dx: number, dy: number) {
    if (!this.walking) this.view.drag(dx, dy);
  }
  /** whoever leads the company that isn't being played */
  private others() {
    return this.g.other?.units.find((u) => u.lead);
  }
  private flags() {
    return ways(this.g);
  }
  tap(sx: number, sy: number) {
    if (this.walking || this.telling) return;
    const [x, y] = this.view.tile(sx, sy);
    let best: Place | null = null,
      d = 2.4;
    for (const p of this.flags()) {
      const q = Math.min(Math.hypot(p.at[0] - x, p.at[1] - y), Math.hypot(p.at[0] - x, p.at[1] - 1 - y));
      if (q < d) {
        d = q;
        best = p;
      }
    }
    if (best) {
      sfx('pick');
      this.sel = best;
      this.view.look(...best.at);
      this.paint();
    }
  }
  over(c: CanvasRenderingContext2D, k: number) {
    const names: { p: Place; x: number; y: number; first: number }[] = [];
    const s = this.app.stage,
      z = s.zoom,
      next = nextOf(this.g.done),
      t = s.time;
    for (const p of this.flags()) {
      const [px, py] = p.at,
        [x, y] = s.screenAt(px + 0.5, py + 0.55, this.view.field.land.height(px + 0.5, py + 0.55)),
        won = p.floors ? p.floors.every((q) => this.g.done.includes(q)) : !p.battle || this.g.done.includes(p.battle),
        fresh = p === next,
        hop = fresh ? Math.round(Math.abs(Math.sin(t * 3)) * 3) : 0;
      const X = Math.round((x * k) / z) * z + 9 * z,
        Y = Math.round((y * k) / z) * z - (14 + hop) * z,
        C: Record<string, string> = {
          o: '#1b1428',
          p: '#d9b070',
          a: won ? '#7f8cb0' : p.side || p.floors ? '#4fae72' : '#e0475a',
          b: won ? '#5d6890' : p.side || p.floors ? '#2f8258' : '#a82a4b',
        };
      if (this.walking || p !== this.at || p === next)
        FLAG.forEach((r, j) =>
          [...r].forEach((q, i) => {
            if (q !== '.') {
              const w = j < 7 ? Math.round(Math.sin(t * 4 + i * 0.7) * 0.6 * (i / 7)) : 0;
              c.fillStyle = C[q]!;
              c.fillRect(X + i * z, Y + (j + w) * z, z, z);
            }
          }),
        );
      if (shopOf(p) && (won || p.over))
        BAG.forEach((r, j) =>
          [...r].forEach((q, i) => {
            if (q !== '.') {
              c.fillStyle = q === 'o' ? '#1b1428' : q === 'a' ? '#f0c95e' : '#c08a35';
              c.fillRect(X + (i - 7) * z, Y + (j + 6) * z, z, z);
            }
          }),
        );
      if (p === this.sel || fresh || (won && (!p.battle || p.floors || this.g.done.includes(p.battle))))
        names.push({ p, x: x * k, y: Math.round((y * k) / z) * z + 15 * z, first: p === this.sel ? 0 : fresh ? 1 : 2 });
    }
    // names that would lie over another one are left out, the chosen place first
    const f = Math.round(15 * k),
      put: [number, number, number][] = [];
    c.font = `700 ${f}px "Alegreya Sans"`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 4 * k;
    c.strokeStyle = '#171226';
    for (const { p, x, y } of names.sort((a, b) => a.first - b.first)) {
      const n = quotes(p.name),
        w = c.measureText(n).width / 2 + 4 * k;
      if (put.some(([X, Y, W]) => Math.abs(X - x) < W + w && Math.abs(Y - y) < f * 1.1)) continue;
      put.push([x, y, w]);
      c.strokeText(n, x, y);
      c.fillStyle = p === this.sel ? '#ffe9ad' : '#f3eee0';
      c.fillText(n, x, y);
    }
  }
  /** along the roads from one place to another */
  private way(a: Place, b: Place): [number, number][] {
    const k = (x: number, y: number) => y * 100 + x,
      from = new Map<number, number>([[k(...a.at), -1]]),
      q: [number, number][] = [a.at];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i]!;
      if (x === b.at[0] && y === b.at[1]) break;
      for (const [i2, j2] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ] as const) {
        const u = x + i2,
          v = y + j2;
        if (':|=C'.includes(LAND[v]?.[u] ?? '#') && !from.has(k(u, v)) && !(LAND[v]![u] === 'C' && !(u === BEGINS.pass?.[0] && v === BEGINS.pass?.[1]))) {
          from.set(k(u, v), k(x, y));
          q.push([u, v]);
        }
      }
    }
    const out: [number, number][] = [];
    let c = k(...b.at);
    while (c >= 0 && from.has(c)) {
      out.unshift([c % 100, Math.floor(c / 100)]);
      c = from.get(c)!;
    }
    return out;
  }
  private async travel(to: Place) {
    if (to === this.at) return;
    this.walking = true;
    this.paint();
    const w = this.way(this.at, to),
      p = [...this.view.pieces.values()][0]!;
    if (w.length > 1) await p.walk(w);
    this.at = to;
    this.g.at = to.id;
    this.walking = false;
    keep(this.g);
  }
  /** where to go next; `first` is told before anything on the map can be tapped */
  choose(first: () => Promise<void> = async () => {}): Promise<Pick> {
    const n = nextOf(this.g.done);
    void this.app.fade(0, 0.5);
    this.telling = true; // (nobody sets out, and no page opens, before everything has been read)
    void (async () => {
      const g = this.g,
        news = !n
          ? []
          : ['wear', ...(g.done.length > 1 ? ['friends'] : []), ...(BEGINS.steep && g.done.at(-1) === BEGINS.steep ? ['steep'] : [])].filter(untold);
      if (n) {
        await this.app.wait(0.5);
        this.sel = n;
        this.view.look(...n.at);
      }
      this.paint();
      await first();
      if (news.length) await this.app.wait(0.8);
      for (const id of news) await teach(this.app, id, null);
      this.telling = false;
      this.paint();
    })();
    return new Promise((r) => {
      this.done = r;
    });
  }
  private end(p: Pick) {
    this.done(p);
  }
  private paint() {
    const g = this.g,
      p = this.sel,
      fight = toFight(g, p),
      d = fight ? BATTLES[fight]! : null,
      shut = this.walking || this.telling,
      talks = talksOpen(g).length;
    this.bar.replaceChildren(
      el('div', 'goal', el('b', {}, quotes(g.troop ? `${leadName()}'s company` : BEGINS.name)), el('span', {}, `${g.co.gold.toLocaleString('en-US')} gold`)),
      button(
        sign('menu'),
        () => {
          if (!shut) campMenu(this.app, g, () => this.end('title'));
        },
        { class: 'round', id: 'menu' },
      ),
      ...(this.others()
        ? [
            button(
              portraitOf(this.others()!.id),
              () => {
                if (!shut) this.end('other');
              },
              { class: 'round other', id: 'other' },
            ),
          ]
        : []),
    );
    if (shut) {
      this.dock.replaceChildren();
      this.dock.classList.add('empty');
      return;
    }
    this.dock.classList.remove('empty');
    const here = p === this.at,
      keys: HTMLElement[] = [],
      theirs = !!d && !!g.troop && !!p.troop && p.troop !== g.troop;
    // (the story's next battle belongs to the other company: they take over first, or set out now if nobody has met them yet)
    if (theirs)
      keys.push(
        g.other
          ? button([sign('next'), `Go over to ${this.others()!.name}'s company`], () => this.end('other'), { class: 'main go', id: 'over' })
          : button([sign('next'), 'Go on with the story'], () => this.end({ go: d.id, picked: null }), { class: 'red go', id: 'march' }),
      );
    else if (d)
      keys.push(
        button(
          [sign('attack'), 'March'],
          () =>
            void this.travel(p).then(() => {
              this.paint();
              prepare(
                this.app,
                g,
                d,
                (picked) => this.end({ go: d.id, picked }),
                () => this.paint(),
              );
            }),
          { class: 'red go', id: 'march' },
        ),
      );
    else if (p.floors)
      keys.push(
        button(
          [sign('attack'), 'Go up'],
          () =>
            void this.travel(p).then(() => {
              this.paint();
              towerPage(
                this.app,
                g,
                p,
                (go, picked) => this.end({ go, picked }),
                () => this.paint(),
              );
            }),
          { class: 'red go', id: 'tower' },
        ),
      );
    const shop = theirs ? undefined : shopAt(g, p);
    if (shop)
      keys.push(
        button(
          [sign('shop'), here ? 'Shop' : 'Go and shop'],
          () =>
            void this.travel(p).then(() => {
              this.paint();
              shopPage(
                this.app,
                g.co,
                g.co.units,
                shop.goods!,
                () => {
                  keep(g);
                  this.paint();
                },
                () => keep(g),
                ones(shop).map(([id, mark]) => ({
                  id,
                  sold: () => g.seen.includes(mark),
                  mark: (sold) => {
                    g.seen = g.seen.filter((q) => q !== mark);
                    if (sold) g.seen.push(mark);
                  },
                })),
              );
            }),
          { class: d ? 'go' : 'main go', id: 'shop' },
        ),
      );
    if (!keys.length && !here && !theirs) keys.push(button('Go there', () => void this.travel(p).then(() => this.paint()), { class: 'go', id: 'walk' }));
    const card = fades(
      el(
        'div',
        'card spot',
        el(
          'div',
          'line',
          el('b', 'name', quotes(d ? d.name : p.name)),
          el('span', 'cls', d ? d.no : p.floors ? `${p.floors.filter((q) => g.done.includes(q)).length} of ${p.floors.length} floors won` : 'Safe'),
        ),
        el('span', {}, quotes(!d && p.after ? p.after : p.text)),
        d ? el('div', 'line facts', el('span', {}, el('b', {}, d.goalText)), d.friendly ? el('span', {}, 'Nobody gets hurt for good') : null) : null,
      ),
    );
    const needs = needy(g.co.units, lately(g)).length;
    this.dock.replaceChildren(
      card,
      ...(keys.length ? [el('div', 'keys', ...keys)] : []),
      el(
        'div',
        'keys',
        button(
          ['Company', needs ? el('em', { class: 'count', 'aria-label': `${needs} should be looked after` }, needs) : null],
          () => companyPage(this.app, g, () => this.paint()),
          { id: 'company' },
        ),
        button([BOOK.evenings && talks ? 'Evening' : 'Friends', talks ? el('em', 'count', talks) : null], () => friendsPage(this.app, g, () => this.paint()), {
          id: 'friends',
          class: talks ? 'pulse' : '',
        }),
      ),
    );
    edge(card);
  }
  close() {
    this.app.ui.replaceChildren();
    this.view.dispose();
    const s = this.app.stage,
      was = s.leave();
    s.fresh(0);
    (s.constructor as typeof import('../gfx/stage.ts').Stage).discard(was);
  }
}
