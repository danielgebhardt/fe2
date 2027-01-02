/** A battle as it is played: what a tap does, what is lit, whose turn it is. The rules are in rules/, the picture in mapview.ts. */
import { leadName } from '../story/lead.ts';
import { RULES } from '../rules/tower.ts';
import type { App, Scene } from './app.ts';
import { below, HEIGHT, MapView, type Tint } from './mapview.ts';
import { dip } from './signs.ts';
import { button, clear, el, hide, quotes, show, type Kid } from '../ui/dom.ts';
import { act, faceOf, forecastCard, groundCard, tooFar, itemRow, unitCard, unitPage, usesOf, weaponFacts } from '../ui/cards.ts';
import { itemIcon, sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { play } from '../audio/music.ts';
import { BATTLES, type Def, type Gift } from '../story/battles.ts';
import * as R from '../rules/battle.ts';
import { handy, helped, laden, type Load, mayRide, partners, shoulder, sign as knackSign, swapPlaces, unshoulder, unswapped, usedUp } from '../rules/knacks.ts';
import { foreseen, riskText, type Foreseen } from '../rules/foresee.ts';
import { ground, inOrder, think, threat, type Order } from '../rules/ai.ts';
import { bars, call, carryBar, coming, flowName, heir, lasts, marked, pull, shift, smash, turns, type Sailed } from '../rules/ground.ts';
import {
  again,
  aloof,
  canDismiss,
  allHeard,
  canSway,
  enough,
  escape,
  goodbye,
  listening,
  moor,
  payday,
  rises,
  piles,
  release,
  rolls,
  ringing,
  sway,
  tillers,
  winds,
  wonOver,
  WORDS,
} from '../rules/feats.ts';
import {
  abduct,
  apart,
  blows,
  canRing,
  carrier,
  clutches,
  grabbed,
  haul,
  isDown,
  isTrial,
  leads,
  limit,
  lunge,
  spareDown,
  prey,
  relight,
  ring,
  roped,
  unroped,
  shove,
  sink,
  smoky,
  stacks,
  stamp,
  type Blind,
  plates,
  swing,
} from '../rules/trials.ts';
import { asleep } from '../rules/column.ts';
import { cornersOf, grip, holder, spread, zone } from '../rules/corners.ts';
import { beside as facing, canCall, canName, chill, found, musts, pairs, rouse, rouses, still } from '../rules/names.ts';
import { gloomed, lights, unseen } from '../rules/dark.ts';
import { arrivals, carried, expected, hero, joined, reads, standing, start, type Arrival, type Company } from '../rules/setup.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { CAST } from '../story/cast.ts';
import { keepSettings, settings } from './settings.ts';
import { clearArenas, duel } from './duel.ts';
import { DZ } from '../gfx/stage.ts';
import { Fx } from './fx.ts';
import { due, noticed, notices } from './due.ts';
import { marks, type Stirred } from '../rules/notches.ts';
import { STIR } from './stir.ts';
import { stoolsLeft } from '../rules/stools.ts';
import { bleeding, canLift, lift, nextUp, points } from '../rules/unwilling.ts';
import { talk } from './talk.ts';
import { promised } from '../story/route.ts';
import { voice } from '../story/people.ts';
import { FOUND, WOKEN } from '../story/scenes.ts';
import { company, onField, version } from '../story/script.ts';
import { teach, untold } from '../ui/teach.ts';
import { gained, levelUp, notice, putAside, reportPage } from '../ui/notes.ts';
import { battleMenu } from '../ui/battlemenu.ts';
import { itemsPage } from '../ui/pages.ts';
import { shopPage, tradePage } from '../ui/supplies.ts';

type State = 'busy' | 'idle' | 'picked' | 'menu' | 'aim' | 'place' | 'drop' | 'point';
export type Outcome = { won: boolean; b: Battle };
/** how a battle is left before it is over; `map`: before it has begun, to bring other people */
export type Leave = 'title' | 'again' | 'round' | 'before' | 'map';
type Plan = {
  u: Unit;
  reach: R.Reach;
  from: [number, number];
  spent: number;
  canto: boolean;
  foes: Set<string>;
  friends: Set<string>;
  /** has traded places with this one, which can still be taken back */ swap?: Unit;
  /** has picked somebody up or put them down by rule 8, which can still be taken back */ load?: Load;
  /** something has been done since that rests on where they are now (a deed, a trade): neither can be taken back */ firm?: boolean;
};

/** which of several things that look the same is meant: where it stands from here */
const whereabouts = (u: Unit, v: Unit) =>
  v.y < u.y ? 'The one above' : v.y > u.y ? 'The one below' : v.x < u.x ? 'The one on the left' : 'The one on the right';
export class Fight implements Scene {
  view: MapView;
  fx: Fx;
  def: Def;
  state: State = 'busy';
  private get danger() {
    return settings.danger;
  }
  private dock = el('div', 'dock');
  private bar = el('div', 'bar');
  private plan: Plan | null = null;
  private aim: { d: Unit; w: Carried; kind: 'attack' | 'staff' | 'steal'; list: Unit[] } | null = null;
  private watched: string | null = null;
  /** health as the bars show it while a fight is played on the map: the battle itself is ahead of the picture and is never wound back for it */
  private shown = new Map<string, number>();
  /** a trade or a purchase ends the walk: it is kept with the person, so that leaving the game doesn't give it back */
  private get left() {
    return this.plan?.u.past === 'busy';
  }
  /** walks no further from here, with or without a way back */
  private get still() {
    return this.left || !!this.plan?.swap || !!this.plan?.load;
  }
  /** a swap or somebody picked up or put down (5 and 8) that can still be taken back: nothing has been done since that rests on it */
  private get loose() {
    const P = this.plan;
    return !!P && (!!P.swap || !!P.load) && !P.firm;
  }
  private set left(on: boolean) {
    // (whoever has acted and only rides on may not act again)
    if (this.plan && !this.plan.canto) this.plan.u.past = on ? 'busy' : undefined;
  }
  /** fights are seen from the side: all, or those of the company's own turn */
  private get full() {
    if (this.groping) return false; // (whoever strikes in the smoke does so on the map, where it can be seen who it is)
    return settings.scenes === true || (settings.scenes === 'mine' && this.b.phase === 'player');
  }
  /** the others are moving, and it should go quickly: what can wait is told in one go afterwards */
  private get brief() {
    return settings.scenes !== true && this.b.phase !== 'player';
  }
  private hurry = false;
  private quoted = new Set<string>();
  constructor(
    public app: App,
    public b: Battle,
    public co: Company,
    private done: (o: Outcome) => void,
    private keep: (b: Battle, /** the player's turn begins with this */ dawn?: boolean) => void,
  ) {
    this.def = BATTLES[b.id]!;
    app.stage.fade = 1;
    app.haste = 1;
    this.view = new MapView(app.stage, this.def, b.rows, undefined, R.seen(b));
    this.view.float(b);
    this.view.sync(b.units);
    this.fx = new Fx(app.stage);
    this.cover();
    app.scene = this;
    clear(app.ui, this.bar, this.dock);
    this.resize();
    this.top();
    const s = this.first();
    this.view.look(s.x, s.y, true);
    const press = (on: boolean) => () => {
      this.hurry = on && this.state === 'busy' && this.b.phase !== 'player';
    };
    app.top.onpointerdown = press(true);
    app.top.onpointerup = app.top.onpointercancel = press(false);
  }

  // ------------------------------------------------------------------ in the dark
  private seen: Set<number> | null = null;
  private lost = new Set<string>();
  /** looks around from where everybody stands now. While somebody is only trying out a walk nothing new comes to light. */
  private cover() {
    if (this.def.smoke) {
      const s = smoky(this.b),
        all = this.b.rows.flatMap((r, y) => [...r].map((_, x) => R.key(this.b, x, y)));
      this.view.veil(new Set(all.filter((k) => !s.has(k))), new Set());
      this.app.wake();
      return;
    }
    if (!this.def.dark) return;
    this.seen = lights(this.b);
    this.lost = unseen(this.b, this.seen);
    this.view.veil(this.seen, this.lost);
    this.app.wake();
  }
  /** nobody of the company knows that this one is there */
  hides(u: Unit) {
    return this.lost.has(u.id);
  }
  private who(x: number, y: number) {
    const u = R.unitAt(this.b, x, y);
    return u && !this.hides(u) ? u : undefined;
  }
  /** the battle as far as the company knows it */
  private known(): Battle {
    return this.lost.size ? { ...this.b, units: this.b.units.filter((u) => !this.hides(u)) } : this.b;
  }
  /** whom the camera goes to when a turn begins: the lead, or whoever is still here once she has left */
  private first() {
    const here = this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy);
    return here.find((u) => u.lead) ?? here[0] ?? this.b.units[0]!;
  }
  // ------------------------------------------------------------------ the frame of the screen
  get busy() {
    return this.moving || this.state === 'busy';
  }
  get moving() {
    return this.view.busy || this.fx.busy;
  }
  step(dt: number) {
    if (this.away) return;
    this.app.haste = this.hurry ? 3 : 1;
    this.view.haste = (this.hurry ? 3 : 1) * settings.speed;
    this.view.step(dt);
    this.fx.step(dt * this.view.haste);
    if (this.trail) this.view.follow(this.trail);
    // chimneys smoke a little, one after the other
    const S = this.view.field.smoke;
    this.puff -= dt;
    if (S.length && this.puff < 0) {
      this.puff = Math.max(0.12, 1.1 / S.length);
      const [x, y, z] = S[Math.floor(Math.random() * S.length)]!;
      this.fx.wisp(
        [x, y + 0.06, z / DZ],
        this.view.field.g.at(Math.floor(x), Math.floor(z / DZ)) === 'r' || this.b.rows[Math.floor(z / DZ) + 1]?.[Math.floor(x)] === 'r',
      );
    }
  }
  private puff = 0;
  private trail: string | null = null;
  private away = false;
  resize() {
    const wide = innerWidth > innerHeight * 1.05;
    this.view.pad = { top: this.covered(), bottom: wide ? 12 : this.under() };
    this.view.padRight = wide ? 352 : 0; // (as wide as the panel ever gets)
    this.view.settle();
  }
  /** how much of the picture the goal covers: the map can be pulled out from under it, however many lines it has */
  private covered() {
    return below(this.bar);
  }
  /** how much of the picture the panel covers on a phone held upright */
  private under() {
    return Math.max(128, this.dock.classList.contains('empty') ? 0 : this.dock.offsetHeight + 14);
  }
  pinch(_n: number, x: number, y: number) {
    const [tx, ty] = this.app.stage.tileAt(x, y);
    this.view.look(tx - 0.5, ty - 0.5, true);
  }
  drag(dx: number, dy: number) {
    if (!this.away && this.state !== 'busy') this.view.drag(dx, dy);
  }
  /** health under people, and signs over them */
  over(c: CanvasRenderingContext2D, k: number) {
    if (this.away) return;
    const s = this.app.stage,
      z = s.zoom,
      T = Math.floor(s.time * 2.2) % 2,
      next = heir(this.b)?.id,
      rich = payday(this.b),
      // those who have come for somebody, and whom they have come for
      tied = new Map(
        pairs(this.b).flatMap(({ who, of, state }) => (state === 'open' && who ? [[who.id, '#ffe9a0'] as const, [of.id, '#ffc0d8'] as const] : [])),
      );
    for (const p of this.view.pieces.values()) {
      const u = p.u,
        hp = this.shown.get(u.id) ?? u.hp;
      if (p.hidden || hp <= 0 || p.fade) continue;
      const g = this.view.field.land.height(p.x + 0.5, p.y + 0.7) + this.view.deck(p.x, p.y),
        [x, y] = s.screenAt(p.x + 0.5, p.y + 0.7, g),
        X = Math.round((x * k) / z) * z,
        Y = Math.round((y * k) / z) * z;
      // a dotted ring around the feet of whoever would rather not fight
      if (u.idle && !p.moving)
        for (let i = 0; i < 14; i++) {
          const a = ((i + 0.5) / 14) * Math.PI * 2,
            [i0, j0] = s.screenAt(p.x + 0.5 + Math.cos(a) * 0.46, p.y + 0.5 + Math.sin(a) * 0.42, g);
          c.fillStyle = 'rgba(16,14,24,.8)';
          c.fillRect(Math.round((i0 * k) / z) * z - z, Math.round((j0 * k) / z) * z - z, 3 * z, 3 * z);
          c.fillStyle = '#d9dce6';
          c.fillRect(Math.round((i0 * k) / z) * z, Math.round((j0 * k) / z) * z, z, z);
        }
      const shown = hp < u.stats.hp || (this.state === 'aim' && !asleep(u)) || this.watched === u.id;
      if (shown && !p.moving) {
        const w = 20 * z,
          h = 2 * z,
          x0 = X - w / 2,
          y0 = Y + 4 * z,
          f = Math.max(z, Math.round((hp / u.stats.hp) * 20) * z);
        c.fillStyle = 'rgba(14,10,24,.92)';
        c.fillRect(x0 - z, y0 - z, w + 2 * z, h + 2 * z);
        c.fillStyle = '#3a3050';
        c.fillRect(x0, y0, w, h);
        c.fillStyle = hp / u.stats.hp <= 0.34 ? '#ff6a55' : u.side === 'enemy' ? '#f0846a' : u.side === 'ally' ? '#8fe08a' : '#7fd0ff';
        c.fillRect(x0, y0, f, h);
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.fillRect(x0, y0, f, z);
        for (const n of marks(u)) {
          const at = x0 + Math.round((n / u.stats.hp) * 20) * z;
          c.fillStyle = 'rgba(14,10,24,.92)';
          c.fillRect(at - z, y0 - z, 3 * z, h + 2 * z);
          c.fillStyle = '#fff6d8';
          c.fillRect(at, y0 - z, z, h + 2 * z);
        }
      }
      // (a sign goes along when they lean forward to strike)
      const [ax, ay] = s.screenAt(p.x + 0.5 + p.nudge.x, p.y + 0.7 + p.nudge.z / DZ, g),
        SX = Math.round((ax * k) / z) * z;
      const top = Math.round((ay * k) / z) * z - Math.round(HEIGHT * 32 * 0.86) * z - (p.flies ? 12 * z : 0);
      const badge = (bg: string, fg: string, art: string[], dx = 0, dy = 0, mid = SX) => {
        const w = art[0]!.length,
          x0 = mid + (dx - Math.floor(w / 2)) * z,
          y0 = top + (dy + (dx ? 0 : dip(p, this.view.pieces.values(), dy))) * z;
        for (let j = 0; j < art.length; j++)
          for (let i = 0; i < w; i++) {
            const q = art[j]![i];
            if (q === ' ' || !q) continue;
            c.fillStyle = q === '#' ? fg : bg;
            c.fillRect(x0 + i * z, y0 + j * z, z, z);
          }
      };
      if (u.boss) badge('#2a1020', '#ffd864', ['.........', '.#..#..#.', '.##.#.##.', '.#######.', '.#######.', '.........'], 0, -11);
      else if (u.side === 'enemy' && u.items.some((i) => i.drop)) badge('#2a1020', '#ffe08a', ['.....', '.###.', '..#..', '.....'], 8, 2);
      if (marked(this.b) === u.id)
        badge('#7a1430', '#fff2d8', ['.......', '.#####.', '.#...#.', '.#####.', '.#...#.', '.#####.', '.......', '  ...  '], 0, -10 - T);
      // the paper everybody is after, and a pale one over whoever gets it next
      if (this.b.paper?.by === u.id)
        badge(
          '#5a3a10',
          '#fff6d8',
          [
            '...........',
            '.########..',
            '.#......##.',
            '.#.####..#.',
            '.#.......#.',
            '.#.#####.#.',
            '.#.......#.',
            '.#.####..#.',
            '.#.......#.',
            '.#########.',
            '...........',
            '    ...    ',
          ],
          0,
          (u.boss ? -24 : -14) - T,
        );
      else if (next === u.id) badge('#3a2412', '#a8906a', ['.....', '.###.', '.#.#.', '.###.', '.....'], 0, -9);
      // one flame for every turn alone
      if (u.rage)
        badge(
          '#4a0f18',
          '#ff8a3c',
          ['.', '.', '#', '#', '.'].map((q, j) => '.' + Array.from({ length: u.rage! }, (_, i) => (j === 0 && i % 2 ? '#' : q)).join('.') + '.'),
          0,
          -17,
        );
      if (u.carries) badge('#14203a', '#9fe0ff', ['.......', '.#...#.', '.##.##.', '..###..', '...#...', '.......'], 9, 4);
      if (asleep(u)) badge('#1b2440', '#a9c4ff', ['.....', '.###.', '..#..', '.###.', '.....'], 7, 1);
      else if (u.status?.some((s) => s.kind !== 'torch')) badge('#2b1440', '#d79bff', ['.....', '.#.#.', '..#..', '.#.#.', '.....'], -9, 4);
      if (u.status?.some((s) => s.kind === 'torch')) badge('#3a1c10', '#ffc25e', ['.....', '..#..', '.###.', '.###.', '..#..', '.....'], -9, 10);
      // how far a lord has come: one spot for every good word it takes
      if (u.lord && u.side === 'ally')
        badge(
          aloof(u) ? '#3a2412' : '#1f4a2a',
          aloof(u) ? '#ffe08a' : '#c8ffb0',
          ['.', '#', '#', '.'].map(
            (q, j) => '.' + Array.from({ length: WORDS }, (_, i) => (j % 3 === 0 ? '..' : i < u.lord!.words ? q + q : '--')).join('.') + '.',
          ),
          0,
          -11,
        );
      if (rich.has(u.id) || u.paid) badge('#5a3a10', '#ffd23c', ['.....', '..#..', '.###.', '.###.', '..#..', '.....'], 9, 4 - T);
      if (this.def.life === u.id) badge('#14304a', '#fff2d8', ['.......', '.#####.', '.#####.', '.#####.', '..###..', '...#...', '.......'], 0, -11);
      if (this.def.life && u.hunts && u.side === 'enemy' && !u.boss)
        badge('#7a1430', '#fff2d8', ['.......', '..###..', '.#...#.', '.#.#.#.', '.#...#.', '..###..', '.......'], 0, -11);
      if (u.home && u.side === 'enemy') badge('#20304a', '#dfe9ff', ['.......', '...#...', '..###..', '.#####.', '.##.##.', '.......'], 0, -9);
      // a knot over those who stand still, a flake over whoever has been on one tile for too long, a shield beside the one who takes half of every blow
      if (u.held) badge('#3a3448', '#f0dcff', ['.........', '.##...##.', '.#.#.#.#.', '.##.#.##.', '...#.#...', '..#...#..', '.........'], 0, -9);
      else if (this.b.phase === 'player' && chill(this.b, u))
        badge('#1b3050', '#d8f2ff', ['.......', '.#.#.#.', '..###..', '.#####.', '..###..', '.#.#.#.', '.......'], 0, -9 - T);
      // somebody who had to be called up strikes in earnest, whatever they look like
      if (u.called && !u.idle) badge('#4a0f18', '#ffe9d0', ['.......', '.....#.', '....#..', '.#.#...', '..#....', '.#.#...', '.......'], 14, 5);
      // whoever can interrupt the reading, and how often
      if (this.def.roll?.lifts?.by === u.id && points(this.b) > 0)
        badge(
          '#5a3a10',
          '#ffe9a0',
          ['.', '#', '#', '.', '#', '.'].map((q) => '.' + Array.from({ length: points(this.b) }, () => q).join('.') + '.'),
          0,
          -9,
        );
      if (nextUp(this.b) === u) badge('#7a1430', '#fff2d8', ['.......', '.#####.', '.#...#.', '.#####.', '.#...#.', '.#####.', '.......'], 0, -9 - T);
      if (u.guarded) badge('#14304a', '#fff2d8', ['.......', '.#####.', '.##.##.', '.#...#.', '.##.##.', '..###..', '...#...', '.......'], -10, 6);
      else if (R.shielded(this.b, u)) badge('#33201c', '#e8c9a0', ['.....', '.###.', '.###.', '..#..', '.....'], -9, 10);
      // a bow over the two ends of a thread
      if (tied.has(u.id) && !this.talkTo.has(u.id))
        badge('#5a1c34', tied.get(u.id)!, ['.........', '.##...##.', '.#.#.#.#.', '.##.#.##.', '...###...', '..#...#..', '.........'], 0, -9);
      if (this.talkTo.has(u.id)) badge('#fff6dc', '#3a2436', ['.........', '...#.#.#.', '.........', '  ..     '], 0, -6 - T);
      // a rule that can be used once a turn, beside the health: a full shield as long as it is there, an empty one once it is used up
      if (knackSign(this.b, u) && !p.moving) {
        const spent = knackSign(this.b, u) === 'hollow';
        badge(
          '#14304a',
          spent ? '#5f7488' : '#fff2d8',
          spent
            ? ['.........', '.#######.', '.#.....#.', '.#.....#.', '.#.....#.', '.#.....#.', '..#...#..', '...###...', '.........']
            : ['.........', '.#######.', '.#######.', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '.........'],
          -16,
          Math.round((Y - top) / z) + 1,
          X, // (it belongs to the health, which stays where it is when they lean forward)
        );
      }
    }
    this.threads(c, k);
    this.omens(c, k);
    this.fx.over(c, k);
  }
  /** a thread from everybody who has come for somebody to the one they have come for; the one that is looked at shines */
  private threads(c: CanvasRenderingContext2D, k: number) {
    if (this.b.goal.kind !== 'meet') return;
    const z = this.app.stage.zoom,
      at = (u: Unit) => {
        const p = this.view.pieces.get(u.id);
        if (!p || p.hidden) return;
        const [x, y] = this.app.stage.screenAt(p.x + 0.5, p.y + 0.7, this.view.field.land.height(p.x + 0.5, p.y + 0.7) + this.view.deck(p.x, p.y) + 0.45);
        return [x * k, y * k] as const;
      };
    for (const { who, of, state } of pairs(this.b)) {
      if (state !== 'open' || !who) continue;
      const a = at(who),
        b = at(of);
      if (!a || !b) continue;
      const mine = [who.id, of.id].includes(this.watched ?? ''),
        far = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(2, Math.round(far / (mine ? 3 : 5) / z));
      c.fillStyle = mine ? '#ffe9a0' : 'rgba(255,214,150,.85)';
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          sag = Math.sin(t * Math.PI) * Math.min(10 * z, far * 0.08);
        c.fillRect(Math.round((a[0] + (b[0] - a[0]) * t) / z) * z, Math.round((a[1] + (b[1] - a[1]) * t + sag) / z) * z, z, z);
      }
    }
  }
  /** the smoke lines as they were worked out last, and what for */
  private guess: { key: string; list: Blind[] } = { key: '', list: [] };
  private groping = false;
  /** who would go for whom if the turn ended now */
  private lines(): Blind[] {
    if (!this.def.smoke || this.b.phase !== 'player' || this.state === 'busy') return [];
    const key = JSON.stringify([this.b.turn, this.b.units.map((u) => [u.x, u.y, u.hp, u.items[0]?.id])]) + stacks(this.b).map((s) => +s.lit);
    if (this.guess.key !== key) this.guess = { key, list: blows(this.b) };
    return this.guess.list;
  }
  /** What is going to happen, drawn over the map: in the smoke a line with the number of the blow from everybody who will strike to whom they will strike, and the way of somebody who carries off one of ours. */
  private omens(c: CanvasRenderingContext2D, k: number) {
    const z = this.app.stage.zoom,
      on = (x: number, y: number, h = 0) => {
        const [i, j] = this.app.stage.screenAt(x + 0.5, y + 0.6, this.view.field.land.height(x + 0.5, y + 0.6) + this.view.deck(x, y) + h);
        return [i * k, j * k] as const;
      },
      dot = (x: number, y: number, r: number, color: string) => {
        c.fillStyle = color;
        c.fillRect(Math.round((x - (r * z) / 2) / z) * z, Math.round((y - (r * z) / 2) / z) * z, r * z, r * z);
      };
    this.lines().forEach((q, i) => {
      const u = R.byId(this.b, q.id)!,
        v = R.byId(this.b, q.target)!,
        a = on(u.x, u.y, 0.4),
        b = on(v.x, v.y, 0.4),
        far = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(2, Math.round(far / 4 / z)),
        own = v.side === 'player',
        color = own ? '#ff4a3c' : '#ffd9a0';
      for (let j = 1; j < n; j++) {
        const t = j / n,
          x = a[0] + (b[0] - a[0]) * t,
          y = a[1] + (b[1] - a[1]) * t;
        dot(x, y, 4, 'rgba(20,8,14,.7)');
        dot(x, y, 2, color);
      }
      // the head of the arrow
      for (const s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const w = Math.atan2(a[1] - b[1], a[0] - b[0]) + s * 0.6;
          dot(b[0] + Math.cos(w) * j * 2 * z, b[1] + Math.sin(w) * j * 2 * z, 3, color);
        }
      const [x, y] = [a[0] + (b[0] - a[0]) * 0.4, a[1] + (b[1] - a[1]) * 0.4];
      c.fillStyle = own ? '#a31520' : '#5a3a10';
      c.fillRect(x - 6 * z, y - 6 * z, 12 * z, 12 * z);
      c.fillStyle = '#fff6e0';
      c.font = `700 ${10 * z}px "Alegreya Sans", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(i + 1), x, y + z * 0.5);
    });
    // whom somebody goes for first
    if (this.state !== 'busy' && this.b.phase === 'player')
      for (const u of this.b.units) {
        const v = u.nose && u.hp > 0 && !u.carriedBy && !this.hides(u) ? bleeding(this.b) : undefined;
        if (!v) continue;
        const a = on(u.x, u.y, 0.4),
          e = on(v.x, v.y, 0.4),
          n = Math.max(2, Math.round(Math.hypot(e[0] - a[0], e[1] - a[1]) / 5 / z));
        for (let j = 1; j < n; j++) dot(a[0] + ((e[0] - a[0]) * j) / n, a[1] + ((e[1] - a[1]) * j) / n, 1, '#ff9a80');
      }
    // the number of every plate, and the same on its gate: 12 points high at least, however far away the map is
    const q = Math.max(z, devicePixelRatio);
    for (const p of plates(this.b))
      for (const [i, [x, y]] of [p.at, p.gate].entries()) {
        const [X, Y] = on(x, y),
          Q = Y + (i ? -15 : 8) * z;
        c.fillStyle = 'rgba(20,8,14,.8)';
        c.fillRect(X - 8 * q, Q - 7 * q, 16 * q, 14 * q);
        c.fillStyle = p.open ? '#2f8d4a' : '#8a5a10';
        c.fillRect(X - 7 * q, Q - 6 * q, 14 * q, 12 * q);
        c.fillStyle = '#fff6e0';
        c.font = `700 ${12 * q}px "Alegreya Sans", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(p.n, X, Q + q * 0.5);
      }
    if (this.chosen?.v && !this.chosen.no) {
      const v = this.chosen.v,
        u = this.plan!.u,
        a = on(u.x, u.y, 0.4),
        b = on(v.x, v.y, 0.4),
        n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4 / z));
      for (let j = 1; j < n; j++) {
        const [x, y] = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n];
        dot(x, y, 4, 'rgba(20,8,14,.7)');
        dot(x, y, 2, '#ffd864');
      }
    }
    const who = carrier(this.b);
    if (who && !this.view.pieces.get(who.id)?.moving) {
      const way = abduct(this.b, who);
      for (let i = 1; i < way.length; i++) {
        const a = on(...way[i - 1]!),
          b = on(...way[i]!);
        for (let j = 1; j <= 4; j++) {
          const [x, y] = [a[0] + ((b[0] - a[0]) * j) / 4, a[1] + ((b[1] - a[1]) * j) / 4];
          dot(x, y, 4, 'rgba(20,8,14,.7)');
          dot(x, y, 2, '#ff6a55');
        }
      }
    }
  }
  private talkTo = new Set<string>();
  /** a rule is explained with the numbers of this very battle */
  private lesson(id: string) {
    return teach(this.app, id, this.b);
  }
  /** what the company is told before it moves (`due`); whatever hasn't been read yet comes again when the game was closed in the middle of it */
  private async instruct() {
    for (const id of due(this.b)) {
      const t = noticed(this.b, id);
      if (!t) await this.lesson(id);
      else {
        await notice(this.app, t);
        this.b.untold = this.b.untold?.filter((k) => k !== id);
        if (!this.b.untold?.length) delete this.b.untold;
        this.keep(this.b);
      }
    }
  }
  private top() {
    const b = this.b,
      who = musts(b),
      spare = isTrial(b) ? spareDown(b) : stoolsLeft(b);
    this.bar.replaceChildren(
      el(
        'button',
        { class: 'goal', type: 'button', id: 'goal', on: () => this.menu() },
        el('b', {}, R.turnLine(b)),
        el('span', {}, (this.b.read !== undefined && this.def.thenText) || this.def.goalText),
        R.tally(b) ? el('em', 'flow', R.tally(b)) : null,
        who.length ? el('em', 'flow musts', ...who.map((m) => el('span', m.state, `${m.name}${m.by ? ` (call: ${m.by})` : ''}`))) : null,
        b.rule ? el('em', 'flow', RULES[b.rule].short) : null,
        nextUp(b) && b.phase === 'player' ? el('em', 'flow soon', 'The red list marks who is called up next') : null, // (they all have the same name)
        spare !== undefined && isDown(b)
          ? el('em', 'flow soon', spare > 0 ? `You can lose ${['', 'one', 'two', 'three'][spare] ?? spare} more of your people` : "You can't lose anybody else")
          : null,
        this.def.flow ? this.flowing() : null,
        marked(b) ? el('em', 'flow soon', `${this.def.scent ? 'The dogs are after' : 'Named this turn:'} ${R.byId(b, marked(b)!)!.name}`) : null,
        expected(b).length && b.phase === 'player' && this.state !== 'place' ? el('em', 'flow soon', 'More foes arrive when this turn ends') : null,
      ),
      el(
        'div',
        'corner',
        button(sign('danger'), () => this.toggleDanger(), { class: `round${this.danger ? ' on' : ''}`, id: 'danger' }),
        button(sign('menu'), () => this.menu(), { class: 'round', id: 'menu' }),
      ),
    );
    this.view.pad.top = this.covered();
  }
  /** how the ground stands, and what the next turn does to it */
  private flowing() {
    const n = lasts(this.b);
    return el(
      'em',
      `flow${n === 1 ? ' soon' : ''}`,
      n === 0 ? flowName(this.b) : n === 1 ? `${flowName(this.b)} until this turn ends` : `${flowName(this.b)} for ${n} more turns`,
    );
  }
  /** the ground changes when a new round begins; whoever the water catches is carried ashore */
  private async turnGround() {
    const b = this.b,
      f = this.def.flow;
    if (this.def.sinks) return this.drown();
    if (!f && !this.def.works && !this.def.falls && !this.def.boats) return;
    const { tiles, washed, boats, burnt } = shift(b);
    if (boats) return this.sail(boats);
    if (!tiles.length) return;
    if (this.def.falls) return this.crumble(tiles, washed, burnt);
    const own = this.def.works?.itself,
      dry = f?.kind === 'gate' || (own && own.turn === b.turn);
    if (own && own.turn === b.turn) await notice(this.app, own.note);
    if (dry) await this.view.show(...tiles[0]!);
    await this.reshape(tiles, washed, !dry);
  }
  /** a piece of the ground goes under */
  private async drown() {
    const b = this.b,
      s = sink(b),
      g = b.goal;
    if (!s.tiles.length) {
      this.view.relay(b.rows, true);
      this.view.field.change(b.rows, R.seen(b));
      return;
    }
    const who = s.wet[0]?.id ?? s.boat[0],
      at = who ? R.byId(b, who)! : undefined,
      mid = s.tiles[Math.floor(s.tiles.length / 2)]!;
    await this.view.show(at?.x ?? mid[0], at?.y ?? mid[1]);
    await this.reshape(s.tiles, s.wet, true);
    if (s.boat.length && g.kind === 'ferry') {
      const n = b.units.filter((u) => u.carriedBy === '*boat').length;
      sfx('miss');
      await notice(
        this.app,
        `${s.boat.length === 1 ? 'Somebody has' : `${s.boat.length} people have`} fallen in${n > g.boats ? ', and there is no place left in the boats.' : ` and been pulled into a boat. ${n === g.boats ? 'The boats are full now: nobody else may fall in.' : `${g.boats - n} ${g.boats - n === 1 ? 'place is' : 'places are'} left in the boats.`}`}`,
      );
    }
  }
  /** the river carries the boats on, and new ones come in from the north */
  private async sail(s: Sailed) {
    const b = this.b;
    this.view.relay(b.rows, true);
    if (s.moved.length) {
      const o = this.def.boats!.list[s.moved[0]!.i]!;
      await this.view.show(o.x, b.boats![s.moved[0]!.i]!.y! + o.h - 1);
      sfx('wash');
      await this.view.sail(b, s.moved, s.ways, (t, f) => this.app.tween(t, f));
    }
    this.view.field.change(b.rows, R.seen(b));
    this.view.float(b);
    this.view.sync(b.units);
    this.top();
    for (const i of s.came) {
      const o = this.def.boats!.list[i]!;
      await this.view.show(o.x, b.boats![i]!.y! + 1);
      sfx('wash');
      if (o.scene) await this.tell(o.scene);
      else await notice(this.app, 'Another barge comes down the river.');
    }
    if (s.ways.some((w) => w.from[0] !== w.to[0] && R.byId(b, w.id)!.side === 'player')) sfx('miss');
  }
  /** part of the floor is gone; whoever stood there has climbed up again beside it */
  private async crumble(tiles: [number, number][], hurt: { id: string; hurt: number }[], burnt: string[] = []) {
    const b = this.b,
      fire = !!this.def.burns;
    await this.view.show(...tiles[Math.floor(tiles.length / 2)]!);
    for (const [x, y] of tiles)
      if (fire) this.fx.fire(this.spot(x, y));
      else this.fx.dust([x + 0.5, 0.1, y + 0.9], 1, 1);
    sfx(fire ? 'burn' : 'door');
    this.view.field.change(b.rows, R.seen(b));
    this.top();
    this.view.sync(b.units);
    for (const w of hurt) this.fx.number(this.at(R.byId(b, w.id)!), String(w.hurt), 'hurt');
    await this.app.wait(0.7 / settings.speed);
    if (hurt.length)
      await notice(
        this.app,
        `${hurt.length === 1 ? R.byId(b, hurt[0]!.id)!.name : `${hurt.length} people`} ${fire ? 'got burned and ran out of the fire' : 'fell through the floor and climbed back up a ladder'}.`,
      );
    if (burnt.length)
      await notice(
        this.app,
        burnt.length === 1 ? 'The fire has reached one of the crates. It is gone.' : `The fire has reached ${burnt.length} of the crates. They are gone.`,
      );
  }
  /** shows ground that has just changed, and whom the water has carried off */
  private async reshape(tiles: [number, number][], washed: { id: string; hurt: number }[], wet: boolean) {
    const b = this.b,
      planks = this.def.flow?.kind === 'planks',
      where = planks ? 'fell into the water and was pulled out again' : 'was carried ashore by the water';
    this.view.relay(b.rows, wet);
    this.view.field.change(b.rows, R.seen(b));
    sfx(wet && !planks ? 'wash' : 'door');
    if (!wet) for (const [x, y] of tiles) this.fx.dust([x + 0.5, 0.1, y + 0.9], 1, 1);
    this.top();
    await this.app.wait(0.7 / settings.speed);
    const ours = washed.map((w) => ({ ...w, u: R.byId(b, w.id)! })).filter((w) => !this.hides(w.u));
    this.view.sync(b.units);
    for (const { u, hurt } of ours) {
      await this.view.show(u.x, u.y);
      this.fx.number(this.at(u), String(hurt), 'hurt');
      sfx('miss');
      await this.app.wait(0.5);
    }
    this.cover();
    if (ours.length) await notice(this.app, ours.length === 1 ? `${ours[0]!.u.name} ${where}.` : `${ours.length} people ${where.replace(/was/g, 'were')}.`);
  }
  private panel(...kids: (Kid | Kid[])[]) {
    this.dock.replaceChildren();
    this.dock.className = 'dock';
    for (const k of kids.flat()) if (k) this.dock.append(k as Node);
    this.dock.classList.toggle('empty', !this.dock.childNodes.length);
    if (innerWidth <= innerHeight * 1.05) this.view.pad.bottom = this.under();
  }

  // ------------------------------------------------------------------ light on the tiles
  private lit = new Map<number, Tint>();
  private foeLit = false;
  /** the tiles that a lever beside somebody would change */
  private levers: [number, number][] = [];
  private light(tiles: Map<number, Tint> = this.lit, foe = tiles === this.lit && this.foeLit) {
    this.lit = tiles;
    this.foeLit = foe;
    // (while somebody is chosen no danger is shown: its stripes over a tile look as if whoever stands there couldn't be)
    const soft = this.state === 'point' ? undefined : this.danger ? this.threats() : this.always();
    if (this.def.prey) this.view.aims([...this.def.prey.to, this.def.prey.bell]);
    this.view.hint([...coming(this.b), ...this.levers, ...[rises(this.b) ?? []].filter((p): p is [number, number] => !!p.length)]);
    if (this.b.goal.kind === 'fetch' && this.b.read !== undefined) this.view.aims(this.b.goal.tiles);
    if (this.def.goal.kind === 'bells') this.view.aims(ringing(this.b));
    if (this.def.goal.kind === 'boats') this.view.aims(tillers(this.b));
    if (this.b.goal.kind === 'corners') this.view.aims(spread(this.b) ? [[this.b.goal.x, this.b.goal.y]] : cornersOf(this.b).map((c) => c.at));
    this.view.expect(this.b.phase === 'player' && this.state !== 'place' ? expected(this.b) : []);
    if (this.def.goal.kind === 'free') this.view.aims(R.shut(this.b));
    // deep water says something only if somebody it concerns can be over it: ours for danger, the other side for a blow
    const flies = (ours: boolean) => this.b.units.some((u) => u.hp > 0 && !u.carriedBy && (u.side === 'enemy') !== ours && R.cls(u).type === 'fly'),
      deep = (k: number) => {
        const [x, y] = R.unkey(this.b, k);
        return this.b.rows[y]![x] === '~';
      };
    const ours = flies(true),
      blow = foe ? ours : flies(false),
      seen = new Map([...tiles].filter(([k, t]) => t === 'move' || (t === 'hit' ? blow : ours) || !deep(k)));
    this.view.light(seen, soft && !ours ? new Set([...soft].filter((k) => !deep(k))) : soft, !foe);
    this.app.wake();
  }
  /** tiles that always show: how far somebody comes whom nothing stops, and what guards see who haven't noticed anybody yet */
  private always(): Set<number> | undefined {
    const h = this.def.hunter ? R.byId(this.b, this.def.hunter) : undefined,
      v = R.views(this.b),
      s = new Set([
        ...(h && h.hp > 0 ? threat(this.b, h) : []),
        ...v,
        ...(gloomed(this.b) ?? []),
        ...this.words(),
        ...(this.def.prey && this.plan?.u === prey(this.b) ? clutches(this.b) : []),
      ]);
    return s.size ? s : undefined;
  }
  /** where a word can still take hold of somebody of the company */
  private words(): number[] {
    const P = this.state === 'idle' ? undefined : this.plan?.u;
    return (['stand', 'stop', 'swear'] as const).flatMap((w) => [...((P ? grip(this.b, P, w) : zone(this.b, w)) ?? [])]);
  }
  private threats() {
    const s = new Set<number>();
    for (const u of this.b.units) if (u.side === 'enemy' && u.hp > 0 && !this.hides(u)) for (const k of threat(this.b, u)) s.add(k);
    for (const k of this.always() ?? []) s.add(k);
    return s;
  }
  toggleDanger() {
    settings.danger = !settings.danger;
    keepSettings();
    this.light();
    this.top();
  }
  private around(x: number, y: number, r: [number, number], f: (k: number, x: number, y: number) => void) {
    for (let dx = -r[1]; dx <= r[1]; dx++)
      for (let dy = -(r[1] - Math.abs(dx)); dy <= r[1] - Math.abs(dx); dy++)
        if (Math.abs(dx) + Math.abs(dy) >= r[0] && R.inside(this.b, x + dx, y + dy)) f(R.key(this.b, x + dx, y + dy), x + dx, y + dy);
  }

  // ------------------------------------------------------------------ the story of a battle
  async run(fresh: boolean) {
    const b = this.b,
      d = this.def,
      L = this.first();
    play(d.song);
    if (fresh) {
      this.panel();
      this.view.look(L.x, L.y, true);
      const card = show(this.app.ui, el('div', 'chapter', el('span', {}, d.no), el('h1', {}, d.name), el('i', {}), el('p', {}, d.goalText)));
      await this.app.wait(0.3);
      void this.app.fade(0, 0.9);
      await this.app.wait(1.9);
      hide(card);
      await this.app.wait(0.25);
      if (d.opening && !this.heard) await this.tell(d.opening);
      const woken = d.held?.or.find(([id]) => R.byId(b, id) && !R.byId(b, id)!.held);
      if (woken) await this.tell(woken[1]);
      // where the foe is, once, before anybody has to decide
      const boss = b.units.find((u) => u.boss && u.hp > 0 && !this.hides(u));
      if (boss) {
        await this.view.show(boss.x, boss.y);
        await this.app.wait(0.7);
        await this.view.show(L.x, L.y);
      }
      await this.placing();
      await this.phase('player');
    } else {
      await this.app.fade(0, 0.5);
      // (the game may have been closed before the words about a corner were over)
      // (nor before somebody who was put down had been greeted)
      if (b.put) {
        await this.landing();
        if (!R.verdict(b)) this.keep(b);
      }
      if (b.phase === 'player' && !b.dawn && (await this.holds())) this.keep(b);
      if (await this.check()) return;
      if (b.dawn) await this.phase('player');
      else if (b.phase === 'player') {
        await this.instruct();
        this.idle();
      } else await this.others();
    }
  }
  /** before the first turn: who stands where */
  private async placing(): Promise<void> {
    const walls = bars(this.def).all;
    if (walls.length) await this.lesson('bars');
    if (this.def.split !== undefined) await this.lesson('banks');
    const free0 = (x: number, y: number) => walls.some(([i, j]) => i === x && j === y),
      barAt = (x: number, y: number) => free0(x, y) && this.b.rows[y]![x] === 'B';
    const free = standing(this.b),
      own = this.b.units.filter((u) => u.side === 'player'),
      spots = [...free, ...(this.def.split === undefined ? [] : own.map((u): [number, number] => [u.x, u.y]))].filter(
        ([x, y]) => R.terrain(this.b, x, y).cost.foot < 99,
      ),
      can = new Set(spots.map(([x, y]) => R.key(this.b, x, y)));
    const movable = own.filter((u) => can.has(R.key(this.b, u.x, u.y)));
    if (movable.length < 2 && !walls.length) return;
    return new Promise((ready) => {
      let first: Unit | null = null,
        bar: [number, number] | null = null;
      this.state = 'place';
      const paint = () =>
        this.light(
          new Map(
            spots
              .map(([x, y]) => [R.key(this.b, x, y), 'place'] as [number, Tint])
              .concat(walls.map(([x, y]) => [R.key(this.b, x, y), 'goal'] as [number, Tint])),
          ),
        );
      const note = () =>
        this.panel(
          el(
            'div',
            'card tip',
            el('b', 'name', 'Places'),
            el(
              'span',
              {},
              first
                ? `Tap where ${first.name} should stand.`
                : bar
                  ? 'Tap the gold tile where this barricade should stand.'
                  : walls.length
                    ? 'Tap two people to swap them. Tap a barricade and a gold tile to move it.'
                    : this.def.split !== undefined
                      ? 'The river parts the company. Tap two people or places to swap them, and choose who goes on which bank.'
                      : 'Tap two people or places to swap them.',
            ),
          ),
          el(
            'div',
            'keys',
            button(
              [sign('fight'), 'Begin'],
              () => {
                this.placeTap = null;
                this.view.unpoint();
                this.light(new Map());
                this.panel();
                ready();
              },
              { class: 'main', id: 'begin' },
            ),
          ),
        );
      this.placeTap = (x, y) => {
        const k = R.key(this.b, x, y),
          u = R.unitAt(this.b, x, y);
        if (bar) {
          const from = bar;
          bar = null;
          this.view.unpoint();
          if (free0(x, y) && !barAt(x, y) && !u) {
            carryBar(this.b, from, [x, y]);
            this.view.field.change(this.b.rows, R.seen(this.b));
            sfx('block');
            this.fx.dust([x + 0.5, 0.1, y + 0.9], 1, 1);
          }
          paint();
          note();
          return;
        }
        if (!first && barAt(x, y)) {
          bar = [x, y];
          this.view.point(x, y);
          sfx('pick');
          note();
          return;
        }
        if (first) {
          if (can.has(k) && (u || !u) && !(u && u === first)) {
            const a = first;
            if (u) {
              u.x = a.x;
              u.y = a.y;
            }
            a.x = x;
            a.y = y;
            sfx('pick');
            this.view.sync(this.b.units);
          }
          this.view.pieces.get(first.id)!.keen = false;
          first = null;
          this.view.unpoint();
          note();
          return;
        }
        if (u && u.side === 'player' && can.has(k)) {
          first = u;
          this.view.pieces.get(u.id)!.keen = true;
          this.view.point(x, y);
          sfx('pick');
          note();
        } else if (u) {
          this.panel(
            unitCard(u, { b: this.b }),
            el(
              'div',
              'keys',
              button(
                [sign('fight'), 'Begin'],
                () => {
                  this.placeTap = null;
                  this.light(new Map());
                  this.panel();
                  ready();
                },
                { class: 'main' },
              ),
            ),
          );
          this.reachOf(u);
        } else {
          paint();
          note();
        }
      };
      paint();
      note();
    });
  }
  private placeTap: ((x: number, y: number) => void) | null = null;

  /** a side's turn begins */
  private async phase(side: 'player' | 'enemy' | 'ally'): Promise<void> {
    const b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.view.unpoint();
    this.top();
    if (side !== 'player' && !b.units.some((u) => u.side === side && u.hp > 0 && !u.carriedBy) && side === 'ally') return this.phase('player');
    if (side === 'player') {
      await this.report();
      await this.turnGround();
      // (the river or the ground may have decided it: nobody is given a turn in a battle that is over, and none of it is kept as a turn to go back to)
      if (await this.check()) return;
    }
    const calm = !b.flags.alarm,
      named = side === 'player' ? call(b) : undefined,
      news = R.begin(b, side);
    this.view.sync(b.units);
    this.cover();
    this.top();
    this.light(new Map());
    if (side === 'player') {
      const L = named ?? this.first();
      play(this.def.song);
      void this.view.show(L.x, L.y);
      if (this.def.smoke || this.def.plates) void this.survey();
    }
    const name = { player: 'Your turn', enemy: this.def.friendly ? 'Their turn' : 'Enemy turn', ally: 'Allies' }[side];
    const flag = show(this.app.ui, el('div', `phase ${side}`, el('i', {}), el('b', {}, name), el('i', {})));
    sfx('turn');
    await this.app.wait(0.95 / settings.speed);
    hide(flag);
    for (const n of news) {
      const u = R.byId(b, n.id)!;
      if (n.lamp) {
        // (who did it stays in the dark)
        await this.view.show(...n.lamp);
        this.view.field.change(b.rows, R.seen(b));
        sfx('miss');
        await this.app.wait(0.6 / settings.speed);
        continue;
      }
      if (this.hides(u)) continue;
      await this.view.show(u.x, u.y);
      if (n.fixed) {
        this.fx.number(this.at(u), 'Stand!', 'hurt');
        sfx('block');
        await this.app.wait(0.6);
        continue;
      }
      if (n.rage) {
        this.fx.cast(this.at(u));
        sfx('charge');
        if (n.rage === 1) await notice(this.app, `${u.name} is alone now. They have never had to fight without each other before.`);
        else await this.app.wait(0.7);
        continue;
      }
      if (n.called) {
        this.fx.number(this.at(u), 'Called up!', 'hurt');
        sfx('warn');
        await this.app.wait(0.8 / settings.speed);
        continue;
      }
      if (n.told) {
        this.fx.number(this.at(u), 'Twice!', 'exp');
        sfx('gold');
        await this.app.wait(0.35);
        continue;
      }
      if (n.paper) {
        sfx('open');
        await notice(this.app, `The contract goes to ${u.name}.`);
        continue;
      }
      if (n.heal) (this.fx.heal(this.at(u)), sfx('heal'));
      this.fx.number(this.at(u), String(n.heal ?? n.hurt), n.heal ? 'heal' : 'hurt');
      await this.app.wait(0.55);
    }
    if (side === 'player') {
      if (this.def.breaks?.turn === b.turn) {
        sfx('warn');
        await notice(this.app, this.def.breaks.note);
      }
      const lamps = (this.def.lamps ?? []).filter(([t]) => t === b.turn);
      if (lamps.length) {
        this.view.field.change(b.rows, R.seen(b));
        for (const [, x, y] of lamps) await this.view.show(x, y);
        sfx('burn');
        await this.app.wait(0.7 / settings.speed);
      }
      const talked = this.def.events?.find((e) => e.turn === b.turn);
      if (talked) await this.tell(talked.scene);
      for (const a of arrivals(b, 'player', this.co)) {
        await this.arrive(a);
      }
      if (named) {
        const by = R.byId(b, this.def.names!.by)!;
        sfx('open');
        await notice(this.app, `${by.name} reads out a name: ${named.name}.`);
      }
      // one of the helpers may have walked to a corner
      await this.holds();
      if (await this.check()) return;
      delete b.dawn;
      b.untold = notices(b);
      if (b.untold?.includes('bare:0')) b.flags.bare = true;
      this.keep(b, true);
      await this.instruct();
      this.idle();
    } else {
      if (calm && b.flags.alarm) {
        this.top();
        this.light(new Map());
        sfx('turn');
        await notice(this.app, 'The guards have seen somebody. They all come now.');
      }
      for (const a of side === 'enemy' ? arrivals(b, 'enemy') : []) await this.arrive(a);
      await this.others();
    }
  }
  /** how many foes are near somebody's group */
  private pressed(group: number) {
    const own = this.b.units.filter((u) => u.group === group && u.hp > 0);
    return this.b.units.filter((v) => v.side === 'enemy' && v.hp > 0 && own.some((u) => R.dist(u, v) <= 6)).length;
  }
  /** one group and then the other, and it stays with the one that has more foes near */
  private async survey() {
    const [a, c] = leads(this.b).sort((p, q) => this.pressed(p.group!) - this.pressed(q.group!));
    if (!a || !c) return;
    await this.view.show(a.x, a.y);
    await this.app.wait(0.35);
    if (this.b.phase === 'player') await this.view.show(c.x, c.y);
  }
  /** the button that goes to the other group */
  private groups() {
    // (nobody left to move: the big button is all that counts)
    if ((!this.def.smoke && !this.def.plates) || !this.toMove().length) return null;
    const [cx, cy] = this.view.middle(),
      two = leads(this.b),
      far = [...two].sort((p, q) => R.dist(q, { x: cx, y: cy }) - R.dist(p, { x: cx, y: cy }))[0]!,
      n = this.toMove().filter((u) => u.group === far.group).length;
    return button(
      [sign('people'), this.waited ? far.name : `${far.name}'s group: ${n} left`],
      () => {
        void this.view.show(far.x, far.y).then(() => {
          if (this.state === 'idle') this.idle();
        });
      },
      { id: 'group', class: `group g${far.group}` },
    );
  }
  /** in the smoke: who stands beside a stack puts it out, and then everybody in it goes for the outline that was the nearest when the turn ended. True if that has decided the battle. */
  private async grope(): Promise<boolean> {
    const b = this.b,
      plan = blows(b),
      out = stamp(b);
    if (out.length) {
      for (const [x, y] of out) {
        await this.view.show(x, y);
        sfx('miss');
        this.fx.dust([x + 0.5, 0.2, y + 0.8], 1, 1);
      }
      this.view.field.change(b.rows, R.seen(b));
      this.cover();
      await this.app.wait(0.4 / settings.speed);
    }
    this.groping = true;
    for (const q of plan) {
      const l = lunge(b, q);
      if (!l) {
        const u = R.byId(b, q.id)!;
        if (u.hp > 0) {
          await this.view.show(u.x, u.y);
          this.fx.number(this.at(u), '...', 'exp');
          await this.app.wait(0.4 / settings.speed);
        }
        continue;
      }
      const { u, v, way } = l;
      await this.view.show(u.x, u.y, v.x, v.y);
      if (way.length > 1) await this.go(u, way);
      const w = grabbed(u, v);
      if (w) await this.strike(u, w, v);
      else {
        const from: [number, number] = [v.x, v.y];
        this.view.pieces.get(u.id)!.turnTo(v.x, v.y);
        sfx('block');
        if (shove(b, u, v)) await this.view.pieces.get(v.id)!.walk([from, [v.x, v.y]]);
        await this.app.wait(0.2);
      }
      if (await this.check()) {
        this.groping = false;
        return true;
      }
    }
    this.groping = false;
    return false;
  }
  /** the column walks on, all of it at once, and new people come in at the end of the road */
  private async tramp(a: Arrival) {
    const V = this.view,
      ways = a.ways!.filter((w) => V.pieces.has(w.id));
    if (ways.length) {
      const mid = this.first();
      await V.show(mid.x, this.def.column!.lanes[0]!);
      sfx('march');
      await Promise.all(
        ways.map(async (w) => {
          const p = V.pieces.get(w.id)!;
          await p.walk(w.off ? [...w.way, [-1, w.way.at(-1)![1]]] : w.way);
        }),
      );
    }
    V.sync(this.b.units);
    for (const u of a.units) V.pieces.get(u.id)!.fade = 0.01;
    if (a.units.length) await this.app.tween(0.25, (k) => a.units.forEach((u) => (V.pieces.get(u.id)!.fade = 0.5 * (1 - k))));
  }
  private async arrive(a: Arrival) {
    if (a.ways) return this.tramp(a);
    if (!a.units.length) return;
    const [u] = a.units;
    if (a.bell) {
      await this.view.show(...a.bell);
      sfx('bell');
      this.fx.cast(this.spot(...a.bell));
      await this.app.wait(0.9 / settings.speed);
    }
    await this.view.show(u!.x, u!.y);
    if (a.bell && this.b.turn <= this.def.bells!.first) await notice(this.app, 'The bell has called more of them.');
    if (a.note) await notice(this.app, a.note);
    this.view.sync(this.b.units);
    this.cover();
    for (const v of a.units) {
      const p = this.view.pieces.get(v.id)!;
      p.fade = 0.5;
      void this.app.tween(0.45, (k) => {
        p.fade = 0.5 * (1 - k);
      });
    }
    sfx('join');
    await this.app.wait(0.6);
    if (a.scene) await this.tell(a.scene);
  }
  /** everybody who isn't led by the player, one after the other */
  private async others() {
    const b = this.b,
      side = b.phase;
    if (side === 'player') return;
    if (side === 'enemy') play(this.def.foeSong ?? (this.def.friendly ? this.def.song : 'foe'));
    const tip = show(this.app.ui, el('div', 'hurry', 'Hold a finger down to speed this up'));
    for (const u of side === 'enemy' ? inOrder(b) : [...b.units]) {
      if (u.side !== side || u.hp <= 0 || u.done || u.carriedBy) continue;
      do {
        await this.carry(u, think(b, u));
        await this.swung();
        if (await this.check()) {
          hide(tip);
          return;
        }
      } while (again(u) && (await this.encore(u)));
      u.done = true;
    }
    hide(tip);
    this.hurry = false;
    if (side === 'enemy') {
      const lit = relight(b);
      if (lit.length) {
        for (const [x, y] of lit) {
          await this.view.show(x, y);
          this.fx.fire(this.spot(x, y));
        }
        sfx('burn');
        this.view.field.change(b.rows, R.seen(b));
        this.cover();
        await this.app.wait(0.5 / settings.speed);
      }
      if (b.units.some((u) => u.side === 'ally' && u.hp > 0 && !u.carriedBy)) return this.phase('ally');
    }
    b.turn++;
    if (await this.check()) return;
    // their turn counts from here on, also if the game is closed before the report has been read
    b.dawn = true;
    this.keep(b);
    await this.phase('player');
  }
  /** paid in advance: a coin over the head, and the same again */
  private async encore(u: Unit) {
    u.spent = 0;
    if (this.hides(u)) return true;
    this.fx.number(this.at(u), 'AGAIN!', 'exp');
    sfx('gold');
    await this.app.wait(0.35 / settings.speed);
    return true;
  }
  private async carry(u: Unit, o: Order) {
    const b = this.b,
      p = this.view.pieces.get(u.id)!,
      end = o.path[o.path.length - 1]!,
      still = o.path.length < 2 && o.act.kind === 'wait';
    if (still) return;
    // what happens in the dark isn't shown: they are simply somewhere else afterwards
    if (this.hides(u) && o.act.kind === 'wait' && !o.path.some(([x, y]) => this.seen?.has(R.key(b, x, y)))) {
      [u.x, u.y] = end;
      p.place(u.x, u.y);
      return;
    }
    if (this.hides(u)) {
      this.lost.delete(u.id);
      this.view.veil(this.seen, this.lost);
    }
    await this.view.show(u.x, u.y, ...end);
    if (o.path.length > 1) {
      p.keen = true;
      await this.app.wait(0.12 / settings.speed);
      await this.go(u, o.path);
      p.keen = false;
    }
    if (o.act.kind !== 'attack') this.cover();
    const A = o.act;
    if (A.kind === 'attack') await this.strike(u, u.items.find((c) => c === A.weapon) ?? u.items[0]!, R.byId(b, A.target)!);
    else if (A.kind === 'staff') await this.mend(u, A.staff, R.byId(b, A.target)!);
    else if (A.kind === 'grab') {
      const v = R.byId(b, A.target)!;
      p.turnTo(v.x, v.y);
      await this.view.pieces.get(v.id)!.walk([
        [v.x, v.y],
        [u.x, u.y],
      ]);
      R.rescue(u, v);
      this.view.sync(b.units);
      sfx('pick');
      this.top();
      await notice(this.app, `${v.name} is being carried off! The red dots show the way they will take, three tiles a turn.`);
    } else if (A.kind === 'gone') {
      b.flags.taken = true;
      await this.vanish(u);
    } else if (A.kind === 'raze' && R.letter(b, A.x, A.y) === 'Q') {
      b.flags[`seen:${A.x},${A.y}`] = true;
      sfx('door');
      this.fx.dust([A.x + 0.5, 0.1, A.y + 0.8], 1, 1);
      await this.app.wait(0.4);
      R.setLetter(b, A.x, A.y, 'q');
      this.view.field.change(b.rows, R.seen(b));
      this.top();
      await notice(this.app, 'A gryphon has been hauled away.');
    } else if (A.kind === 'raze') {
      b.flags[`seen:${A.x},${A.y}`] = true;
      b.flags.razed = true;
      this.fx.fire(this.spot(A.x, A.y));
      sfx('burn');
      await this.app.wait(0.5);
      R.setLetter(b, A.x, A.y, 'r');
      this.view.field.change(b.rows, R.seen(b));
      this.top();
      await notice(this.app, 'A village has been burned down.');
    } else if (A.kind === 'loot') {
      R.rob(b, u, A.x, A.y);
      sfx('chest');
      this.view.field.change(b.rows);
      await notice(this.app, `${u.name} has emptied a chest.`);
    } else if (A.kind === 'smash') {
      p.turnTo(A.x, A.y);
      await this.app.tween(0.16, (k) => p.nudge.set(Math.sign(A.x - u.x) * 0.3 * k, 0, Math.sign(A.y - u.y) * 0.3 * k));
      p.nudge.set(0, 0, 0);
      smash(b, A.x, A.y);
      sfx('block');
      this.fx.dust([A.x + 0.5, 0.1, A.y + 0.7], 1, 1);
      this.view.field.change(b.rows);
      await this.app.wait(0.4);
      p.rest();
    } else if (A.kind === 'meet') {
      const v = R.byId(b, A.target)!;
      p.turnTo(v.x, v.y);
      await this.greet(v, () => found(b, v, u));
      await this.together(v, u);
    } else if (A.kind === 'leave' && u.side === 'ally') {
      await this.vanish(u);
      R.depart(b, u);
      this.view.sync(b.units);
      this.top();
      await notice(this.app, this.def.flow ? `${u.name} made it across.` : `${u.name} got through.`);
    } else if (A.kind === 'leave') {
      await this.vanish(u);
      escape(b, u);
      this.view.sync(b.units);
      this.top();
      await notice(this.app, `${u.name} got away.`);
    } else await this.app.wait(0.08);
  }
  private async go(u: Unit, way: [number, number][]) {
    const end = way[way.length - 1]!;
    this.trail = u.id;
    await this.view.pieces.get(u.id)!.walk(way);
    this.trail = null;
    u.x = end[0];
    u.y = end[1];
    if (u.carries) {
      const c = R.byId(this.b, u.carries)!;
      c.x = u.x;
      c.y = u.y;
    }
  }
  private spot(x: number, y: number): [number, number, number] {
    const h = this.view.field.land.height(x + 0.5, y + 0.6);
    return [x + 0.5, h, y + 0.6];
  }
  private at(u: Unit) {
    const p = this.view.pieces.get(u.id);
    return p
      ? ([p.x + 0.5, this.view.field.land.height(p.x + 0.5, p.y + 0.7) + this.view.deck(p.x, p.y) + (p.flies ? 0.34 : 0), p.y + 0.7] as [
          number,
          number,
          number,
        ])
      : this.spot(u.x, u.y);
  }

  // ------------------------------------------------------------------ fighting
  private async strike(a: Unit, w: Carried, d: Unit) {
    const b = this.b,
      q = this.def.quotes ?? {},
      great = [a, d].some((u) => u.boss);
    if (great) play('boss');
    this.view.unpoint();
    this.light(new Map());
    for (const u of [a, d])
      if (u.boss && q[u.id]?.fight && !this.quoted.has(u.id)) {
        this.quoted.add(u.id);
        await talk(this.app, [[u.id, q[u.id]!.fight!]], this);
      }
    const A = structuredClone(a),
      D = structuredClone(d),
      odds = R.forecast(b, a, w, d),
      pa = this.view.pieces.get(a.id)!,
      pd = this.view.pieces.get(d.id)!;
    pa.turnTo(d.x, d.y);
    if (!pd.rides) pd.turnTo(a.x, a.y);
    const had = b.paper?.got.length,
      f = R.fight(b, a, w, d);
    this.seal(); // before the scene shows how it went, and before any last words
    if (this.full) {
      this.away = true;
      this.bar.classList.add('gone');
      this.dock.classList.add('gone');
      await duel(this.app, this, { a: A, d: D, f, odds, ground: [R.letter(b, A.x, A.y), R.letter(b, D.x, D.y)] });
      this.away = false;
      this.bar.classList.remove('gone');
      this.dock.classList.remove('gone');
    } else await this.quick(a, d, f);
    const woke = (f.woke ?? []).map((id) => R.byId(b, id)!);
    for (const id of f.dead) {
      const u = R.byId(b, id)!;
      await this.last(u);
      if (u.lord && b.goal.kind === 'moot') {
        const won = wonOver(b);
        this.top();
        await notice(
          this.app,
          won.includes(id)
            ? `${u.name} is out of the fight, but the promise still counts.`
            : `${u.name} is out of the fight, and can't be asked any more. You need ${b.goal.need} lords, and ${listening(b) < b.goal.need ? `only ${listening(b)} are left` : `${listening(b)} can still say yes`}.`,
        );
      }
    }
    for (const v of woke) this.view.pieces.get(v.id)!.hidden = this.view.unseen.has(v.id); // they are still seen for a moment
    if (b.paper && b.paper.got.length !== had && b.goal.kind === 'paper') {
      const left = b.goal.pages - b.paper.got.length;
      sfx('chest');
      this.top();
      if (left > 0) await notice(this.app, `That is one page! ${left > 1 ? `The other ${left} go` : 'The last one goes'} to ${R.byId(b, b.paper.by)!.name}.`);
    }
    if (f.turned) {
      for (const id of f.turned) this.fx.number(this.at(R.byId(b, id)!), '!', 'hurt');
      sfx('warn');
      await this.app.wait(0.7 / settings.speed);
    }
    if (f.stirred) await this.stir(f.stirred);
    if (f.stung) await this.stung(R.byId(b, f.stung.id)!, f.stung.won);
    if (f.left) {
      const u = R.byId(b, f.left)!,
        say = this.def.quotes?.[u.id]?.leaves;
      if (say) await talk(this.app, [[u.id, say]], this);
      const p = this.view.pieces.get(u.id)!;
      p.hidden = false;
      await this.vanish(u);
      this.view.sync(b.units);
      await notice(this.app, `${u.name} rides off.`);
    }
    if (woke.length) await this.woken(woke);
    if (f.roused?.length) {
      this.view.sync(b.units);
      for (const id of f.roused) this.fx.number(this.at(R.byId(b, id)!), '!', 'hurt');
      sfx('warn');
      await this.app.wait(0.5);
      await notice(this.app, f.roused.length === 1 ? 'The noise has woken one of the sleepers.' : `The noise has woken ${f.roused.length} of the sleepers.`);
    }
    this.view.sync(b.units);
    if (b.phase !== 'player') this.cover();
    pa.rest();
    pd.rest();
    for (const e of f.exp) {
      const u = R.byId(b, e.id)!;
      const up = f.ups.find((x) => x.id === e.id);
      await this.learned(u, { exp: e.n, from: e.from, up, stored: e.stored });
    }
    for (const r of f.ranks)
      if (R.byId(b, r.id)!.side === 'player')
        await this.news(
          r.id,
          `${R.byId(b, r.id)!.name} reached rank ${r.rank} with ${{ sword: 'swords', lance: 'lances', axe: 'axes', bow: 'bows', anima: 'the elements', light: 'light', dark: 'the dark', staff: 'staves' }[r.kind]}.`,
        );
    for (const x of f.blows)
      if (x.broke) {
        const u = x.by === 'a' ? a : d;
        if (u.side === 'player') await this.news(u.id, `${u.name}'s ${x.broke} broke.`);
      }
    if (great && !R.verdict(b)) play(b.phase === 'enemy' && !this.def.friendly ? (this.def.foeSong ?? 'foe') : this.def.song);
    for (const q of f.drops ?? []) {
      const u = R.byId(b, q.to)!;
      if (this.brief) await this.news(u.id, this.gotText(u, q.item, q.wagon), q.item);
      else await this.got(u, q.item, q.wagon);
    }
  }
  /** what somebody has learned, the level it brought and what was put aside; without battle scenes a number over the head has to do */
  private async learned(u: Unit, { exp: n, from, up, stored }: R.Earned) {
    if (this.full) await gained(this.app, u, n, from);
    else if (n > 0 && u.hp > 0) {
      this.fx.number(this.at(u), `+${n} EXP`, 'exp');
      if (up) await this.app.wait(0.5);
    }
    if (up) await this.grown(u, up);
    if (!stored) return;
    if (this.full) await putAside(this.app, u, stored);
    else if (u.hp > 0) this.fx.number(this.at(u), `+${stored} EXP`, 'exp');
  }
  /** a new level: at once, or in the report */
  private async grown(u: Unit, up: R.LevelUp) {
    if (!this.brief) return levelUp(this.app, u, up);
    const list = (this.b.report ??= []),
      old = list.find((n) => n.who === u.id && n.level),
      gains = { ...(old?.gains ?? {}) };
    for (const [k, v] of Object.entries(up.gains) as [keyof typeof gains, number][]) gains[k] = (gains[k] ?? 0) + v;
    if (old) {
      old.level = up.level;
      old.gains = gains;
    } else list.push({ who: u.id, level: up.level, gains });
    sfx('level');
  }
  private async news(who: string, text: string, item?: string) {
    if (this.brief) (this.b.report ??= []).push({ who, text, item });
    else await notice(this.app, text);
  }
  private async report() {
    const list = this.b.report;
    if (!list?.length) return;
    await reportPage(this.app, this.b, list);
    delete this.b.report;
  }
  /** a leader has been brought down to a notch and answers: a word over the head, and then whoever goes somewhere goes there */
  private async stir(s: Stirred) {
    const u = R.byId(this.b, s.id)!;
    sfx('warn');
    this.watched = u.id;
    this.fx.number(this.at(u), STIR[s.does], 'exp');
    await this.app.wait(0.7 / settings.speed);
    const to = s.moved[0]?.way.at(-1);
    if (to) {
      await this.view.show(u.x, u.y, ...to);
      await Promise.all(s.moved.map((m) => this.view.pieces.get(m.id)!.walk(m.way)));
      this.cover();
      this.view.sync(this.b.units);
    }
    await this.app.wait(0.25 / settings.speed);
    this.watched = null;
  }
  /** a lord has been struck by the wrong people, and thinks about it */
  private async stung(v: Unit, won: boolean) {
    const s = this.def.lords![v.id]!;
    this.top();
    await this.tell(s.stung);
    if (won) {
      await this.tell(s.won);
      await this.persuaded(v);
    }
  }
  /** one more lord has heard enough */
  private async persuaded(v: Unit) {
    const g = this.def.goal,
      n = wonOver(this.b).length,
      need = g.kind === 'moot' ? g.need : 0;
    this.top();
    this.light();
    sfx('join');
    this.fx.cast(this.at(v));
    await notice(
      this.app,
      `${v.name} is with you.${n === need ? ` That is enough. ${this.first().lead ? this.first().name : leadName()} can speak from the stone in the middle now.` : n < need ? ` ${need - n} more.` : ''}`,
    );
  }
  /** their captain has fallen: the tin goes out of their eyes, and they leave the field */
  private async woken(list: Unit[]) {
    const b = this.b;
    for (const v of list) this.fx.heal(this.at(v));
    sfx('heal');
    await this.app.wait(0.9);
    await notice(
      this.app,
      `The tin goes out of ${list.length === 1 ? "the last soldier's" : "the soldiers'"} eyes. ${list.length === 1 ? 'One Sworn puts down a weapon' : `${list.length} Sworn put down their weapons`} and won\'t fight any more.`,
    );
    for (const v of list) {
      const p = this.view.pieces.get(v.id);
      if (p) p.fade = 0.7;
    }
    await this.app.tween(0.6, (k) => {
      for (const v of list) {
        const p = this.view.pieces.get(v.id);
        if (p) p.fade = 0.7 * (1 - k) + 0.01;
      }
    });
    for (const v of list) {
      const p = this.view.pieces.get(v.id);
      if (p) p.fade = 0;
    }
    this.view.sync(b.units);
  }
  /** who can be heard on the field right now */
  private present() {
    onField(
      this.b,
      this.co.units.map((u) => u.id),
    );
    return company;
  }
  /** a scene in the middle of the battle: whoever isn't standing on the field has nothing to say */
  private tell(scene: string) {
    this.present();
    return talk(this.app, scene, this);
  }
  /** joined in the middle of this battle, and comes along after it whatever happens (`homecoming`) */
  private safe(u: Unit) {
    return promised(this.b.id).includes(u.id) && !this.co.units.some((v) => v.id === u.id);
  }
  /** last words, and gone */
  private async last(u: Unit) {
    const q = this.def.quotes?.[u.id]?.dies ?? this.def.quotes?.[u.id]?.hurts,
      own = u.side === 'player' && !this.b.casual && !this.def.friendly && !this.safe(u) ? (CAST[u.id]?.dies ?? CAST[u.id]?.hurts) : CAST[u.id]?.hurts;
    if (q) await talk(this.app, [[u.id, q]], this);
    else if (own) await talk(this.app, [[u.id, own ?? '', 'sad']], this);
    await this.vanish(u);
    if (u.side === 'player' && (isTrial(this.b) || this.def.blunt)) {
      this.top();
      if (!R.verdict(this.b)) await notice(this.app, `${u.name} ${this.def.blunt ? 'sits the rest of this battle out' : 'is down'}.`);
    }
    // whoever they had over their shoulder is free again
    const p = prey(this.b);
    if (p && u.ai === 'grab') {
      this.view.sync(this.b.units);
      if (u.x === p.x && u.y === p.y && !p.carriedBy) await notice(this.app, `${p.name} is free, and can act again in your next turn.`);
    }
  }
  private async vanish(u: Unit, sound: 'fall' | null = 'fall') {
    const p = this.view.pieces.get(u.id);
    if (!p) return;
    if (sound) sfx(sound);
    p.fade = 0.7;
    await this.app.tween(0.6, (k) => {
      p.fade = 0.7 * (1 - k) + 0.01;
    });
    p.hidden = true;
    p.fade = 0;
    this.view.sync(this.b.units.filter((v) => v !== u || v.hp > 0));
  }
  /** a fight shown on the map itself */
  private async quick(a: Unit, d: Unit, f: R.Fight) {
    if (f.halved) {
      this.fx.number(this.at(d), 'Halved!', 'miss');
      sfx('block');
      await this.app.wait(0.5 / settings.speed);
    }
    const pa = this.view.pieces.get(a.id)!,
      pd = this.view.pieces.get(d.id)!;
    this.shown.set(a.id, f.hpA0).set(d.id, f.hpD0);
    this.watched = null;
    for (const x of f.blows) {
      const [p, q, v] = x.by === 'a' ? [pa, pd, d] : [pd, pa, a],
        dx = Math.sign(q.x - p.x),
        dy = Math.sign(q.y - p.y),
        w = x.by === 'a' ? f.wa : f.wd,
        far = f.far,
        magic = w && R.item(w).magic;
      await this.app.tween(0.14 / settings.speed, (k) => p.nudge.set(-dx * 0.12 * k, 0, -dy * 0.12 * k));
      const reach = far ? 0.12 : 0.46;
      const lunge = this.app.tween(0.09 / settings.speed, (k) => p.nudge.set(dx * (-0.12 + (reach + 0.12) * k), 0, dy * (-0.12 + (reach + 0.12) * k)));
      await lunge;
      if (far) {
        this.fx.shot(this.at(x.by === 'a' ? a : d), this.at(v), w!);
        await this.app.wait(0.22 / settings.speed);
      }
      if (x.hit) {
        this.fx.hit([this.at(v)[0], this.at(v)[1] + 0.62, this.at(v)[2]], x.crit, 0.85, dx);
        if (magic) this.fx.spell(this.at(v), w!);
        q.hurt = x.crit ? 0.4 : 0.22;
        this.shown.set(a.id, x.hpA).set(d.id, x.hpD);
        this.fx.number(this.at(v), x.dmg ? String(x.dmg) : '0', x.crit ? 'crit' : 'hurt');
        sfx(x.dmg ? (x.crit ? 'crit' : 'hit') : 'block');
        if (x.crit) await this.shake();
      } else {
        this.fx.number(this.at(v), 'Miss', 'miss');
        sfx('miss');
        const sx = q.nudge.x;
        await this.app.tween(0.12, (k) => {
          q.nudge.x = sx + dx * 0.25 * Math.sin(k * Math.PI);
        });
      }
      await this.app.tween(0.16 / settings.speed, (k) => p.nudge.set(dx * reach * (1 - k), 0, dy * reach * (1 - k)));
      p.nudge.set(0, 0, 0);
      q.nudge.set(0, 0, 0);
      await this.app.wait(0.34 / settings.speed);
    }
    this.shown.clear();
  }
  private async shake() {
    await this.app.tween(0.22, (k) => {
      this.app.stage.shake = k >= 1 ? [0, 0] : [Math.round(Math.sin(k * 40) * 3 * (1 - k)), Math.round(Math.cos(k * 33) * 2 * (1 - k))];
    });
  }
  private async mend(u: Unit, c: Carried, v: Unit) {
    const staff = c.id,
      before = v.hp,
      r = R.heals(this.b, u, c, v),
      p = this.view.pieces.get(u.id)!;
    helped(u);
    this.seal();
    p.turnTo(v.x, v.y);
    p.keen = true;
    this.fx.cast(this.at(u));
    sfx('charge');
    await this.app.wait(0.45);
    void staff;
    void before;
    this.fx.heal(this.at(v));
    sfx('heal');
    this.watched = v.id;
    if (r.n) this.fx.number(this.at(v), String(r.n), 'heal');
    await this.app.wait(0.8);
    this.watched = null;
    p.keen = false;
    p.rest();
    await this.learned(u, r);
    if (r.broke) await this.news(u.id, `${u.name}'s ${r.broke} is used up.`);
  }

  // ------------------------------------------------------------------ the player's turn
  private idle() {
    this.state = 'idle';
    this.plan = null;
    this.aim = null;
    this.watched = null;
    this.levers = [];
    this.view.arrow.mesh.visible = false;
    this.view.unpoint();
    this.light(new Map());
    this.app.wake();
    this.top();
    for (const p of this.view.pieces.values()) p.keen = false;
    const mine = this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy),
      open = mine.filter((u) => !u.done);
    if (!open.length && settings.autoEnd && !this.def.smoke) {
      // (in the smoke the lines on the map have to be seen first)
      void this.lastCall();
      return;
    }
    this.quiet(
      el(
        'div',
        'card tip',
        el('b', 'name', open.length === mine.length ? 'Your turn' : `${open.length} left to move`),
        el('span', {}, 'Tap one of your people, or hold a finger on anyone to read about them.'),
      ),
      !open.length,
    );
  }
  /** nobody is left to move: after a wait there is a moment to take it back before the turn ends by itself */
  private async lastCall() {
    const w = this.waited;
    if (!w) return this.finishTurn(true);
    this.panel(
      el('div', 'card tip', el('b', 'name', 'The turn ends'), el('span', {}, 'Everybody has had their turn.')),
      el(
        'div',
        'keys',
        this.undo()!,
        button([sign('end'), 'End turn'], () => void this.finishTurn(true), { class: 'main', id: 'end' }),
      ),
    );
    await this.app.wait(1.6);
    if (this.waited === w && this.state === 'idle' && !document.querySelector('#ui .veil:not(.out)')) await this.finishTurn(true);
  }
  private toMove() {
    return this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && !u.done);
  }
  /** who was looked at last, so that the button for the next person goes round instead of back to the first */
  private looked: string | null = null;
  private nextOne() {
    const all = this.b.units,
      open = this.toMove();
    if (!open.length || (this.state !== 'idle' && this.state !== 'picked')) return;
    const from = all.findIndex((u) => u.id === this.looked),
      u = [...all.slice(from + 1), ...all.slice(0, from + 1)].find((v) => open.includes(v))!;
    this.talkTo.clear();
    this.pick(u);
    void this.view.show(u.x, u.y);
  }
  /** a card with that button at its side */
  private withNext(card: HTMLElement): HTMLElement {
    card.classList.add('nexty');
    card.append(button([sign('next'), el('small', {}, 'Next')], () => this.nextOne(), { class: 'nextone', id: 'nextone' }));
    return card;
  }
  /** the bottom of the screen while nobody is picked */
  private quiet(card: HTMLElement, all = !this.toMove().length) {
    if (!all && !card.classList.contains('unit')) this.withNext(card);
    this.panel(
      card,
      el(
        'div',
        'keys',
        this.groups(),
        this.undo(),
        button([sign('end'), 'End turn'], () => void this.finishTurn(), { class: all ? 'main pulse' : 'main', id: 'end' }),
      ),
    );
  }
  private async finishTurn(sure = false) {
    if (this.state !== 'idle') return;
    const open = this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && !u.done);
    if (!sure && open.length) {
      this.state = 'busy';
      const ok = await this.ask(`${open.length === 1 ? `${open[0]!.name} can` : `${open.length} people can`} still do something.`, 'End turn', 'Not yet');
      this.state = 'idle';
      if (!ok) return;
    }
    this.state = 'busy';
    this.waited = null;
    if (sure) await this.app.wait(0.25);
    const turned = winds(this.b);
    R.endTurn(this.b);
    if (this.def.smoke && (await this.grope())) return;
    if (turned) {
      this.top();
      sfx('door');
      for (const [x, y] of R.spots(this.b.goal)) if (R.unitAt(this.b, x, y)) this.fx.dust([x + 0.5, 0.1, y + 0.6], 1, 1);
      await this.app.wait(0.6 / settings.speed);
      if (await this.check()) return;
    }
    for (const u of this.b.units) if (u.side === 'player') u.done = false;
    this.view.sync(this.b.units);
    await this.phase('enemy');
  }
  ask(text: string, yes: string, no: string): Promise<boolean> {
    return new Promise((r) => {
      const veil = show(this.app.ui, el('div', 'veil')),
        end = (v: boolean) => {
          hide(veil);
          r(v);
        };
      veil.append(
        el(
          'div',
          'ask',
          el('p', {}, quotes(text)),
          el(
            'div',
            'keys',
            button(no, () => end(false), { id: 'no' }),
            button(yes, () => end(true), { class: 'main', id: 'yes' }),
          ),
        ),
      );
    });
  }

  tap(sx: number, sy: number) {
    if (this.away || this.state === 'busy') return;
    const [x, y] = this.gate(...this.pickTile(sx, sy));
    if (!R.inside(this.b, x, y)) {
      if (this.state === 'picked') this.unpick();
      else if (this.state === 'idle') this.idle();
      return;
    }
    if (this.placeTap) return this.placeTap(x, y);
    if (this.state === 'idle') return this.tapIdle(x, y);
    if (this.state === 'drop') return this.tapDrop(x, y);
    if (this.state === 'point') {
      // (whoever can't be meant says why, or a tap that does nothing looks like a fault)
      const C = this.chosen!,
        // (a tap on somebody's head lands on the tile behind them, where somebody else may stand)
        fy = this.app.stage.tileAt(sx, sy)[1],
        head = C.list.find((q) => q.x === x && q.y === y + 1 && fy - Math.floor(fy) > 0.45),
        at = this.who(x, y),
        v = at && C.list.includes(at) ? at : (head ?? at);
      if (!v || (v === C.v && !C.no)) return;
      const no = C.list.includes(v) ? '' : C.why(v);
      if (!no) C.v = v;
      C.no = no;
      sfx(no ? 'tap' : 'pick');
      this.showSpot();
      return;
    }
    if (this.state === 'aim') {
      const v = this.who(x, y);
      if (v && this.aim!.list.includes(v)) {
        if (v === this.aim!.d) return;
        this.aim!.d = v;
        sfx('pick');
        this.showAim();
      } else this.tapAim(x, y, v);
      return;
    }
    this.tapPlan(x, y);
  }
  /** a village is two tiles wide and deep, and its gate is only one of them: a tap on any part of it means the gate, except for somebody who can fly to just that spot */
  private gate(x: number, y: number): [number, number] {
    if (
      R.letter(this.b, x, y) !== 'v' ||
      !R.inside(this.b, x, y) ||
      R.unitAt(this.b, x, y) ||
      (this.state === 'picked' && this.plan!.reach.has(R.key(this.b, x, y)))
    )
      return [x, y];
    return (
      (
        [
          [1, 1],
          [0, 1],
          [1, 0],
        ] as const
      )
        .map(([i, j]) => [x + i, y + j] as [number, number])
        .find(([i, j]) => R.inside(this.b, i, j) && 'Vr'.includes(R.letter(this.b, i, j))) ?? [x, y]
    );
  }
  /** people are taller than their tile: a tap on somebody's head means them, unless something else is right there */
  private pickTile(sx: number, sy: number): [number, number] {
    const [x, y] = this.view.tile(sx, sy);
    const u = R.inside(this.b, x, y) && this.who(x, y);
    if (u || !R.inside(this.b, x, y + 1)) return [x, y];
    const below = this.who(x, y + 1),
      [, fy] = this.app.stage.tileAt(sx, sy),
      into = fy - Math.floor(fy);
    return below && into > 0.45 && !this.lit.has(R.key(this.b, x, y)) ? [x, y + 1] : [x, y];
  }
  private tapIdle(x: number, y: number) {
    const u = this.who(x, y);
    this.view.point(x, y);
    this.watched = u?.id ?? null;
    this.app.wake();
    if (u && u.side === 'player' && !u.done) return this.pick(u);
    sfx('tap');
    if (u) {
      this.reachOf(u);
      this.quiet(unitCard(u, { b: this.b }));
    } else {
      this.levers = 'Yy'.includes(R.letter(this.b, x, y)) ? turns(this.b, x, y) : [];
      this.light(new Map());
      this.quiet(groundCard(this.b, x, y));
    }
  }
  /** what somebody could do next turn */
  private reachOf(u: Unit) {
    const m = new Map<number, Tint>();
    for (const k of threat(this.b, u)) m.set(k, 'hit');
    this.levers = [];
    if (u.ai !== 'hold' && u.ai !== 'none') for (const k of ground(this.b, u).keys()) m.set(k, 'move');
    this.light(m, true);
  }
  private pick(u: Unit, canto = u.past === 'ride') {
    sfx('pick');
    this.state = 'picked';
    this.looked = u.id;
    if (!canto) void this.lesson('move');
    const { stop, all } = R.reach(this.known(), u),
      foes = new Set<string>(),
      friends = new Set<string>(),
      m = new Map<number, Tint>(),
      ws = canto ? [] : R.weapons(u),
      st = canto ? [] : R.staves(u);
    for (const k of stop.keys()) {
      const [x, y] = R.unkey(this.b, k);
      for (const w of ws)
        this.around(x, y, R.item(w).range!, (q) => {
          if (!stop.has(q)) m.set(q, 'hit');
        });
      if (!ws.length)
        for (const s of st)
          this.around(x, y, R.item(s).range!, (q) => {
            if (!stop.has(q) && !m.has(q)) m.set(q, 'help');
          });
    }
    for (const v of this.b.units) {
      if (v.hp <= 0 || v.carriedBy || this.hides(v)) continue;
      const at = (r: [number, number]) =>
        [...stop.keys()].some((k) => {
          const [x, y] = R.unkey(this.b, k),
            n = R.dist({ x, y }, v);
          return n >= r[0] && n <= r[1];
        });
      if (R.foes(u, v) && ws.some((w) => at(R.item(w).range!))) foes.add(v.id);
      if (v !== u && !R.foes(u, v) && !apart(u, v) && st.some((s) => R.canHelp(s, v) && at(R.item(s).range!))) friends.add(v.id);
    }
    for (const k of all.keys()) m.set(k, 'move');
    for (const id of friends) {
      const v = R.byId(this.b, id)!;
      m.set(R.key(this.b, v.x, v.y), 'help');
    }
    this.plan = { u, reach: stop, from: [u.x, u.y], spent: u.spent, canto, foes, friends };
    for (const p of this.view.pieces.values()) p.keen = p.u.id === u.id;
    this.watched = u.id;
    this.view.point(u.x, u.y);
    this.light(m);
    this.view.arrow.mesh.visible = false;
    const card = unitCard(u, {
      b: this.b,
      ...(canto && u.knack === 3 && { note: `${u.name} has helped, and may still walk. Tap a blue tile, or Stay.` }),
    });
    if (!canto && this.toMove().length > 1) this.withNext(card);
    this.panel(
      card,
      el(
        'div',
        'keys',
        button([sign('back'), canto ? 'Stay' : 'Back'], () => (canto ? this.rest() : this.unpick()), { sound: 'back', id: 'back' }),
        !canto && button([sign('menu'), 'Act here'], () => this.toMenu(), { id: 'here' }),
      ),
    );
    if (u.past === 'busy') return this.toMenu();
    this.talkTo = new Set(canto ? [] : R.talksOf(this.b, u).map((t) => t.b));
    if (!canto) for (const v of this.b.units) if (canName(this.b, u, v) || canCall(this.b, u, v)) this.talkTo.add(v.id);
  }
  private unpick() {
    sfx('back');
    this.talkTo.clear();
    this.idle();
  }
  back() {
    if (document.querySelector('.veil')) return false;
    if (this.state === 'aim') {
      this.toMenu();
      return true;
    }
    if (this.state === 'drop') {
      this.toMenu();
      return true;
    }
    if (this.state === 'point') {
      this.chosen!.done(null);
      return true;
    }
    if (this.state === 'menu') {
      if (this.left && !this.loose)
        void this.ask(`${this.plan!.u.name} can't walk back any more. Is this turn over for ${this.plan!.u.name}?`, 'Yes, done', 'Not yet').then((ok) => {
          if (ok && this.state === 'menu') void this.takeBack();
        });
      else void this.takeBack();
      return true;
    }
    if (this.state === 'picked') {
      if (this.plan!.canto) this.rest();
      else this.unpick();
      return true;
    }
    if (this.state === 'idle' || this.state === 'place') {
      this.menu();
      return true;
    }
    return false;
  }
  private tapPlan(x: number, y: number) {
    const P = this.plan!,
      u = P.u,
      k = R.key(this.b, x, y),
      v = this.who(x, y);
    if (v === u && this.state === 'picked') {
      if (P.canto) return this.rest();
      return this.toMenu();
    }
    if (this.state === 'menu' && v && v !== u) {
      // from here
      const near = this.targets(u);
      if (near.foes.includes(v)) return this.toAim(v, 'attack', near.foes);
      if (near.friends.includes(v)) return this.toAim(v, 'staff', near.friends);
    }
    if (this.still) return; // the walk is over
    if (v && P.foes.has(v.id)) return void this.reachFor(v, 'attack');
    if (v && P.friends.has(v.id)) return void this.reachFor(v, 'staff');
    if (v && v.side === 'player' && v !== u && !v.done && !this.moved && !P.canto) {
      this.talkTo.clear();
      this.view.point(v.x, v.y);
      return this.pick(v);
    }
    if (v && v !== u) {
      if (P.canto || this.state === 'menu') return;
      this.unpick();
      return this.tapIdle(x, y);
    }
    if (P.reach.has(k)) return void this.walk(x, y);
    if (this.state === 'menu') return;
    if (P.canto) return;
    // out of reach: nobody is picked any more, and the card of the tile says why
    const far = tooFar(this.b, u, x, y);
    this.unpick();
    this.view.point(x, y);
    this.quiet(groundCard(this.b, x, y, far));
  }
  private get moved() {
    const P = this.plan!;
    return P.u.x !== P.from[0] || P.u.y !== P.from[1];
  }
  private async walk(x: number, y: number, then?: () => void) {
    const P = this.plan!,
      u = P.u,
      k = R.key(this.b, x, y);
    this.state = 'busy';
    this.panel();
    sfx('tap');
    const p = this.view.pieces.get(u.id)!,
      way = R.path(this.b, P.reach, x, y),
      // somebody stands in the dark on the way there
      wall = way.findIndex(([i, j], n) => n > 0 && !!R.unitAt(this.b, i, j) && !this.who(i, j));
    let met: Unit | undefined;
    if (wall > 0) {
      met = R.unitAt(this.b, ...way[wall]!);
      let n = wall - 1;
      while (n > 0 && R.unitAt(this.b, ...way[n]!) && R.unitAt(this.b, ...way[n]!) !== u) n--;
      way.length = n + 1;
      [x, y] = way[n]!;
    }
    // a second choice starts again from where the turn began
    if (this.moved) {
      u.x = P.from[0];
      u.y = P.from[1];
      p.place(u.x, u.y);
    }
    this.view.point(x, y);
    this.view.arrow.arrow(way);
    this.view.arrow.mesh.position.set(0, this.view.field.land.height(x + 0.5, y + 0.5), 0);
    p.keen = false;
    if (way.length > 1) await this.go(u, way);
    u.spent = P.spent + (P.reach.get(met ? R.key(this.b, x, y) : k)?.cost ?? 0);
    this.view.arrow.mesh.visible = false;
    if (met) {
      // what is kept now must not give anything back: the ride after a deed ends here, before a walk one may still act
      if (P.canto) u.done = true;
      else this.left = true;
      this.cover();
      this.keep(this.b);
      sfx('warn');
      await notice(this.app, `Somebody was standing in the ${this.def.dark?.fog ? 'mist' : 'dark'}!`);
      this.view.point(x, y);
      if (P.canto) return void this.rest();
      p.keen = true;
      return this.toMenu();
    }
    if (P.canto) {
      this.rest();
      return;
    }
    p.keen = true;
    if (then) then();
    else this.toMenu();
  }
  private async takeBack() {
    const P = this.plan!,
      u = P.u;
    sfx('back');
    const v = this.loose && (P.swap ?? R.byId(this.b, P.load!.v)!);
    if (this.left && !v) {
      this.rest();
      return;
    }
    if (v) {
      // (first the swap, or whoever was picked up or put down, and then the walk)
      this.unswap();
      for (const w of [u, v]) this.view.pieces.get(w.id)!.place(w.x, w.y);
      this.view.sync(this.b.units);
      return this.toMenu();
    }
    if (this.moved) {
      this.stand(u, ...P.from, P.spent);
      this.view.pieces.get(u.id)!.place(u.x, u.y);
    }
    void this.view.show(u.x, u.y);
    this.pick(u);
  }
  /** both back to where they stood before the swap, or before one was picked up or put down (rule 8) */
  private unswap() {
    const P = this.plan!;
    if (P.swap) swapPlaces(this.b, P.u, P.swap);
    if (P.load) unshoulder(this.b, P.u, P.load);
    P.swap = P.load = undefined;
  }
  /** Rule 8: picks somebody up or puts them down. It counts with the deed that follows, or with Wait, and so does whatever comes of it; until then Back undoes it. */
  private hoist(l: Load) {
    const P = this.plan!;
    shoulder(this.b, P.u, l);
    P.load = l;
    P.firm = false;
    this.view.sync(this.b.units);
    for (const id of [P.u.id, l.v]) this.view.pieces.get(id)?.rest();
    this.view.pieces.get(P.u.id)!.keen = true;
    this.top();
    this.toMenu();
  }
  /**
   * Whoever was put down has arrived now that the deed is done, before the battle is judged. If they have somebody to greet, that is told first (`landing`), as with every talk:
   * until then the battle itself says that it is still to come (`put`), so that it is told also if the game is closed in between. Answers whether that is so.
   */
  private settle(): boolean {
    const v = this.b.put ? R.byId(this.b, this.b.put)! : undefined;
    if (v && facing(this.b, v)) return true;
    if (v) R.landed(this.b, v);
    return false;
  }
  /** whoever was put down by rule 8 has arrived for good; says whether that brought anything about */
  private async landing(): Promise<boolean> {
    const b = this.b,
      v = b.put ? R.byId(b, b.put)! : undefined;
    if (this.plan) this.plan.load = undefined;
    if (!v) return false;
    const own = facing(b, v);
    if (own) {
      await this.greet(own, () => {
        R.landed(b, v);
        b.over = R.verdict(b);
        if (!b.over) this.keep(b);
      });
      await this.together(own, v);
      return true;
    }
    R.landed(b, v);
    this.view.sync(b.units);
    return !!v.carriedBy;
  }
  /** Rule 5: trades places with a friend beside them. It counts with the deed that follows, or with Wait; until then Back undoes it. */
  private async swap(list: Unit[]) {
    const P = this.plan!,
      u = P.u,
      v = await this.pointAt(list, 'Swap places', 'Swap', `Nobody beside ${u.name} can swap places here.`, (q) => unswapped(this.b, u, q) ?? '');
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.view.unpoint();
    sfx('tap');
    const a: [number, number] = [u.x, u.y],
      z: [number, number] = [v.x, v.y];
    await Promise.all([this.view.pieces.get(u.id)!.walk([a, z]), this.view.pieces.get(v.id)!.walk([z, a])]);
    swapPlaces(this.b, u, v);
    P.swap = v;
    P.firm = false;
    this.view.pieces.get(v.id)!.rest();
    this.view.pieces.get(u.id)!.keen = true;
    this.view.sync(this.b.units);
    this.toMenu();
  }
  /** whoever carries somebody takes them along */
  private stand(u: Unit, x: number, y: number, spent: number) {
    Object.assign(u, { x, y, spent });
    if (u.carries) Object.assign(R.byId(this.b, u.carries)!, { x, y });
  }
  /** what somebody carries has changed, and that counts at once; whatever can still be taken back isn't kept with it: the walk, a swap, whoever was picked up or put down */
  private stow() {
    const P = this.plan!,
      { u, from, spent, swap, load } = P;
    if (P.firm) return this.keep(this.b);
    this.unswap();
    const here = [u.x, u.y, u.spent] as const;
    if (!this.left) this.stand(u, ...from, spent);
    this.keep(this.b);
    this.stand(u, ...here);
    if (swap) swapPlaces(this.b, u, swap);
    if (load) shoulder(this.b, u, load);
    P.swap = swap;
    P.load = load;
  }
  /**
   * What somebody of the company has just done counts from here on: called after the rules have done their part, and before a word is said about it.
   * Whoever closes the game on "joins you" or on a new level finds it done, and can't do anything else instead. (A scene that is cut off is played again.)
   */
  private seal() {
    const u = this.plan?.u,
      b = this.b;
    if (!u || b.phase !== 'player') return;
    this.plan!.firm = true;
    const told = !this.settle();
    swing(b);
    if (this.rides(u)) u.past = 'ride';
    else if (u.hp > 0) u.done = true;
    b.over = R.verdict(b);
    if (b.over === 'lost') return this.onLost?.();
    if (!told) b.over = undefined; // (judged as soon as those two have found each other)
    this.keep(b);
  }
  /** a rider who has done something and may still go on */
  private rides(u: Unit) {
    return mayRide(u) && !this.b.flags.seized;
  }
  /** while aiming: another tile to do it from, somebody else who can be reached, or back to the choices */
  private tapAim(x: number, y: number, v?: Unit) {
    const A = this.aim!,
      P = this.plan!,
      k = R.key(this.b, x, y),
      kind = A.kind;
    if (this.still || kind === 'steal' || v === P.u) return this.toMenu();
    if (v) return (kind === 'attack' ? P.foes : P.friends).has(v.id) ? void this.reachFor(v, kind) : this.toMenu();
    if (!this.spots(A.d, kind).has(k)) return this.toMenu();
    const { d, w } = A;
    void this.walk(x, y, () => {
      const near = this.targets(P.u);
      this.toAim(d, kind, kind === 'attack' ? near.foes : near.friends, w);
    });
  }
  /** what could be used on somebody, from here or after another walk */
  private means(v: Unit, kind: 'attack' | 'staff') {
    const u = this.plan!.u;
    return kind === 'attack' ? R.weapons(u) : R.staves(u).filter((c) => R.canHelp(c, v));
  }
  /** the tiles from which somebody can be reached with any of that */
  private spots(v: Unit, kind: 'attack' | 'staff', list = this.means(v, kind)): Set<number> {
    const s = new Set<number>();
    if (this.still) return s;
    for (const k of this.plan!.reach.keys()) {
      const [x, y] = R.unkey(this.b, k),
        n = R.dist({ x, y }, v);
      if (list.some((c) => R.inRange(R.item(c), n))) s.add(k);
    }
    return s;
  }
  /** walks up to somebody as well as it can and takes aim */
  private async reachFor(v: Unit, kind: 'attack' | 'staff', only?: Carried) {
    const P = this.plan!,
      u = P.u,
      list = only ? [only] : this.means(v, kind);
    let best: { s: number; x: number; y: number; w: Carried } | null = null;
    const risk = new Map<number, number>();
    if (kind === 'staff')
      for (const f of this.b.units)
        if (f.side === 'enemy' && f.hp > 0 && !this.hides(f)) for (const k of threat(this.b, f)) risk.set(k, (risk.get(k) ?? 0) + 1);
    list.forEach((w, i) => {
      for (const [k, r] of P.reach) {
        const [x, y] = R.unkey(this.b, k);
        if (!R.inRange(R.item(w), R.dist({ x, y }, v))) continue;
        const t = R.terrain(this.b, x, y),
          here = x === u.x && y === u.y;
        let s = -i * 30 - r.cost * 1.0 + (here ? 6 : 0) + t.avo * 0.12 + t.def * 1.5 - (risk.get(k) ?? 0) * 4;
        if (kind === 'attack') {
          const f = R.forecast(this.b, u, w, v, x, y);
          s += f.d.can ? 0 : 14;
        }
        if (!best || s > best.s) best = { s, x, y, w };
      }
    });
    if (!best) return;
    const q = best as { x: number; y: number; w: Carried };
    const then = () => {
      const near = this.targets(u);
      this.toAim(v, kind, kind === 'attack' ? near.foes : near.friends, q.w);
    };
    if (q.x === u.x && q.y === u.y) then();
    else await this.walk(q.x, q.y, then);
  }
  private targets(u: Unit) {
    const near = (r: [number, number], v: Unit) => {
        const n = R.dist(u, v);
        return n >= r[0] && n <= r[1];
      },
      all = this.b.units.filter((v) => v !== u && v.hp > 0 && !v.carriedBy && !this.hides(v));
    return {
      // whoever is asleep comes last: nobody is offered a sleeper while somebody else is there to strike
      foes: all
        .filter((v) => R.foes(u, v) && R.weapons(u).some((w) => near(R.item(w).range!, v)))
        .sort((p, q) => Number(asleep(p) || !!p.home || !!p.idle) - Number(asleep(q) || !!q.home || !!q.idle)),
      friends: all.filter((v) => !R.foes(u, v) && !apart(u, v) && R.staves(u).some((s) => near(R.item(s).range!, v) && R.canHelp(s, v))),
      beside: all.filter((v) => R.dist(u, v) === 1),
    };
  }

  // ---- what can be done from here
  private toMenu() {
    const P = this.plan!,
      u = P.u,
      b = this.b,
      near = this.targets(u);
    this.state = 'menu';
    this.aim = null;
    this.levers = this.turned(u.x, u.y);
    this.watched = u.id;
    this.view.point(u.x, u.y);
    const m = new Map<number, Tint>();
    if (!this.still) for (const k of P.reach.keys()) m.set(k, 'move');
    for (const v of near.friends) m.set(R.key(b, v.x, v.y), 'help');
    for (const v of near.foes) m.set(R.key(b, v.x, v.y), 'hit');
    this.light(m);
    const c = R.letter(b, u.x, u.y),
      here = `${u.x},${u.y}`,
      list: HTMLElement[] = [],
      push = (icon: string, label: string, on: () => void, cl = '') =>
        list.push(
          act(
            icon,
            label,
            () => {
              sfx('tap');
              on();
            },
            { class: cl },
          ),
        );
    const g = b.goal,
      d = this.def;
    if (g.kind === 'seize' && u.lead && g.x === u.x && g.y === u.y) push('seize', 'Seize', () => void this.seize(), 'gold');
    if (g.kind === 'bells' && ringing(b).some(([x, y]) => x === u.x && y === u.y)) push('bell', 'Silence it', () => void this.silence(), 'gold');
    if (g.kind === 'boats' && tillers(b).some(([x, y]) => x === u.x && y === u.y)) push('moor', 'Stop the barge', () => void this.moor(), 'gold');
    if (g.kind === 'moot' && u.lead && g.x === u.x && g.y === u.y && wonOver(b).length >= g.need) push('talk', 'Speak', () => void this.seize(), 'gold');
    const lords = near.beside.filter((v) => canSway(b, u, v));
    if (lords.length) push('talk', 'Persuade', () => void this.persuade(lords), 'gold');
    const homely = near.beside.filter((v) => canDismiss(b, u, v));
    if (homely.length) push('talk', d.house!.word ?? 'Send home', () => void this.dismiss(homely), 'gold');
    const known = near.beside.filter((v) => canName(b, u, v));
    if (known.length) push('talk', 'Say the name', () => void this.name(known), 'gold');
    const stiff = near.beside.filter((v) => canCall(b, u, v));
    if (stiff.length)
      push(
        'talk',
        stiff.every((v) => rouses(b, u, v)) ? 'Call awake' : stiff.some((v) => rouses(b, u, v)) ? 'Call' : 'Call, 1 of 2',
        () => void this.rouse(stiff),
        'gold',
      );
    else if (near.beside.some((v) => v.held && v.id === d.held?.last))
      push(
        'talk',
        'Call',
        () => void notice(this.app, `${R.byId(b, d.held!.last)!.name} doesn't hear anything yet. All the others have to be awake first.`),
        'off',
      );
    if (g.kind === 'corners' && u.lead && g.x === u.x && g.y === u.y)
      if (spread(b)) push('seize', 'Pull', () => void this.seize(), 'gold');
      else push('seize', 'Pull', () => void notice(this.app, 'It holds fast. Somebody has to stand on each of the four corners first.'), 'off');
    if (canLift(b, u)) push('talk', `Point of order (${points(b)})`, () => void this.order(), 'gold');
    for (const [x, y] of piles(b, u.x, u.y)) push('lever', 'Let it roll', () => void this.release(x, y), 'gold');
    if (g.kind === 'escape' && u.lead && g.x === u.x && g.y === u.y)
      push(
        'escape',
        'Escape',
        () => {
          b.flags.escaped = true;
          void this.rest(true);
        },
        'gold',
      );
    if (g.kind === 'leave' && g.tiles.some(([x, y]) => x === u.x && y === u.y)) push('escape', 'Leave', () => void this.depart(), 'gold');
    if (g.kind === 'fetch' && u.lead && b.read === undefined && g.x === u.x && g.y === u.y)
      push(d.finds ? 'door' : 'read', d.finds?.word ?? 'Read', () => void this.read(), 'gold');
    if (R.mayGo(b, u))
      push(
        'escape',
        'Leave',
        () => {
          b.flags.escaped = true;
          void this.rest(true);
        },
        'gold',
      );
    if (near.foes.length) push('attack', asleep(near.foes[0]!) ? 'Strike a sleeper' : 'Attack', () => this.toAim(near.foes[0]!, 'attack', near.foes), 'red');
    if (this.def.smoke) {
      if (stacks(b).some((s) => s.lit && R.dist(u, s) === 1))
        push(
          'light',
          'Beside a fire',
          () => void notice(this.app, `${u.name} puts this fire out if ${u.name} still stands here when your turn ends. Choose Wait, or strike from here.`),
          'off',
        );
      if (near.beside.some((v) => apart(u, v)))
        push(
          'people',
          'Other group',
          () => void notice(this.app, "The two groups can't heal, carry or trade with each other here: in the smoke nobody can be sure who is who."),
          'off',
        );
    }
    const may = canRing(b, u);
    if (may === true) push('bell', 'Ring', () => void this.ringIt(), 'gold');
    else if (may) push('bell', 'Ring', () => void notice(this.app, may), 'off');
    // (the rope is offered where it reaches nobody, too: that is where somebody asks why)
    const ropes = roped(b, u);
    if ((d as { ropes?: boolean }).ropes && u.side === 'player' && !u.carries)
      push('support', 'Rope', () => void this.lesson('rope').then(() => this.pullIn(ropes.map((r) => r.v))), ropes.length ? 'gold' : 'off');
    // (offered where nobody can swap, too: that is where somebody asks why)
    if (u.knack === 5 && !usedUp(b, u) && !this.left) {
      const l = partners(b, u);
      push('swap', 'Swap places', () => void this.lesson('swap').then(() => this.swap(l)), l.length ? 'gold' : 'off');
    }
    if (near.friends.length)
      push('staff', 'Heal', () => this.toAim(near.friends.sort((x, y) => x.hp / x.stats.hp - y.hp / y.stats.hp)[0]!, 'staff', near.friends), 'green');
    const tunes = near.beside.filter((v) => R.canPlay(u, v));
    if (tunes.length) push('play', 'Play', () => void this.pipe(tunes), 'green');
    for (const t of R.talksOf(b, u)) if (near.beside.some((v) => v.id === t.b)) push('talk', 'Talk', () => void this.chat(t), 'gold');
    const gift = d.villages?.[here] ?? d.houses?.[here];
    if (gift && 'HVQ'.includes(c) && !b.flags[`seen:${here}`])
      push(c === 'Q' ? 'door' : 'visit', c === 'Q' ? 'Open' : 'Visit', () => void this.visit(gift, c === 'V'), 'gold');
    const pick = u.items.find((i) => i.id === 'lockpick' && R.canUse(u, R.item(i))),
      free = u.cls === 'rogue';
    if (c === 'X' && (pick || free || u.items.some((i) => i.id === 'chestkey'))) push('chest', 'Open', () => void this.open(u.x, u.y, 'chestkey'), 'gold');
    else if (c === 'X') push('chest', 'Locked', () => void notice(this.app, 'The chest is locked. A chest key or a lockpick opens it.'), 'off');
    const beside = (
        [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ] as const
      ).map(([dx, dy]) => [u.x + dx, u.y + dy] as const),
      gate = beside.find(([x, y]) => R.letter(b, x, y) === 'D'),
      bowl = beside.find(([x, y]) => R.letter(b, x, y) === 'R'),
      wheel = beside.find(([x, y]) => 'Yy'.includes(R.letter(b, x, y)) && d.works?.levers[`${x},${y}`]);
    if (bowl && !d.smoke) push('light', 'Light it', () => void this.kindle(...bowl), 'gold');
    if (wheel && (!d.works!.only || d.works!.only === u.id)) push('lever', d.works!.word ?? 'Turn it', () => void this.lever(...wheel), 'gold');
    if (gate && (pick || free || u.items.some((i) => i.id === 'doorkey'))) push('door', 'Door', () => void this.open(...gate, 'doorkey'));
    else if (gate && R.weapons(u).length) push('door', 'Break', () => void this.batter(...gate));
    if (d.shops?.[here])
      push('shop', c === 'a' ? 'Armory' : 'Shop', () => {
        const was = [this.left, P.firm] as const;
        shopPage(
          this.app,
          b,
          u,
          d.shops![here]!,
          () => this.toMenu(),
          (did) => {
            this.left = was[0] || did;
            // (a trade rests on where everybody stands by now)
            P.firm = was[1] || did;
            this.stow();
          },
        );
      });
    const rob = near.beside.filter((v) => R.canSteal(u, v));
    if (rob.length) push('steal', 'Steal', () => this.toAim(rob[0]!, 'steal', rob));
    else if (near.beside.some((v) => R.canRob(u, v)))
      push('steal', 'Steal', () => void notice(this.app, `${u.name}'s bag is full. Make room for one thing first, and then come back to this.`), 'off');
    if (laden(b, u)) {
      // (rule 8: up or down, not both)
    } else if (u.carries) {
      if (this.dropSpots(u).length)
        push('drop', 'Set down', () => {
          this.state = 'drop';
          this.light(new Map(this.dropSpots(u).map(([x, y]) => [R.key(b, x, y), 'help'])));
          this.panel(
            el('div', 'card tip', el('b', 'name', 'Set down'), el('span', {}, `Tap where ${R.byId(b, u.carries!)!.name} should stand.`)),
            el(
              'div',
              'keys',
              button([sign('back'), 'Back'], () => this.toMenu(), { sound: 'back' }),
            ),
          );
        });
    } else {
      const lift = near.beside.filter((v) => R.canRescue(b, u, v) && v.side !== 'enemy');
      if (lift.length && b.goal.kind === 'ferry') push('rescue', 'Pick up', () => void this.lift(lift), 'gold');
      else if (lift.length) {
        // (somebody the battle is about: how they are carried is said when it can first be done, and not only to whoever tries the button)
        const theirs = lift.some((v) => v.side === 'ally' && v.to);
        push('rescue', 'Rescue', () => void this.lesson('rescue').then(() => this.lift(lift)), theirs ? 'gold' : '');
        if (theirs) void this.lesson('rescue');
      }
    }
    if (u.items.length)
      push('item', 'Items', () => {
        itemsPage(this.app, b, u, {
          used: (say) => {
            this.left = true;
            this.view.pieces.get(u.id)!.arm();
            void this.drank(u, say);
          },
          changed: () => this.stow(),
          back: () => {
            this.view.pieces.get(u.id)!.arm();
            this.toMenu();
          },
        });
      });
    const mates = near.beside.filter((v) => v.side === 'player' && !v.carriedBy && !apart(u, v));
    if (mates.length)
      push('trade', 'Trade', () => {
        const was = [this.left, P.firm] as const;
        tradePage(
          this.app,
          u,
          mates,
          () => {
            for (const v of [u, ...mates]) this.view.pieces.get(v.id)?.arm();
            this.toMenu();
          },
          (did) => {
            this.left = was[0] || did;
            // (a trade rests on where everybody stands by now)
            P.firm = was[1] || did;
            this.stow();
          },
        );
      });
    push('wait', 'Wait', () => {
      const w = this.left ? null : { id: u.id, x: P.from[0], y: P.from[1], spent: P.spent, swap: P.swap?.id, load: P.load };
      void this.rest(true, w);
    });
    this.panel(
      el('div', 'acts', ...list),
      el(
        'div',
        'keys',
        button([sign('back'), this.left && !this.loose ? 'Done' : 'Back'], () => void this.takeBack(), { sound: 'back', id: 'back' }),
        this.risk(u),
      ),
    );
  }
  /** what could hit somebody on this tile, before anything is final; a tap says who, and what the number leaves out */
  private risk(u: Unit) {
    const f = foreseen(this.b, u.id, (v) => !this.hides(v)),
      n = f.who.length;
    if (!n) return el('span', 'risk none', this.lost.size ? 'No foe in sight can hit this tile now.' : 'No foe can hit this tile now.');
    return button(
      [
        el('b', {}, n === 1 ? '1 foe can hit this tile now' : `${n} foes can hit this tile now`),
        el('span', {}, f.n ? `${f.n} damage at most, ${u.hp} HP` : 'They would do no damage'),
        // (said right here and not only after a tap, or the first number is a promise that one lucky blow breaks)
        f.top > f.n && el('span', 'crits', `Critical hits: up to ${f.top}`),
      ],
      () => void this.whoHits(u, f),
      { class: `risk${f.n >= u.hp ? ' deadly' : f.top >= u.hp ? ' lucky' : ''}`, id: 'risk' },
    );
  }
  private async whoHits(u: Unit, f: Foreseen) {
    this.light(new Map(f.who.map((id) => R.byId(this.b, id)!).map((v) => [R.key(this.b, v.x, v.y), 'hit'])), true);
    await notice(
      this.app,
      riskText(
        u,
        f,
        (id) => R.byId(this.b, id)!.name,
        this.b.units.some((v) => v.idle && v.hp > 0 && !this.hides(v)),
      ),
    );
    this.toMenu();
  }
  /** out of this battle and safe; the last one to go wins it */
  private async depart() {
    const u = this.plan!.u,
      b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.view.unpoint();
    sfx('join');
    await this.vanish(u);
    R.depart(b, u);
    this.view.sync(b.units);
    await this.landing();
    if (await this.check()) return;
    this.keep(b);
    this.idle();
  }
  /** the bell brings help a turn sooner, and the next of their groups at once */
  private async ringIt() {
    const u = this.plan!.u,
      b = this.b,
      ok = await this.ask('Ring the bell? Help comes a turn sooner. The next group of foes comes as soon as this turn ends.', 'Ring it', 'Not yet');
    if (!ok) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    ring(b);
    this.seal();
    sfx('bell');
    this.fx.cast(this.at(u));
    this.top();
    await this.app.wait(0.9);
    await notice(this.app, `Help comes when turn ${limit(b)} is over now.`);
    await this.after();
  }
  /** Who is meant, shown on the map where they stand, never by a page that covers them: a gold tile under everybody who can be, and a line to the one who is chosen. A tap chooses another, or says why somebody can't be. */
  private chosen: {
    list: Unit[];
    v: Unit | null;
    no: string;
    title: string;
    verb: string;
    none: string;
    why: (v: Unit) => string;
    done: (v: Unit | null) => void;
  } | null = null;
  private pointAt(list: Unit[], title: string, verb: string, none: string, why: (v: Unit) => string): Promise<Unit | null> {
    this.state = 'point';
    return new Promise((r) => {
      this.chosen = {
        list,
        v: list[0] ?? null,
        no: '',
        title,
        verb,
        none,
        why,
        done: (v) => {
          this.chosen = null;
          r(v);
        },
      };
      this.showSpot();
    });
  }
  private showSpot() {
    const { list, v, no, title, verb, none, done } = this.chosen!,
      u = this.plan!.u,
      n = v ? R.dist(u, v) : 0,
      way = !v ? '' : v.y < u.y ? 'above' : v.y > u.y ? 'below' : v.x < u.x ? 'to the left of' : 'to the right of';
    this.light(new Map(list.map((q) => [R.key(this.b, q.x, q.y), 'goal'])));
    if (v) this.view.point(v.x, v.y);
    else this.view.point(u.x, u.y);
    this.panel(
      el(
        'div',
        'card tip',
        el('b', 'name', title),
        el(
          'span',
          {},
          quotes(
            no ||
              (v
                ? `${v.side === 'ally' ? 'The person' : v.name} ${n > 1 ? `${n} tiles ` : 'right '}${way} ${u.name}.${list.length > 1 ? ' Everybody on a gold tile can be chosen by a tap.' : ''}`
                : none),
          ),
        ),
      ),
      el(
        'div',
        'keys',
        button([sign('back'), 'Back'], () => done(null), { sound: 'back' }),
        ...(v && !no ? [button(verb, () => done(v), { class: 'main', id: 'do' })] : []),
      ),
    );
    if (v) void this.view.show((u.x + v.x) / 2, (u.y + v.y) / 2);
  }
  private async pullIn(list: Unit[]) {
    const u = this.plan!.u;
    const v = await this.pointAt(
      list,
      'Pull with the rope',
      'Pull',
      `The rope reaches nobody from here. It pulls somebody who is two or three tiles from ${u.name} in a straight line, with nobody in between.`,
      (q) => unroped(this.b, u, q) ?? '',
    );
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.view.pieces.get(u.id)!.turnTo(v.x, v.y);
    const from: [number, number] = [v.x, v.y],
      to = haul(this.b, u, v);
    this.seal();
    sfx('pick');
    await this.view.pieces.get(v.id)!.walk([from, to]);
    this.view.sync(this.b.units);
    this.top();
    await this.after();
  }
  /** the rope is cut or tied up: nobody else is called from here */
  private async silence() {
    const u = this.plan!.u,
      b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    b.flags[`seen:${u.x},${u.y}`] = true;
    this.seal();
    this.view.field.change(b.rows, R.seen(b));
    this.fx.dust([u.x + 0.5, 0.1, u.y + 0.9], 1, 1);
    sfx('block');
    this.top();
    await this.app.wait(0.5);
    const n = ringing(b).length;
    if (n) await notice(this.app, n === 1 ? 'This bell is silent. One more still rings.' : `This bell is silent. ${n} more still ring.`);
    await this.after();
  }
  private async moor() {
    const u = this.plan!.u,
      b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    moor(b, u.x, u.y);
    this.seal();
    sfx('block');
    this.top();
    await this.app.wait(0.4);
    if (!R.verdict(b)) await notice(this.app, `${u.name} throws the tiller over, and the barge runs onto the bank. It stays where it is now.`);
    await this.after();
  }
  /** a word with a lord, who makes up their mind after two of them */
  private async persuade(list: Unit[]) {
    const u = this.plan!.u,
      b = this.b,
      v = list.length > 1 ? await this.which(list, 'Whom do you talk to?') : list[0]!;
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    const s = this.def.lords![v.id]!,
      own = u.id === v.lord!.ear,
      won = enough(v, u.id);
    // what is said comes first, as with every other talk: closed in the middle of it, nothing has happened yet and it is told again
    if (own || !won) await this.tell(own ? s.ear : s.first);
    if (won) await this.tell(s.won);
    sway(b, v, u.id);
    this.seal();
    this.top();
    if (won) await this.persuaded(v);
    else {
      const again = allHeard(b, v) ? 'Nobody else is here to speak to them, so another try next turn will do.' : `${u.name} has said what there is to say.`;
      await notice(this.app, `${v.name} is listening. One more good word, and it is enough. ${again}`);
    }
    await this.after();
  }
  /** somebody of the household puts down the pan and goes */
  /** somebody has an objection: nobody is called up when the next turn begins, and it all takes a turn longer */
  private async order() {
    const u = this.plan!.u,
      b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    const n = points(b),
      say = this.def.roll!.lifts!.says?.[this.def.roll!.lifts!.points - n];
    lift(b);
    const e = R.earn(b, u, 10);
    this.seal();
    if (say) await talk(this.app, [[u.id, say]], this);
    this.top();
    sfx('join');
    this.fx.number(this.at(u), 'Point of order!', 'exp');
    await this.app.wait(0.7 / settings.speed);
    await this.learned(u, e);
    await this.after();
  }
  private async dismiss(list: Unit[]) {
    const u = this.plan!.u,
      b = this.b,
      v = list.length > 1 ? await this.which(list, 'Who should go home?') : list[0]!;
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    await talk(this.app, [[voice(v), goodbye(b, u, v)]], this);
    R.depart(b, v);
    const e = R.earn(b, u, 10);
    this.seal();
    await this.vanish(v);
    this.view.sync(b.units);
    this.top();
    await this.learned(u, e);
    await this.after();
  }
  /** what is said when two have found each other: a scene is played first, a few words come after it is `done` */
  private async greet<T>(v: Unit, done: () => T): Promise<T> {
    sfx('join');
    return this.word(FOUND[v.id]!, done);
  }
  /** a deed with something to say about it. A scene comes before the deed (closed in the middle, it is played again), a line after it. */
  private async word<T>(t: string | null, done: () => T): Promise<T> {
    if (t?.startsWith('scene:')) await this.tell(t.slice(6));
    else if (t) t = version(t, this.present());
    const r = done();
    if (t && !t.startsWith('scene:')) await notice(this.app, t);
    return r;
  }
  /** and both leave the bridge, side by side */
  private async together(...who: Unit[]) {
    for (const v of who) this.fx.heal(this.at(v));
    await Promise.all(who.map((v) => this.vanish(v, null)));
    this.view.sync(this.b.units);
    this.top();
  }
  /** somebody of the company says a name themselves */
  private async name(list: Unit[]) {
    const u = this.plan!.u,
      b = this.b,
      v = list.length > 1 ? await this.which(list, 'Whose name do you say?') : list[0]!;
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    const e = await this.greet(v, () => {
      found(b, v);
      const got = R.earn(b, u, 10);
      this.seal();
      return got;
    });
    await this.together(v);
    await this.learned(u, e);
    await this.after();
  }
  /** calls one of those who stand still; it may take a second voice */
  private async rouse(list: Unit[]) {
    const u = this.plan!.u,
      b = this.b,
      v =
        list.length > 1
          ? await this.which(list, 'Whom do you call?', (w) => (rouses(b, u, w) ? 'This call is enough' : 'Needs one more call after this'))
          : list[0]!;
    if (!v) return this.toMenu();
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    const p = this.view.pieces.get(u.id)!,
      wakes = rouses(b, u, v);
    p.turnTo(v.x, v.y);
    this.fx.number(this.at(u), `${v.name}!`, 'exp');
    sfx('talk');
    await this.app.wait(0.6);
    const e = await this.word(wakes ? (WOKEN[v.id] ?? `${v.name} blinks, and unties the knot.`) : null, () => {
      rouse(b, u, v);
      const got = R.earn(b, u, 10);
      this.seal();
      return got;
    });
    this.top();
    if (wakes) {
      this.fx.heal(this.at(v));
      sfx('heal');
      await this.app.wait(0.5);
      if (still(b).length === 1 && still(b)[0]!.id === this.def.held?.last) await notice(this.app, `Only ${still(b)[0]!.name} is left.`);
    } else await notice(this.app, `${v.name}'s lips move. Once more, and it is enough. Somebody else can do it, too.`);
    await this.learned(u, e);
    await this.after();
  }
  /** somebody holds a corner for the first time: tells about it, and says whether there was anything to tell */
  private async holds(): Promise<boolean> {
    let any = false;
    for (const c of cornersOf(this.b)) {
      const f = `held:${c.by}`;
      if (this.b.flags[f] || !holder(this.b, c)) continue;
      await this.view.show(...c.at);
      await this.tell(c.scene);
      this.b.flags[f] = any = true;
      this.top();
    }
    return any;
  }
  private async seize() {
    this.state = 'busy';
    this.panel();
    sfx('join');
    this.b.flags.seized = true;
    await this.after();
  }
  private toAim(d: Unit, kind: 'attack' | 'staff' | 'steal', list: Unit[], w?: Carried) {
    const u = this.plan!.u,
      n = R.dist(u, d),
      can =
        kind === 'attack'
          ? R.weapons(u).filter((c) => R.inRange(R.item(c), n))
          : kind === 'staff'
            ? R.staves(u).filter((c) => R.inRange(R.item(c), n) && R.canHelp(c, d))
            : [];
    this.aim = { d, kind, list, w: w ?? can[0]! };
    this.state = 'aim';
    sfx('open');
    this.showAim();
    const first = untold('odds') || untold('wheel');
    if (kind === 'attack')
      void this.lesson('odds').then(() => {
        const o = R.forecast(this.b, u, this.aim?.w ?? can[0]!, d);
        if (o.a.tri && this.state === 'aim') return this.lesson('wheel');
        if (this.state === 'aim' && !first && this.spots(d, kind).size > 1) return this.lesson('spots');
      });
  }
  private showAim() {
    const A = this.aim!,
      u = this.plan!.u,
      b = this.b,
      d = A.d,
      n = R.dist(u, d);
    this.watched = d.id;
    const m = new Map<number, Tint>();
    if (A.kind !== 'steal') for (const k of this.spots(d, A.kind)) m.set(k, 'move');
    for (const v of A.list) m.set(R.key(b, v.x, v.y), A.kind === 'staff' ? 'help' : 'hit');
    m.set(R.key(b, u.x, u.y), 'move');
    this.light(m);
    this.view.point(d.x, d.y);
    this.view.pieces.get(u.id)!.turnTo(d.x, d.y);
    const more =
        A.list.length > 1
          ? button(
              [sign('next'), 'Next'],
              () => {
                A.d = A.list[(A.list.indexOf(d) + 1) % A.list.length]!;
                this.showAim();
              },
              { id: 'nextfoe' },
            )
          : null,
      back = button(
        [sign('back'), 'Back'],
        () => {
          this.view.pieces.get(u.id)!.rest();
          this.toMenu();
        },
        { sound: 'back', id: 'back' },
      );
    if (A.kind === 'steal') {
      const goods = d.items.filter((c) => !R.isWeapon(R.item(c)) && R.item(c).kind !== 'staff');
      this.panel(
        el('div', 'card tip', el('b', 'name', `Take from ${d.name}`)),
        el('div', 'list', ...goods.map((c) => itemRow(c, { on: () => void this.steal(d, c) }))),
        el('div', 'keys', back, more),
      );
      this.frame();
      return;
    }
    const kind = A.kind,
      all = this.means(d, kind),
      can = all.filter((c) => R.inRange(R.item(c), n)),
      far = all.filter((c) => !can.includes(c) && this.spots(d, kind, [c]).size);
    if (!can.includes(A.w)) A.w = can[0]!;
    const chips = el(
      'div',
      'chips',
      ...[...can, ...far].map((c) => {
        const e = el(
          'button',
          { class: `chip${c === A.w ? ' on' : ''}`, type: 'button', title: weaponFacts(u, c) },
          itemIcon(c.id),
          el('span', {}, R.item(c).name),
          el('small', {}, usesOf(c)),
        );
        if (far.includes(c)) {
          e.classList.add('far');
          e.append(sign('next'));
          e.addEventListener('click', () => void this.reachFor(d, kind, c));
        } else
          e.addEventListener('click', () => {
            sfx('tap');
            A.w = c;
            this.showAim();
          });
        return e;
      }),
    );
    if (A.kind === 'staff') {
      const i = R.item(A.w),
        heal = i.heal ? Math.min(d.stats.hp - d.hp, i.heal + R.stat(u, 'pow')) : 0;
      this.panel(
        unitCard(d, { note: heal ? ([el('b', {}, d.hp), ' → ', el('b', 'upp', d.hp + heal), ' health'] as unknown as Node) : i.text }),
        chips,
        el(
          'div',
          'keys',
          back,
          more,
          button([sign('staff'), i.name], () => void this.use(), { class: 'main go', id: 'go' }),
        ),
      );
      this.fixNote(d, heal);
      this.frame();
      return;
    }
    this.panel(
      forecastCard(b, u, d, R.forecast(b, u, A.w, d)),
      chips,
      el(
        'div',
        'keys',
        back,
        more,
        button([sign('fight'), 'Attack'], () => void this.use(), { class: 'main go red', id: 'go' }),
      ),
    );
    this.frame();
  }
  /** both of them stay in sight above the panel */
  private frame() {
    const A = this.aim!,
      u = this.plan!.u;
    void this.view.show(u.x, u.y, A.d.x, A.d.y);
  }
  private fixNote(d: Unit, heal: number) {
    const n = this.dock.querySelector('.note');
    if (n && heal) n.replaceChildren(el('b', {}, d.hp), ' → ', el('b', 'upp', d.hp + heal), ' health');
  }
  private async use() {
    const A = this.aim!,
      b = this.b,
      u = this.plan!.u;
    if (this.state !== 'aim') return;
    if (
      A.kind === 'attack' &&
      asleep(A.d) &&
      !(await this.ask(`${A.d.name} is asleep, with open eyes, and can't lift an arm. Strike anyway?`, 'Strike', 'No'))
    ) {
      this.state = 'aim';
      return this.showAim();
    }
    if (A.kind === 'attack' && A.d.home && !(await this.ask(this.def.house!.ask.replace('{name}', A.d.name), 'Strike', 'No'))) {
      this.state = 'aim';
      return this.showAim();
    }
    if (
      A.kind === 'attack' &&
      A.d.idle &&
      !(await this.ask(
        A.d.idle === 'back'
          ? `${A.d.name} is looking the other way on purpose. Strike anyway?`
          : `${A.d.name} has lowered the spear and doesn't want to fight. Strike anyway?`,
        'Strike',
        'No',
      ))
    ) {
      this.state = 'aim';
      return this.showAim();
    }
    // (one of those somebody has come for, or the one who can only be talked to)
    const own = A.kind === 'attack' && pairs(b).some((p) => p.of === A.d && p.state === 'open');
    if (own && !(await this.ask(`Somebody has come here for ${A.d.name}. If ${A.d.name} falls, they have come for nothing. Strike anyway?`, 'Strike', 'No'))) {
      this.state = 'aim';
      return this.showAim();
    }
    this.state = 'busy';
    this.panel();
    this.left = true;
    if (A.kind === 'attack') await this.strike(u, A.w, A.d);
    else {
      this.light(new Map());
      this.view.unpoint();
      await this.mend(u, A.w, A.d);
    }
    await this.after();
  }
  private async steal(d: Unit, c: Carried) {
    const u = this.plan!.u;
    this.state = 'busy';
    this.panel();
    d.items.splice(d.items.indexOf(c), 1);
    u.items.push({ id: c.id, uses: c.uses });
    const e = R.earn(this.b, u, 10);
    this.seal();
    sfx('gold');
    await notice(this.app, [itemIcon(c.id), `${u.name} took ${an(R.item(c).name)}.`]);
    await this.learned(u, e);
    await this.after();
  }
  private async chat(t: NonNullable<Def['talks']>[number]) {
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.b.flags[t.scene] = true;
    this.talkTo.clear();
    await this.tell(t.scene);
    if (t.join) {
      const v = R.byId(this.b, t.b)!;
      joined(v);
      v.done = true;
      this.seal();
      this.view.sync(this.b.units);
      sfx('join');
      await notice(this.app, `${v.name} joins you.`);
    }
    await this.after();
  }
  private async visit(g: Gift, village: boolean) {
    const u = this.plan!.u,
      b = this.b,
      k = `${u.x},${u.y}`;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    b.flags[`seen:${k}`] = true;
    if (g.scene) await this.tell(g.scene);
    if (g.text.length)
      await talk(
        this.app,
        g.text.map((t) => [`villager:${this.b.id}_${u.x}_${u.y}${g.as ? `:${g.as}` : ''}`, t] as [string, string]),
        this,
      );
    this.view.field.change(b.rows, R.seen(b));
    this.fx.dust([u.x + 0.5, 0.1, u.y + 0.95], 1, 1);
    sfx('land');
    this.app.wake();
    await this.app.wait(0.45); // a small banner stays at the door
    // everything there is to get, and then one word after the other about it
    const sent = g.item ? R.take(b, u, carried(g.item)) : undefined;
    if (g.gold) b.gold += g.gold;
    let v: Unit | undefined;
    if (g.join) {
      b.flags[k] = true;
      const h = this.co.units.find((q) => q.id === g.join) ?? hero(g.join),
        [x, y] = this.free(u.x, u.y);
      v = { ...structuredClone(h), x, y, side: 'player' as const, done: true, hp: h.stats.hp };
      b.units.push(v);
    }
    this.seal();
    if (g.item) await this.got(u, g.item, sent);
    if (g.gold) {
      sfx('gold');
      await notice(this.app, `You got ${g.gold.toLocaleString('en-US')} gold.`);
    }
    if (v) {
      this.view.sync(b.units);
      sfx('join');
      await notice(this.app, `${v.name} joins you.`);
    }
    void village;
    await this.after();
  }
  private free(x: number, y: number): [number, number] {
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const)
      if (R.inside(this.b, x + dx, y + dy) && !R.unitAt(this.b, x + dx, y + dy) && R.terrain(this.b, x + dx, y + dy).cost.foot < 99) return [x + dx, y + dy];
    return [x, y];
  }
  /** says who has something now, or what went to the wagon because these hands were full */
  private async got(u: Unit, id: string, wagon?: string) {
    sfx('gold');
    await notice(this.app, [itemIcon(id), this.gotText(u, id, wagon)]);
    this.view.pieces.get(u.id)?.arm();
  }
  private gotText(u: Unit, id: string, wagon?: string) {
    const name = R.item(id).name;
    if (this.b.aside && wagon === id) return `${u.name} found ${an(name)}. It's waiting in the wagon, downstairs.`;
    return wagon === id
      ? `${u.name}'s hands are full. ${an(name, true)} was sent to the wagon.`
      : `${u.name} got ${an(name)}.${wagon ? ` The ${R.item(wagon).name} went to the wagon to make room.` : ''}`;
  }
  private async open(x: number, y: number, key: string) {
    const u = this.plan!.u,
      b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    if (u.cls !== 'rogue') {
      const c = u.items.find((i) => i.id === 'lockpick' && R.canUse(u, R.item(i))) ?? u.items.find((i) => i.id === key)!;
      if (--c.uses <= 0) u.items.splice(u.items.indexOf(c), 1);
    }
    const chest = key === 'chestkey';
    if (!chest) R.setLetter(b, x, y, 'i');
    const { got, sent } = chest ? R.unlock(b, u, x, y) : {};
    this.seal();
    sfx(chest ? 'chest' : 'door');
    this.view.field.change(b.rows);
    await this.app.wait(0.35);
    if (got) await this.got(u, got, sent);
    await this.after();
  }
  /** no key: three blows bring a door down, whoever strikes them */
  private async batter(x: number, y: number) {
    const u = this.plan!.u,
      b = this.b,
      p = this.view.pieces.get(u.id)!;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    p.turnTo(x, y);
    await this.app.tween(0.16, (k) => p.nudge.set((x - u.x) * 0.3 * k, 0, (y - u.y) * 0.3 * k));
    p.nudge.set(0, 0, 0);
    const left = R.batter(b, x, y);
    this.seal();
    this.fx.dust([x + 0.5, 0.1, y + 0.9], 1, 1);
    sfx(left ? 'block' : 'door');
    if (!left) this.view.field.change(b.rows);
    await this.app.wait(0.4);
    p.rest();
    await notice(this.app, left ? `The door holds. ${left === 1 ? 'One more blow' : 'Two more blows'} will break it.` : 'The door breaks open.');
    await this.after();
  }
  /** the tiles that the levers beside this one would change */
  private turned(x: number, y: number): [number, number][] {
    if (this.def.logs) return piles(this.b, x, y).flatMap(([i, j]) => rolls(this.b, i, j).way);
    if (!this.def.works) return [];
    return [
      [x, y],
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].flatMap(([i, j]) => ('Yy'.includes(R.letter(this.b, i!, j!)) ? turns(this.b, i!, j!) : []));
  }
  private async deed(x: number, y: number) {
    const u = this.plan!.u,
      p = this.view.pieces.get(u.id)!;
    this.state = 'busy';
    this.panel();
    this.levers = [];
    this.light(new Map());
    p.turnTo(x, y);
    await this.app.tween(0.16, (k) => p.nudge.set((x - u.x) * 0.2 * k, 0, (y - u.y) * 0.2 * k));
    p.nudge.set(0, 0, 0);
  }
  private async kindle(x: number, y: number) {
    await this.deed(x, y);
    R.setLetter(this.b, x, y, 'U');
    this.seal();
    sfx('burn');
    this.view.field.change(this.b.rows, R.seen(this.b));
    this.cover();
    await this.app.wait(0.5);
    await this.after();
  }
  private async lever(x: number, y: number) {
    await this.deed(x, y);
    sfx('door');
    await this.app.wait(0.25);
    const { tiles, washed } = pull(this.b, x, y),
      wet = Object.values(this.def.works!.parts).some((q) => q.includes('~'));
    this.seal();
    this.view.field.change(this.b.rows, R.seen(this.b));
    const mid = tiles[Math.floor(tiles.length / 2)];
    if (mid) {
      await this.view.show(...mid);
      await this.reshape(tiles, washed, wet);
    }
    await this.after();
  }
  /** a pile of logs goes down the hill, over everybody who is in the way */
  private async release(x: number, y: number) {
    const b = this.b,
      u = this.plan!.u;
    await this.deed(x, y);
    const r = release(b, x, y),
      e = R.earn(b, u, r.hits.some((v) => v.side === 'enemy') ? 10 : 0);
    this.seal();
    this.view.field.change(b.rows, R.seen(b));
    sfx('block');
    for (const [i, j] of r.way) {
      this.fx.dust([i + 0.5, 0.2, j + 0.8], 1, 1);
      const n = r.hits.findIndex((v) => v.x === i && v.y === j);
      if (n >= 0) {
        this.fx.number(this.at(r.hits[n]!), String(r.hurt[n]), 'hurt');
        this.view.pieces.get(r.hits[n]!.id)!.hurt = 1;
        sfx('hit');
      }
      await this.app.wait(0.07 / settings.speed);
    }
    await this.app.wait(0.4 / settings.speed);
    for (const v of r.hits) if (v.hp <= 0) await this.last(v);
    this.view.sync(b.units);
    this.top();
    await this.learned(u, e);
    await this.after();
  }
  /** what the company came for: from now on the lead only has to get out */
  private async read() {
    const b = this.b;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    if (this.def.reads) await this.tell(this.def.reads);
    const v = reads(b);
    this.seal();
    this.view.sync(b.units);
    this.cover();
    this.top();
    this.light(new Map());
    if (v) await notice(this.app, `${v.name} comes along. ${this.def.thenText}.`);
    await this.after();
  }
  private dropSpots(u: Unit) {
    const v = R.byId(this.b, u.carries!)!;
    return (
      [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ] as const
    )
      .map(([dx, dy]) => [u.x + dx, u.y + dy] as [number, number])
      .filter(([x, y]) => R.inside(this.b, x, y) && !R.unitAt(this.b, x, y) && R.terrain(this.b, x, y).cost[R.cls(v).type] < 99);
  }
  private tapDrop(x: number, y: number) {
    const u = this.plan!.u;
    if (!this.dropSpots(u).some(([a, c]) => a === x && c === y)) return this.toMenu();
    this.state = 'busy';
    void this.setDown(x, y);
  }
  private async setDown(x: number, y: number) {
    const u = this.plan!.u,
      b = this.b,
      v = R.byId(b, u.carries!)!,
      own = facing(b, { ...v, x, y, carriedBy: undefined });
    this.panel();
    this.light(new Map());
    sfx('land');
    if (handy(b, u)) return this.hoist({ v: v.id, up: false, x, y });
    // put down beside the one they have come for: what they say to each other comes first, as with every talk
    const down = () => {
      R.drop(b, u, x, y);
      helped(u);
      this.seal();
    };
    if (own) await this.greet(own, down);
    else down();
    this.view.sync(b.units);
    this.top();
    if (own) await this.together(own, v);
    await this.after();
  }
  /** Rule 8: somebody was picked up or put down, and the deed is still to come. What was done counts at once, so the walk is over. */
  private async lift(list: Unit[]) {
    const u = this.plan!.u;
    let v = list[0]!;
    if (list.length > 1) {
      const p = await (this.b.goal.kind === 'ferry'
        ? this.pointAt(list, 'Pick up', 'Pick up', '', (q) =>
            q === u
              ? `${u.name} is the one who picks somebody up.`
              : R.dist(u, q) > 1
                ? `Only somebody right beside ${u.name} can be picked up.`
                : 'This one can’t be picked up.',
          )
        : this.which(list, list.every((v) => R.cls(v).thing) ? 'Which one should be picked up?' : 'Who should be picked up?', (v) =>
            R.cls(v).thing ? whereabouts(u, v) : '',
          ));
      if (!p) return this.toMenu();
      v = p;
    }
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    await this.view.pieces.get(v.id)!.walk([
      [v.x, v.y],
      [u.x, u.y],
    ]);
    sfx('pick');
    if (this.b.goal.kind !== 'ferry' && handy(this.b, u)) return this.hoist({ v: v.id, up: true, x: v.x, y: v.y });
    R.rescue(u, v);
    this.view.sync(this.b.units);
    // (where people have to be fetched, picking somebody up only ends the walk: they can be set down on the other side at once)
    if (this.b.goal.kind === 'ferry') {
      this.left = true;
      this.keep(this.b);
      this.top();
      if (R.verdict(this.b)) return void (await this.check());
      return this.toMenu();
    }
    helped(u);
    await this.after();
  }
  /** somebody beside the piper has heard it, and can walk and act once more */
  private async pipe(list: Unit[]) {
    const u = this.plan!.u;
    let v = list[0]!;
    if (list.length > 1) {
      const p = await this.which(list, 'Who should act once more?');
      if (!p) return this.toMenu();
      v = p;
    }
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    const p = this.view.pieces.get(u.id)!;
    p.turnTo(v.x, v.y);
    p.keen = true;
    this.fx.cast(this.at(u));
    sfx('pipe');
    await this.app.wait(0.6);
    const r = R.pipe(this.b, u, v);
    this.seal();
    this.view.sync(this.b.units);
    this.fx.heal(this.at(v));
    await this.app.wait(0.45);
    p.keen = false;
    p.rest();
    await this.learned(u, r);
    await this.after();
  }
  private which(list: Unit[], text: string, /** what tells them apart, or what will come of it */ note?: (v: Unit) => string): Promise<Unit | null> {
    return new Promise((r) => {
      const veil = show(this.app.ui, el('div', 'veil')),
        end = (v: Unit | null) => {
          hide(veil);
          r(v);
        };
      veil.append(
        el(
          'div',
          'ask',
          el('p', {}, text),
          el(
            'div',
            'list',
            ...list.map((v) => {
              const c = unitCard(v, { note: note?.(v) || undefined });
              c.addEventListener('click', () => {
                sfx('tap');
                end(v);
              });
              return c;
            }),
          ),
          el(
            'div',
            'keys',
            button('Back', () => end(null), { sound: 'back', id: 'back' }),
          ),
        ),
      );
    });
  }
  private async drank(u: Unit, say: { hp?: number; text?: string }) {
    this.state = 'busy';
    this.seal();
    this.panel();
    this.light(new Map());
    if (say.hp) {
      this.fx.heal(this.at(u));
      sfx('heal');
      this.fx.number(this.at(u), String(say.hp), 'heal');
      await this.app.wait(0.8);
    }
    if (say.text) {
      this.view.sync(this.b.units);
      await notice(this.app, say.text);
    }
    await this.after();
  }
  /** after a deed: riders may go on, everybody else has done enough */
  /** what the gates look like by now: the plates have already moved them, or do it here */
  private gates: string | undefined;
  private async swung() {
    if (!this.def.plates) return;
    const b = this.b,
      list = () => plates(b).filter((p) => p.open),
      was = this.gates ?? '';
    swing(b);
    const now = list().map((p) => p.n);
    this.gates = now.join('');
    if (this.gates === was) return;
    const moved = plates(b).find((p) => was.includes(p.n) !== p.open)!;
    await this.view.show(...moved.gate);
    sfx('door');
    this.view.field.change(b.rows, R.seen(b));
    for (const p of plates(b)) if (was.includes(p.n) !== p.open) this.fx.dust([p.gate[0] + 0.5, 0.1, p.gate[1] + 0.8], 1, 1);
    this.app.wake();
    await this.app.wait(0.45 / settings.speed);
  }
  private async after() {
    const u = this.plan!.u;
    this.talkTo.clear();
    await this.landing();
    this.cover();
    await this.holds();
    await this.swung();
    if (await this.check()) return;
    if (this.rides(u)) {
      u.past = 'ride';
      const p = this.view.pieces.get(u.id);
      if (p) {
        this.keep(this.b);
        return this.pick(u, true);
      }
    }
    await this.rest(true);
  }
  private async rest(_quiet = false, waited: Fight['waited'] = null) {
    this.waited = waited;
    const P = this.plan!,
      u = P.u;
    this.state = 'busy';
    this.panel();
    this.light(new Map());
    this.view.unpoint();
    // (before anybody is greeted: what is kept then must not give the turn back)
    if (u.hp > 0) u.done = true;
    if (await this.landing()) this.waited = null;
    if (u.hp > 0) {
      const p = this.view.pieces.get(u.id);
      if (p) {
        p.keen = false;
        p.rest();
      }
    }
    this.view.sync(this.b.units);
    const lost = this.lost;
    this.cover();
    // (whoever has found a foe in the dark by it knows more than before, and that can't be taken back)
    if ([...lost].some((id) => !this.lost.has(id))) this.waited = null;
    await this.holds();
    await this.swung();
    if (await this.check()) return;
    this.keep(this.b);
    this.idle();
  }
  /** who has just waited without doing anything, and where they came from: this can be taken back until somebody else acts */
  private waited: { id: string; x: number; y: number; spent: number; swap?: string; load?: Load } | null = null;
  private unwait() {
    const w = this.waited;
    if (!w || this.state !== 'idle') return;
    const u = R.byId(this.b, w.id)!;
    this.waited = null;
    sfx('back');
    u.done = false;
    const v = w.swap ? R.byId(this.b, w.swap) : undefined;
    if (v) swapPlaces(this.b, u, v);
    if (w.load) unshoulder(this.b, u, w.load);
    u.x = w.x;
    u.y = w.y;
    u.spent = w.spent;
    if (u.carries) {
      const c = R.byId(this.b, u.carries)!;
      c.x = u.x;
      c.y = u.y;
    }
    this.view.sync(this.b.units);
    this.view.pieces.get(u.id)!.place(u.x, u.y);
    for (const q of [v, w.load && R.byId(this.b, w.load.v)]) if (q) this.view.pieces.get(q.id)!.place(q.x, q.y);
    this.cover(); // (in the dark: what only the walk had shown is out of sight again)
    if (this.def.plates) {
      swing(this.b);
      this.gates = plates(this.b)
        .filter((p) => p.open)
        .map((p) => p.n)
        .join('');
      this.view.field.change(this.b.rows, R.seen(this.b));
    }
    this.keep(this.b);
    this.pick(u);
    void this.view.show(u.x, u.y);
  }
  private undo() {
    const w = this.waited;
    return w
      ? button([sign('back'), (this.def.smoke || this.def.plates) && this.toMove().length ? 'Undo' : 'Undo wait'], () => this.unwait(), {
          sound: 'back',
          id: 'unwait',
        })
      : null;
  }
  /** is it over? */
  private async check(): Promise<boolean> {
    const v = R.verdict(this.b);
    if (!v) return false;
    this.state = 'busy';
    this.b.over = v;
    this.panel();
    this.light(new Map());
    this.view.unpoint();
    this.view.sync(this.b.units);
    // it counts from here on, whatever happens to the page
    if (v === 'won') this.keep(this.b);
    else this.onLost?.();
    if (v === 'won') await this.report();
    await this.app.wait(0.4);
    play(v === 'won' ? 'won' : 'lost');
    const e = show(this.app.ui, el('div', `verdict ${v}`, el('h1', {}, v === 'won' ? 'Victory' : 'Defeat')));
    await this.app.wait(v === 'won' ? 2 : 2.4);
    await this.app.fade(1, 0.6);
    hide(e);
    this.close();
    this.done({ won: v === 'won', b: this.b });
    return true;
  }
  close() {
    this.app.top.onpointerdown = this.app.top.onpointerup = this.app.top.onpointercancel = null;
    this.app.haste = 1;
    clear(this.app.ui);
    this.view.dispose();
    this.fx.dispose();
    clearArenas(this.app.stage);
    const s = this.app.stage.leave();
    this.app.stage.fresh(0);
    (this.app.stage.constructor as typeof import('../gfx/stage.ts').Stage).discard(s);
  }

  // ------------------------------------------------------------------ reading
  hold(sx: number, sy: number) {
    if (this.away || this.state === 'busy') return;
    const [x, y] = this.pickTile(sx, sy),
      u = R.inside(this.b, x, y) && this.who(x, y);
    if (!u) return;
    sfx('open');
    this.page(unitPage(this.b, u));
  }
  /** nothing has been done yet: people are being given their places */
  canChoose = false;
  /** its opening was heard a moment ago, before somebody went back to the map or stayed after all */
  heard = false;
  get early() {
    return this.state === 'place';
  }
  page(e: HTMLElement) {
    const v = show(this.app.ui, el('div', 'veil'));
    const end = () => {
      hide(v);
    };
    v.addEventListener('click', (q) => {
      if (q.target === v) end();
    });
    v.append(e);
    e.firstElementChild!.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' }));
    return v;
  }
  menu() {
    if (this.away || !['idle', 'picked', 'place', 'menu', 'aim'].includes(this.state)) return;
    sfx('open');
    battleMenu(this);
  }
  /** where somebody stands */
  find(u: Unit) {
    this.view.look(u.x, u.y);
    if (this.state !== 'idle') return;
    this.view.point(u.x, u.y);
    this.watched = u.id;
    this.reachOf(u);
    this.quiet(unitCard(u, { b: this.b }));
  }
  /** gives up on this battle */
  leave(why: Leave) {
    const P = this.plan,
      u = P?.u;
    if (this.loose) this.unswap();
    if (P && u && !this.left && !P.canto && this.moved) {
      u.x = P.from[0];
      u.y = P.from[1];
      u.spent = P.spent;
      if (u.carries) {
        const c = R.byId(this.b, u.carries)!;
        c.x = u.x;
        c.y = u.y;
      }
    } // (a walk without a deed isn't kept)
    const early = this.early;
    this.close();
    this.onLeave?.(why, early);
  }
  onLeave?: (why: Leave, /** people were still being given their places */ early: boolean) => void;
  /** the battle is lost for certain: only `check` says so */
  onLost?: () => void;
  /** how everything stood when the player's turn began, if that is known */
  dawn: () => Battle | undefined = () => undefined;
  /** and one turn before that */
  eve: () => Battle | undefined = () => undefined;
}
export const an = (n: string, big = false) => `${big ? (/^[aeiou]/i.test(n) ? 'An' : 'A') : /^[aeiou]/i.test(n) ? 'an' : 'a'} ${n}`;
export { start, faceOf, CAST };
